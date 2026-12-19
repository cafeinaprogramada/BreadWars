// Simulation in world pixels. No rendering or DOM dependency.
const BW = (() => {
  const W = 1440,
    H = 810,
    STEP = 1 / 120,
    WATER = 679,
    G = 670,
    SPEED = 935,
    MOVE = 286
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
  const dist = (x, y) => Math.hypot(x, y)
  const slots = [430, 122, 287, 546]
  function surface(x) {
    x = Math.min(x, W - x)
    if (x < 14 || (x >= 570 && x < 655)) return 0
    if (x < 205) return 450
    if (x < 257) return Math.round(450 + (x - 205) * 1.55)
    if (x < 357) return 530
    if (x < 389) return Math.round(530 - (x - 357) * 1.55)
    if (x < 487) return 480
    if (x < 520) return Math.round(480 + (x - 487) * 1.85)
    if (x < 570) return 541
    return 446
  }
  class Ground {
    constructor() {
      this.cells = new Uint8Array(W * WATER)
      this.version = 0
      for (let x = 0; x < W; x++) {
        const top = surface(x)
        if (!top) continue
        const d = Math.min(x, W - x)
        const bottom =
          d < 600 ? Math.min(670, 555 + d * 0.77, 553 + (570 - d) * 0.6) : 580 - Math.abs(x - 720) * 1.4
        for (let y = top; y < bottom + Math.sin(x * 0.063) * 6; y++) this.cells[y * W + x] = 1
      }
    }
    solid(x, y) {
      return x >= 0 && x < W && y >= 0 && y < WATER && !!this.cells[(y | 0) * W + (x | 0)]
    }
    dig(x, y, r) {
      for (let row = Math.max(0, Math.ceil(y - r)); row < Math.min(WATER, y + r); row++) {
        const half = Math.sqrt(r * r - (row - y) ** 2)
        this.cells.fill(
          0,
          row * W + clamp(Math.ceil(x - half), 0, W),
          row * W + clamp(Math.ceil(x + half), 0, W),
        )
      }
      this.version++
    }
  }
  class Game {
    constructor(teams, level = 1, random = Math.random) {
      this.random = random
      this.level = level
      this.terrain = new Ground()
      this.players = teams.flatMap((team, side) =>
        team.map((unit, i) => {
          const x = side ? W - slots[i] : slots[i]
          return {
            ...unit,
            x,
            y: surface(x),
            vx: 0,
            vy: 0,
            hp: 100,
            side,
            dir: side ? -1 : 1,
            grounded: true,
            hit: 0,
            walk: 0,
          }
        }),
      )
      this.events = []
      this.turn = 0
      this.next = [0, 0]
      this.phase = 'ready'
      this.ball = null
      this.stats = [0, 0]
      this.newTurn()
    }
    emit(kind, data = {}) {
      this.events.push({ kind, ...data })
    }
    alive(side) {
      return this.players.filter((p) => p.hp && (side == null || p.side === side))
    }
    newTurn() {
      const side = this.turn++ % 2,
        roster = this.players.filter((p) => p.side === side)
      do {
        this.active = roster[this.next[side]++ % roster.length]
      } while (!this.active.hp)
      this.phase = side ? 'bot' : 'play'
      this.left = MOVE
      this.wind = Math.round(this.random() * 100 - 50)
      this.weapon = 0
      this.fuse = 2
      this.power = 75
      this.angle = side ? 2.45 : 0.69
      this.clock = 0
      this.botPlan = null
      this.active.dir = side ? -1 : 1
      this.emit('turn', { player: this.active })
      if (side) this.botMove()
    }
    get canAct() {
      return (this.phase === 'play' || this.phase === 'bot') && this.active.hp > 0
    }
    get ready() {
      return this.canAct && this.active.grounded
    }
    setAim(angle, power = this.power) {
      this.angle = angle
      this.power = clamp(power, 5, 100)
      this.active.dir = Math.cos(angle) >= 0 ? 1 : -1
    }
    aimAt(x, y, high = false) {
      const dx = x - this.active.x,
        dy = this.active.y - 23 - y
      let a = Math.atan2(dy, dx),
        power = this.power
      if (!this.weapon) {
        // Fit the arc through the pointer at a chosen time of flight.
        const time = clamp(0.39 + Math.abs(dx) * 0.00118 + (high ? 0.62 : 0), 0.34, this.fuse - 0.04)
        const vx = dx / time - (this.wind * time) / 2,
          vy = dy / time + (G * time) / 2
        power = (100 * dist(vx, vy)) / SPEED
        a = Math.atan2(vy, vx)
      }
      this.setAim(a, power)
    }
    support(p, offset = 0) {
      return [-8, 0, 8].some((dx) => this.terrain.solid(p.x + dx, p.y + offset))
    }
    move(dir, jump = false) {
      if (!this.canAct || this.left <= 0) return
      const p = this.active
      if (jump && p.grounded && this.left >= 18) {
        p.vy = -425
        p.grounded = false
        this.left -= 18
        this.emit('jump', { player: p })
      }
      if (!dir) return
      if (dir !== p.dir) this.setAim(Math.PI - this.angle)
      const d = Math.min(this.left, 193 * STEP)
      const oldX = p.x
      p.x += dir * d
      let rise = 0
      while (rise < 7 && this.support(p, -1 - rise)) rise++
      if (rise >= 7 || this.support(p, -18) || this.support(p, -33)) {
        p.x = oldX
        return
      }
      p.y -= rise
      if (p.grounded && !this.support(p)) {
        let drop = 1
        while (drop < 7 && !this.support(p, drop)) drop++
        if (drop < 7) p.y += drop
      }
      this.left -= d
      p.walk += d
    }
    body(p) {
      p.hit = Math.max(0, p.hit - STEP)
      if (p.vx) {
        p.x += p.vx * STEP
        if (this.support(p, -3) || this.support(p, -25)) {
          p.x -= p.vx * STEP
          p.vx *= -0.27
        }
        p.vx *= p.grounded ? 0.88 : 0.997
        if (Math.abs(p.vx) < 3) p.vx = 0
      }
      if (!this.support(p)) p.grounded = false
      if (!p.grounded) {
        p.vy += G * STEP
        const steps = Math.ceil(Math.abs(p.vy * STEP)) || 1
        for (let j = 0; j < steps; j++) {
          if (p.vy < 0 && this.support(p, -40 + (p.vy * STEP) / steps)) {
            p.vy = 0
            break
          }
          p.y += (p.vy * STEP) / steps
          if (p.vy >= 0 && this.support(p)) {
            while (this.support(p)) p.y--
            p.y = Math.ceil(p.y)
            p.vy = 0
            p.grounded = true
            // Settle on the first solid pixel, including fractional positions.
            if (!this.support(p)) p.y++
            break
          }
        }
      }
      if (p.y > WATER || p.x < 0 || p.x > W) {
        p.hp = 0
        this.emit('fall', { player: p })
      }
    }
    hitTest(x, y, owner = true) {
      for (const p of this.players) {
        if (!p.hp || (!owner && p === this.active)) continue
        if (Math.abs(p.x - x) < 17 && y > p.y - 43 && y < p.y) return { p, head: y < p.y - 24 }
      }
      return null
    }
    ray(angle = this.angle, weapon = this.weapon) {
      const p = this.active,
        kick = weapon === 2
      const dx = kick ? p.dir : Math.cos(angle),
        dy = kick ? 0 : -Math.sin(angle)
      let x = p.x,
        y = p.y - (kick ? 16 : 23)
      for (let i = 0; i < (kick ? 57 : 1700); i++) {
        x += dx
        y += dy
        if (this.terrain.solid(x, y) || x < 0 || x > W || y > WATER || y < 0) break
        const hit = this.hitTest(x, y, false)
        if (hit) return { x, y, ...hit }
      }
      return { x, y }
    }
    grenade(a = this.angle, power = this.power, fuse = this.fuse) {
      const speed = (SPEED * power) / 100
      return {
        x: this.active.x,
        y: this.active.y - 23,
        vx: Math.cos(a) * speed,
        vy: -Math.sin(a) * speed,
        age: 0,
        fuse,
        bounces: 0,
      }
    }
    fly(b) {
      b.age += STEP
      b.vx += this.wind * STEP
      b.vy += G * STEP
      const n = Math.ceil((dist(b.vx, b.vy) * STEP) / 2) || 1
      for (let i = 0; i < n; i++) {
        const x = b.x + (b.vx * STEP) / n,
          y = b.y + (b.vy * STEP) / n
        if (this.terrain.solid(x, y)) {
          const wall = this.terrain.solid(x, b.y)
          if (wall) {
            b.vx *= -0.54
            b.vy *= 0.83
          } else {
            b.vy *= -0.46
            b.vx *= 0.79
          }
          b.bounces++
          break
        }
        b.x = x
        b.y = y
        if (x < 0 || x >= W || y >= WATER) return 'lost'
        if (this.hitTest(x, y, b.age > 0.12)) return 'burst'
      }
      if (b.age + 1e-7 >= b.fuse) return 'burst'
      return ''
    }
    trace(b = this.grenade(), points = null) {
      let end = ''
      while (!end) {
        end = this.fly(b)
        if (points && Math.round(b.age / STEP) % 5 === 0) points.push([b.x, b.y])
      }
      return { ...b, end }
    }
    damage(p, amount, vx, vy, head = false) {
      const n = Math.min(amount, p.hp)
      p.hp -= n
      if (p.side !== this.active.side) this.stats[this.active.side] += n
      p.hit = 0.42
      p.vx = vx
      p.vy = vy
      p.grounded = false
      this.emit('damage', { player: p, n, head })
    }
    explode(b) {
      this.terrain.dig(b.x, b.y, 68)
      this.emit('burst', b)
      for (const p of this.alive()) {
        const d = dist(p.x - b.x, p.y - 19 - b.y)
        if (d >= 115) continue
        const k = 1 - d / 115
        this.damage(p, Math.ceil(72 * k), (p.x >= b.x ? 1 : -1) * 287 * k, -340 * k - 60)
      }
    }
    endAction() {
      this.phase = 'settle'
      this.clock = 0
    }
    fire() {
      if (!this.ready) return false
      const p = this.active
      this.endAction()
      if (this.weapon === 3) {
        this.emit('pass')
        return true
      }
      if (!this.weapon) {
        this.ball = this.grenade()
        this.phase = 'flight'
        this.emit('launch')
        return true
      }
      const hit = this.ray(),
        kick = this.weapon === 2
      this.emit(kick ? 'kick' : 'shot', { ...hit, from: p })
      if (hit.p) {
        const head = !kick && hit.head
        this.damage(
          hit.p,
          kick ? 19 : head ? 50 : 32,
          p.dir * (kick ? 535 : 74),
          kick ? -243 : -75,
          head,
        )
      } else if (!kick) this.terrain.dig(hit.x, hit.y, 10)
      return true
    }
    botMove() {
      const p = this.active,
        enemies = this.alive(1 - p.side)
      const target = enemies.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]
      this.botDir = Math.sign(target.x - p.x)
      this.botDist = Math.min(Math.max(0, Math.abs(target.x - p.x) - 47), 75 + this.random() * 133)
      this.botJump = false
      // Approach close opponents; otherwise vary firing position without walking off an island.
      if (this.botDist > 100 && this.random() < 0.14) this.botDir *= -1
      this.crossTo = null
      // Commit to a jump only if there is enough movement and a landing surface.
      const landing = p.x + this.botDir * 155
      if (
        this.terrain.solid(landing, 446) &&
        Math.abs(landing - 720) < 46 &&
        !this.alive(p.side).some((u) => Math.abs(u.x - landing) < 43) &&
        Math.abs(target.x - p.x) > 180 &&
        this.random() < 0.67
      ) {
        this.crossTo = landing
        this.botDist = 200
      }
    }
    botChoose() {
      const p = this.active,
        random = this.random
      let best = { score: -Infinity, weapon: 0, angle: 2.35, power: 66, fuse: 2 }
      const evaluate = (score, weapon) => {
        score += random() * [24, 13, 5][this.level]
        if (score > best.score)
          best = { score, weapon, angle: this.angle, power: this.power, fuse: this.fuse }
      }
      for (const t of this.alive(1 - p.side)) {
        const dir = Math.sign(t.x - p.x)
        this.setAim(dir > 0 ? 0 : Math.PI)
        if (this.ray(this.angle, 2).p === t)
          evaluate(t.hp <= 19 || !this.terrain.solid(t.x + dir * 180, t.y + 35) ? 120 : 80, 2)
        this.setAim(Math.atan2(p.y - t.y + 10, t.x - p.x))
        const line = this.ray(this.angle, 1)
        if (line.p === t) evaluate(t.hp <= 50 ? 95 : 67, 1)
        // When all throws would hit a teammate, open a firing lane through cover.
        else if (!line.p) evaluate(-8, 1)
        for (const fuse of [1, 2, 3]) {
          this.fuse = fuse
          for (let time = 0.36; time < fuse; time += 0.084) {
            const vx = (t.x - p.x) / time - (this.wind * time) / 2,
              vy = (p.y - t.y) / time + (G * time) / 2
            this.setAim(Math.atan2(vy, vx), (100 * dist(vx, vy)) / SPEED)
            const b = this.trace()
            if (b.end === 'lost') continue
            let score = -b.age * 3
            for (const u of this.alive()) {
              const dmg = 72 * Math.max(0, 1 - dist(u.x - b.x, u.y - 19 - b.y) / 115)
              score += (u.side === p.side ? -1.7 : 1) * (dmg + (dmg >= u.hp ? 38 : 0))
            }
            evaluate(score, 0)
          }
        }
      }
      this.weapon = best.weapon
      this.fuse = best.fuse
      const error = [0.095, 0.042, 0.011][this.level]
      this.setAim(best.angle + (random() - 0.5) * error, best.power * (1 + (random() - 0.5) * error))
      // Check the actual, slightly inaccurate shot before executing it.
      const unsafe = () => {
        if (this.weapon === 2) return false
        if (this.weapon === 1) return this.ray().p?.side === p.side
        const impact = this.trace()
        return (
          impact.end === 'burst' &&
          this.alive(p.side).some((u) => dist(u.x - impact.x, u.y - 19 - impact.y) < 107)
        )
      }
      if (unsafe()) this.setAim(best.angle, best.power)
      if (unsafe()) {
        this.weapon = 1
        const target = this.alive(1 - p.side)[0]
        const a = Math.atan2(p.y - target.y, target.x - p.x)
        for (const offset of [0, 0.2, -0.2, 0.65, -0.65, 1, -1, 1.5, -1.5, Math.PI]) {
          this.setAim(a + offset)
          if (!unsafe()) break
        }
        if (unsafe()) this.weapon = 3
      }
      this.botPlan = this.clock + 0.77
    }
    step(input = {}) {
      if (this.phase === 'over') return
      this.clock += STEP
      if (this.phase === 'play') {
        this.move(input.dir, input.jump)
        if (input.aim)
          this.setAim(this.angle + input.aim * this.active.dir * STEP * (input.fine ? 0.17 : 1.1))
        if (input.power)
          this.power = clamp(this.power + input.power * STEP * (input.fine ? 5 : 35), 5, 100)
      }
      if (this.phase === 'bot') {
        if (this.botPlan) {
          if (this.clock > this.botPlan) this.fire()
        } else if (this.clock > 0.55) {
          const p = this.active,
            look = p.x + this.botDir * 32
          const ally = this.alive(p.side).find(
            (u) => u !== p && Math.abs(u.y - p.y) < 54 && Math.abs(u.x - look) < 18,
          )
          if (ally && p.grounded && this.crossTo === null) {
            if (Math.abs(ally.x - p.x) < 30 && MOVE - this.left < 8) this.botDir *= -1
            else this.botDist = 0
          }
          let safe = false
          for (let y = p.y - 65; y <= p.y + 75; y += 5)
            if (this.terrain.solid(look, y)) {
              safe = true
              break
            }
          if (this.crossTo !== null && this.clock < 1.7 && Math.abs(this.crossTo - p.x) > 3) {
            this.move(this.botDir, !this.botJump)
            this.botJump = true
          } else if (
            this.clock < 1.7 &&
            MOVE - this.left < this.botDist &&
            safe &&
            this.crossTo === null
          ) {
            const jump = this.terrain.solid(look, p.y - 18) && !this.botJump
            this.move(this.botDir, jump)
            if (jump) this.botJump = true
          } else if (p.grounded) this.botChoose()
        }
      }
      if (this.phase === 'flight') {
        const b = this.ball,
          was = b.bounces,
          end = this.fly(b)
        if (end) {
          if (end === 'burst') this.explode(b)
          else this.emit('miss', b)
          this.ball = null
          this.endAction()
        } else if (b.bounces > was && Math.abs(b.vy) > 40) this.emit('bounce', b)
      }
      for (const p of this.alive()) this.body(p)
      if (!this.active.hp && ['play', 'bot'].includes(this.phase)) this.endAction()
      if (
        this.phase === 'settle' &&
        this.clock > 0.94 &&
        this.alive().every((p) => p.grounded && !p.vx)
      ) {
        const blue = this.alive(0).length,
          red = this.alive(1).length
        if (!red || !blue) {
          this.phase = 'over'
          this.winner = blue ? 0 : red ? 1 : -1
          this.emit('over')
        } else this.newTurn()
      }
    }
  }
  return { Game, Ground, STEP, W, H, WATER, MOVE, clamp, surface, slots }
})()
if (typeof module !== 'undefined') module.exports = BW
