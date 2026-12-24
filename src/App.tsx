import { useState } from 'react'
import { Federation } from './data-models/Federation'
import './App.css'

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const ratingHistory: Record<Federation, { date: number; rating: number }[]> = {
  ECF: [
    { date: new Date('2022-06-01').getTime(), rating: 1520 },
    { date: new Date('2022-12-01').getTime(), rating: 1490 },
    { date: new Date('2023-06-01').getTime(), rating: 1610 },
    { date: new Date('2023-12-01').getTime(), rating: 1680 },
    { date: new Date('2024-06-01').getTime(), rating: 1630 },
    { date: new Date('2024-12-01').getTime(), rating: 1780 },
    { date: new Date('2025-06-01').getTime(), rating: 1850 },
    { date: new Date('2025-12-01').getTime(), rating: 1810 },
    { date: new Date('2026-06-01').getTime(), rating: 1940 }
  ],
  FIDE: [
    { date: new Date('2022-06-01').getTime(), rating: 1750 },
    { date: new Date('2022-12-01').getTime(), rating: 1790 },
    { date: new Date('2023-06-01').getTime(), rating: 1810 },
    { date: new Date('2023-12-01').getTime(), rating: 1780 },
    { date: new Date('2024-06-01').getTime(), rating: 1840 },
    { date: new Date('2024-12-01').getTime(), rating: 1890 },
    { date: new Date('2025-06-01').getTime(), rating: 1920 },
    { date: new Date('2025-12-01').getTime(), rating: 1900 },
    { date: new Date('2026-06-01').getTime(), rating: 1960 }
  ],
  USCF: [
    { date: new Date('2022-06-01').getTime(), rating: 1380 },
    { date: new Date('2022-12-01').getTime(), rating: 1420 },
    { date: new Date('2023-06-01').getTime(), rating: 1400 },
    { date: new Date('2023-12-01').getTime(), rating: 1510 },
    { date: new Date('2024-06-01').getTime(), rating: 1580 },
    { date: new Date('2024-12-01').getTime(), rating: 1550 },
    { date: new Date('2025-06-01').getTime(), rating: 1640 },
    { date: new Date('2025-12-01').getTime(), rating: 1710 },
    { date: new Date('2026-06-01').getTime(), rating: 1750 }
  ],
}

const federationColours: Record<Federation, string> = {
  ECF: '#a78bfa',
  FIDE: '#38bdf8',
  USCF: '#f97316',
}

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFederation, setSelectedFederation] =
    useState<Federation>('ECF')

  return (
    <>
      <header>
        <h1>Chess Chart</h1>
      </header>

      <main>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search for a player..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />

          <select
            value={selectedFederation}
            onChange={(event) =>
              setSelectedFederation(event.target.value as Federation)
            }
            aria-label="Select federation"
          >
            {Object.entries(Federation).map(([name, details]) => (
              <option key={name} value={name}>
                {details.flag} {details.name}
              </option>
            ))}
          </select>
        </div>

        <div className="chart-container">
          <h2>{Federation[selectedFederation].name} Rating over Time</h2>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={ratingHistory[selectedFederation]}
              margin={{ top: 10, right: 20, bottom: 10, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />

              <XAxis
                dataKey="date"
                type="number"
                scale="time"
                domain={[Date.UTC(2022, 0, 1), Date.UTC(2027, 0, 1)]}
                ticks={[
                  Date.UTC(2022, 0, 1),
                  Date.UTC(2023, 0, 1),
                  Date.UTC(2024, 0, 1),
                  Date.UTC(2025, 0, 1),
                  Date.UTC(2026, 0, 1),
                  Date.UTC(2027, 0, 1),
                ]}
                tickFormatter={(value) => new Date(value).getFullYear().toString()}
                stroke="var(--text-muted)"
              />

              <YAxis
                domain={[0, 3000]}
                ticks={[0, 500, 1000, 1500, 2000, 2500, 3000]}
                stroke="var(--text-muted)"
              />

              <Tooltip
                labelFormatter={(value) =>
                  new Date(value).toLocaleDateString('en-GB', {
                    month: 'long',
                    year: 'numeric',
                  })
                }
              />

              <Line
                type="monotone"
                dataKey="rating"
                stroke={federationColours[selectedFederation]}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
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