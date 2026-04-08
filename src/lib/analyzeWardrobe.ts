import type { FitRecommendation, WardrobeItem, WardrobeAnalysis } from '../types'
import { mockAnalyzeWardrobe } from './mockAnalyze'

const apiBase = () => import.meta.env.VITE_API_BASE ?? ''

export function isMockMode(): boolean {
  return import.meta.env.VITE_USE_MOCK === 'true'
}

/** POST multipart field `images` to `/api/analyze`. In dev, Vite proxies `/api` to the Express server. */
export async function analyzeWardrobe(items: WardrobeItem[], gender: string = 'any', userId: string = ''): Promise<WardrobeAnalysis> {
  if (isMockMode()) {
    const fits = await mockAnalyzeWardrobe(items.length)
    return { fits, taste: "Experimental Y2K Streetwear", addons: ["Chunky platform boots"], colorPalette: ["#1c1c1e", "#2c2c2e"] }
  }

  const fd = new FormData()
  fd.append('gender', gender)
  if (userId) fd.append('userId', userId)

  for (const item of items.slice(0, 5)) {
    fd.append('images', item.file)
  }

  const res = await fetch(`${apiBase()}/api/analyze`, {
    method: 'POST',
    body: fd,
  })

  const payload = (await res.json().catch(() => null)) as { error?: string; fits?: FitRecommendation[]; taste?: string; addons?: string[]; colorPalette?: [string, string] } | null

  if (!res.ok) {
    throw new Error(payload?.error ?? `Request failed (${res.status})`)
  }

  if (!payload?.fits?.length) {
    throw new Error('Invalid response from server')
  }

  return {
    fits: payload.fits,
    taste: payload.taste || 'A unique personal style.',
    addons: payload.addons || [],
    colorPalette: payload.colorPalette || ['#1c1c1e', '#2c2c2e']
  }
}
