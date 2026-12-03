// Name box and Login button. App hides this once the player is logged in
import { useState } from 'react'

function LoginForm(props) {
  const [name, setName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (name.trim()) {
      props.onLogin(name.trim())
    }
  }

  return (
    <form className="login" onSubmit={handleSubmit}>
      <label htmlFor="playerName">Enter your name</label>
      <input
        id="playerName"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
      />
      <button type="submit" disabled={props.loading || !name.trim()}>
        {props.loading ? 'Loading...' : 'Login'}
      </button>
    </form>
  )
}

export default LoginForm
