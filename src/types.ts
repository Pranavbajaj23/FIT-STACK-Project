export type WardrobeItem = {
  id: string
  file: File
  previewUrl: string
}

export type FitRecommendation = {
  id: string
  title: string
  vibe: string
  pieces: string[]
  note: string
  accent: 'lime' | 'hot' | 'ice'
}

export type WardrobeAnalysis = {
  taste: string
  addons: string[]
  colorPalette: [string, string]
  fits: FitRecommendation[]
}

export type GeneratedFit = {
  id: string
  title: string
  vibe: string
  imageUrl: string
}

