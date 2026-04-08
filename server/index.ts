import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import multer from 'multer'
import { analyzeImagesWithGroq } from './groq.ts'
import { searchFashionWithGroq } from './search.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = join(__dirname, '..', 'dist')
const HAS_CLIENT = existsSync(join(DIST, 'index.html'))

const PORT = Number(process.env.PORT) || 8787

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
})

const app = express()
app.use(cors({ origin: true }))
app.use(express.json({ limit: '1mb' }))

function getGroqKey(): string | undefined {
  return process.env.GROQ_API_KEY?.trim()
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, groq: Boolean(getGroqKey()) })
})

app.post('/api/analyze', upload.array('images', 5), async (req, res) => {
  const key = getGroqKey()
  if (!key) {
    res.status(503).json({ error: 'GROQ_API_KEY is not set on the server' })
    return
  }

  const files = req.files as Express.Multer.File[] | undefined
  if (!files?.length) {
    res.status(400).json({ error: 'No images uploaded (use field name "images")' })
    return
  }

  const images = files.filter((f) => f.mimetype.startsWith('image/'))
  if (!images.length) {
    res.status(400).json({ error: 'Files must be images' })
    return
  }

  try {
    const analysis = await analyzeImagesWithGroq(images, key)
    res.json(analysis)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Analysis failed'
    res.status(500).json({ error: msg })
  }
})

app.post('/api/search', async (req, res) => {
  const key = getGroqKey()
  if (!key) {
    res.status(503).json({ error: 'GROQ_API_KEY is not set on the server' })
    return
  }

  const { query } = req.body as { query?: string }
  if (!query?.trim()) {
    res.status(400).json({ error: 'query is required' })
    return
  }

  try {
    const items = await searchFashionWithGroq(query.trim(), key)
    res.json({ items })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Search failed'
    res.status(500).json({ error: msg })
  }
})

app.post('/api/generate-image', async (req, res) => {
  const { prompt } = req.body
  if (!prompt) {
    res.status(400).json({ error: 'Prompt is required' })
    return
  }

  const openaiKey = process.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY
  if (!openaiKey) {
    res.status(503).json({ error: 'OpenAI API key is missing on the server' })
    return
  }

  try {
    const imageRes = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024"
      })
    })

    if (!imageRes.ok) {
      throw new Error(await imageRes.text())
    }
    const imgData = await imageRes.json()
    res.json({ url: imgData.data[0].url })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'OpenAI request failed'
    res.status(500).json({ error: msg })
  }
})

if (HAS_CLIENT) {
  app.use(
    express.static(DIST, {
      fallthrough: true,
      index: 'index.html',
    }),
  )
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    if (req.path.startsWith('/api')) return next()
    res.sendFile(join(DIST, 'index.html'), (err) => (err ? next(err) : undefined))
  })
}

app.listen(PORT, () => {
  console.log(`[app] http://localhost:${PORT}`)
  if (!HAS_CLIENT) {
    console.warn('[app] dist/ missing — run npm run build for one-URL UI, or use npm run dev')
  }
})
