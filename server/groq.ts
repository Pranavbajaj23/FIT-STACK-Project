import { randomUUID } from 'node:crypto'
import type { FitRecommendation, WardrobeAnalysis } from '../src/types.ts'

/** Memory-uploaded image from multer */
export type UploadedImage = {
  buffer: Buffer
  mimetype: string
}

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const VISION_MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct'
const MAX_IMAGES = 5

const JSON_INSTRUCTION = (gender: string) => `You are a fashion stylist. The user uploaded photos of their actual wardrobe and outfits. The user's gender identity/expression is: "${gender}". Ensure all your assessments and keyword recommendations strictly suit this gender's styling and clothing context!
Study the images: colours, silhouettes, formality, recurring pieces, gaps.
Determine their overarching fashion "taste" (a 1-2 sentence description of their core aesthetic).
Based strictly on their taste, suggest exactly 3 highly searchable fashion "addons" (keywords for Luxe Ajio) that they don't seem to have but would elevate their wardrobe.
Also, define a "colorPalette" array of exactly 2 hex codes (e.g. ["#ff0055", "#00eeff"]) that perfectly encapsulates the specific aesthetic vibe of their clothing style. Use vibrant and highly contrasting colors so the linear gradient visibly glows!
Also, suggest exactly 3 outfit ideas that reuse what they already show or stay consistent with their style. For the "pieces" arrays and "addons" array, provide broad, simple fashion item keywords that would yield great results on Luxe Ajio (e.g., "oversized hoodie", "denim jacket", "chunky sneakers"). DO NOT make them hyper-specific (e.g. avoid "Distressed knee light blue slim jeans", just use "distressed jeans"). Broad search keywords map much better to real retail stores.

Respond with ONLY valid JSON (no markdown) in this exact shape:
{"taste":"string","addons":["keyword","keyword","keyword"],"colorPalette":["#hex","#hex"],"fits":[{"title":"string","vibe":"short mood label","pieces":["keyword","keyword","keyword"],"note":"one concrete styling sentence","accent":"lime"}]}

Rules:
- "accent" must be one of: "lime", "hot", "ice" (lime=casual/day energy, hot=bold/night, ice=clean/minimal).
- "title" and "vibe": lowercase, gen-z friendly, not corporate.
- "pieces" and "addons": highly searchable fashion keywords.
- Keep "note" under 220 characters.`

function fileToDataUrl(file: UploadedImage): string {
  const b64 = file.buffer.toString('base64')
  const mime = file.mimetype || 'image/jpeg'
  return `data:${mime};base64,${b64}`
}

function isAccent(s: string): s is FitRecommendation['accent'] {
  return s === 'lime' || s === 'hot' || s === 'ice'
}

function parseFitsJson(content: string): WardrobeAnalysis {
  let trimmed = content.trim()
  if (trimmed.startsWith('```')) {
    trimmed = trimmed.replace(/^```[a-z]*\s*/i, '').replace(/\s*```$/i, '').trim()
  }
  let json: any = {}
  try {
    json = JSON.parse(trimmed)
  } catch (e: any) {
    throw new Error('Failed to parse JSON from AI: ' + trimmed.substring(0, 50))
  }
  if (!json || typeof json !== 'object' || !Array.isArray(json.fits)) {
    throw new Error('Model returned JSON without a "fits" array')
  }
  
  const taste = typeof json.taste === 'string' ? json.taste : 'A unique personal style.'
  const addons = Array.isArray(json.addons) ? json.addons.filter((s: unknown): s is string => typeof s === 'string') : []
  
  const colorPalette = Array.isArray((json as any).colorPalette) && (json as any).colorPalette.length >= 2 
    ? [String((json as any).colorPalette[0]), String((json as any).colorPalette[1])] as [string, string]
    : ['#1c1c1e', '#2c2c2e'] as [string, string]

  const out: FitRecommendation[] = []
  for (const row of json.fits) {
    if (!row || typeof row !== 'object') continue
    const r = row as Record<string, unknown>
    const title = typeof r.title === 'string' ? r.title : 'untitled fit'
    const vibe = typeof r.vibe === 'string' ? r.vibe : ''
    const note = typeof r.note === 'string' ? r.note : ''
    const pieces = Array.isArray(r.pieces)
      ? r.pieces.filter((p): p is string => typeof p === 'string')
      : []
    const accent = typeof r.accent === 'string' && isAccent(r.accent) ? r.accent : 'lime'
    out.push({
      id: randomUUID(),
      title,
      vibe,
      pieces: pieces.length ? pieces : ['see note'],
      note,
      accent,
    })
  }
  if (out.length === 0) throw new Error('No fits in model response')
  return { fits: out, taste, addons, colorPalette }
}

export async function analyzeImagesWithGroq(
  files: UploadedImage[],
  apiKey: string,
  gender: string
): Promise<WardrobeAnalysis> {
  const batch = files.slice(0, MAX_IMAGES)
  const content: Array<
    | { type: 'text'; text: string }
    | { type: 'image_url'; image_url: { url: string } }
  > = [{ type: 'text', text: JSON_INSTRUCTION(gender) }]

  for (const file of batch) {
    const url = fileToDataUrl(file)
    content.push({ type: 'image_url', image_url: { url } })
  }

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: VISION_MODEL,
      messages: [{ role: 'user', content }],
      temperature: 0.65,
      max_completion_tokens: 2048,
      response_format: { type: 'json_object' },
    }),
  })

  const raw = (await res.json()) as {
    error?: { message?: string }
    choices?: Array<{ message?: { content?: string } }>
  }

  if (!res.ok) {
    const msg = raw.error?.message ?? res.statusText
    throw new Error(msg || `Groq request failed (${res.status})`)
  }

  const text = raw.choices?.[0]?.message?.content
  if (!text) throw new Error('Empty response from Groq')

  return parseFitsJson(text)
}
