export type ECFPlayer = {
  full_name: string
  ECF_code: string
  club_name: string
  date_last_game: string | null
}

export type ECFPlayersResponse = {
  data: {
    players: ECFPlayer[]
  }
}