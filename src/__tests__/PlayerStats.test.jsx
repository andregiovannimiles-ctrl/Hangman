import { render, screen } from '@testing-library/react'
import PlayerStats, { winPercentage } from '../components/PlayerStats'

describe('PlayerStats', () => {
  test('shows the player name', () => {
    render(<PlayerStats player={{ playerName: 'Andre', wins: 3, losses: 1 }} />)
    expect(screen.getByText('Player: Andre')).toBeInTheDocument()
  })

  test('shows wins, losses and win percentage', () => {
    render(<PlayerStats player={{ playerName: 'Andre', wins: 3, losses: 1 }} />)
    expect(screen.getByTestId('wins')).toHaveTextContent('3')
    expect(screen.getByTestId('losses')).toHaveTextContent('1')
    expect(screen.getByTestId('win-pct')).toHaveTextContent('75%')
  })

  test('shows 0% for a brand new player', () => {
    render(<PlayerStats player={{ playerName: 'New', wins: 0, losses: 0 }} />)
    expect(screen.getByTestId('win-pct')).toHaveTextContent('0%')
  })
})

describe('winPercentage', () => {
  test('calculates and rounds', () => {
    expect(winPercentage(1, 2)).toBe(33)
    expect(winPercentage(2, 0)).toBe(100)
    expect(winPercentage(0, 0)).toBe(0)
  })
})
