import { existsSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import multer from 'multer'
import { analyzeImagesWithGroq } from './groq.ts'
import { searchFashionWithGroq } from './search.ts'
import { db, initDb, UPLOADS_DIR } from './db.ts'
import { randomUUID } from 'node:crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = join(__dirname, '..', 'dist')
const HAS_CLIENT = existsSync(join(DIST, 'index.html'))

// Initialize SQLite Database
initDb()

const PORT = Number(process.env.PORT) || 8787

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
})

const app = express()
app.use(cors({ origin: true }))
app.use(express.json({ limit: '1mb' }))

// Serve static uploads
app.use('/uploads', express.static(UPLOADS_DIR))

function getGroqKey(): string | undefined {
  return process.env.GROQ_API_KEY?.trim()
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, groq: Boolean(getGroqKey()) })
})

// === AUTHENTICATION ROUTES === //
app.post('/api/auth/signup', (req, res) => {
  const { name, email, handle, gender } = req.body
  if (!email || !name) {
    res.status(400).json({ error: 'Name and email required' })
    return
  }

  const id = randomUUID()
  try {
    const stmt = db.prepare('INSERT INTO users (id, email, name, handle, gender) VALUES (?, ?, ?, ?, ?)')
    stmt.run(id, email, name, handle || ('@' + name.replace(/\s+/g, '').toLowerCase()), gender || 'Other')
    res.json({ id, name, email, handle, gender })
  } catch (e: any) {
    if (e.message.includes('UNIQUE constraint failed')) {
      res.status(400).json({ error: 'Email or handle already in use' })
    } else {
      res.status(500).json({ error: 'Failed to create account' })
    }
  }
})

app.post('/api/auth/login', (req, res) => {
  const { email } = req.body
  if (!email) {
    res.status(400).json({ error: 'Email required' })
    return
  }
  const stmt = db.prepare('SELECT id, name, email, handle, gender, photo_url FROM users WHERE email = ?')
  const user = stmt.get(email)
  if (!user) {
    res.status(404).json({ error: 'Account not found' })
    return
  }
  res.json(user)
})
// ========================== //

app.post('/api/analyze', upload.array('images', 5), async (req, res) => {
  const key = getGroqKey()
  if (!key) {
    res.status(503).json({ error: 'GROQ_API_KEY is not set on the server' })
    return
  }

  const files = req.files as Express.Multer.File[] | undefined
  const gender = req.body?.gender || 'any'
  const userId = req.body?.userId

  if (!files?.length) {
    res.status(400).json({ error: 'No images uploaded (use field name "images")' })
    return
  }

  const images = files.filter((f) => f.mimetype.startsWith('image/'))
  if (!images.length) {
    res.status(400).json({ error: 'Files must be images' })
    return
  }

  // 1. Physically save the files to static uploads directory
  const savedImages = images.map(f => {
      const ext = f.mimetype.split('/')[1] || 'jpeg'
      const fname = `${randomUUID()}.${ext}`
      const p = join(UPLOADS_DIR, fname)
      writeFileSync(p, f.buffer)
      return { url: `http://localhost:8787/uploads/${fname}` }  // Return absolute or relative depending on setup
  })

  // 2. Add them to database if user is logged in
  if (userId) {
      const stmt = db.prepare('INSERT INTO wardrobe_pieces (id, user_id, image_url) VALUES (?, ?, ?)')
      for (const img of savedImages) {
          stmt.run(randomUUID(), userId, img.url)
      }
  }

  try {
    const analysis = await analyzeImagesWithGroq(images, key, gender)

    // 3. Save the actual analysis text and fits
    if (userId) {
        const analysisId = randomUUID()
        db.prepare('INSERT INTO analyses (id, user_id, taste, addons, color_palette) VALUES (?, ?, ?, ?, ?)')
          .run(analysisId, userId, analysis.taste, JSON.stringify(analysis.addons), JSON.stringify(analysis.colorPalette))

        const fitStmt = db.prepare('INSERT INTO fits (id, analysis_id, title, vibe, pieces, note, accent) VALUES (?, ?, ?, ?, ?, ?, ?)')
        for (const fit of analysis.fits) {
            const fitId = randomUUID()
            fit.id = fitId
            fitStmt.run(fitId, analysisId, fit.title, fit.vibe, JSON.stringify(fit.pieces), fit.note, fit.accent)
        }
    }

    res.json(analysis)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Analysis failed'
    res.status(500).json({ error: msg })
  }
})

app.get('/api/profile/fits/:userId', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT f.id, f.title, f.vibe, f.pieces, f.note, f.accent, f.created_at, a.taste, a.addons
      FROM fits f
      JOIN analyses a ON f.analysis_id = a.id
      WHERE a.user_id = ? AND f.is_saved = 1
      ORDER BY f.created_at DESC
    `)
    const rows = stmt.all(req.params.userId)
    const fits = rows.map((r: any) => ({
       ...r,
       pieces: JSON.parse(r.pieces || '[]'),
       addons: JSON.parse(r.addons || '[]')
    }))
    res.json(fits)
  } catch (e: any) {
    res.status(500).json({ error: 'Failed to fetch fits' })
  }
})

app.post('/api/fits/:fitId/save', (req, res) => {
  try {
    const stmt = db.prepare('UPDATE fits SET is_saved = 1 WHERE id = ?')
    const result = stmt.run(req.params.fitId)
    if (result.changes === 0) {
      res.status(404).json({ error: 'Fit not found' })
      return
    }
    res.json({ success: true })
  } catch (e: any) {
    res.status(500).json({ error: 'Failed to save fit' })
  }
})

app.post('/api/search', async (req, res) => {
  const key = getGroqKey()
  if (!key) {
    res.status(503).json({ error: 'GROQ_API_KEY is not set on the server' })
    return
  }

  const { query, gender } = req.body as { query?: string, gender?: string }
  if (!query?.trim()) {
    res.status(400).json({ error: 'query is required' })
    return
  }

  try {
    const items = await searchFashionWithGroq(query.trim(), key, gender || 'any')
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

