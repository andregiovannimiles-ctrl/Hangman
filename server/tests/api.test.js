// API unit tests. A fake DynamoDB client stands in for the real one,
// so these run without Docker.

const request = require("supertest");
const { createApp } = require("../app");

function makeApp(sendImpl) {
  const fakeDb = { send: jest.fn(sendImpl) };
  return { app: createApp(fakeDb), fakeDb };
}

describe("GET /players", () => {
  test("returns the player when found (uses Query, not Scan)", async () => {
    const player = { playerId: "abc", playerName: "Andre", wins: 2, losses: 1 };
    const { app, fakeDb } = makeApp(async () => ({ Items: [player] }));

    const res = await request(app).get("/players").query({ playerName: "Andre" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(player);
    const command = fakeDb.send.mock.calls[0][0];
    expect(command.constructor.name).toBe("QueryCommand");
    expect(command.input.IndexName).toBe("PlayerNameIndex");
  });

  test("returns 404 for a new player", async () => {
    const { app } = makeApp(async () => ({ Items: [] }));
    const res = await request(app).get("/players").query({ playerName: "Nobody" });
    expect(res.status).toBe(404);
  });

  test("returns 400 when playerName is missing", async () => {
    const { app } = makeApp(async () => ({ Items: [] }));
    const res = await request(app).get("/players");
    expect(res.status).toBe(400);
  });
});

describe("POST /players", () => {
  test("creates a player with a playerId and 0/0 stats", async () => {
    const { app, fakeDb } = makeApp(async () => ({}));
    const res = await request(app).post("/players").send({ playerName: "Andre" });

    expect(res.status).toBe(201);
    expect(res.body.playerName).toBe("Andre");
    expect(res.body.wins).toBe(0);
    expect(res.body.losses).toBe(0);
    expect(typeof res.body.playerId).toBe("string");
    expect(fakeDb.send.mock.calls[0][0].constructor.name).toBe("PutCommand");
  });

  test("two players with the same name get different ids", async () => {
    const { app } = makeApp(async () => ({}));
    const a = await request(app).post("/players").send({ playerName: "Mike" });
    const b = await request(app).post("/players").send({ playerName: "Mike" });
    expect(a.body.playerId).not.toBe(b.body.playerId);
  });

  test("returns 400 without a name", async () => {
    const { app } = makeApp(async () => ({}));
    const res = await request(app).post("/players").send({});
    expect(res.status).toBe(400);
  });
});

describe("PUT /players/:playerId", () => {
  test("updates wins and losses", async () => {
    const updated = { playerId: "abc", playerName: "Andre", wins: 3, losses: 1 };
    const { app, fakeDb } = makeApp(async () => ({ Attributes: updated }));

    const res = await request(app).put("/players/abc").send({ wins: 3, losses: 1 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updated);
    const command = fakeDb.send.mock.calls[0][0];
    expect(command.constructor.name).toBe("UpdateCommand");
    expect(command.input.Key).toEqual({ playerId: "abc" });
  });

  test("returns 404 if the player does not exist", async () => {
    const { app } = makeApp(async () => {
      const err = new Error("nope");
      err.name = "ConditionalCheckFailedException";
      throw err;
    });
    const res = await request(app).put("/players/missing").send({ wins: 1, losses: 0 });
    expect(res.status).toBe(404);
  });

  test("returns 400 for bad stats", async () => {
    const { app } = makeApp(async () => ({}));
    const res = await request(app).put("/players/abc").send({ wins: "lots", losses: -1 });
    expect(res.status).toBe(400);
  });
});
