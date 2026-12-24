import type { ECFGame } from './ECFGame'

export type ECFGamesResponse = {
  data: {
    games: ECFGame[]
  }
}