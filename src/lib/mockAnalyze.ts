import type { FitRecommendation } from '../types'

/** Used when `VITE_USE_MOCK=true` (no API call). */
export async function mockAnalyzeWardrobe(
  imageCount: number,
): Promise<FitRecommendation[]> {
  await new Promise((r) => setTimeout(r, 1600))

  const scope =
    imageCount < 3
      ? 'upload a few more angles next time for sharper reads.'
      : 'your feed gave enough variety to mix these confidently.'

  return [
    {
      id: '1',
      title: 'coffee run core',
      vibe: 'lowkey main character',
      pieces: ['wide denim', 'cropped hoodie', 'chunky trainers'],
      note: `leans on your relaxed silhouettes — add a cap for instant off-duty. ${scope}`,
      accent: 'lime',
    },
    {
      id: '2',
      title: 'gallery opening fit',
      vibe: 'quiet luxury-ish',
      pieces: ['structured coat', 'straight trousers', 'minimal loafers'],
      note: 'pulls from your neutral layers; one statement earring would cook.',
      accent: 'hot',
    },
    {
      id: '3',
      title: 'night out rotation',
      vibe: 'downtown energy',
      pieces: ['sleek top', 'leather jacket', 'boots'],
      note: 'your darker pieces want to hang together — contrast with one light layer.',
      accent: 'ice',
    },
  ]
}
