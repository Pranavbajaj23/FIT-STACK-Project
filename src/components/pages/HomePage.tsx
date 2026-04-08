interface StyleLook {
  id: string
  label: string
  tag: string
  accent: string
  accentText: string
  imagePath?: string
}

const LOOKS: StyleLook[] = [
  {
    // Olive linen mandarin shirt + beige pants + white sneakers
    id: 'look-2',
    label: 'Earth Tones',
    tag: 'Linen · Natural · Relaxed',
    accent: 'rgba(130, 115, 70, 0.20)',
    accentText: '#6a5a2a',
    imagePath: '/home/look-2.jpg',
  },
  {
    // Grey jacket + black tee + black jeans + white sneakers
    id: 'look-3',
    label: 'Dark Casual',
    tag: 'Layered · Sharp · Urban',
    accent: 'rgba(90, 90, 100, 0.20)',
    accentText: '#4a4a5a',
    imagePath: '/home/look-3.jpg',
  },
  {
    // Sage green polo + light blue shorts + white sneakers
    id: 'look-4',
    label: 'Summer Prep',
    tag: 'Polo · Breezy · Fresh',
    accent: 'rgba(110, 165, 130, 0.22)',
    accentText: '#3a7a5a',
    imagePath: '/home/look-4.jpg',
  },
  {
    // Navy blazer + white tee + navy jeans + white sneakers
    id: 'look-5',
    label: 'Business Casual',
    tag: 'Smart · Tailored · Navy',
    accent: 'rgba(30, 55, 115, 0.18)',
    accentText: '#2a3a7a',
    imagePath: '/home/look-5.jpg',
  },
  {
    // White tee + white cargo pants + white sneakers
    id: 'look-1',
    label: 'All White',
    tag: 'Monochrome · Clean · Bold',
    accent: 'rgba(220, 220, 228, 0.28)',
    accentText: '#5a5a7a',
    imagePath: '/home/look-1.jpg',
  },
]

interface Props {
  dark: boolean
  onDiscoverStyles: () => void
}

