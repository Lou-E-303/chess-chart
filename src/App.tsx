import { useRef, useState } from 'react'
import './App.css'
import { Federation } from './data-models/'

import type { RatingRecord } from './data-models/'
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
        <strong>{game.entryName}</strong>
      </div>
      <div>
        <strong>Date:</strong>{' '}
        {new Date(game.date).toLocaleDateString('en-GB')}
      </div>
      <div>
        <strong>Rating:</strong> {game.rating}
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
  const latestRequest = useRef(0)

  async function loadEcfHistory() {
    const query = searchQuery.trim()
    // Ignore responses from any earlier, slower search
    const request = ++latestRequest.current

    setEcfHistory([])
    setError(null)
    setIsLoading(false)

    if (!/^\d+$/.test(query)) {
      setError('Enter a numeric ECF player number')
      return
    }

    setIsLoading(true)

    try {
      const games = await ecfDataSource.getData(Number(query))
      const records = games
        .map((game) => ecfDataMapper.convertEntryToRatingRecord(game))
        .filter((record) => record.rating > 0)
        .sort((a, b) => a.date - b.date)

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
          <input
            type="text"
            placeholder={
              selectedFederation === 'ECF'
                ? 'ECF player number, then Enter'
                : 'Search for a player...'
            }
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && selectedFederation === 'ECF') {
                void loadEcfHistory()
              }
            }}
          />

          <select
            value={selectedFederation}
            onChange={(event) =>
              setSelectedFederation(event.target.value as Federation)
            }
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
          <h2>{Federation[selectedFederation].name} Rating over Time:</h2>
          {selectedFederation === 'ECF' && isLoading && <p>Loading games...</p>}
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