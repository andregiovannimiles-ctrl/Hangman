import { useState } from 'react'
import Picture from './components/Picture'
import Word from './components/Word'
import Keyboard from './components/Keyboard'
import Popup from './components/Popup'
import LoginForm from './components/LoginForm'
import PlayerStats from './components/PlayerStats'
import { words } from './words'
import { getPlayer, createPlayer, updatePlayerStats } from './api'

// Picks a random word from the list
function randomWord() {
  return words[Math.floor(Math.random() * words.length)]
}

function App() {
  // State = things that change while you play
  const [word, setWord] = useState(randomWord())
  const [guessed, setGuessed] = useState([])

  // Player state: { playerId, playerName, wins, losses }
  const [player, setPlayer] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false) // true = hide the Login button
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Work out the rest from the two things above
  const wrong = guessed.filter((letter) => !word.includes(letter)).length
  const won = word.split('').every((letter) => guessed.includes(letter))
  const lost = wrong >= 5
  const gameOver = won || lost

  // A) Runs when the player enters their name
  async function handleLogin(name) {
    setLoading(true)
    setError('')
    try {
      // 1. GET: is this player already in the database?
      let found = await getPlayer(name)

      // 2. getPlayer returns null on a 404, so this is a new player: POST them
      if (!found) {
        found = await createPlayer(name)
      }

      setPlayer(found)
      setIsLoggedIn(true)
    } catch (err) {
      setError('Could not reach the server. Is the API running?')
    } finally {
      setLoading(false)
    }
  }

  // B) Runs once when a game ends
  async function recordResult(didWin) {
    // Update the stats in React state first so the screen changes right away
    const updated = {
      ...player,
      wins: didWin ? player.wins + 1 : player.wins,
      losses: didWin ? player.losses : player.losses + 1,
    }
    setPlayer(updated)

    // Then save them with a PUT request
    try {
      await updatePlayerStats(updated.playerId, updated.wins, updated.losses)
    } catch (err) {
      setError('Your stats could not be saved to the server.')
    }
  }

  // Runs when the user clicks a letter
  function pickLetter(letter) {
    const newGuessed = [...guessed, letter]
    setGuessed(newGuessed)

    // Check right here if this letter ended the game, so stats update only once
    const nowWon = word.split('').every((l) => newGuessed.includes(l))
    const nowLost = newGuessed.filter((l) => !word.includes(l)).length >= 5
    if (nowWon) {
      recordResult(true)
    } else if (nowLost) {
      recordResult(false)
    }
  }

  // Runs when the user clicks New game
  function newGame() {
    setWord(randomWord())
    setGuessed([])
  }

  // Before logging in, only show the login form
  if (!isLoggedIn) {
    return (
      <div className="app">
        <h1>Hangman</h1>
        <LoginForm onLogin={handleLogin} loading={loading} />
        {error && <p className="error">{error}</p>}
      </div>
    )
  }

  return (
    <div className="app">
      <h1>Hangman</h1>
      <PlayerStats player={player} />
      {error && <p className="error">{error}</p>}
      <p>Lives left: {5 - wrong}</p>
      <Picture wrong={wrong} />
      <Word word={word} guessed={guessed} />
      <p>Letters guessed: {guessed.join(', ')}</p>
      <Keyboard guessed={guessed} onPick={pickLetter} gameOver={gameOver} />
      <br />
      <button onClick={newGame}>New game</button>
      {gameOver && <Popup won={won} word={word} onNewGame={newGame} />}
    </div>
  )
}

export default App
