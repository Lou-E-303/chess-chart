import { useRef, useState } from 'react'
import './App.css'
import { Federation } from './data-models/'

import type { ECFPlayer, RatingRecord } from './data-models/'
import { DataSourceECF } from './data-sources/DataSourceECF'
import { DataMapperECF } from './data-mappers/DataMapperECF'

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const ecfDataSource = new DataSourceECF()
const ecfDataMapper = new DataMapperECF()
const currentYear = new Date().getUTCFullYear()
const yPadding = 25

// Dummy data until FIDE and USCF have their own sources
const dummyHistory: Record<Exclude<Federation, 'ECF'>, RatingRecord[]> = {
  FIDE: [
    {
          date: new Date('2023-01-01').getTime(),
          rating: 1250,
          entryName: 'Juan Santos',
          result: 'Win',
        },
        {
          date: new Date('2026-01-08').getTime(),
          rating: 1896,
          entryName: 'Eloise LaPorte',
          result: 'Draw',
        },
  ],
  USCF: [
    {
          date: new Date('2023-01-01').getTime(),
          rating: 1999,
          entryName: 'Buck Johnson',
          result: 'Win',
        },
        {
          date: new Date('2026-01-08').getTime(),
          rating: 1462,
          entryName: 'Cindy Lee',
          result: 'Draw',
        },
  ],
}

const federationColours: Record<Federation, string> = {
  ECF: '#a78bfa',
  FIDE: '#38bdf8',
  USCF: '#f97316',
}

