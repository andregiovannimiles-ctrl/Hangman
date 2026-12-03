// db.js
// Sets up the DynamoDB connection and makes sure the Players table exists.

const {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
} = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");

const TABLE_NAME = process.env.TABLE_NAME || "Players";
// Secondary index so we can look players up by name with a Query (not a Scan)
const NAME_INDEX = "PlayerNameIndex";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  endpoint: process.env.DYNAMO_ENDPOINT || "http://localhost:8000",
  // DynamoDB Local accepts any credentials
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "local",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "local",
  },
});

// The Document client lets us use plain JS objects instead of { S: "..." } types
const docClient = DynamoDBDocumentClient.from(client);

// Creates the Players table if it isn't there yet.
// playerId is the primary key so two players named "Mike" never collide.
async function ensureTable() {
  try {
    await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
    console.log(`Table "${TABLE_NAME}" already exists`);
  } catch (err) {
    if (err.name !== "ResourceNotFoundException") throw err;

    await client.send(
      new CreateTableCommand({
        TableName: TABLE_NAME,
        AttributeDefinitions: [
          { AttributeName: "playerId", AttributeType: "S" },
          { AttributeName: "playerName", AttributeType: "S" },
        ],
        KeySchema: [{ AttributeName: "playerId", KeyType: "HASH" }],
        GlobalSecondaryIndexes: [
          {
            IndexName: NAME_INDEX,
            KeySchema: [{ AttributeName: "playerName", KeyType: "HASH" }],
            Projection: { ProjectionType: "ALL" },
            ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
          },
        ],
        ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
      })
    );
    console.log(`Created table "${TABLE_NAME}"`);
  }
}

module.exports = { docClient, ensureTable, TABLE_NAME, NAME_INDEX };
