# Hangman

A hangman game built with React and Vite that runs in Docker.

## Description

The player has 5 lives and tries to guess a secret word one letter at a time. Each wrong guess changes the hangman picture. The game ends when the word is guessed (win) or all 5 lives are used (loss).

The game has these features:

- Shows the current hangman picture (6 pictures for 5 lives)
- Lets the user pick a letter
- Shows the letters the user has chosen
- New game button
- Pop up that tells the user if they won or lost
- **New:** Player login by name, saved in a DynamoDB database
- **New:** Each player's wins, losses and winning percentage are tracked and shown on screen

## Built with

- React
- Vite
- Docker and Docker Compose
- Express (Node) API
- DynamoDB Local and the AWS SDK for JavaScript v3
- Vitest + Testing Library (UI tests), Jest + Supertest (API tests)

## Installation

### With Docker Compose (recommended)

1. Install Docker Desktop and make sure it is running.
2. Open a terminal in the project folder.
3. Run:

```bash
docker compose up --build
```

This starts three containers:

| Container | Port | What it is |
|---|---|---|
| dynamodb-local | 8000 | Local DynamoDB database |
| hangman-api | 3001 | Express API (the `server` folder) |
| hangman-client | 5173 | The React game |

The API creates the `Players` table by itself the first time it starts. Data is saved in `docker/dynamodb/`, so stats are still there after a restart.

### Without Docker for the app (optional)

1. Start only the database: `docker compose up dynamodb-local`
2. In a new terminal: `cd server`, then `npm install`, then `npm start`
3. In another terminal, from the project folder: `npm install`, then `npm run dev`

## Usage

Open http://localhost:5173 in a browser. Enter your name and click Login. If you are new, you are added to the database. If you have played before, your old stats load. Click a letter to guess it. When a game ends, your wins, losses and win % update. Click New game at any time to start over.

To stop the game when using Docker, press Ctrl+C in the terminal and run:

```bash
docker compose down
```

## Project structure

```
docker-compose.yml       Runs DynamoDB, the API and the game together
postman_collection.json  Ready-made API requests for Postman
server/
  server.js              Starts the API (see below)
  app.js                 The GET, POST and PUT routes
  db.js                  DynamoDB connection and table setup
  tests/api.test.js      API unit tests
src/
  App.jsx                Game state, login and saving stats
  api.js                 fetch calls (async/await) to the API
  words.js               List of words
  components/
    LoginForm.jsx        Name box and Login button
    PlayerStats.jsx      Player name, wins, losses and win %
    Picture.jsx          Hangman picture
    Word.jsx             Blanks and guessed letters
    Keyboard.jsx         Letter buttons
    Popup.jsx            Win or lose pop up
  __tests__/             UI unit tests
  assets/                The 6 hangman pictures
```

`App` keeps two pieces of state for the game: the secret word and the letters guessed. The number of wrong guesses, and whether the player won or lost, are worked out from those two. It also keeps the current `player` (id, name, wins, losses) and an `isLoggedIn` true/false that hides the Login button.

### How login works

1. The player types a name and clicks Login.
2. The app sends a **GET** request with the name. If the API answers **404**, the player is new, so the app sends a **POST** to add them.
3. The player's name and win % show, and the Login button goes away.

### How stats are saved

When a letter ends the game, the app adds a win or a loss to the `player` in React state first, so the screen updates right away. Then it sends a **PUT** request to save the new numbers.

## Server file

`server/server.js` is where the API starts. It:

1. Connects to DynamoDB (the address comes from `DYNAMO_ENDPOINT` in docker-compose.yml)
2. Retries for a few seconds while DynamoDB is still starting
3. Creates the `Players` table if it does not exist yet
4. Starts Express on port 3001, with `cors` turned on so the game on port 5173 can call it

### Players table

| Field | Type | Notes |
|---|---|---|
| playerId | String | Primary key, a random id, so two players with the same name never collide |
| playerName | String | Has an index called `PlayerNameIndex` so the GET uses a **query** instead of a scan |
| wins | Number | Starts at 0 |
| losses | Number | Starts at 0 |

### API endpoints

| Method | URL | Body | Answer |
|---|---|---|---|
| GET | `/players?playerName=Andre` | none | 200 and the player, or 404 if the player is new |
| POST | `/players` | `{ "playerName": "Andre" }` | 201 and the new player (with `playerId`, 0 wins, 0 losses) |
| PUT | `/players/:playerId` | `{ "wins": 3, "losses": 1 }` | 200 and the updated player |

## Testing

### Postman

With `docker compose up` running, open Postman and import `postman_collection.json`. Run the requests in order:

1. GET player by name (404 the first time)
2. POST new player (this saves the new `playerId` for the next request)
3. GET player by name again (200 now)
4. PUT player stats

### UI unit tests

These check the player name and stats on screen, the login flow (404 then POST), and that winning or losing updates the stats and sends a PUT.

```bash
npm install
npm test
```

### API unit tests

These use a fake database, so Docker does not need to be running.

```bash
cd server
npm install
npm test
```

## Support

If something does not work, make sure Docker Desktop is running and that nothing else is using ports 5173, 3001 or 8000. If the game says it cannot reach the server, check the `hangman-api` logs in the terminal.

## Roadmap

Done: player login and a win/loss counter.

Ideas for later: a bigger word list, hints, and a leaderboard.

## Authors and acknowledgment

Made by Andre for a class assignment. The hangman pictures were provided by the professor.

## AI contribution

Parts of this project were written with help from Claude (Anthropic). See `AI_CONTRIBUTION.md` for details.

## Project status

Finished for the class assignment.
