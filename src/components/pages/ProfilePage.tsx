import { useState, useRef, useId, useEffect } from 'react'
import { load, save, remove, K_PHOTO, K_NAME, K_EMAIL, K_HANDLE, K_AUTHED, K_GENDER, K_ID } from '../../lib/authStore'

interface Props { 
  dark: boolean
  onSignOut: () => void
}

function CameraIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
      <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
    </svg>
  )
}

export default function ProfilePage({ dark, onSignOut }: Props) {
  const fileInputId  = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name,           setName]           = useState(() => load(K_NAME, 'Your Name'))
  const [email]                             = useState(() => load(K_EMAIL, ''))
  const [handle,         setHandle]         = useState(() => load(K_HANDLE, '@fitstack'))
  const [gender,         setGender]         = useState(() => load(K_GENDER, ''))
  const [photo,          setPhoto]          = useState<string | null>(() => load(K_PHOTO) || null)
  const [uploading,      setUploading]      = useState(false)
  const [editingName,    setEditingName]    = useState(false)
  const [editingHandle,  setEditingHandle]  = useState(false)
  const [editingGender,  setEditingGender]  = useState(false)

  const [pastFits,       setPastFits]       = useState<any[]>([])
  const [loadingFits,    setLoadingFits]    = useState(true)

  useEffect(() => {
    const fetchFits = async () => {
      const id = load(K_ID)
      if (!id) return setLoadingFits(false)
      try {
        const API = import.meta.env.DEV ? 'http://localhost:8787' : ''
        const res = await fetch(`${API}/api/profile/fits/${id}`)
        if (res.ok) setPastFits(await res.json())
      } catch (e) {
        console.error(e)
      } finally {
        setLoadingFits(false)
      }
    }
    fetchFits()
  }, [])

  const text      = dark ? 'text-[#f0f0f5]'  : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]'  : 'text-[#6b7280]'
  const accent    = dark ? '#818cf8' : '#4f46e5'
  const cardBg    = dark ? 'bg-[#1c1c26] border-white/[0.08]' : 'bg-white border-black/[0.07]'
  const divider   = dark ? 'border-white/[0.06]' : 'border-black/[0.05]'
  const accentCard = dark ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'

  const inputCls  = `rounded-xl border px-3 py-1.5 text-[15px] font-medium outline-none transition-all duration-150 ${
    dark
      ? 'bg-[#2a2a38] border-white/[0.1] text-[#f0f0f5] focus:border-[#818cf8]/60'
      : 'bg-[#f5f5ff] border-[#4f46e5]/20 text-[#1a1a2e] focus:border-[#4f46e5]/40'
  }`

  const genderLower = (gender || '').toLowerCase()
  const searchSuffix = (genderLower === 'male' || genderLower === 'men') 
    ? ' for men' 
    : (genderLower === 'female' || genderLower === 'women') 
      ? ' for women' 
      : ''

  const menuItems = [{ icon: '🎨', label: 'My Style Profile' }, { icon: '🛍️', label: 'Saved Looks' }, { icon: '🔔', label: 'Notifications' }, { icon: '⚙️', label: 'Settings' }]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file?.type.startsWith('image/')) return
    setUploading(true)
    const reader = new FileReader()
    reader.onload = (ev) => {
      const url = ev.target?.result as string
      setPhoto(url)
      save(K_PHOTO, url)
      setUploading(false)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const removePhoto = () => { setPhoto(null); remove(K_PHOTO) }

  const commitName = (val: string) => {
    const v = val.trim() || 'Your Name'
    setName(v); save(K_NAME, v)
    setEditingName(false)
  }
  
  const commitHandle = (val: string) => {
    let v = val.trim()
    if (v && !v.startsWith('@')) v = '@' + v
    v = v || '@fitstack'
    setHandle(v); save(K_HANDLE, v)
    setEditingHandle(false)
  }

  const commitGender = (val: string) => {
    setGender(val); save(K_GENDER, val)
    setEditingGender(false)
  }

  const handleSignOut = () => {
    remove(K_AUTHED)
    onSignOut()
  }

  return (
    <div className="flex flex-col pb-8 pt-4">

      {/* Avatar + name */}
      <div className="mb-8 flex flex-col items-center text-center">
        {/* Avatar */}
        <div className="relative mb-5 group/avatar">
          <input ref={fileInputRef} id={fileInputId} type="file" accept="image/*"
            className="sr-only" aria-label="Upload profile photo" onChange={handleFileChange} />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Change profile photo"
            className="relative h-24 w-24 rounded-full overflow-hidden transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
            style={{
              boxShadow: dark
                ? '0 0 0 3px rgba(129,140,248,0.4), 0 8px 24px rgba(79,70,229,0.3)'
                : '0 0 0 3px rgba(79,70,229,0.2), 0 8px 20px rgba(79,70,229,0.15)',
            }}
          >
            {photo ? (
              <img src={photo} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-4xl"
                style={{ background: dark ? 'linear-gradient(135deg,#4f46e5,#818cf8)' : 'linear-gradient(135deg,#ede9fe,#c7d2fe)' }}>
                {uploading
                  ? <span className="inline-block h-7 w-7 animate-spin rounded-full border-[3px]"
                      style={{ borderColor: dark ? 'rgba(255,255,255,0.2)' : 'rgba(79,70,229,0.2)', borderTopColor: dark ? 'white' : '#4f46e5' }} />
                  : '👤'}
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 rounded-full"
              style={{ background: 'rgba(0,0,0,0.45)' }} aria-hidden>
              <span className="text-white"><CameraIcon /></span>
            </div>
          </button>

          {photo && (
            <button type="button" onClick={removePhoto} aria-label="Remove photo"
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-all duration-200 hover:scale-110 active:scale-95"
              style={{
                background: dark ? '#2a2a38' : '#ffffff',
                border: dark ? '1.5px solid rgba(255,255,255,0.1)' : '1.5px solid rgba(0,0,0,0.08)',
                color: dark ? '#9ca3af' : '#6b7280',
                boxShadow: dark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.1)',
              }}>
              <TrashIcon />
            </button>
          )}
        </div>

        {/* Editable name */}
        <div className="flex items-center gap-2 mb-1">
          {editingName ? (
            <input autoFocus className={`text-xl font-semibold text-center w-44 ${inputCls}`}
              defaultValue={name}
              onBlur={(e) => commitName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName((e.target as HTMLInputElement).value)
                if (e.key === 'Escape') setEditingName(false)
              }} />
          ) : (
            <button type="button" onClick={() => setEditingName(true)}
              className={`group/name flex items-center gap-1.5 text-2xl font-semibold ${text}`}>
              {name}
              <span className="opacity-0 group-hover/name:opacity-50 transition-opacity" style={{ color: accent }}>
                <PencilIcon />
              </span>
            </button>
          )}
        </div>

        {/* Email (read-only) */}
        <p className={`text-[13px] mb-2 ${textMuted}`}>{email}</p>

        {/* Tags Row */}
        <div className="flex items-center gap-3">
          {/* Editable handle */}
          <div className="flex items-center">
            {editingHandle ? (
              <input autoFocus className={`text-[14px] text-center w-28 ${inputCls}`}
                defaultValue={handle}
                onBlur={(e) => commitHandle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitHandle((e.target as HTMLInputElement).value)
                  if (e.key === 'Escape') setEditingHandle(false)
                }} />
            ) : (
              <button type="button" onClick={() => setEditingHandle(true)}
                className={`group/handle flex items-center gap-1 text-[13px] px-3 py-1 rounded-full ${dark ? 'bg-[#2a2a38] text-[#9ca3af]' : 'bg-[#f5f5ff] text-[#6b7280]'}`}>
                {handle}
                <span className="opacity-0 group-hover/handle:opacity-50 transition-opacity" style={{ color: accent }}>
                  <PencilIcon />
                </span>
              </button>
            )}
          </div>

          {/* Editable gender */}
          <div className="flex items-center">
            {editingGender ? (
              <>
                <input autoFocus className={`text-[14px] w-28 text-center ${inputCls}`}
                  defaultValue={gender}
                  list="profile-gender-options"
                  onBlur={(e) => commitGender(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitGender((e.target as HTMLInputElement).value)
                    if (e.key === 'Escape') setEditingGender(false)
                  }} />
                <datalist id="profile-gender-options">
                  <option value="Male" />
                  <option value="Female" />
                  <option value="Non-binary" />
                  <option value="Other" />
                </datalist>
              </>
            ) : (
              <button type="button" onClick={() => setEditingGender(true)}
                className={`group/gender flex items-center gap-1 text-[13px] px-3 py-1 rounded-full ${dark ? 'bg-[#2a2a38] text-[#9ca3af]' : 'bg-[#f5f5ff] text-[#6b7280]'}`}>
                {gender || 'Add Gender'}
                <span className="opacity-0 group-hover/gender:opacity-50 transition-opacity" style={{ color: accent }}>
                  <PencilIcon />
                </span>
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-[12px]" style={{ color: dark ? '#4b5563' : '#d1d5db' }}>
          Tap avatar to change photo · tap name to edit
        </p>
      </div>

      {/* Stats */}
      <div className={`apple-card mb-6 border ${cardBg}`} style={{ padding: '1.25rem 1.5rem' }}>
        <div className="flex divide-x" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }}>
          {[
            { label: 'Analyses', value: pastFits.length > 0 ? Array.from(new Set(pastFits.map(f => f.created_at.split(' ')[0]))).length : '—' },
            { label: 'Fits Generated', value: pastFits.length || '—' }
          ].map((s) => (
            <div key={s.label} className="flex flex-1 flex-col items-center gap-1 px-2">
              <span className={`text-2xl font-semibold ${text}`}>{s.value}</span>
              <span className={`text-[12px] ${textMuted}`}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Menu */}
      <div className={`apple-card border overflow-hidden mb-6 ${cardBg}`}>
        {menuItems.map((item, i) => (
          <div key={item.label}>
            <button type="button" disabled
              className={`flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-150 ${dark ? 'hover:bg-white/[0.04]' : 'hover:bg-black/[0.02]'}`}>
              <span className="text-xl">{item.icon}</span>
              <span className={`flex-1 text-[16px] font-medium ${text}`}>{item.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: dark ? '#4b5563' : '#d1d5db' }}>
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
            {i < menuItems.length - 1 && <div className={`border-b mx-5 ${divider}`} />}
          </div>
        ))}
      </div>

      {/* Previous Fits Section */}
      <div className="mb-6">
        <h3 className={`text-lg font-semibold mb-4 px-1 ${text}`}>Your Past Fits</h3>
        {loadingFits ? (
           <p className={`text-[14px] ${textMuted} px-1`}>Loading fits...</p>
        ) : pastFits.length === 0 ? (
           <p className={`text-[14px] ${textMuted} px-1`}>No fits analyzed yet.</p>
        ) : (
           <div className="flex flex-col gap-4">
             {pastFits.map(fit => (
               <div key={fit.id} className={`apple-card border p-5 ${cardBg}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className={`font-semibold text-lg ${text}`}>{fit.title}</h4>
                    <span className="text-[11px] uppercase tracking-wider opacity-60 ml-2" style={{ color: accent }}>
                      {fit.vibe}
                    </span>
                  </div>
                  <p className={`text-[14px] mb-3 leading-relaxed ${textMuted}`}>
                    {fit.note}
                  </p>
                  {/* Tastes */}
                  {fit.taste && (
                    <div className={`mb-3 p-3 rounded-lg ${accentCard}`}>
                      <p className={`text-[13px] font-medium ${text} opacity-90`}>
                        <span className="opacity-50 uppercase tracking-widest text-[10px] block mb-1">Aesthetic Profile</span>
                        {fit.taste}
                      </p>
                    </div>
                  )}
                  {fit.pieces && fit.pieces.length > 0 && (
                    <ul className="flex flex-col gap-1.5 mt-2">
                      {fit.pieces.map((p: string, idx: number) => (
                        <li key={idx}>
                          <a href={`https://luxe.ajio.com/search/?text=${encodeURIComponent(p + searchSuffix)}`}
                             target="_blank" rel="noopener noreferrer"
                             style={{ color: fit.accent === 'lime' ? '#65a30d' : fit.accent === 'hot' ? '#e11d48' : '#0284c7' }}
                             className={`hover:underline text-[13px] underline-offset-4 transition-colors duration-150`}>
                            {p} ↗
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-4 text-[10px] uppercase opacity-40 font-mono tracking-widest text-right">
                    {new Date(fit.created_at).toLocaleDateString()}
                  </p>
               </div>
             ))}
           </div>
        )}
      </div>

      {/* Sign out */}
      <button
        type="button"
        onClick={handleSignOut}
        className={`apple-card w-full border py-4 text-[15px] font-medium transition-all duration-200 text-center ${cardBg}`}
        style={{ color: '#e11d48' }}
      >
        Sign Out
      </button>

      <p className={`mt-6 text-center text-[12px] ${textMuted}`}>
        Full profile and account features are coming soon
      </p>
    </div>
  )
}
