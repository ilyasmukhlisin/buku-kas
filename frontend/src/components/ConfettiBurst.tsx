import { useEffect, useRef } from "react"

interface ConfettiBurstProps {
  trigger: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  rotation: number
  vr: number
  life: number
  maxLife: number
}

const COLORS = ["#059669", "#10b981", "#d97706", "#0284c7", "#e11d48", "#f59e0b"]

export function ConfettiBurst({ trigger }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (trigger <= 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const origins = [
      { x: width * 0.35, y: height * 0.55 },
      { x: width * 0.65, y: height * 0.55 },
    ]

    const particles: Particle[] = []
    for (const origin of origins) {
      for (let i = 0; i < 42; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4
        const speed = 5 + Math.random() * 9
        particles.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 5 + Math.random() * 5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          life: 0,
          maxLife: 85 + Math.random() * 35,
        })
      }
    }

    let rafId = 0

    function tick() {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)

      let alive = false
      for (const p of particles) {
        p.life += 1
        if (p.life >= p.maxLife) continue
        alive = true

        p.vy += 0.26
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.vr

        const alpha = Math.max(0, 1 - p.life / p.maxLife)
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55)
        ctx.restore()
      }

      if (alive) {
        rafId = requestAnimationFrame(tick)
      } else {
        ctx.clearRect(0, 0, width, height)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, width, height)
    }
  }, [trigger])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  )
}
