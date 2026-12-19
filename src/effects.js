// Batched PixiJS sprites with a Canvas2D fallback for machines without WebGL.
class Effects {
  constructor(view) {
    this.items = []
    this.layers = []
    this.skins = {}
    try {
      if (!window.PIXI || !PIXI.utils.isWebGLSupported()) throw new Error('WebGL indisponível')
      this.renderer = new PIXI.Renderer({
        view,
        width: 1440,
        height: 810,
        backgroundAlpha: 0,
        antialias: false,
      })
      this.stage = new PIXI.Container()
    } catch {
      if (!view.getContext('2d')) {
        const copy = view.cloneNode()
        view.replaceWith(copy)
        view = copy
      }
      this.ctx = view.getContext('2d')
    }
    for (let i = 0; i < 35; i++) this.petal(Math.random() * 810)
  }
  skin(shape, color) {
    const key = shape + color
    if (this.skins[key]) return this.skins[key]
    const el = document.createElement('canvas')
    el.width = el.height = 64
    const c = el.getContext('2d')
    c.fillStyle = color
    c.translate(32, 32)
    if (shape === 'petal') {
      c.fill(new Path2D('M-26 10Q-20 -25 15 -18 L16 -10 L24 -13 Q29 10 -26 10'))
      c.fillStyle = '#fff9'
      c.fill(new Path2D('M-26 10 Q-13 -19 15 -18 Q-10 -6 -26 10'))
    } else if (shape === 'star') c.fill(new Path2D('M0 -32 L6 -6 L28 0 L6 6 L0 32 L-6 6 L-28 0 L-6 -6Z'))
    else if (shape === 'ring') {
      c.lineWidth = 3
      c.strokeStyle = color
      c.beginPath()
      c.arc(0, 0, 30, 0, Math.PI * 2)
      c.stroke()
    } else if (shape === 'chip') c.fill(new Path2D('M-25 -8 L8 -26 L27 -7 L9 25 L-20 18Z'))
    else {
      c.beginPath()
      c.arc(0, 0, 31, 0, 7)
      c.fill()
    }
    return (this.skins[key] = this.renderer ? PIXI.Texture.from(el) : el)
  }
  add(shape, color, x, y, size, vx, vy, life, g = 0, grow = 0) {
    const p = {
      shape,
      x,
      y,
      size,
      vx,
      vy,
      life,
      max: life,
      g,
      grow,
      a: Math.random() * 6,
      skin: this.skin(shape, color),
    }
    this.items.push(p)
  }
  petal(y = -20) {
    this.add(
      'petal',
      Math.random() < 0.6 ? '#ff98c0' : '#ffcfeb',
      Math.random() * 1600 - 160,
      y,
      12 + Math.random() * 18,
      20 + Math.random() * 32,
      23 + Math.random() * 42,
      40,
    )
  }
  burst(x, y, n = 1) {
    const colors = ['#ff5f26', '#fff49d', '#ffba24', '#fff', '#9f5d42']
    for (let i = 0; i < 66 * n; i++) {
      const a = Math.random() * 6.28,
        v = (120 + Math.random() * 480) * n
      this.add(
        ['chip', 'star', 'dot', 'star', 'chip'][i % 5],
        colors[i % 5],
        x,
        y,
        8 + Math.random() * 27 * n,
        v * Math.cos(a),
        v * Math.sin(a) - 85,
        0.26 + Math.random() * 0.54,
        520,
      )
    }
    for (let i = 0; i < 22 * n; i++) {
      const a = i * 2.4
      this.add(
        'dot',
        i % 2 ? '#ff8024' : '#ffcc27',
        x + Math.sin(a) * 20,
        y + Math.cos(a) * 20,
        72 * n,
        Math.sin(a) * 217 * n,
        Math.cos(a) * 217 * n,
        0.33,
        0,
        32,
      )
    }
    this.add('dot', '#fff8bd', x, y, 110 * n, 0, 0, 0.21, 0, 60 * n)
    this.add('ring', '#fffce7', x, y, 52 * n, 0, 0, 0.39, 0, 265 * n)
  }
  tick(dt) {
    const c = this.ctx
    if (c) c.clearRect(0, 0, 1440, 810)
    let count = 0
    for (const p of this.items) {
      p.life -= dt
      p.vy += p.g * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.a += dt * 4
      const petal = p.shape === 'petal'
      if (petal) {
        p.x += dt * 35 * Math.sin(p.a * 0.4)
        if (p.y > 835 || p.x > 1480 || p.life <= 0) {
          p.life = 40
          p.x = Math.random() * 1640 - 200
          p.y = -14
        }
      }
      if (p.life <= 0) continue
      const k = p.life / p.max,
        size = p.size + p.grow * (1 - k),
        alpha = petal ? 0.94 : k,
        w = petal ? size * (0.66 + 0.34 * Math.sin(p.a)) : size
      if (this.renderer) {
        let sp = this.layers[count]
        if (!sp) {
          sp = new PIXI.Sprite(p.skin)
          sp.anchor.set(0.5)
          this.stage.addChild(sp)
          this.layers.push(sp)
        }
        sp.visible = true
        sp.texture = p.skin
        sp.position.set(p.x, p.y)
        sp.rotation = p.a
        sp.width = w
        sp.height = size
        sp.alpha = alpha
      } else {
        c.save()
        c.globalAlpha = alpha
        c.translate(p.x, p.y)
        c.rotate(p.a)
        c.drawImage(p.skin, -w / 2, -size / 2, w, size)
        c.restore()
      }
      count++
    }
    this.items = this.items.filter((p) => p.life > 0)
    if (this.renderer) {
      for (let j = count; j < this.layers.length; j++) this.layers[j].visible = false
      this.renderer.render(this.stage)
    }
  }
}
class AudioFX {
  constructor() {
    this.on = true
  }
  enable() {
    if (!window.AudioContext) return
    this.ctx ??= new AudioContext()
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }
  play(key) {
    const c = this.ctx
    if (!c || !this.on) return
    const notes = {
      jump: [260, 670, 0.17],
      bounce: [170, 90, 0.09],
      launch: [650, 125, 0.28],
      shot: [240, 30, 0.14],
      kick: [350, 52, 0.14],
      burst: [150, 23, 0.62],
      turn: [490, 720, 0.19],
      damage: [170, 51, 0.2],
      fall: [400, 36, 0.54],
      tap: [680, 870, 0.07],
      over: [400, 960, 0.66],
    }
    if (!notes[key]) return
    const [a, b, len] = notes[key],
      t = c.currentTime,
      gain = c.createGain(),
      tone = c.createOscillator()
    tone.type = ['burst', 'shot'].includes(key) ? 'sawtooth' : 'sine'
    tone.frequency.setValueAtTime(a, t)
    tone.frequency.exponentialRampToValueAtTime(b, t + len)
    gain.gain.setValueAtTime(0.09, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
    tone.connect(gain)
    gain.connect(c.destination)
    tone.start(t)
    tone.stop(t + len)
    if (key === 'burst' || key === 'shot') {
      const buffer = c.createBuffer(1, Math.round(c.sampleRate * len), c.sampleRate),
        samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() - 0.5) * 3
      const noise = c.createBufferSource()
      noise.buffer = buffer
      noise.connect(gain)
      noise.start()
    }
  }
}
