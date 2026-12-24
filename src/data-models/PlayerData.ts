import { Federation } from './Federation';
import type { RatingRecord } from './RatingRecord';

export interface ChessPlayer {
  id: string;
  name: string;
  federation: Federation;
  externalId: string;
  ratingHistory: RatingRecord[];
}