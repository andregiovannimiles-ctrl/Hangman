// app.js
// Builds the Express app. The DynamoDB client is passed in so tests can swap in a fake one.

const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");
const { QueryCommand, PutCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

function createApp(docClient, tableName = "Players", nameIndex = "PlayerNameIndex") {
  const app = express();
  app.use(cors()); // lets the React app (port 5173) call this API (port 3001)
  app.use(express.json());

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  // GET /players?playerName=Andre
  // Uses a Query on the name index (faster than a Scan). 404 if the player is new.
  app.get("/players", async (req, res) => {
    const playerName = (req.query.playerName || "").trim();
    if (!playerName) {
      return res.status(400).json({ error: "playerName query parameter is required" });
    }

    try {
      const result = await docClient.send(
        new QueryCommand({
          TableName: tableName,
          IndexName: nameIndex,
          KeyConditionExpression: "playerName = :name",
          ExpressionAttributeValues: { ":name": playerName },
        })
      );

      if (!result.Items || result.Items.length === 0) {
        return res.status(404).json({ error: "Player not found" });
      }
      return res.status(200).json(result.Items[0]);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Could not get player" });
    }
  });

  // POST /players   body: { "playerName": "Andre" }
  // Creates a new player with a unique playerId and 0 wins / 0 losses.
  app.post("/players", async (req, res) => {
    const playerName = (req.body.playerName || "").trim();
    if (!playerName) {
      return res.status(400).json({ error: "playerName is required" });
    }

    const player = { playerId: randomUUID(), playerName, wins: 0, losses: 0 };

    try {
      await docClient.send(new PutCommand({ TableName: tableName, Item: player }));
      return res.status(201).json(player);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Could not create player" });
    }
  });

  // PUT /players/:playerId   body: { "wins": 3, "losses": 1 }
  // Saves the player's updated stats.
  app.put("/players/:playerId", async (req, res) => {
    const { playerId } = req.params;
    const { wins, losses } = req.body;

    if (!Number.isInteger(wins) || !Number.isInteger(losses) || wins < 0 || losses < 0) {
      return res.status(400).json({ error: "wins and losses must be whole numbers 0 or higher" });
    }

    try {
      const result = await docClient.send(
        new UpdateCommand({
          TableName: tableName,
          Key: { playerId },
          UpdateExpression: "SET wins = :w, losses = :l",
          ConditionExpression: "attribute_exists(playerId)", // don't create a player by accident
          ExpressionAttributeValues: { ":w": wins, ":l": losses },
          ReturnValues: "ALL_NEW",
        })
      );
      return res.status(200).json(result.Attributes);
    } catch (err) {
      if (err.name === "ConditionalCheckFailedException") {
        return res.status(404).json({ error: "Player not found" });
      }
      console.error(err);
      return res.status(500).json({ error: "Could not update player" });
    }
  });

  return app;
}

module.exports = { createApp };
