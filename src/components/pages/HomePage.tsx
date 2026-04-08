interface Props { dark: boolean }

export default function HomePage({ dark }: Props) {
  const text = dark ? 'text-[#f0f0f5]' : 'text-[#1a1a2e]'
  const textMuted = dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'
  const cardBg = dark ? 'bg-[#1c1c26] border-white/[0.08]' : 'bg-white border-black/[0.07]'
  const chipBg = dark ? 'bg-[#2a2a38] text-[#818cf8]' : 'bg-[#ede9fe] text-[#4f46e5]'

  const cards = [
    { emoji: '👗', title: 'Build your wardrobe', desc: 'Upload pieces and let AI find patterns in your style.' },
    { emoji: '✨', title: 'Get outfit combos', desc: 'See curated looks built from what you already own.' },
    { emoji: '🔍', title: 'Discover new styles', desc: 'Explore completely fresh aesthetics, curated just for you.' },
  ]

  return (
    <div className="flex flex-col pb-8 pt-6">
      {/* Hero */}
      <div className="mb-10 px-1 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5" style={{
          background: dark ? 'rgba(129,140,248,0.12)' : 'rgba(79,70,229,0.08)',
          border: `1px solid ${dark ? 'rgba(129,140,248,0.2)' : 'rgba(79,70,229,0.15)'}`,
        }}>
          <span className="text-sm font-medium" style={{ color: dark ? '#818cf8' : '#4f46e5' }}>
            Your style, decoded
          </span>
        </div>
        <h2 className={`text-3xl font-semibold leading-tight mb-3 ${text}`}>
          Welcome to<br />FITSTACK
        </h2>
        <p className={`text-[16px] leading-relaxed max-w-xs mx-auto ${textMuted}`}>
          Your AI-powered wardrobe assistant — analyse what you own and discover what you need.
        </p>
      </div>

      {/* Feature cards */}
      <div className="flex flex-col gap-4">
        {cards.map((c) => (
          <div
            key={c.title}
            className={`apple-card flex items-start gap-4 p-5 border ${cardBg}`}
          >
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${chipBg}`}>
              {c.emoji}
            </span>
            <div>
              <p className={`font-semibold text-[16px] mb-0.5 ${text}`}>{c.title}</p>
              <p className={`text-[14px] leading-snug ${textMuted}`}>{c.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-10 text-center">
        <p className={`text-sm ${textMuted}`}>Tap <strong className={dark ? 'text-[#818cf8]' : 'text-[#4f46e5]'}>Analyse</strong> below to get started →</p>
      </div>
    </div>
  )
}
