import { useState, useRef, useId } from 'react'

interface Props { dark: boolean }

const STORAGE_KEY_PHOTO  = 'fitstack_profile_photo'
const STORAGE_KEY_NAME   = 'fitstack_profile_name'
const STORAGE_KEY_HANDLE = 'fitstack_profile_handle'

function loadStored(key: string, fallback: string) {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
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
      <path d="M10 11v6"/><path d="M14 11v6"/>
      <path d="M9 6V4h6v2"/>
    </svg>
  )
}

export default function ProfilePage({ dark }: Props) {
  const fileInputId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [photo,   setPhoto]   = useState<string | null>(() => loadStored(STORAGE_KEY_PHOTO, '') || null)
  const [name,    setName]    = useState(() => loadStored(STORAGE_KEY_NAME, 'Your Name'))
  const [handle,  setHandle]  = useState(() => loadStored(STORAGE_KEY_HANDLE, '@handle'))
  const [editingName,   setEditingName]   = useState(false)
  const [editingHandle, setEditingHandle] = useState(false)
  const [uploading, setUploading] = useState(false)

  const text      = dark ? 'text-[#f0f0f5]'  : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]'  : 'text-[#6b7280]'
  const cardBg    = dark ? 'bg-[#1c1c26] border-white/[0.08]' : 'bg-white border-black/[0.07]'
  const divider   = dark ? 'border-white/[0.06]' : 'border-black/[0.05]'
  const accent    = dark ? '#818cf8' : '#4f46e5'
  const inputCls  = `rounded-xl border px-3 py-1.5 text-[15px] font-medium outline-none transition-all duration-150 ${
    dark
      ? 'bg-[#2a2a38] border-white/[0.1] text-[#f0f0f5] focus:border-[#818cf8]/60'
      : 'bg-[#f5f5ff] border-[#4f46e5]/20 text-[#1a1a2e] focus:border-[#4f46e5]/40'
  }`

  const stats = [
    { label: 'Pieces',   value: '—' },
    { label: 'Analyses', value: '—' },
    { label: 'Fits',     value: '—' },
  ]

  const menuItems = [
    { icon: '🎨', label: 'My Style Profile' },
    { icon: '🛍️', label: 'Saved Looks' },
    { icon: '🔔', label: 'Notifications' },
    { icon: '⚙️', label: 'Settings' },
  ]

  // Handle photo file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return
    setUploading(true)
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      setPhoto(dataUrl)
      try { localStorage.setItem(STORAGE_KEY_PHOTO, dataUrl) } catch { /* quota exceeded */ }
      setUploading(false)
    }
    reader.readAsDataURL(file)
    // Reset input so same file can be re-selected
    e.target.value = ''
  }

  const removePhoto = () => {
    setPhoto(null)
    try { localStorage.removeItem(STORAGE_KEY_PHOTO) } catch {}
  }

  const saveName = (val: string) => {
    const trimmed = val.trim() || 'Your Name'
    setName(trimmed)
    try { localStorage.setItem(STORAGE_KEY_NAME, trimmed) } catch {}
    setEditingName(false)
  }

  const saveHandle = (val: string) => {
    let trimmed = val.trim()
    if (trimmed && !trimmed.startsWith('@')) trimmed = '@' + trimmed
    trimmed = trimmed || '@handle'
    setHandle(trimmed)
    try { localStorage.setItem(STORAGE_KEY_HANDLE, trimmed) } catch {}
    setEditingHandle(false)
  }

  return (
    <div className="flex flex-col pb-8 pt-6">

      {/* ── Avatar + name ── */}
      <div className="mb-8 flex flex-col items-center text-center">

        {/* Avatar */}
        <div className="relative mb-5 group/avatar">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Upload profile photo"
            onChange={handleFileChange}
          />

          {/* Avatar circle */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Change profile photo"
            className="relative h-24 w-24 rounded-full overflow-hidden focus:outline-none transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
            style={{
              boxShadow: dark
                ? '0 0 0 3px rgba(129,140,248,0.35), 0 8px 24px rgba(79,70,229,0.3)'
                : '0 0 0 3px rgba(79,70,229,0.18), 0 8px 20px rgba(79,70,229,0.15)',
            }}
          >
            {photo ? (
              <img
                src={photo}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="h-full w-full flex items-center justify-center text-4xl"
                style={{
                  background: dark
                    ? 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)'
                    : 'linear-gradient(135deg, #ede9fe 0%, #c7d2fe 100%)',
                }}
              >
                {uploading ? (
                  <span
                    className="inline-block h-7 w-7 animate-spin rounded-full border-[3px]"
                    style={{
                      borderColor: dark ? 'rgba(255,255,255,0.2)' : 'rgba(79,70,229,0.2)',
                      borderTopColor: dark ? 'white' : '#4f46e5',
                    }}
                  />
                ) : '👤'}
              </div>
            )}

            {/* Camera overlay on hover */}
            <div
              className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 rounded-full"
              style={{ background: 'rgba(0,0,0,0.45)' }}
              aria-hidden
            >
              <span className="text-white"><CameraIcon /></span>
            </div>
          </button>

          {/* Remove photo button — only when photo exists */}
          {photo && (
            <button
              type="button"
              onClick={removePhoto}
              aria-label="Remove profile photo"
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-all duration-200 hover:scale-110 active:scale-95"
              style={{
                background: dark ? '#2a2a38' : '#ffffff',
                border: dark ? '1.5px solid rgba(255,255,255,0.1)' : '1.5px solid rgba(0,0,0,0.08)',
                color: dark ? '#9ca3af' : '#6b7280',
                boxShadow: dark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <TrashIcon />
            </button>
          )}
        </div>

        {/* Editable name */}
        <div className="flex items-center gap-2 mb-1">
          {editingName ? (
            <input
              autoFocus
              className={`text-xl font-semibold text-center w-44 ${inputCls}`}
              defaultValue={name}
              onBlur={(e) => saveName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveName((e.target as HTMLInputElement).value)
                if (e.key === 'Escape') setEditingName(false)
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className={`group/name flex items-center gap-1.5 text-2xl font-semibold ${text}`}
            >
              {name}
              <span className="opacity-0 group-hover/name:opacity-50 transition-opacity duration-150" style={{ color: accent }}>
                <PencilIcon />
              </span>
            </button>
          )}
        </div>

        {/* Editable handle */}
        <div className="flex items-center gap-1.5">
          {editingHandle ? (
            <input
              autoFocus
              className={`text-[14px] text-center w-36 ${inputCls}`}
              defaultValue={handle}
              onBlur={(e) => saveHandle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveHandle((e.target as HTMLInputElement).value)
                if (e.key === 'Escape') setEditingHandle(false)
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingHandle(true)}
              className={`group/handle flex items-center gap-1 text-[14px] ${textMuted}`}
            >
              {handle}
              <span className="opacity-0 group-hover/handle:opacity-50 transition-opacity duration-150" style={{ color: accent }}>
                <PencilIcon />
              </span>
            </button>
          )}
        </div>

        {/* Upload hint */}
        <p className="mt-3 text-[12px]" style={{ color: dark ? '#4b5563' : '#d1d5db' }}>
          Tap avatar to change photo · tap name to edit
        </p>
      </div>

      {/* ── Stats row ── */}
      <div className={`apple-card mb-6 border ${cardBg}`} style={{ padding: '1.25rem 1.5rem' }}>
        <div className="flex divide-x" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }}>
          {stats.map((s) => (
            <div key={s.label} className="flex flex-1 flex-col items-center gap-1 px-2">
              <span className={`text-2xl font-semibold ${text}`}>{s.value}</span>
              <span className={`text-[12px] ${textMuted}`}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Menu list ── */}
      <div className={`apple-card border overflow-hidden ${cardBg}`}>
        {menuItems.map((item, i) => (
          <div key={item.label}>
            <button
              type="button"
              disabled
              className={`flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-150 ${
                dark ? 'hover:bg-white/[0.04]' : 'hover:bg-black/[0.02]'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className={`flex-1 text-[16px] font-medium ${text}`}>{item.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                style={{ color: dark ? '#4b5563' : '#d1d5db' }}>
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
            {i < menuItems.length - 1 && <div className={`border-b mx-5 ${divider}`} />}
          </div>
        ))}
      </div>

      {/* ── Coming soon badge ── */}
      <div className="mt-8 text-center">
        <p className={`text-[13px] ${textMuted}`}>
          Full profile and account features are coming soon
        </p>
        <div className="mt-2 flex justify-center">
          <span className="rounded-full px-3 py-1 text-[12px] font-medium"
            style={{ background: dark ? 'rgba(129,140,248,0.12)' : 'rgba(79,70,229,0.08)', color: accent }}>
            In development
          </span>
        </div>
      </div>
    </div>
  )
}
