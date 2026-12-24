import type { RatingRecord } from '../data-models/RatingRecord'

export interface DataMapper<TRawData> {
  convertEntryToRatingRecord(entry: TRawData): RatingRecord
}