import { useState } from 'react'

interface Props {
  dark: boolean
  onAuth: (name: string, email: string, handle: string, gender: string, id: string) => void
}

export default function AuthOverlay({ dark, onAuth }: Props) {
  const [mode, setMode]       = useState<'signup' | 'login'>('signup')
  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [handle, setHandle]   = useState('')
  const [gender, setGender]   = useState('')
  const [error, setError]     = useState('')

  const text      = dark ? 'text-[#f0f0f5]'  : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]'  : 'text-[#6b7280]'
  const accent    = dark ? '#818cf8' : '#4f46e5'
  
  // High-fidelity glassmorphism for the card
  const cardBg    = dark 
    ? 'bg-[#1c1c26]/60 border-white/[0.12] backdrop-blur-2xl backdrop-saturate-150' 
    : 'bg-white/70 border-black/[0.08] backdrop-blur-2xl backdrop-saturate-150'
  
  const inputCls  = `w-full rounded-2xl border px-4 py-3.5 text-[16px] outline-none transition-all duration-200 ${
    dark
      ? 'bg-[#2a2a38]/80 border-white/[0.08] text-[#f0f0f5] placeholder:text-[#6b7280] focus:border-[#818cf8]/50 focus:bg-[#2a2a38]'
      : 'bg-white/60 border-black/[0.06] text-[#1a1a2e] placeholder:text-[#9ca3af] focus:border-[#4f46e5]/30 focus:bg-white'
  }`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const API = import.meta.env.DEV ? 'http://localhost:8787' : ''

    if (mode === 'login') {
      try {
        const res = await fetch(`${API}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim().toLowerCase() })
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || 'Failed to login.')
          return
        }
        onAuth(data.name, data.email, data.handle, data.gender, data.id)
      } catch (err) {
        setError('Network error during login.')
      }
      return
    }

    if (!name.trim())  { setError('Please enter your name.'); return }
    if (!email.trim()) { setError('Please enter your email.'); return }
    if (!email.includes('@')) { setError('Please enter a valid email address.'); return }

    const h = handle.trim()
      ? (handle.trim().startsWith('@') ? handle.trim() : '@' + handle.trim())
      : '@' + name.trim().toLowerCase().replace(/\s+/g, '')

    try {
      const res = await fetch(`${API}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), handle: h, gender })
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to sign up.')
        return
      }
      onAuth(data.name, data.email, data.handle, data.gender, data.id)
    } catch (err) {
      setError('Network error during signup.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 animate-in fade-in duration-500" 
         style={{ background: dark ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.2)' }}>
      
      {/* Container wrapper for blur underneath */}
      <div className="absolute inset-0 backdrop-blur-md pointer-events-none" />

      {/* Auth Card */}
      <div 
        className={`relative z-10 w-full max-w-[400px] rounded-3xl border p-8 shadow-2xl ${cardBg}`}
        style={{
          boxShadow: dark 
            ? '0 25px 50px -12px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)' 
            : '0 25px 50px -12px rgba(79,70,229,0.15), 0 0 0 1px rgba(0,0,0,0.02)'
        }}
      >
        {/* Hero */}
        <div className="mb-7 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-3xl shadow-lg"
            style={{
              background: dark
                ? 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)'
                : 'linear-gradient(135deg, #ede9fe 0%, #c7d2fe 100%)',
              boxShadow: dark ? '0 8px 32px rgba(79,70,229,0.35)' : '0 8px 24px rgba(79,70,229,0.25)',
            }}>
            ✨
          </div>
          <h2 className={`text-2xl font-semibold mb-2 ${text}`}>
            {mode === 'signup' ? 'Create profile' : 'Welcome back'}
          </h2>
          <p className={`text-[14px] leading-relaxed mx-auto max-w-[260px] ${textMuted}`}>
            {mode === 'signup'
              ? 'Join to save your styles, track your pieces, and get AI fits.'
              : 'Sign in to access your saved profile and wardrobe.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mb-6" noValidate>
          <div className="flex flex-col gap-3.5">
            {mode === 'signup' && (
              <div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  autoComplete="name"
                  className={inputCls}
                />
              </div>
            )}

            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                autoComplete="email"
                className={inputCls}
              />
            </div>

            {mode === 'signup' && (
              <div className="flex gap-3">
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="Handle (optional)"
                  autoComplete="off"
                  className={`${inputCls} flex-1 min-w-0`}
                />
                
                <input
                  type="text"
                  list="gender-options"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  placeholder="Gender"
                  autoComplete="off"
                  className={`${inputCls} w-32 shrink-0`}
                  aria-label="Gender"
                />
                <datalist id="gender-options">
                  <option value="Male" />
                  <option value="Female" />
                  <option value="Non-binary" />
                  <option value="Other" />
                </datalist>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-[#e11d48]/20 bg-[#e11d48]/10 px-4 py-3 text-[14px] font-medium text-[#e11d48] backdrop-blur-sm">
                {error}
              </p>
            )}

            <button type="submit" className="apple-button w-full py-3.5 text-[16px] mt-2 shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">
              {mode === 'signup' ? 'Create Profile' : 'Sign In'}
            </button>
          </div>
        </form>

        {/* Toggle mode */}
        <p className={`text-center text-[14px] ${textMuted}`}>
          {mode === 'signup' ? 'Already have a profile? ' : "Don't have a profile? "}
          <button
            type="button"
            onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError('') }}
            className="font-semibold transition-opacity duration-150 hover:opacity-70"
            style={{ color: accent }}
          >
            {mode === 'signup' ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  )
}
