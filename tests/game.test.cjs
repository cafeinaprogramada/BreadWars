const test = require('node:test')
const assert = require('node:assert/strict')
const { Game, MOVE, surface, STEP } = require('../src/game')
function match(n = 1, level = 1, seed = 9) {
  let team = Array.from({ length: n }, (_, i) => ({ name: String(i) }))
  return new Game([team, team], level, () => (seed = (seed * 16807) % 2147483647) / 2147483647)
}
test('all formations spawn on solid ground', () => {
  const g = match(4)
  for (const p of g.players) assert.ok(g.terrain.solid(p.x, p.y) && !g.terrain.solid(p.x, p.y - 1))
  assert.equal(g.alive(0).length, 4)
})
test('movement and jumps share a finite budget', () => {
  const g = match(),
    p = g.active
  g.step({ dir: -1, jump: true })
  assert.ok(!p.grounded && g.left < MOVE - 18)
  assert.equal(g.fire(), false)
  for (let i = 0; i < 250; i++) g.step({ dir: -1 })
  assert.equal(g.left, 0)
  assert.ok(p.grounded)
  assert.ok(Math.abs(430 - p.x) <= MOVE - 18 + 0.001)
})
test('grenade preview matches the actual trajectory under wind, including bounces', () => {
  for (const wind of [-50, 0, 50]) {
    const g = match(3)
    g.wind = wind
    g.setAim(0.69, 54)
    const b = g.trace()
    assert.equal(b.end, 'burst')
    assert.ok(b.bounces > 0)
    g.fire()
    for (let j = 0; j < 500 && g.phase === 'flight'; j++) g.step()
    const event = g.events.find((e) => e.kind === 'burst')
    assert.deepEqual([event.x, event.y, event.age], [b.x, b.y, b.age])
    assert.equal(g.terrain.version, 1)
  }
})
test('craters remove support, allies can take splash damage', () => {
  const g = match(2),
    p = g.players[1],
    y = surface(p.x)
  g.explode({ x: p.x, y: y - 10 })
  assert.ok(!g.terrain.solid(p.x, y))
  assert.ok(p.hp < 100 && p.vy < 0)
})
test('rifle distinguishes head and torso and respects cover', () => {
  for (const head of [true, false]) {
    const g = match(),
      t = g.players[1]
    t.x = 478
    t.y = 480
    g.weapon = 1
    g.aimAt(t.x, t.y - (head ? 35 : 13))
    g.fire()
    assert.equal(t.hp, head ? 50 : 68)
    assert.equal(g.fire(), false)
  }
  const g = match()
  g.weapon = 1
  g.setAim(0)
  g.fire()
  assert.equal(g.players[1].hp, 100)
})
test('kick requires proximity, knockback can eliminate a unit', () => {
  const g = match(),
    p = g.active,
    t = g.players[1]
  p.x = 510
  p.y = surface(510)
  t.x = 556
  t.y = 541
  g.weapon = 2
  g.fire()
  assert.equal(t.hp, 81)
  assert.ok(t.vx > 400)
  t.x = 1441
  g.step()
  assert.equal(t.hp, 0)
})
test('pass switches teams and dead players are skipped', () => {
  const g = match(3)
  g.players[1].hp = 0
  for (let j = 0; j < 2; j++) {
    const turn = g.turn
    g.weapon = 3
    g.fire()
    for (let n = 0; n < 200 && turn === g.turn; n++) g.step()
  }
  assert.equal(g.active, g.players[2])
})
test('a simultaneous knockout is a draw', () => {
  const g = match()
  g.players.forEach((p) => (p.hp = 0))
  g.endAction()
  for (let i = 0; i < 150; i++) g.step()
  assert.equal(g.winner, -1)
})
test('48 deterministic bot matches finish across all sizes and difficulties', () => {
  for (let i = 1; i <= 48; i++) {
    const g = match(1 + (i % 4), i % 3, i * 821)
    for (let n = 0; n < 400 / STEP && g.phase !== 'over'; n++) {
      if (g.phase === 'play') {
        g.phase = 'bot'
        g.botMove()
      }
      g.step()
    }
    assert.equal(g.phase, 'over', 'seed ' + i)
    assert.ok(!g.alive(0).length || !g.alive(1).length)
  }
})
