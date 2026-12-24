export interface ChessPlayer {
  id: string;
  name: string;
  federation: string;
  externalId: string;
  ratingHistory: RatingRecord[];
}