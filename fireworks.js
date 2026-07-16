const COLORS = [
  '#00f0f0', '#f0f000', '#a000f0', '#f0a000', '#f00000',
  '#00f000', '#ff6b9d', '#ffffff', '#47bfff', '#ff4500',
]

const CONFETTI_COLORS = ['#00f0f0', '#f0f000', '#a000f0', '#f0a000', '#ff6b9d', '#00f000']

const QUALITY_PRESETS = {
  low: {
    label: '저사양',
    glow: false,
    particleGlowBlur: 0,
    rocketGlowBlur: 0,
    rocketHeadGlowBlur: 0,
    maxDpr: 1.5,
    initialRockets: 3,
    initialConfetti: 20,
  },
  medium: {
    label: '일반',
    glow: true,
    particleGlowBlur: 5,
    rocketGlowBlur: 4,
    rocketHeadGlowBlur: 5,
    maxDpr: 1.5,
    initialRockets: 4,
    initialConfetti: 30,
  },
  high: {
    label: '고사양',
    glow: true,
    particleGlowBlur: 12,
    rocketGlowBlur: 8,
    rocketHeadGlowBlur: 10,
    maxDpr: 2,
    initialRockets: 5,
    initialConfetti: 40,
  },
}

function detectQualityTier() {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  if (!isTouch) return 'high'

  const cores = navigator.hardwareConcurrency || 4
  const memory = navigator.deviceMemory || 4
  const dpr = window.devicePixelRatio || 1
  const pixelLoad = window.innerWidth * window.innerHeight * dpr

  let score = 0

  if (cores >= 8) score += 2
  else if (cores >= 6) score += 1
  else if (cores <= 4) score -= 1

  if (memory >= 6) score += 2
  else if (memory >= 4) score += 1
  else if (memory <= 2) score -= 2

  if (pixelLoad > 2_500_000) score -= 1
  if (dpr > 2.5) score -= 1

  if (score >= 2) return 'high'
  if (score >= 0) return 'medium'
  return 'low'
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

function pickColors(count) {
  const shuffled = [...COLORS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

function createRingBurst(x, y, color) {
  const count = 60
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count
    const speed = randomBetween(3, 6)
    return {
      type: 'spark',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: randomBetween(55, 90),
      maxLife: 90,
      size: randomBetween(2, 3.5),
      color,
      gravity: 0.05,
      friction: 0.98,
      glow: true,
    }
  })
}

function createChrysanthemum(x, y) {
  const colors = pickColors(3)
  const particles = []

  colors.forEach((color, ring) => {
    const count = 36 + ring * 12
    const speedBase = 2.5 + ring * 1.8
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + ring * 0.2
      const speed = speedBase + randomBetween(-0.5, 0.5)
      particles.push({
        type: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: randomBetween(70, 110),
        maxLife: 110,
        size: randomBetween(1.5, 3),
        color,
        gravity: 0.04,
        friction: 0.985,
        glow: true,
        trail: [],
      })
    }
  })

  return particles
}

function createWillowBurst(x, y, color) {
  const count = 50
  return Array.from({ length: count }, () => {
    const angle = randomBetween(0, Math.PI * 2)
    const speed = randomBetween(2, 7)
    return {
      type: 'willow',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: randomBetween(90, 140),
      maxLife: 140,
      size: randomBetween(1.5, 2.5),
      color,
      gravity: 0.07,
      friction: 0.99,
      glow: true,
      trail: [],
    }
  })
}

function createGlitterBurst(x, y) {
  const count = 80
  return Array.from({ length: count }, () => {
    const angle = randomBetween(0, Math.PI * 2)
    const speed = randomBetween(1, 8)
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    return {
      type: 'glitter',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: randomBetween(40, 80),
      maxLife: 80,
      size: randomBetween(1, 2.5),
      color,
      gravity: 0.03,
      friction: 0.97,
      twinkle: Math.random() * Math.PI * 2,
    }
  })
}

function createExplosion(x, y) {
  const roll = Math.random()
  if (roll < 0.35) return createChrysanthemum(x, y)
  if (roll < 0.6) {
    const colors = pickColors(2)
    return [
      ...createRingBurst(x, y, colors[0]),
      ...createWillowBurst(x, y, colors[1]),
    ]
  }
  if (roll < 0.85) {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    return [
      ...createRingBurst(x, y, color),
      ...createGlitterBurst(x, y),
    ]
  }
  const colors = pickColors(3)
  return colors.flatMap((color) => createRingBurst(x, y, color))
}

function createRocket(width, height) {
  const color = COLORS[Math.floor(Math.random() * COLORS.length)]
  return {
    x: randomBetween(width * 0.08, width * 0.92),
    y: height + 10,
    vy: randomBetween(-10, -14),
    targetY: randomBetween(height * 0.08, height * 0.6),
    color,
    trail: [],
  }
}

function createConfetti(width) {
  return {
    type: 'confetti',
    x: randomBetween(0, width),
    y: randomBetween(-40, -10),
    vx: randomBetween(-1.5, 1.5),
    vy: randomBetween(2, 5),
    w: randomBetween(6, 12),
    h: randomBetween(4, 8),
    rotation: randomBetween(0, Math.PI * 2),
    spin: randomBetween(-0.15, 0.15),
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    life: randomBetween(120, 180),
    maxLife: 180,
    gravity: 0.04,
  }
}

