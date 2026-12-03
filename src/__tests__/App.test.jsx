import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

// Always use the word "hi" so the tests know what to guess
vi.mock('../words', () => ({ words: ['hi'] }))

// Fake fetch so the tests don't need the real API running
function mockFetch(handler) {
  globalThis.fetch = vi.fn(async (url, options = {}) => {
    const method = options.method || 'GET'
    const { status, body } = handler(method, url, options)
    return { ok: status < 400, status, json: async () => body }
  })
}

afterEach(() => vi.restoreAllMocks())

async function login(name) {
  await userEvent.type(screen.getByLabelText(/enter your name/i), name)
  await userEvent.click(screen.getByRole('button', { name: /login/i }))
}

test('new player: GET returns 404, then POST adds them and the name shows', async () => {
  mockFetch((method) =>
    method === 'GET'
      ? { status: 404, body: { error: 'Player not found' } }
      : { status: 201, body: { playerId: 'id-1', playerName: 'Andre', wins: 0, losses: 0 } }
  )

  render(<App />)
  await login('Andre')

  expect(await screen.findByText('Player: Andre')).toBeInTheDocument()
  expect(screen.getByTestId('win-pct')).toHaveTextContent('0%')
  expect(fetch.mock.calls[1][1].method).toBe('POST')
  // The Login button is gone once logged in
  expect(screen.queryByRole('button', { name: /login/i })).not.toBeInTheDocument()
})

test('returning player: GET finds them and there is no POST', async () => {
  mockFetch(() => ({
    status: 200,
    body: { playerId: 'id-2', playerName: 'Andre', wins: 3, losses: 1 },
  }))

  render(<App />)
  await login('Andre')

  expect(await screen.findByText('Player: Andre')).toBeInTheDocument()
  expect(screen.getByTestId('win-pct')).toHaveTextContent('75%')
  expect(fetch).toHaveBeenCalledTimes(1)
})

test('winning updates the stats on screen and sends a PUT', async () => {
  mockFetch((method, url, options) =>
    method === 'GET'
      ? { status: 200, body: { playerId: 'id-3', playerName: 'Andre', wins: 1, losses: 1 } }
      : { status: 200, body: JSON.parse(options.body) }
  )

  render(<App />)
  await login('Andre')
  await screen.findByText('Player: Andre')

  await userEvent.click(screen.getByRole('button', { name: 'h' }))
  await userEvent.click(screen.getByRole('button', { name: 'i' }))

  expect(screen.getByText('You won!')).toBeInTheDocument()
  expect(screen.getByTestId('wins')).toHaveTextContent('2')
  expect(screen.getByTestId('win-pct')).toHaveTextContent('67%')

  await waitFor(() => {
    const putCall = fetch.mock.calls.find(([, o]) => o && o.method === 'PUT')
    expect(putCall[0]).toContain('/players/id-3')
    expect(JSON.parse(putCall[1].body)).toEqual({ wins: 2, losses: 1 })
  })
})

test('losing (5 wrong guesses) adds a loss', async () => {
  mockFetch((method, url, options) =>
    method === 'GET'
      ? { status: 200, body: { playerId: 'id-4', playerName: 'Andre', wins: 0, losses: 0 } }
      : { status: 200, body: JSON.parse(options.body) }
  )

  render(<App />)
  await login('Andre')
  await screen.findByText('Player: Andre')

  for (const letter of ['a', 'b', 'c', 'd', 'e']) {
    await userEvent.click(screen.getByRole('button', { name: letter }))
  }

  expect(screen.getByText('You lost')).toBeInTheDocument()
  expect(screen.getByTestId('losses')).toHaveTextContent('1')
  const putCalls = fetch.mock.calls.filter(([, o]) => o && o.method === 'PUT')
  expect(putCalls).toHaveLength(1) // stats saved exactly once
})
