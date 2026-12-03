export const SEGMENTO_VALUES = [
  'alimentacao',
  'beleza',
  'educacao',
  'saude',
  'tecnologia',
  'servicos',
  'comercio',
  'industria',
  'agro',
  'outro',
] as const

export type SegmentoValue = (typeof SEGMENTO_VALUES)[number]

export const SEGMENTO_LABELS: Record<SegmentoValue, string> = {
  alimentacao: 'Alimentação',
  beleza: 'Beleza',
  educacao: 'Educação',
  saude: 'Saúde',
  tecnologia: 'Tecnologia',
  servicos: 'Serviços',
  comercio: 'Comércio',
  industria: 'Indústria',
  agro: 'Agro',
  outro: 'Outro',
}

export const SEGMENTO_OPTIONS: Array<{ value: SegmentoValue; label: string }> = SEGMENTO_VALUES.map(
  (value) => ({ value, label: SEGMENTO_LABELS[value] }),
)

export function isSegmentoValue(value: string): value is SegmentoValue {
  return (SEGMENTO_VALUES as readonly string[]).includes(value)
}
