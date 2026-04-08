import { useEffect, useRef } from 'react'

const SPACING = 48
const ARROW_LEN = 10
const HEAD_SIZE = 5
const INFLUENCE = 300
const BASE_OPACITY = 0.08
const MAX_OPACITY  = 0.55

export default function VectorGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouse = useRef({ x: -9999, y: -9999 })
  const animRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const onMouseMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', onMouseMove)

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Detect dark mode at draw time so it reacts to toggles
      const isDark = document.documentElement.classList.contains('dark')
      // light: indigo vectors; dark: soft indigo-white vectors
      const arrowColor = isDark ? 'rgba(129,140,248,1)' : 'rgba(79,70,229,1)'

      const cols = Math.ceil(canvas.width  / SPACING) + 1
      const rows = Math.ceil(canvas.height / SPACING) + 1

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cx = col * SPACING
          const cy = row * SPACING

          const dx = mouse.current.x - cx
          const dy = mouse.current.y - cy
          const dist = Math.sqrt(dx * dx + dy * dy)

          const angle = Math.atan2(dy, dx)

          const t = Math.max(0, 1 - dist / INFLUENCE)
          const opacity = BASE_OPACITY + t * (MAX_OPACITY - BASE_OPACITY)

          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(angle)
          ctx.globalAlpha = opacity
          ctx.strokeStyle = arrowColor
          ctx.fillStyle   = arrowColor
          ctx.lineWidth   = 1.5

          ctx.beginPath()
          ctx.moveTo(-ARROW_LEN, 0)
          ctx.lineTo(ARROW_LEN - HEAD_SIZE, 0)
          ctx.stroke()

          ctx.beginPath()
          ctx.moveTo(ARROW_LEN, 0)
          ctx.lineTo(ARROW_LEN - HEAD_SIZE, -HEAD_SIZE * 0.6)
          ctx.lineTo(ARROW_LEN - HEAD_SIZE,  HEAD_SIZE * 0.6)
          ctx.closePath()
          ctx.fill()

          ctx.restore()
        }
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  )
}
