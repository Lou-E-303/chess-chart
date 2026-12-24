import type { DataSource } from './DataSource'
import type { ECFGame, ECFGamesResponse } from '../data-models'

export class DataSourceECF implements DataSource<ECFGame, number> {
  async getData(playerId: number): Promise<ECFGame[]> {
    const url = new URL('https://rating.englishchess.org.uk/api/games')

    url.searchParams.set('player_no', playerId.toString())
    url.searchParams.set('domain', 'S')
//     url.searchParams.set('limit', '500')

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`ECF API request failed: ${response.status}`)
    }

    const data: ECFGamesResponse = await response.json()

    return data.data.games
  }
}