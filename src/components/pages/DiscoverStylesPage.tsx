interface StyleCard {
  id: string
  label: string
  sublabel: string
  emoji: string
  gradient: string
  imagePath?: string
}

const STYLE_CARDS: StyleCard[] = [
  {
    // Image 1: Sage overshirt + white tee + blue jeans + crossbody bag
    id: 'korean-casual',
    label: 'Korean Casual',
    sublabel: 'Layered · Relaxed · Effortless',
    emoji: '🧥',
    gradient: 'linear-gradient(145deg, #8fa89a 0%, #6b8c7e 100%)',
    imagePath: '/styles/korean-casual.jpg',
  },
  {
    // Image 2: Cream knit over white shirt + wide-leg grey jeans + white sneakers
    id: 'baggy-streetwear',
    label: 'Baggy Streetwear',
    sublabel: 'Wide-leg · Layered · Chill',
    emoji: '👟',
    gradient: 'linear-gradient(145deg, #d6cfc4 0%, #a89f96 100%)',
    imagePath: '/styles/baggy-streetwear.jpg',
  },
  {
    // Image 3: Cream ribbed polo + beige wide trousers + Adidas Sambas
    id: 'clean-prep',
    label: 'Clean Prep',
    sublabel: 'Polo · Tailored · Sambas',
    emoji: '🎓',
    gradient: 'linear-gradient(145deg, #e8dcc8 0%, #c9b99a 100%)',
    imagePath: '/styles/clean-prep.jpg',
  },
  {
    // Image 4: Sage green linen button-up + white trousers
    id: 'smart-casual',
    label: 'Smart Casual',
    sublabel: 'Linen · Breezy · Summer',
    emoji: '🌿',
    gradient: 'linear-gradient(145deg, #8aad94 0%, #6b9278 100%)',
    imagePath: '/styles/smart-casual.jpg',
  },
  {
    // Image 5: White fitted shirt + khaki chinos + white sneakers
    id: 'minimalist',
    label: 'Minimalist',
    sublabel: 'Clean · Fitted · Timeless',
    emoji: '🤍',
    gradient: 'linear-gradient(145deg, #e8e4dc 0%, #c4bdb0 100%)',
    imagePath: '/styles/minimalist.jpg',
  },
]

interface Props {
  dark: boolean
  onBack: () => void
}

export default function DiscoverStylesPage({ dark, onBack }: Props) {
  const text = dark ? 'text-[#f0f0f5]' : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'
  const borderCol = dark ? 'border-white/[0.08]' : 'border-black/[0.07]'

  return (
    <div className="flex flex-col pb-8">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className={`mb-6 self-start flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
          dark
            ? 'bg-[#1c1c26] border border-white/[0.08] text-[#9ca3af] hover:text-[#f0f0f5] hover:border-white/20'
            : 'bg-white border border-black/[0.07] text-[#6b7280] hover:text-[#1a1a2e] hover:border-black/[0.14]'
        }`}
        style={{
          boxShadow: dark
            ? '0 1px 4px rgba(0,0,0,0.35)'
            : '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 5l-7 7 7 7"/>
        </svg>
        Back
      </button>

      {/* Header */}
      <div className="mb-8 px-1">
        <div
          className="mb-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5"
          style={{
            background: dark ? 'rgba(129,140,248,0.12)' : 'rgba(79,70,229,0.08)',
            border: `1px solid ${dark ? 'rgba(129,140,248,0.2)' : 'rgba(79,70,229,0.15)'}`,
          }}
        >
          <span className="text-sm font-medium" style={{ color: dark ? '#818cf8' : '#4f46e5' }}>
            🔍 Style Explorer
          </span>
        </div>
        <h2 className={`text-2xl font-semibold leading-tight mb-2 ${text}`}>
          Discover New Styles
        </h2>
        <p className={`text-[15px] leading-relaxed ${textMuted}`}>
          Explore fresh aesthetics curated just for you. Tap any style to dive deeper.
        </p>
      </div>

      {/* Style grid */}
      <div className="grid grid-cols-2 gap-4">
        {STYLE_CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            className={`group relative overflow-hidden rounded-3xl border text-left transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${borderCol}`}
            style={{
              aspectRatio: '3/4',
              boxShadow: dark
                ? '0 4px 16px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)'
                : '0 2px 8px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.06)',
            }}
          >
            {/* Background — image (when added) or gradient placeholder */}
            {card.imagePath ? (
              <img
                src={card.imagePath}
                alt={card.label}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div
                className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                style={{ background: card.gradient }}
              />
            )}

            {/* Gradient overlay for text legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

            {/* Emoji chip */}
            <div className={`absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-2xl text-lg backdrop-blur-sm ${dark ? 'bg-white/10' : 'bg-white/20'} border border-white/20`}>
              {card.emoji}
            </div>

            {/* "Coming soon" badge if no image */}
            {!card.imagePath && (
              <div className="absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm bg-white/15 border border-white/20 text-white/80">
                Soon
              </div>
            )}

            {/* Label */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <p className="font-semibold text-[16px] text-white leading-tight mb-0.5">
                {card.label}
              </p>
              <p className="text-[11px] text-white/70 leading-snug">
                {card.sublabel}
              </p>
            </div>
          </button>
        ))}
      </div>

    </div>
  )
}
