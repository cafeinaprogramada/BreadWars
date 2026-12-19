class Scene {
  constructor(view, fx) {
    this.c = view.getContext('2d')
    this.fx = fx
    this.texts = []
    this.shake = 0
    this.shot = null
    this.kick = 0
  }
  clear() {
    this.c.clearRect(0, 0, 1440, 810)
    this.texts = []
    this.shot = null
    this.shake = 0
  }
  event(e) {
    switch (e.kind) {
      case 'burst':
        this.shake = 9
        this.fx.burst(e.x, e.y)
        break
      case 'shot':
        this.shot = { ...e, life: 0.19 }
        this.shake = 3
        this.fx.burst(e.x, e.y, 0.29)
        break
      case 'kick':
        this.kick = 0.23
        this.fx.burst(e.x, e.y, 0.35)
        break
      case 'damage':
        this.texts.push({
          text: (e.head ? 'CRÍTICO!  ' : '') + '−' + e.n,
          x: e.player.x,
          y: e.player.y - 84,
          life: 1.14,
        })
        break
      case 'miss':
      case 'fall': {
        const { x, y } = e.player || e
        this.fx.burst(x, y, 0.43)
        this.texts.push({
          text: e.player ? 'FORA!' : 'ERROU!',
          x: BW.clamp(x, 58, 1382),
          y: Math.min(605, y - 55),
          life: 0.94,
        })
        break
      }
    }
  }
  label(text, x, y, size, color = '#fff') {
    const c = this.c
    c.font = size + 'px Lilita, sans-serif'
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.lineWidth = size * 0.21
    c.strokeStyle = '#172044'
    c.strokeText(text, x, y)
    c.fillStyle = color
    c.fillText(text, x, y)
  }
  aim(g) {
    const c = this.c,
      p = g.active
    const color = p.side ? '#ff8d65' : '#ffeb56'
    const { oval } = Art.artist(c)
    let end
    if (!g.weapon) {
      const points = []
      end = g.trace(g.grenade(), points)
      for (let i = 0; i < points.length; i++) {
        const [x, y] = points[i]
        oval(x, y, i % 3 ? 3 : 4, i % 3 ? 3 : 4, i % 3 ? 'white' : color, 1.45)
      }
      if (end.end === 'burst') {
        c.beginPath()
        c.arc(end.x, end.y, 115, 0, 7)
        c.fillStyle = '#ff75351f'
        c.fill()
        c.strokeStyle = '#873446aa'
        c.lineWidth = 2
        c.setLineDash([6, 6])
        c.stroke()
        c.setLineDash([])
      }
    } else {
      end = g.ray()
      c.beginPath()
      c.moveTo(p.x, p.y - (g.weapon === 2 ? 16 : 23))
      c.lineTo(end.x, end.y)
      c.strokeStyle = '#182447aa'
      c.lineWidth = g.weapon === 2 ? 12 : 4
      c.stroke()
      c.setLineDash([7, 5])
      c.strokeStyle = color
      c.lineWidth = g.weapon === 2 ? 7 : 2
      c.stroke()
      c.setLineDash([])
    }
    c.save()
    c.translate(end.x, end.y)
    for (let i = 0; i < 2; i++) {
      c.beginPath()
      c.arc(0, 0, 14, 0, Math.PI * 2)
      for (let j = 0; j < 4; j++) {
        c.moveTo(0, 8)
        c.lineTo(0, 21)
        c.rotate(Math.PI / 2)
      }
      c.strokeStyle = i ? color : '#192548'
      c.lineWidth = i ? 3 : 6
      c.stroke()
    }
    c.restore()
  }
  draw(g, t, dt) {
    const c = this.c,
      { oval, path, rect } = Art.artist(c)
    c.clearRect(0, 0, 1440, 810)
    c.save()
    if (this.shake) {
      c.translate(Math.sin(t * 142) * this.shake, Math.sin(t * 112) * this.shake)
      this.shake = Math.max(0, this.shake - dt * 38)
    }
    if (this.ground !== g.terrain || this.version !== g.terrain.version) {
      this.ground = g.terrain
      this.version = this.ground.version
      this.land = Art.terrain(g.terrain)
    }
    if (g.terrain.solid(668, 446) && g.terrain.solid(772, 446)) Art.torii(c, 720, 447, 1)
    for (const x of [52, 1388]) {
      if (!g.terrain.solid(x, 450)) continue
      c.save()
      c.translate(x, 450)
      c.scale(x > 720 ? -1 : 1, 1)
      rect(-3, -115, 6, 115, 2, '#774337', 2)
      oval(0, -116, 6, 6, '#ffd464', 2)
      path('M3 -109 Q30 -119 59 -104 L49 -88 L59 -68 Q30 -81 3 -69Z', x < 720 ? '#1775ec' : '#ed4353', 3)
      path('M26 -104 l11 14 -11 12 -11 -12Z', '#fff5bf')
      c.restore()
    }
    c.drawImage(this.land, 0, 0)
    for (let j = 0; j < 2; j++) {
      c.beginPath()
      c.moveTo(0, 810)
      for (let x = 0; x <= 1440; x += 5)
        c.lineTo(x, 676 + 9 * j + Math.sin(x * 0.046 + t * (j ? 2 : -2)) * 4)
      c.lineTo(1440, 810)
      c.fillStyle = j ? '#146fc9eb' : '#37c9fbd9'
      c.strokeStyle = '#edffff'
      c.lineWidth = 4
      c.stroke()
      c.fill()
    }
    if (g.canAct && (g.phase === 'play' || g.botPlan)) this.aim(g)
    this.kick = Math.max(0, this.kick - dt)
    const labels = []
    for (const p of g.alive().sort((a, b) => (a === g.active) - (b === g.active))) {
      const active = p === g.active
      if (p.grounded) oval(p.x, p.y, 23, 5, '#261d4d69')
      if (active && g.canAct) {
        const y = p.y - 105 + 4 * Math.sin(t * 5)
        path('M' + p.x + ' ' + y + ' l-13 -15 h26Z', '#ffdb2e', 3)
        oval(p.x, p.y - 25, 36, 36, '#ffec4b32')
      }
      p.moving = p.walk !== p.lastWalk
      p.lastWalk = p.walk
      Art.hero(
        c,
        p,
        p.x,
        p.y,
        0.435,
        t,
        active && g.canAct ? g.weapon : -1,
        g.angle,
        active && this.kick > 0,
      )
      const x = BW.clamp(p.x, 59, 1381)
      let y = p.y - 92
      while (labels.some((l) => Math.abs(l.x - x) < 113 && Math.abs(l.y - y) < 40)) y -= 45
      labels.push({ x, y, p })
    }
    for (const { x, y, p } of labels) {
      const color = p.side ? '#f24960' : '#1683eb'
      rect(x - 54, y, 108, 34, 11, color, 2.8)
      c.save()
      c.translate(x, y + 20)
      c.scale(Math.min(1, 11 / (p.name.length + 4)), 1)
      this.label(p.name + '  ' + p.hp, 0, 0, 17)
      c.restore()
      rect(x - 46, y + 24, 92, 6, 3, '#19203a')
      rect(x - 46, y + 24, 0.92 * p.hp, 6, 3, p.hp <= 30 ? '#ffad33' : '#aafa4a')
    }
    if (g.ball) {
      const b = g.ball
      this.fx.add('star', '#ffbf36', b.x, b.y, 17, 0, -22, 0.29)
      if (b.y >= 0) {
        oval(b.x, b.y, 9, 9, '#465e49', 3)
        oval(b.x + 4, b.y - 7, 3, 3, '#fc5')
      }
      this.label((b.fuse - b.age).toFixed(1) + 's', b.x, Math.max(25, b.y - 18), 19, '#ffdc4c')
    }
    if (this.shot) {
      const s = this.shot
      path('M' + s.from.x + ' ' + (s.from.y - 23) + ' L' + s.x + ' ' + s.y, null, 5, '#ffac22')
      path('M' + s.from.x + ' ' + (s.from.y - 23) + ' L' + s.x + ' ' + s.y, null, 2, '#fff')
      s.life -= dt
      if (s.life <= 0) this.shot = null
    }
    for (const l of this.texts) {
      l.life -= dt
      l.y -= dt * 52
      c.globalAlpha = BW.clamp(l.life * 4, 0, 1)
      this.label(l.text, l.x, l.y, 31, '#ffdc54')
    }
    this.texts = this.texts.filter((l) => l.life > 0)
    c.restore()
  }
}
