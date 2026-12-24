export const Federation = {
  ECF: 'ECF',
  FIDE: 'FIDE',
  USCF: 'USCF',
} as const

export type Federation =
  typeof Federation[keyof typeof Federation]