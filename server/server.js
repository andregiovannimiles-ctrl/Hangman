// server.js
// Starts the API. Waits for DynamoDB to be ready, makes the table, then listens.

const { createApp } = require("./app");
const { docClient, ensureTable, TABLE_NAME, NAME_INDEX } = require("./db");

const PORT = process.env.PORT || 3001;

async function start() {
  // DynamoDB Local can take a few seconds to boot in Docker, so retry
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      await ensureTable();
      break;
    } catch (err) {
      console.log(`Waiting for DynamoDB (attempt ${attempt})...`);
      if (attempt === 10) throw err;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  const app = createApp(docClient, TABLE_NAME, NAME_INDEX);
  app.listen(PORT, () => console.log(`Hangman API running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