function drawParticle(ctx, particle, quality) {
  const alpha = particle.life / particle.maxLife

  if (particle.type === 'confetti') {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(particle.x, particle.y)
    ctx.rotate(particle.rotation)
    ctx.fillStyle = particle.color
    ctx.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h)
    ctx.restore()
    return
  }

  if (particle.trail?.length) {
    particle.trail.forEach((point, index) => {
      const trailAlpha = (index / particle.trail.length) * alpha * 0.5
      ctx.globalAlpha = trailAlpha
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(point.x, point.y, particle.size * 0.7, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  let displayAlpha = alpha
  if (particle.type === 'glitter') {
    displayAlpha *= 0.5 + 0.5 * Math.abs(Math.sin(particle.twinkle))
  }

  ctx.globalAlpha = displayAlpha
  ctx.fillStyle = particle.color

  const glow = particle.glow && quality.glow
  if (glow) {
    ctx.shadowBlur = quality.particleGlowBlur
    ctx.shadowColor = particle.color
  }

  ctx.beginPath()
  ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
  ctx.fill()

  if (glow) {
    ctx.shadowBlur = 0
  }

  ctx.globalAlpha = 1
}

export function startFireworks(canvas, { onEnd } = {}) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) {
    onEnd?.()
    return () => {}
  }

  const qualityKey = detectQualityTier()
  const quality = QUALITY_PRESETS[qualityKey]

  let animationId = 0
  let particles = []
  let rockets = []
  let frame = 0
  const duration = 360
  const timeouts = []
  let stopped = false

  const schedule = (fn, delay) => {
    const id = setTimeout(fn, delay)
    timeouts.push(id)
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('orientationchange', resize)

  ctx.fillStyle = '#0f0f1a'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (let i = 0; i < quality.initialRockets; i++) {
    schedule(() => {
      rockets.push(createRocket(window.innerWidth, window.innerHeight))
    }, i * 120)
  }

  for (let i = 0; i < quality.initialConfetti; i++) {
    particles.push(createConfetti(window.innerWidth))
  }

  const cleanup = () => {
    stopped = true
    cancelAnimationFrame(animationId)
    timeouts.forEach(clearTimeout)
    window.removeEventListener('resize', resize)
    window.removeEventListener('orientationchange', resize)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    onEnd?.()
  }

  const tick = () => {
    if (stopped) return

    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)
    frame++

    const viewW = window.innerWidth
    const viewH = window.innerHeight

    if (frame % 10 === 0 && frame < duration - 40) {
      rockets.push(createRocket(viewW, viewH))
    }

    if (frame % 8 === 0 && frame < duration - 20) {
      particles.push(createConfetti(viewW))
    }

    if (frame % 45 === 0 && frame < duration - 80) {
      const x = randomBetween(viewW * 0.2, viewW * 0.8)
      const y = randomBetween(viewH * 0.15, viewH * 0.45)
      particles.push(...createExplosion(x, y))
    }

    rockets = rockets.filter((rocket) => {
      rocket.y += rocket.vy
      rocket.trail.push({ x: rocket.x, y: rocket.y })
      if (rocket.trail.length > 14) rocket.trail.shift()

      rocket.trail.forEach((point, index) => {
        const trailAlpha = index / rocket.trail.length
        ctx.globalAlpha = trailAlpha
        ctx.fillStyle = rocket.color
        if (quality.glow) {
          ctx.shadowBlur = quality.rocketGlowBlur
          ctx.shadowColor = rocket.color
        }
        ctx.beginPath()
        ctx.arc(point.x, point.y, 2.5, 0, Math.PI * 2)
        ctx.fill()
        if (quality.glow) ctx.shadowBlur = 0
      })
      ctx.globalAlpha = 1

      ctx.fillStyle = '#fff'
      if (quality.glow) {
        ctx.shadowBlur = quality.rocketHeadGlowBlur
        ctx.shadowColor = '#fff'
      }
      ctx.beginPath()
      ctx.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2)
      ctx.fill()
      if (quality.glow) ctx.shadowBlur = 0

      if (rocket.y <= rocket.targetY) {
        particles.push(...createExplosion(rocket.x, rocket.y))
        if (Math.random() > 0.4) {
          schedule(() => {
            particles.push(...createGlitterBurst(rocket.x, rocket.y))
          }, 150)
        }
        return false
      }

      return true
    })

    particles = particles.filter((particle) => {
      particle.x += particle.vx
      particle.y += particle.vy
      particle.vy += particle.gravity ?? 0.05
      if (particle.friction) {
        particle.vx *= particle.friction
        particle.vy *= particle.friction
      }
      if (particle.type === 'confetti') {
        particle.rotation += particle.spin
      }
      if (particle.twinkle !== undefined) {
        particle.twinkle += 0.3
      }
      if (particle.trail) {
        particle.trail.push({ x: particle.x, y: particle.y })
        if (particle.trail.length > 6) particle.trail.shift()
      }
      particle.life -= 1

      drawParticle(ctx, particle, quality)
      return particle.life > 0
    })

    if (frame < duration) {
      animationId = requestAnimationFrame(tick)
    } else {
      cleanup()
    }
  }

  animationId = requestAnimationFrame(tick)
  return cleanup
}
