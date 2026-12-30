export enum StayLevel {
  ShortVisit = 'short-visit',
  TwoPlusDays = '2-plus-days',
  FivePlusDays = '5-plus-days',
  LivedThere = 'lived-there',
}

export type MapUnit = 'country' | 'city'

export type TravelCity = {
  id: string
  city: string
  country: string
  countryCode: string
  level: StayLevel
  lat: number
  lng: number
}

export type TravelSnapshot = {
  places: TravelCity[]
  revision: string
  updatedAt: string | null
}

export type TravelEditorAccess = {
  token: string
  countries: Array<{ code: string; name: string }>
  mode: 'local' | 'github'
}

export type LocationSuggestion = Pick<TravelCity, 'city' | 'country' | 'countryCode' | 'lat' | 'lng'>

export const levelConfig: Record<
  StayLevel,
  {
    label: string
    color: string
    radius: number
    priority: number
  }
> = {
  [StayLevel.ShortVisit]: {
    label: 'Short visit',
    color: '#f59e0b',
    radius: 6,
    priority: 1,
  },
  [StayLevel.TwoPlusDays]: {
    label: '2+ days',
    color: '#10b981',
    radius: 8,
    priority: 2,
  },
  [StayLevel.FivePlusDays]: {
    label: '5+ days',
    color: '#2563eb',
    radius: 10,
    priority: 3,
  },
  [StayLevel.LivedThere]: {
    label: 'Lived there',
    color: '#7c3aed',
    radius: 12,
    priority: 4,
  },
}

/** Stay colours on the public globe: one ramp from folder yellow to the site's red, darker for longer stays. */
export const globePalette: Record<StayLevel, string> = {
  [StayLevel.ShortVisit]: '#ffe08a',
  [StayLevel.TwoPlusDays]: '#ffb938',
  [StayLevel.FivePlusDays]: '#f07a2b',
  [StayLevel.LivedThere]: '#b92a16',
}
