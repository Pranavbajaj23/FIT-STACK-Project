import { useCallback, useId, useState, useEffect } from 'react'
import type { FitRecommendation, WardrobeItem, GeneratedFit, WardrobeAnalysis } from './types'
import { analyzeWardrobe } from './lib/analyzeWardrobe'
import { generateNewVibes } from './lib/generateNewVibes'
import VectorGrid from './components/VectorGrid'
import BottomNav from './components/BottomNav'
import HomePage from './components/pages/HomePage'
import SearchPage from './components/pages/SearchPage'
import ProfilePage from './components/pages/ProfilePage'
import DiscoverStylesPage from './components/pages/DiscoverStylesPage'
import AuthOverlay from './components/AuthOverlay'
import { load, save, K_AUTHED, K_NAME, K_EMAIL, K_HANDLE, K_GENDER, K_ID } from './lib/authStore'

type NavTab = 'home' | 'search' | 'analyse' | 'you' | 'discover'

function newId() { return crypto.randomUUID() }

const accentRing: Record<FitRecommendation['accent'], string> = {
  lime: 'ring-1 ring-inset ring-[#059669]/30',
  hot:  'ring-1 ring-inset ring-[#e11d48]/30',
  ice:  'ring-1 ring-inset ring-[#0284c7]/30',
}

const accentBadge: Record<FitRecommendation['accent'], string> = {
  lime: 'bg-[#059669]/10 text-[#059669] border-[#059669]/20',
  hot:  'bg-[#e11d48]/10 text-[#e11d48] border-[#e11d48]/20',
  ice:  'bg-[#0284c7]/10 text-[#0284c7] border-[#0284c7]/20',
}

// ─── Dark Mode Hook ───────────────────────────────────────────────────────────
function useDarkMode() {
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('theme') === 'dark'
  })
  useEffect(() => {
    const root = document.documentElement
    if (dark) { root.classList.add('dark'); localStorage.setItem('theme', 'dark') }
    else { root.classList.remove('dark'); localStorage.setItem('theme', 'light') }
  }, [dark])
  return [dark, setDark] as const
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  )
}

