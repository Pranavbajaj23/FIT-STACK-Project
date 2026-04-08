import { useState, useEffect, useRef, useCallback } from 'react'
import { searchFashion, type SearchResultItem } from '../../lib/searchFashion'
import { load, K_GENDER } from '../../lib/authStore'

interface Props { dark: boolean }

const QUICK_TAGS = [
  'Minimalist', 'Streetwear', 'Business Casual', 'Y2K',
  'Dark Academia', 'Old Money', 'Clean Girl', 'Techwear',
  'Coastal Grandma', 'Quiet Luxury',
]

const CATEGORY_EMOJI: Record<string, string> = {
  Tops: '👕', Bottoms: '👖', Dresses: '👗', Outerwear: '🧥',
  Footwear: '👟', Accessories: '💍', Bags: '👜',
}

function AjioIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
    </svg>
  )
}

function SearchSpinner({ dark }: { dark: boolean }) {
  return (
    <span
      className="inline-block h-5 w-5 animate-spin rounded-full border-2"
      style={{
        borderColor: dark ? 'rgba(129,140,248,0.2)' : 'rgba(79,70,229,0.15)',
        borderTopColor: dark ? '#818cf8' : '#4f46e5',
      }}
      aria-hidden
    />
  )
}

export default function SearchPage({ dark }: Props) {
  const [query, setQuery]         = useState('')
  const [results, setResults]     = useState<SearchResultItem[] | null>(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [lastQuery, setLastQuery] = useState('')
  const debounceRef               = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputRef                  = useRef<HTMLInputElement>(null)

  const text      = dark ? 'text-[#f0f0f5]'  : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]'  : 'text-[#6b7280]'
  const accent    = dark ? '#818cf8' : '#4f46e5'
  const cardBg    = dark ? 'bg-[#1c1c26] border-white/[0.08]' : 'bg-white border-black/[0.07]'
  const inputBg   = dark
    ? 'bg-[#1c1c26] border-white/[0.08] text-[#f0f0f5] placeholder:text-[#6b7280]'
    : 'bg-[#f3f4f6] border-black/[0.06] text-[#1a1a2e] placeholder:text-[#9ca3af]'

  const genderLower = (load(K_GENDER) || '').toLowerCase()
  const searchSuffix = (genderLower === 'male' || genderLower === 'men') 
    ? ' for men' 
    : (genderLower === 'female' || genderLower === 'women') 
      ? ' for women' 
      : ''

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim()
    if (!trimmed || trimmed === lastQuery) return
    setLoading(true)
    setError(null)
    setLastQuery(trimmed)
    try {
      const g = load(K_GENDER) || 'any'
      const items = await searchFashion(trimmed, g)
      setResults(items)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed. Please try again.')
      setResults(null)
    } finally {
      setLoading(false)
    }
  }, [lastQuery])

  // Debounce as user types (600ms)
  useEffect(() => {
    if (!query.trim()) { setResults(null); setError(null); setLastQuery(''); return }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => runSearch(query), 600)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query, runSearch])

  const handleTagClick = (tag: string) => {
    setQuery(tag)
    inputRef.current?.focus()
    runSearch(tag)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      runSearch(query)
    }
  }

  return (
    <div className="flex flex-col pb-8 pt-6">

      {/* Search input */}
      <div className="relative mb-6">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: loading ? accent : (dark ? '#6b7280' : '#9ca3af') }}>
          {loading
            ? <SearchSpinner dark={dark} />
            : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>
            )}
        </span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search styles, aesthetics, pieces…"
          autoComplete="off"
          className={`w-full rounded-2xl border py-3.5 pl-11 pr-10 text-[16px] outline-none transition-all duration-200 focus:ring-2 ${inputBg}`}
          style={{
            boxShadow: dark
              ? '0 1px 3px rgba(0,0,0,0.3)'
              : '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.06)',
            // @ts-ignore
            '--tw-ring-color': dark ? 'rgba(129,140,248,0.25)' : 'rgba(79,70,229,0.2)',
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setResults(null); setError(null); setLastQuery('') }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-150"
            style={{ color: dark ? '#6b7280' : '#9ca3af' }}
            aria-label="Clear search"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Quick tags */}
      {!results && !loading && (
        <div className="mb-8">
          <p className={`text-[12px] font-semibold uppercase tracking-[0.1em] mb-3 ${textMuted}`}>
            Browse aesthetics
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(tag)}
                className="rounded-full border px-4 py-2 text-[14px] font-medium transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                style={{
                  background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                  borderColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                  color: dark ? '#9ca3af' : '#6b7280',
                  boxShadow: dark
                    ? '0 1px 2px rgba(0,0,0,0.2)'
                    : '0 1px 2px rgba(0,0,0,0.04)',
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mb-6 rounded-2xl border border-[#e11d48]/20 bg-[#e11d48]/[0.07] px-5 py-4 text-[15px] font-medium text-[#e11d48]" role="alert">
          {error}
        </p>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className={`apple-card h-[90px] animate-pulse border ${cardBg}`}
              style={{ opacity: 1 - i * 0.15 }}
            />
          ))}
          <p className={`text-center text-[14px] mt-2 ${textMuted}`}>
            Searching for <em>"{query}"</em>…
          </p>
        </div>
      )}

      {/* Results */}
      {results && !loading && (
        <div>
          <div className="mb-4 flex items-center justify-between px-1">
            <p className={`text-[12px] font-semibold uppercase tracking-[0.1em] ${textMuted}`}>
              {results.length} result{results.length !== 1 ? 's' : ''} for
              <span className={` ml-1.5 font-bold`} style={{ color: accent }}>"{lastQuery}"</span>
            </p>
            <button
              type="button"
              onClick={() => { setQuery(''); setResults(null); setLastQuery('') }}
              className={`text-[12px] font-medium transition-colors duration-150 ${textMuted}`}
              style={{ color: dark ? '#6b7280' : '#9ca3af' }}
            >
              Clear
            </button>
          </div>

          <ul className="flex flex-col gap-3">
            {results.map((item) => (
              <li key={item.id}>
                <a
                  href={`https://luxe.ajio.com/search/?text=${encodeURIComponent(item.searchKeyword + searchSuffix)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`apple-card group flex items-center gap-4 p-4 border ${cardBg} no-underline block`}
                >
                  {/* Category emoji chip */}
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl"
                    style={{
                      background: dark ? 'rgba(129,140,248,0.12)' : 'rgba(79,70,229,0.08)',
                    }}
                  >
                    {CATEGORY_EMOJI[item.category] ?? '🛍️'}
                  </span>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <p className={`font-semibold text-[15px] leading-snug truncate ${text}`}>
                        {item.name}
                      </p>
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium shrink-0"
                        style={{
                          background: dark ? 'rgba(129,140,248,0.12)' : 'rgba(79,70,229,0.08)',
                          color: accent,
                        }}
                      >
                        {item.vibe}
                      </span>
                    </div>
                    <p className={`text-[13px] leading-snug ${textMuted}`}>{item.description}</p>
                  </div>

                  {/* Arrow */}
                  <span
                    className="shrink-0 opacity-40 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: accent }}
                  >
                    <AjioIcon />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Empty state when no query */}
      {!query && !results && !loading && (
        <div className="mt-10 text-center">
          <div className="mb-3 text-4xl">✦</div>
          <p className={`text-[15px] font-medium mb-1 ${text}`}>Search anything fashion</p>
          <p className={`text-[13px] ${textMuted}`}>
            Try an aesthetic, a piece, or a style — powered by AI
          </p>
        </div>
      )}

    </div>
  )
}