export default function HomePage({ dark, onDiscoverStyles }: Props) {
  const text = dark ? 'text-[#f0f0f5]' : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'
  const cardBg = dark ? 'bg-[#1c1c26] border-white/[0.08]' : 'bg-white border-black/[0.07]'
  const chipBg = dark ? 'bg-[#2a2a38] text-[#818cf8]' : 'bg-[#ede9fe] text-[#4f46e5]'
  const dividerCol = dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'

  const cards = [
    { emoji: '👗', title: 'Build your wardrobe', desc: 'Upload pieces and let AI find patterns in your style.', clickable: false },
    { emoji: '✨', title: 'Get outfit combos', desc: 'See curated looks built from what you already own.', clickable: false },
    { emoji: '🔍', title: 'Discover new styles', desc: 'Explore completely fresh aesthetics, curated just for you.', clickable: true },
  ]

  return (
    <div className="flex flex-col pb-8 pt-6 relative">
      {/* ── Background Mesh Blobs — for depth ── */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] pointer-events-none z-0 overflow-hidden opacity-20 dark:opacity-30">
        <div 
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[70%] rounded-full blur-[100px] animate-float"
          style={{ background: dark ? 'rgba(129, 140, 248, 0.4)' : 'rgba(79, 70, 229, 0.25)' }}
        />
        <div 
          className="absolute top-[20%] -right-[5%] w-[40%] h-[60%] rounded-full blur-[90px] animate-float"
          style={{ background: dark ? 'rgba(165, 180, 252, 0.3)' : 'rgba(192, 132, 252, 0.2)', animationDelay: '-3s' }}
        />
      </div>

      {/* ── Hero ── */}
      <div className="relative z-10 mb-14 px-1 text-center animate-fade-up">
        <div
          className="mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5"
          style={{
            background: dark ? 'rgba(129,140,248,0.12)' : 'rgba(79,70,229,0.08)',
            border: `1px solid ${dark ? 'rgba(129,140,248,0.2)' : 'rgba(79,70,229,0.15)'}`,
            backdropFilter: 'blur(12px)',
          }}
        >
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: dark ? '#818cf8' : '#4f46e5' }}>
            Your style, decoded
          </span>
        </div>
        <h2 className={`text-4xl sm:text-5xl font-bold leading-[1.1] mb-5 ${text} tracking-tight`}>
          Welcome to<br />
          <span className="text-gradient">FITSTACK</span>
        </h2>
        <p className={`text-[17px] leading-relaxed max-w-sm mx-auto ${textMuted} font-medium`}>
          The AI wardrobe assistant designed to help you <br className="hidden sm:block" />
          perfect your aesthetic and find what's missing.
        </p>
      </div>

      {/* ── Feature cards ── */}
      <div className="relative z-10 flex flex-col gap-5">
        {cards.map((c, i) =>
          c.clickable ? (
            <button
              key={c.title}
              type="button"
              onClick={onDiscoverStyles}
              className={`group apple-card flex w-full items-start gap-5 p-6 border text-left animate-fade-up ${cardBg}`}
              style={{ animationDelay: `${(i + 1) * 0.1}s` }}
            >
              {/* Inner glow effect on hover */}
              <div 
                className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none bg-linear-to-br ${dark ? 'from-[#818cf8] to-transparent' : 'from-[#4f46e5] to-transparent'}`} 
              />
              
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${chipBg}`}>
                {c.emoji}
              </span>
              <div className="flex-1 min-w-0">
                <p className={`font-bold text-[17px] mb-1 ${text}`}>{c.title}</p>
                <p className={`text-[14px] leading-relaxed ${textMuted} opacity-80 group-hover:opacity-100 transition-opacity`}>{c.desc}</p>
              </div>
              <span className={`shrink-0 self-center text-xl transition-all duration-300 group-hover:translate-x-1 ${dark ? 'text-[#818cf8]' : 'text-[#4f46e5]'}`}>→</span>
            </button>
          ) : (
            <div
              key={c.title}
              className={`group apple-card flex items-start gap-5 p-6 border animate-fade-up ${cardBg}`}
              style={{ animationDelay: `${(i + 1) * 0.1}s` }}
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${chipBg}`}>
                {c.emoji}
              </span>
              <div className="flex-1">
                <p className={`font-bold text-[17px] mb-1 ${text}`}>{c.title}</p>
                <p className={`text-[14px] leading-relaxed ${textMuted} opacity-80`}>{c.desc}</p>
              </div>
            </div>
          )
        )}
      </div>

      {/* ── CTA ── */}
      <div className="mt-12 text-center animate-fade-up" style={{ animationDelay: '0.4s' }}>
        <p className={`text-sm ${textMuted} font-medium`}>
          Tap <strong className={dark ? 'text-[#a5b4fc]' : 'text-[#4f46e5]'}>Analyse</strong> below to generate your first fits →
        </p>
      </div>

      {/* ════════════════════════════════════════
           STYLE LOOKBOOK — zigzag section
          ════════════════════════════════════════ */}
      <div
        className="mt-14 pt-10"
        style={{ borderTop: `1px solid ${dividerCol}` }}
      >
        {/* Section header */}
        <div className="mb-8 px-1">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.16em] mb-2"
            style={{ color: dark ? '#818cf8' : '#4f46e5' }}
          >
            Lookbook
          </p>
          <h3 className={`text-2xl font-semibold leading-snug ${text}`}>
            Style Inspiration
          </h3>
          <p className={`mt-1 text-[14px] ${textMuted}`}>
            Real looks, real fits — curated for you.
          </p>
        </div>

        {/* Zigzag rows */}
        <div className="flex flex-col gap-8 sm:-mx-12">
          {LOOKS.map((look, i) => {
            const imgLeft = i % 2 === 0

            return (
              <div
                key={look.id}
                className="relative overflow-hidden rounded-[3rem]"
                style={{
                  minHeight: '550px',
                  background: dark
                    ? look.accent.replace('0.22', '0.12')
                    : look.accent,
                  border: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'}`,
                  boxShadow: dark
                    ? '0 20px 60px rgba(0,0,0,0.5)'
                    : '0 8px 32px rgba(0,0,0,0.06), 0 16px 64px rgba(0,0,0,0.08)',
                }}
              >
                <div
                  className="flex h-full absolute inset-0"
                  style={{ flexDirection: imgLeft ? 'row' : 'row-reverse' }}
                >
                  {/* Image panel */}
                  <div
                    className="relative shrink-0 overflow-hidden"
                    style={{ width: '65%', height: '100%' }}
                  >
                    {look.imagePath ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <img
                          src={look.imagePath}
                          alt={look.label}
                          className="object-contain transition-all duration-700 hover:scale-[1.15]"
                          style={{
                            height: '140%',
                            width: '140%',
                            transform: `translate(${imgLeft ? '-5%' : '5%'}, 5%) scale(1.1)`,
                            // Screen blend mode: Perfect for black backgrounds
                            mixBlendMode: 'screen',
                            // Aggressive levels treatment to crush off-black to #000
                            filter: 'brightness(0.8) contrast(1.6) brightness(1.3) saturate(1.15)',
                          }}
                        />
                      </div>
                    ) : (
                      /* Styled placeholder — shows until image is dropped in */
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-8">
                        <div
                          className="flex flex-col items-center justify-center gap-3 rounded-3xl w-full h-full"
                          style={{
                            border: `2px dashed ${dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                          }}
                        >
                          <svg
                            width="40" height="40"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'}
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="8" r="4"/>
                            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                          </svg>
                          <span
                            className="text-xs font-medium"
                            style={{ color: dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)' }}
                          >
                            Add look image
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Gradient Fade to blend the image edges into the card */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background: `linear-gradient(${imgLeft ? 'to right' : 'to left'}, transparent 60%, ${dark ? look.accent.replace('0.22', '0.12') : look.accent} 100%)`
                      }}
                    />
                  </div>

                  {/* Text panel */}
                  <div
                    className="relative flex flex-1 flex-col justify-end py-12 px-8 z-10"
                    style={{ alignItems: imgLeft ? 'flex-start' : 'flex-end', textAlign: imgLeft ? 'left' : 'right' }}
                  >
                    {/* Index badge */}
                    <span
                      className="mb-3 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[11px] font-bold tracking-wide"
                      style={{
                        background: dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)',
                        color: dark ? '#9ca3af' : '#9ca3af',
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>

                    <h4 className={`font-semibold text-[17px] leading-snug mb-2 ${text}`}>
                      {look.label}
                    </h4>

                    {/* Tag chip */}
                    <span
                      className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold leading-none"
                      style={{
                        background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                        color: dark ? '#a5b4fc' : look.accentText,
                        border: `1px solid ${dark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.07)'}`,
                      }}
                    >
                      {look.tag}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
