import type { RatingRecord } from '../data-models/RatingRecord'
import type { DataMapper } from './DataMapper'
import type { ECFGame } from '../data-models/ECFGame'

export class DataMapperECF implements DataMapper<ECFGame> {
  convertEntryToRatingRecord(game: ECFGame): RatingRecord {
    return {
      date: new Date(game.game_date).getTime(),
      rating: Number(game.player_rating),
      entryName: game.opponent_name,
      result: this.convertScore(game.score),
    }
  }

  private convertScore(score: string): NonNullable<RatingRecord['result']> {
    switch (score) {
      case '1':
        return 'Win'
      case '5':
        return 'Draw'
      case '0':
        return 'Loss'
      case '+':
      case '-':
      case '=':
        return 'Not played'
      default:
        throw new Error(`Unknown ECF game score: ${score}`)
    }
  }
}