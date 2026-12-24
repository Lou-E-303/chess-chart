export type RatingRecord = {
  date: number
  rating: number
  entryName: string
  result?: 'Win' | 'Draw' | 'Loss' | 'Not played'
}