// ─── Analyse Tab ──────────────────────────────────────────────────────────────
function AnalyseTab({ dark }: { dark: boolean }) {
  const inputId = useId()
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<WardrobeAnalysis | null>(null)
  const [fits, setFits] = useState<FitRecommendation[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [resultTab, setResultTab] = useState<'existing' | 'new'>('existing')
  const [newFits, setNewFits] = useState<GeneratedFit[] | null>(null)
  const [loadingNewFits, setLoadingNewFits] = useState(false)
  const [savedFitIds, setSavedFitIds] = useState<Set<string>>(new Set())

  const text      = dark ? 'text-[#f0f0f5]'  : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]'  : 'text-[#6b7280]'
  const accent    = dark ? 'text-[#818cf8]'  : 'text-[#4f46e5]'
  const accentHov = dark ? 'hover:text-[#a5b4fc]' : 'hover:text-[#6366f1]'
  const surfaceBg = dark ? 'bg-[#1c1c26]'   : 'bg-white'
  const tabBarBg  = dark ? 'bg-[#1c1c26] border border-white/[0.08]' : 'bg-[#f3f4f6] border border-black/[0.06]'
  const tabActive = dark ? 'bg-[#2a2a38] text-[#f0f0f5]' : 'bg-white text-[#1a1a2e]'
  const tabInact  = dark ? `${textMuted} hover:text-[#f0f0f5]` : `${textMuted} hover:text-[#1a1a2e]`

  const genderLower = (load(K_GENDER) || '').toLowerCase()
  const searchSuffix = (genderLower === 'male' || genderLower === 'men') 
    ? ' for men' 
    : (genderLower === 'female' || genderLower === 'women') 
      ? ' for women' 
      : ''

  const addFiles = useCallback((fileList: FileList | null) => {
    if (!fileList?.length) return
    const next: WardrobeItem[] = []
    for (const file of fileList) {
      if (!file.type.startsWith('image/')) continue
      next.push({ id: newId(), file, previewUrl: URL.createObjectURL(file) })
    }
    setItems((prev) => [...prev, ...next])
    setFits(null); setAnalysis(null); setError(null)
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const t = prev.find((x) => x.id === id)
      if (t) URL.revokeObjectURL(t.previewUrl)
      return prev.filter((x) => x.id !== id)
    })
    setFits(null); setAnalysis(null)
  }, [])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); addFiles(e.dataTransfer.files)
  }, [addFiles])

  const analyze = async () => {
    if (items.length === 0) { setError('Please add at least one photo first.'); return }
    setLoading(true); setError(null)
    try {
      const g = load(K_GENDER) || 'any'
      const uid = load(K_ID)
      const result = await analyzeWardrobe(items, g, uid)
      setAnalysis(result); setFits(result.fits)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred. Please try again.')
    } finally { setLoading(false) }
  }

  const handleGenerateVibes = async () => {
    setLoadingNewFits(true)
    try {
      const g = load(K_GENDER) || 'any'
      setNewFits(await generateNewVibes(g)) 
    }
    catch (e) { console.error(e) }
    finally { setLoadingNewFits(false) }
  }

  const handleSaveFit = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      const API = import.meta.env.DEV ? 'http://localhost:8787' : ''
      const res = await fetch(`${API}/api/fits/${id}/save`, { method: 'POST' })
      if (res.ok) setSavedFitIds(prev => new Set([...prev, id]))
    } catch (err) {
      console.error('Failed to save fit', err)
    }
  }

  return (
    <div className="flex flex-col pb-8 pt-6">
      {/* ── Upload Section ─── */}
      <section className="mb-8" aria-labelledby="wardrobe-label">
        <div className="mb-4 flex items-end justify-between gap-4 px-1">
          <h2 id="wardrobe-label" className={`text-xl font-semibold ${text}`}>Your Pieces</h2>
          {items.length > 0 && (
            <span className={`text-sm font-medium ${textMuted}`}>
              {items.length} piece{items.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <label
          htmlFor={inputId}
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className={`
            apple-card group flex cursor-pointer flex-col items-center justify-center
            border-2 border-dashed px-6 py-12 text-center
            ${dark
              ? 'border-white/[0.12] bg-[#1c1c26] hover:border-[#818cf8]/40 hover:bg-[#1e1e30]'
              : 'border-[#d1d5db] bg-[#fafafa] hover:border-[#4f46e5]/40 hover:bg-[#f5f5ff]'}
          `}
        >
          <input id={inputId} type="file" accept="image/*" multiple className="sr-only"
            onChange={(e) => addFiles(e.target.files)} />
          <span className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full text-2xl transition-all duration-300 group-hover:scale-110 ${dark ? 'bg-[#2a2a38] text-[#818cf8]' : 'bg-[#ede9fe] text-[#4f46e5]'}`} aria-hidden>
            +
          </span>
          <span className={`font-medium text-[17px] ${text}`}>Drag images here, or tap to upload</span>
          <span className={`mt-1.5 text-sm ${textMuted}`}>JPEG · PNG · HEIC</span>
        </label>

        {items.length > 0 && (
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
            {items.map((item) => (
              <li key={item.id}
                className={`group/item relative aspect-square overflow-hidden rounded-2xl border transition-all duration-300 hover:scale-[1.03] ${dark ? 'border-white/[0.08] bg-[#1c1c26]' : 'border-black/[0.07] bg-[#f3f4f6]'}`}
                style={{ boxShadow: dark ? '0 2px 8px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.08)' }}
              >
                <img src={item.previewUrl} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover/item:opacity-100 pointer-events-none" />
                <button type="button" onClick={() => removeItem(item.id)}
                  className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-sm text-sm opacity-0 shadow-sm transition-all duration-300 group-hover/item:opacity-100 hover:bg-[#e11d48] hover:text-white ${dark ? 'bg-[#1c1c26]/80 text-[#f0f0f5]' : 'bg-white/90 text-[#1a1a2e]'}`}
                  aria-label="Remove image">×</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Analyze Button ─── */}
      <div className="mb-8">
        <button type="button" onClick={analyze} disabled={loading || items.length === 0}
          className="apple-button w-full text-[17px] py-4">
          {loading
            ? <span className="inline-flex items-center gap-2">
                <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden />
                Analysing...
              </span>
            : 'Analyse Wardrobe'}
        </button>
      </div>

      {/* ── Error ─── */}
      {error && (
        <p className="mb-6 rounded-2xl border border-[#e11d48]/20 bg-[#e11d48]/[0.07] px-5 py-4 text-[15px] font-medium text-[#e11d48]" role="alert">
          {error}
        </p>
      )}

      {/* ── Results ─── */}
      {fits && fits.length > 0 && analysis && (
        <section aria-label="Analysis results">
          {/* Aesthetic card */}
          <div className={`mb-8 apple-card p-7 ${surfaceBg}`}>
            {/* Label */}
            <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] mb-5 ${dark ? 'text-[#818cf8]' : 'text-[#4f46e5]'}`}>
              Your Aesthetic
            </p>

            {/* Decorative quote + editorial description */}
            <div className="relative pl-5">
              {/* Left accent bar */}
              <span
                className="absolute left-0 top-0 bottom-0 w-[3px] rounded-full"
                style={{ background: dark ? 'linear-gradient(180deg,#818cf8,#6366f1)' : 'linear-gradient(180deg,#4f46e5,#818cf8)' }}
                aria-hidden
              />
              <p
                className={`text-[19px] leading-[1.55] font-medium ${text}`}
                style={{ letterSpacing: '-0.01em' }}
              >
                {analysis.taste}
              </p>
            </div>
          </div>

          {/* Result tabs */}
          <div className={`mb-6 flex space-x-2 p-1.5 rounded-full w-fit ${tabBarBg}`}>
            {(['existing', 'new'] as const).map((tab) => (
              <button key={tab} type="button" onClick={() => setResultTab(tab)}
                className={`px-5 py-2 rounded-full font-medium text-[14px] transition-all duration-300 ${resultTab === tab ? `${tabActive} shadow-sm` : tabInact}`}>
                {tab === 'existing' ? 'Wardrobe Combos' : 'Discover New Fits'}
              </button>
            ))}
          </div>

          {resultTab === 'existing' ? (
            <ul className="flex flex-col gap-4">
              {fits.map((fit) => (
                <li key={fit.id} className={`apple-card p-6 ${surfaceBg} ${accentRing[fit.accent]}`}>
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className={`font-semibold text-[18px] ${text}`}>{fit.title}</h3>
                      <p className={`text-[14px] mt-0.5 ${textMuted}`}>{fit.vibe}</p>
                    </div>
                    <button 
                      onClick={(e) => handleSaveFit(fit.id, e)}
                      disabled={savedFitIds.has(fit.id)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors ${
                        savedFitIds.has(fit.id) 
                          ? 'bg-[#818cf8] border-[#818cf8] text-white opacity-90 cursor-default' 
                          : ('hover:bg-[#818cf8]/10 hover:border-[#818cf8]/50 ' + accentBadge[fit.accent])
                      }`}>
                      {savedFitIds.has(fit.id) ? 'Saved ♥' : 'Save Fit ♡'}
                    </button>
                  </div>
                  <ul className="mb-4 flex flex-col gap-1.5">
                    {fit.pieces.map((p) => (
                      <li key={p}>
                        <a href={`https://luxe.ajio.com/search/?text=${encodeURIComponent(p + searchSuffix)}`}
                          target="_blank" rel="noopener noreferrer"
                          className={`${accent} ${accentHov} hover:underline text-[15px] underline-offset-4 transition-colors duration-150`}>
                          {p} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className={`text-[15px] leading-relaxed ${dark ? 'text-[#d1d5db]' : 'text-[#374151]'}`}>{fit.note}</p>
                </li>
              ))}
            </ul>
          ) : newFits && newFits.length > 0 ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-2">
              {newFits.map((fit) => (
                <li key={fit.id} className={`apple-card group/fit ${surfaceBg}`}>
                  <div className={`aspect-[3/4] overflow-hidden ${dark ? 'bg-[#2a2a38]' : 'bg-[#f3f4f6]'}`}>
                    {fit.imageUrl
                      ? <img src={fit.imageUrl} alt={fit.title} className="w-full h-full object-cover transition-transform duration-700 group-hover/fit:scale-105" />
                      : <div className={`w-full h-full flex items-center justify-center ${textMuted}`}>Image generation failed</div>}
                  </div>
                  <div className="p-4">
                    <h3 className={`font-semibold text-[16px] mb-0.5 ${text}`}>{fit.title}</h3>
                    <p className={`text-[13px] ${textMuted}`}>{fit.vibe}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={`apple-card py-14 px-8 text-center ${surfaceBg} mt-2`}>
              <div className={`mb-5 mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[26px] ${dark ? 'bg-[#2a2a38]' : 'bg-[#ede9fe]'}`}>✨</div>
              <h3 className={`font-semibold text-[20px] mb-2 ${text}`}>Explore New Aesthetics</h3>
              <p className={`text-[15px] max-w-xs mx-auto mb-7 leading-relaxed ${textMuted}`}>
                Discover completely new looks, generated for your style profile.
              </p>
              <button type="button" onClick={handleGenerateVibes} disabled={loadingNewFits}
                className="apple-secondary-button mx-auto">
                {loadingNewFits
                  ? <span className="inline-flex items-center gap-2">
                      <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 mx-auto ${dark ? 'border-[#818cf8]/30 border-t-[#818cf8]' : 'border-[#4f46e5]/30 border-t-[#4f46e5]'}`} aria-hidden />
                      Generating...
                    </span>
                  : 'Generate Inspiration'}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

// ─── App Shell ────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useDarkMode()
  const [navTab, setNavTab] = useState<NavTab>('home')
  const [authed, setAuthed] = useState(() => load(K_AUTHED) === 'true' && !!load(K_ID))

  const handleAuth = (n: string, e: string, h: string, g: string, id: string) => {
    save(K_NAME, n); save(K_EMAIL, e); save(K_HANDLE, h); save(K_AUTHED, 'true')
    save(K_ID, id)
    if (g) save(K_GENDER, g)
    setAuthed(true)
  }

  // Track mouse for interactive dot grid
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`)
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`)
    }
    window.addEventListener('mousemove', handle)
    return () => window.removeEventListener('mousemove', handle)
  }, [])

  const bgRoot   = dark ? 'bg-[#0a0a0f]' : 'bg-white'
  const bgGrad   = dark
    ? 'linear-gradient(135deg, rgba(79,70,229,0.06) 0%, transparent 50%, rgba(2,132,199,0.04) 100%)'
    : 'linear-gradient(135deg, rgba(79,70,229,0.04) 0%, transparent 50%, rgba(2,132,199,0.03) 100%)'

  const pageTitle: Record<NavTab, string> = {
    home: 'STACK',
    search: 'SEARCH',
    analyse: 'ANALYSE',
    you: 'PROFILE',
    discover: 'EXPLORE',
  }

  return (
    <div className={`relative min-h-dvh transition-colors duration-300 ${bgRoot}`}>
      {/* Gradient overlay */}
      <div className="fixed inset-0 z-0 pointer-events-none" style={{ background: bgGrad }} aria-hidden />
      {/* Vector grid */}
      <VectorGrid />

      {/* Dark mode toggle */}
      <button
        type="button"
        onClick={() => setDark((d) => !d)}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        className={`fixed top-5 right-5 z-50 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
          dark
            ? 'bg-[#1c1c26] border border-white/10 text-[#9ca3af] hover:text-[#f0f0f5] hover:border-white/20 hover:bg-[#2a2a38]'
            : 'bg-white border border-black/[0.08] text-[#6b7280] hover:text-[#4f46e5] hover:border-[#4f46e5]/20 hover:bg-[#f5f5ff]'
        }`}
        style={{ boxShadow: dark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)' }}
      >
        {dark ? <SunIcon /> : <MoonIcon />}
      </button>

      {/* Page content */}
      <div className="relative z-10 mx-auto flex min-h-dvh flex-col max-w-xl px-5 pt-12 pb-24 sm:max-w-6xl sm:px-12 sm:pt-14">
        {/* Page header */}
        <header className="mb-10 text-center select-none animate-fade-up">
          <h1 className="font-mono text-3xl sm:text-4xl font-black tracking-[0.25em] flex items-center justify-center gap-1">
            <span className={dark ? 'text-white' : 'text-slate-900'}>FIT</span>
            <span className="text-gradient">{pageTitle[navTab]}</span>
          </h1>
          <div className="mt-3 flex justify-center">
            <div className={`h-[1px] w-12 rounded-full ${dark ? 'bg-white/15' : 'bg-black/10'}`} />
          </div>
        </header>

        {/* Routed pages */}
        {navTab === 'home'     && <HomePage    dark={dark} onDiscoverStyles={() => setNavTab('discover')} />}
        {navTab === 'search'   && <SearchPage  dark={dark} />}
        {navTab === 'analyse'  && <AnalyseTab  dark={dark} />}
        {navTab === 'you'      && <ProfilePage dark={dark} onSignOut={() => setAuthed(false)} />}
        {navTab === 'discover' && <DiscoverStylesPage dark={dark} onBack={() => setNavTab('home')} />}
      </div>

      {/* Bottom navigation */}
      <BottomNav active={navTab} onChange={setNavTab} dark={dark} />
      
      {/* App Blur Overlay if not authed */}
      {!authed && (
        <div className="fixed inset-0 z-40 backdrop-blur-md bg-black/10 dark:bg-white-[0.02]" aria-hidden />
      )}

      {/* Auth Modal Overlay */}
      {!authed && (
        <AuthOverlay dark={dark} onAuth={handleAuth} />
      )}
    </div>
  )
}
