// Shows the player's name, wins, losses and winning percentage

// Win % = wins / games played, rounded. 0 games = 0%
export function winPercentage(wins, losses) {
  const games = wins + losses
  if (games === 0) {
    return 0
  }
  return Math.round((wins / games) * 100)
}

function PlayerStats(props) {
  const { playerName, wins, losses } = props.player

  return (
    <div className="stats">
      <h2>Player: {playerName}</h2>
      <p>
        Wins: <span data-testid="wins">{wins}</span> | Losses:{' '}
        <span data-testid="losses">{losses}</span> | Win %:{' '}
        <span data-testid="win-pct">{winPercentage(wins, losses)}%</span>
      </p>
    </div>
  )
}

export default PlayerStats
