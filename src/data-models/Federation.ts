export const Federation = {
  ECF: {
    name: 'ECF',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  },
  FIDE: {
    name: 'FIDE',
    flag: '🌐',
  },
  USCF: {
    name: 'USCF',
    flag: '🇺🇸',
  },
} as const

export type Federation = keyof typeof Federation