function GameTooltip({
  active,
  payload,
}: Readonly<{
  active?: boolean
  payload?: { payload: RatingRecord }[]
}>) {
  if (!active || !payload?.length) return null

  const game = payload[0]?.payload
  if (!active || !game) return null

  return (
    <div className="game-tooltip">
      <div>
        <strong>Date:</strong>{' '}
        {new Date(game.date).toLocaleDateString('en-GB')}
      </div>
      <div>
        <strong>Rating:</strong> {game.rating}
      </div>
      <div>
        <strong>entryName:</strong> {game.entryName}
      </div>
      <div>
        <strong>Result:</strong> {game.result}
      </div>
    </div>
  )
}

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFederation, setSelectedFederation] =
    useState<Federation>('ECF')
  const [ecfHistory, setEcfHistory] = useState<RatingRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [matches, setMatches] = useState<ECFPlayer[]>([])
  const [playerName, setPlayerName] = useState('')
  const [searchMessage, setSearchMessage] = useState('')
  const latestRequest = useRef(0)
  const latestSearch = useRef(0)
  const searchTimer = useRef<number | undefined>(undefined)

  // Hide the dropdown and discard any search still on its way
  function closeDropdown() {
    window.clearTimeout(searchTimer.current)
    latestSearch.current++
    setMatches([])
    setSearchMessage('')
  }

  async function loadEcfHistory(playerNo: number, name = '') {
    const request = ++latestRequest.current
    closeDropdown()
    setEcfHistory([])
    setPlayerName(name)
    setError(null)
    setIsLoading(true)

    try {
      const games = await ecfDataSource.getData(playerNo)
      const records = games
        .map((game) => ecfDataMapper.convertEntryToRatingRecord(game))
        .filter((record) => record.rating > 0)
        .sort((a, b) => a.date - b.date)

      // Ignore responses from any earlier, slower search
      if (request !== latestRequest.current) return
      setEcfHistory(records)
      if (!records.length) setError('No games found for that player')
    } catch (err) {
      if (request !== latestRequest.current) return
      setError(err instanceof Error ? err.message : 'Failed to load games')
    } finally {
      if (request === latestRequest.current) setIsLoading(false)
    }
  }

  async function searchByName(name: string) {
    const search = ++latestSearch.current
    setSearchMessage('Searching...')

    try {
      const players = await ecfDataSource.searchPlayers(name)

      if (search !== latestSearch.current) return
      // Most recently active first
      setMatches(
        players.sort((a, b) =>
          (b.date_last_game ?? '').localeCompare(a.date_last_game ?? ''),
        ),
      )
      setSearchMessage(players.length ? '' : 'No players found')
    } catch (err) {
      if (search !== latestSearch.current) return
      setSearchMessage(err instanceof Error ? err.message : 'Failed to search')
    }
  }

  // An ID, with or without its letter (342770 or 342770F)
  function parseId(query: string) {
    const id = /^(\d+)[a-z]?$/i.exec(query)
    return id ? Number(id[1]) : null
  }

  function handleType(value: string) {
    setSearchQuery(value)
    closeDropdown()

    const query = value.trim()
    if (selectedFederation !== 'ECF' || query.length < 3 || /^\d/.test(query)) {
      return
    }

    // Wait for a pause in typing, to go easy on the API's daily limit
    searchTimer.current = window.setTimeout(() => void searchByName(query), 400)
  }

  function handleEnter() {
    const query = searchQuery.trim()
    if (!query) return

    const id = parseId(query)
    closeDropdown()

    if (id === null) {
      void searchByName(query)
    } else {
      void loadEcfHistory(id)
    }
  }

  const history =
    selectedFederation === 'ECF' ? ecfHistory : dummyHistory[selectedFederation]

  // Fit the x-axis to whole years around the data
  const dates = history.map((record) => record.date)
  const years = dates.map((date) => new Date(date).getUTCFullYear())
  const firstYear = years.length ? Math.min(...years) : currentYear
  const lastYear = years.length ? Math.max(...years) : currentYear
  const yearTicks = Array.from({ length: lastYear - firstYear + 2 }, (_, i) =>
    Date.UTC(firstYear + i, 0, 1),
  )

  // Scale the y-axis to the data, with some padding either side
  const ratings = history.map((record) => record.rating)
  const hasRatings = ratings.length > 0
  const minRating = hasRatings ? Math.min(...ratings) : 0
  const maxRating = hasRatings ? Math.max(...ratings) : 0
  const yMin = hasRatings ? minRating - yPadding : 0
  const yMax = hasRatings ? maxRating + yPadding : 3000

  // Round-numbered ticks that fall inside that range
  const yStep = yMax - yMin > 1000 ? 500 : yMax - yMin > 400 ? 100 : 50
  const firstTick = Math.ceil(yMin / yStep) * yStep
  const yTicks = Array.from(
    { length: Math.floor((yMax - firstTick) / yStep) + 1 },
    (_, i) => firstTick + i * yStep,
  )

  return (
    <>
      <header>
        <h1>Chess Chart</h1>
      </header>

      <main>
        <div className="search-bar">
          <div
            className="search-box"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                closeDropdown()
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') closeDropdown()
            }}
          >
            <input
              type="text"
              placeholder={
                selectedFederation === 'ECF'
                  ? 'Name or ECF ID'
                  : 'Search for a player...'
              }
              value={searchQuery}
              onChange={(event) => handleType(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && selectedFederation === 'ECF') {
                  handleEnter()
                }
              }}
            />

            {(matches.length > 0 || searchMessage) && (
              // preventDefault keeps focus in the input while clicking
              <ul
                className="player-matches"
                onMouseDown={(event) => event.preventDefault()}
              >
                {searchMessage && <li role="status">{searchMessage}</li>}
                {matches.map((player) => (
                  <li key={player.ECF_code}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery(player.full_name)
                        void loadEcfHistory(
                          parseInt(player.ECF_code, 10),
                          player.full_name,
                        )
                      }}
                    >
                      {player.full_name} ({player.ECF_code}), {player.club_name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <select
            value={selectedFederation}
            onChange={(event) => {
              closeDropdown()
              setSelectedFederation(event.target.value as Federation)
            }}
            aria-label="Select federation"
          >
            {(Object.keys(Federation) as Federation[]).map((code) => (
              <option key={code} value={code}>
                {Federation[code].flag} {Federation[code].name}
              </option>
            ))}
          </select>
        </div>

        <div className="chart-container">
          <h2>
            {Federation[selectedFederation].name} Rating Over Time
            {selectedFederation === 'ECF' && playerName && `: ${playerName}`}
          </h2>
          {selectedFederation === 'ECF' && isLoading && <p>Loading...</p>}
          {selectedFederation === 'ECF' && error && <p role="alert">{error}</p>}
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={history}
              margin={{ top: 10, right: 20, bottom: 10, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />

              <XAxis
                dataKey="date"
                type="number"
                scale="time"
                domain={[yearTicks[0]!, yearTicks[yearTicks.length - 1]!]}
                ticks={yearTicks}
                tickFormatter={(value) => new Date(value).getFullYear().toString()}
                stroke="var(--text-muted)"
              />

              <YAxis
                domain={[yMin, yMax]}
                ticks={yTicks}
                stroke="var(--text-muted)"
              />

              <Tooltip content={<GameTooltip />} />

              <Line
                type="monotone"
                dataKey="rating"
                stroke={federationColours[selectedFederation] ?? 'var(--accent)'}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {hasRatings && (
          <p className="rating-range">
            <strong>Min:</strong> {minRating} | <strong>Max:</strong> {maxRating}
          </p>
        )}
      </main>

      <footer>
        <a
          href="https://github.com/Lou-E-303/otb-chess-chart"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      </footer>
    </>
  )
}

export default App