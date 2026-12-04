# AI Contribution

## 1. Tool used

Claude (Anthropic) was used to help build this assignment.

## 2. What AI helped with

- Setting up the Express API with the AWS SDK v3 (`@aws-sdk/client-dynamodb` and `@aws-sdk/lib-dynamodb`)
- Designing the Players table with `playerId` as the primary key and a `PlayerNameIndex` so the GET request can use a Query instead of a Scan
- Writing the GET, POST and PUT endpoints and the 404 handling for new players
- Adding the login flow, the `LoginForm` and `PlayerStats` components, and the stats update to my existing Hangman `App.jsx`
- Writing the `docker-compose.yml` that runs DynamoDB Local, the API, and the React app together
- Writing the unit tests for the API (Jest + Supertest) and the UI (Vitest + Testing Library)
- Drafting the README

## 3. What I did myself

I decided to build the new features on top of my first game instead of starting a new project, so my pictures, keyboard, and pop-up stayed the same. After the code was pushed, I pulled it onto my computer and ran the project with docker compose up --build. All three containers started: the database, the API, and the game, and the API created the Players table on its own. I opened the game at localhost:5173, logged in with my name, and played a few games to check that my wins, losses, and win percentage updated. I tested the API in Postman using the collection in the repo. The first GET request gave a 404 because I was a new player, the POST added me to the database, and the PUT updated my stats. I also ran the unit tests with npm test for both the game and the server, and they all passed. Finally, I recorded the screen share and filled out this file myself.
## 4. What I learned

I learned why each player gets a playerId as the primary key instead of using their name. If two people are both named Mike, using the name as the key would make them overwrite each other, but a unique ID keeps them separate. I also learned that looking up a player with a query on the name index is better than a scan, because a scan reads every item in the table, while a query goes straight to the players with that name. That makes it faster and cheaper as the table gets bigger. I learned how the app tells a new player apart from a returning one. It sends a GET request first, and if the server answers with a 404, the app knows the player is new and sends a POST to add them. When a game ends, the app updates the wins or losses in React state first so the screen changes right away, and then it sends a PUT request to save the new numbers in the database. 
