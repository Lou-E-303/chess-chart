import type { DataSource } from './DataSource'
import type {
  ECFGame,
  ECFGamesResponse,
  ECFPlayer,
  ECFPlayersResponse,
} from '../data-models'

export class DataSourceECF implements DataSource<ECFGame, number> {
  async getData(playerId: number): Promise<ECFGame[]> {
    const url = new URL('https://rating.englishchess.org.uk/api/games')

    url.searchParams.set('player_no', playerId.toString())
    url.searchParams.set('domain', 'S')

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`ECF API request failed: ${response.status}`)
    }

    const data: ECFGamesResponse = await response.json()

    return data.data.games
  }

  async searchPlayers(name: string): Promise<ECFPlayer[]> {
    const url = new URL('https://rating.englishchess.org.uk/api/players/names')

    url.searchParams.set('name', name)

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`ECF API request failed: ${response.status}`)
    }

    const data: ECFPlayersResponse = await response.json()

    return data.data?.players ?? []
  }
}