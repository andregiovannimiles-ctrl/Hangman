# AI Contribution

## 1. Tool used

Claude (Anthropic) was used to help build this assignment.

## 2. What AI helped with

- Setting up the Express API with the AWS SDK v3 (`@aws-sdk/client-dynamodb` and `@aws-sdk/lib-dynamodb`)
- Designing the Players table with `playerId` as the primary key and a `PlayerNameIndex` so the GET request can use a Query instead of a Scan
- Writing the GET, POST and PUT endpoints and the 404 handling for new players
- Adding the login flow, the `LoginForm` and `PlayerStats` components, and the stats update to my existing Hangman `App.jsx`
- Writing the `docker-compose.yml` that runs DynamoDB Local, the API and the React app together
- Writing the unit tests for the API (Jest + Supertest) and the UI (Vitest + Testing Library)
- Drafting the README

## 3. What I did myself

_(Fill this in honestly in your own words: for example, running the project with Docker, testing the endpoints in Postman, pushing to GitHub, recording the screen share, and any changes you made.)_

## 4. What I learned

_(Fill this in in your own words: for example, what a primary key and index are, why Query is better than Scan, how the 404 → POST flow works, how Docker Compose connects the containers.)_
