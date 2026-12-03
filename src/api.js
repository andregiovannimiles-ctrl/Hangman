// api.js
// All calls to the Hangman API live here. Uses fetch with async/await.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// GET a player by name. Returns the player, or null if they're new (404).
export async function getPlayer(playerName) {
  const res = await fetch(`${API_URL}/players?playerName=${encodeURIComponent(playerName)}`);
  if (res.status === 404) return null; // new player, not an error
  if (!res.ok) throw new Error(`GET failed: ${res.status}`);
  return await res.json();
}

// POST a new player. Returns the created player (with playerId, wins: 0, losses: 0).
export async function createPlayer(playerName) {
  const res = await fetch(`${API_URL}/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerName }),
  });
  if (!res.ok) throw new Error(`POST failed: ${res.status}`);
  return await res.json();
}

// PUT updated stats for a player.
export async function updatePlayerStats(playerId, wins, losses) {
  const res = await fetch(`${API_URL}/players/${playerId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wins, losses }),
  });
  if (!res.ok) throw new Error(`PUT failed: ${res.status}`);
  return await res.json();
}
