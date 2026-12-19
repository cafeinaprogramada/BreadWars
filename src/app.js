'use strict'
const $ = (id) => document.getElementById(id)
const icons = {
  flag: 'M5 21V3 M5 4Q9 1 14 4T22 4L20 9L22 14Q18 17 13 14T5 14Z',
  swords: 'M3 3L8 4L20 19L18 21L4 8Z M21 3L16 4L4 19L6 21L20 8Z M3 14L10 21M14 21L21 14',
  play: 'M5 3L21 12L5 21Z',
  pin: 'M12 22Q4 14 4 9 A8 8 0 1 1 20 9 Q20 14 12 22Z M9 9A3 3 0 1 0 15 9A3 3 0 1 0 9 9',
  pencil: 'M3 21L4 15L17 2L22 7L9 20Z M15 5L19 9',
  swap: 'M2 7H21L16 2 M22 17H3L8 22',
  dice: 'M3 4H18Q21 4 21 7V18Q21 21 18 21H6Q3 21 3 18Z M7 8h.5M16 8h.5M12 12h.5M7 17h.5M16 17h.5',
  full: 'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
  sound: 'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16 M19 4Q26 12 19 20',
  mute: 'M3 9H7L12 4V20L7 15H3Z M16 9L22 15 M22 9L16 15',
  pause: 'M5 4H9V20H5Z M15 4H19V20H15Z',
  help: 'M6 8A6 5 0 1 1 16 12Q12 13 12 16 M12 21h.2',
  prev: 'M16 4L8 12L16 20',
  next: 'M8 4L16 12L8 20',
}
function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (['flag', 'swords', 'play', 'pin', 'pencil', 'pause'].includes(id) ? 'currentColor' : 'none') +
    '" d="' +
    icons[id] +
    '"/></svg>'
  )
}
const weaponArt = [
  '<path fill="#9cdb64" d="M22 13C4 6 0 34 12 42Q29 54 39 30Q44 19 30 16Z"/><path d="M13 15L30 22L37 31M7 25L33 39M26 13L11 39M35 20L21 45" fill="none"/><path fill="#ffce41" d="M21 13L26 4L39 9L45 24L40 26L35 15L32 18Z"/>',
  '<path fill="#e28a42" d="M4 32L17 22L23 28L9 43Z"/><path fill="#aecae2" d="M12 22L36 8L40 15L16 30Z"/><path fill="#ebac42" d="M19 12L30 5L34 11L23 17ZM18 26L29 20L35 30L29 34L23 29Z"/><path d="M39 12L45 8"/>',
  '<path fill="#ff6944" d="M6 6H26L23 23Q45 19 44 36H7Z"/><path fill="#ffe082" d="M5 5H29V12H5ZM6 35H45V42H6Z"/><path d="M17 18H25M17 24H26"/>',
  '<path fill="#f8d65a" d="M4 10L22 24L4 38ZM23 10L41 24L23 38Z"/><path d="M44 9V39"/>',
]
const weapons = ['Granada', 'Rifle', 'Chute', 'Passar']
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
const soundFX = new AudioFX(),
  fx = new Effects($('effects')),
  scene = new Scene($('world'), fx)
function scaleGame() {
  $('game').style.transform =
    'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1440, innerHeight / 810) + ')'
}
addEventListener('resize', scaleGame)
scaleGame()
let team = ['Mochi', 'Kaito', 'Yuki', 'Sora'].map((name, i) => ({
  name,
  hat: [0, 1, 2, 4][i],
  tint: [0, 2, 5, 3][i],
}))
const bots = ['Akai', 'Miso', 'Wasabi', 'Panko'].map((name, i) => ({
  name,
  tint: 1,
  hat: [4, 3, 5, 0][i],
}))
let pinned = false,
  size = 3,
  level = 1,
  game = null,
  high = false,
  locked = false,
  target = null,
  pressed = null,
  keys = {},
  jump = false,
  flash = 0
try {
  const saved = JSON.parse(localStorage.breadwars)
  if (
    saved &&
    saved.team.length === 4 &&
    saved.team.every((p) => typeof p.name === 'string' && Art.dye[p.tint] && Art.caps[p.hat])
  ) {
    team = saved.team
    size = BW.clamp(saved.size | 0, 1, 4)
    level = BW.clamp(saved.level | 0, 0, 2)
    soundFX.on = !!saved.sound
  }
} catch {}
function save() {
  try {
    localStorage.breadwars = JSON.stringify({ team, size, level, sound: soundFX.on })
  } catch {}
}
function soundButton() {
  $('sound').innerHTML = icon(soundFX.on ? 'sound' : 'mute')
  $('sound').title = soundFX.on ? 'Desligar som' : 'Ligar som'
}
soundButton()
document.addEventListener('pointerdown', (e) => {
  soundFX.enable()
  if (e.target.closest('button')) soundFX.play('tap')
})
$('sound').onclick = () => {
  soundFX.on = !soundFX.on
  soundButton()
  save()
}
if (!document.fullscreenEnabled) $('full').hidden = true
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
function choices(id, list, index, fn) {
  const el = $(id)
  el.replaceChildren()
  list.forEach((name, i) => {
    const b = document.createElement('button')
    b.textContent = name
    b.classList.toggle('chosen', i === index)
    b.setAttribute('aria-pressed', i === index)
    b.onclick = () => fn(i)
    el.append(b)
  })
}
function renderSetup() {
  choices('sizes', ['1 × 1', '2 × 2', '3 × 3', '4 × 4'], size - 1, (i) => {
    size = i + 1
    renderSetup()
  })
  choices('levels', ['Fácil', 'Normal', 'Difícil'], level, (i) => {
    level = i
    renderSetup()
  })
  $('roster').replaceChildren()
  team.slice(0, size).forEach((u, i) => {
    const el = document.createElement('article')
    el.className = 'card'
    el.innerHTML =
      '<button class="preview" title="Personalizar"><canvas width="400" height="400"></canvas><span class="rank">' +
      (i + 1) +
      '</span><span class="edit">' +
      icon('pencil') +
      '</span></button><div class="nameRow"><button title="Mover para a esquerda">' +
      icon('prev') +
      '</button><input maxlength="10" aria-label="Nome do integrante ' +
      (i + 1) +
      '" spellcheck="false"><button title="Mover para a direita">' +
      icon('next') +
      '</button></div><button class="custom"><span class="dot" style="background:' +
      Art.dye[u.tint] +
      '"></span>' +
      Art.caps[u.hat] +
      '</button>'
    const [pic, left, right, custom] = el.querySelectorAll('button')
    const field = el.querySelector('input')
    field.value = u.name
    field.onchange = () => {
      u.name = field.value = field.value.trim().slice(0, 10) || 'Pão ' + (i + 1)
      save()
    }
    field.onkeydown = (e) => {
      if (e.code === 'Enter') field.blur()
    }
    pic.onclick = custom.onclick = () => edit(i)
    Art.portrait(el.querySelector('canvas'), u, size === 4 ? 1 : 1.08)
    left.disabled = i === 0
    right.disabled = i === size - 1
    function swap(j) {
      ;[team[i], team[j]] = [team[j], team[i]]
      renderSetup()
    }
    left.onclick = () => swap(i - 1)
    right.onclick = () => swap(i + 1)
    $('roster').append(el)
  })
  save()
}
$('shuffle').onclick = () => {
  for (const p of team.slice(0, size)) {
    p.tint = Math.floor(Math.random() * Art.dye.length)
    p.hat = Math.floor(Math.random() * Art.caps.length)
  }
  renderSetup()
}
renderSetup()
const mini = $('mini').getContext('2d')
Art.torii(mini, 189, 126, 0.735)
function resetInput() {
  keys = {}
  jump = false
  pressed = null
}
function modal(html, canClose = true) {
  resetInput()
  locked = true
  const win = $('modal')
  win.innerHTML = (canClose ? '<button class="close" aria-label="Fechar">×</button>' : '') + html
  if (canClose) win.querySelector('.close').onclick = closeModal
  if (!win.open) win.show()
  for (const el of document.querySelectorAll('#game > section,nav')) el.inert = true
  win.querySelector('button')?.focus()
}
function closeModal() {
  $('modal').close()
  locked = false
  for (const el of document.querySelectorAll('#game > section,nav')) el.inert = false
}
function edit(i) {
  const p = { ...team[i] }
  modal(
    '<h2>Personalizar</h2><input id="rename" maxlength="10" aria-label="Nome"><canvas id="portrait" width="400" height="400"></canvas><div class="choices" id="hats"></div><div id="tints"></div><button class="gold" id="apply">Confirmar</button>',
  )
  $('rename').value = p.name
  const draw = () => {
    Art.portrait($('portrait'), p, 1.06)
    choices('hats', Art.caps, p.hat, (j) => {
      p.hat = j
      draw()
    })
    choices(
      'tints',
      Art.dye.map(() => ''),
      p.tint,
      (j) => {
        p.tint = j
        draw()
      },
    )
    Array.from($('tints').children).forEach((el, j) => {
      el.style.background = Art.dye[j]
      el.setAttribute('aria-label', ['Azul', 'Vermelho', 'Verde', 'Roxo', 'Laranja', 'Rosa'][j])
    })
  }
  draw()
  $('apply').onclick = () => {
    p.name = $('rename').value.trim() || p.name
    team[i] = p
    closeModal()
    renderSetup()
  }
}
$('help').onclick = () =>
  modal(
    '<h2>Como jogar</h2><div class="guide"><p><b>Objetivo</b>　Elimine a equipe vermelha. Cada lado alterna seus combatentes em ordem, com um ataque por turno. Cair na água ou sair da arena elimina o personagem.</p><p><b>A / D, W e Q</b>　Ande, pule ou vire com Q. Pode atacar sem andar. Ataque no chão.</p><p><b>1 • Granada</b>　Aponte para o alvo com o mouse ou toque. A curva pontilhada inclui vento e ricochetes. R alterna o arco, F troca o pavio. O círculo mostra o alcance do dano, inclusive em aliados.</p><p><b>2 • Rifle</b>　Acerta o primeiro alvo na linha. Tiros na cabeça tiram 50 de vida. <b>3 • Chute</b>　Empurra quem estiver à frente. <b>4 • Passar</b>　Encerra o turno sem atacar.</p><p><b>Setas</b>　↑ ↓ ajustam ângulo e ← → ajustam força. Shift dá precisão. Botão direito fixa ou solta a mira. Clique na arena ou aperte Espaço para atacar. Segure e solte para carregar a granada.</p></div><button class="gold" onclick="closeModal()">Entendi</button>',
  )
function pauseGame() {
  if (!game || game.phase === 'over') return
  modal(
    '<h2>Jogo pausado</h2><button class="gold" id="resume">Continuar</button><button class="plain" id="again">Reiniciar batalha</button><button class="plain" id="exit">Voltar à formação</button>',
  )
  $('resume').onclick = closeModal
  gameActions()
}
function gameActions() {
  $('again').onclick = start
  $('exit').onclick = () => {
    closeModal()
    game = null
    screenMode(false)
    scene.clear()
    renderSetup()
  }
}
$('pause').onclick = pauseGame
function screenMode(battle) {
  $('lobby').hidden = battle
  $('hud').hidden = $('pause').hidden = !battle
}
function start() {
  closeModal()
  resetInput()
  scene.clear()
  save()
  screenMode(true)
  game = new BW.Game([team.slice(0, size), bots.slice(0, size)], level)
  events()
  scene.draw(game, 0, 0)
  updateDeck()
}
$('start').onclick = start
function showResult() {
  const title = ['Vitória!', 'Derrota', 'Empate'][game.winner < 0 ? 2 : game.winner]
  modal(
    '<h2>' +
      title +
      '</h2><p>Ilhas Sakura　•　' +
      game.turn +
      ' turnos</p><p>Sobreviventes　' +
      game.alive(0).length +
      ' × ' +
      game.alive(1).length +
      '</p><p>Dano causado　' +
      game.stats[0] +
      '　•　 Bots　' +
      game.stats[1] +
      '</p><button class="gold" id="again">Revanche</button><button class="plain" id="exit">Voltar à formação</button>',
    false,
  )
  gameActions()
}
function hint(text, seconds = 1) {
  $('banner').textContent = text
  flash = seconds
}
function events() {
  for (const e of game.events.splice(0)) {
    scene.event(e)
    soundFX.play(e.kind)
    if (e.kind === 'turn') {
      resetInput()
      pinned = false
      high = false
      target = null
      const p = e.player
      if (!p.side) {
        // Give the player a starting arc; the mouse or keys set the actual target.
        game.setAim(p.lastAngle ?? 0.69, p.lastPower ?? 64)
      }
      hint((p.side ? 'Bot • ' : 'Sua vez • ') + p.name, 1.12)
      Art.portrait($('face'), { ...p, dir: 1 })
      $('who').textContent = p.name
      $('turn').innerHTML = 'TURNO<strong>' + game.turn + '</strong>'
      $('wind').textContent =
        'Vento  ' + (game.wind < 0 ? '← ' : '') + Math.abs(game.wind) + (game.wind > 0 ? ' →' : '')
    }
    if (['turn', 'damage', 'fall'].includes(e.kind)) {
      for (const side of [0, 1]) {
        const units = game.alive(side),
          hp = units.reduce((sum, p) => sum + p.hp, 0)
        $(side ? 'red' : 'blue').innerHTML =
          (side ? 'Bots' : 'Sua equipe') +
          '<span>' +
          hp +
          ' / ' +
          size * 100 +
          '</span><div class="meter"><b style="width:' +
          hp / size +
          '%"></b></div>'
      }
    }
    if (e.kind === 'over') showResult()
  }
}
function playing() {
  return !!game && !locked && game.phase === 'play'
}
function autoAim() {
  if (target) game.aimAt(target.x, target.y, high)
}
function selectWeapon(i) {
  if (!playing()) return
  pressed = null
  game.weapon = i
  if (i === 3) attack()
  else autoAim()
}
weapons.forEach((w, i) => {
  const button = document.createElement('button')
  button.innerHTML =
    '<em>' +
    (i + 1) +
    '</em><svg viewBox="0 0 48 48" stroke="#212247" stroke-linejoin="round" stroke-width="3">' +
    weaponArt[i] +
    '</svg>' +
    w
  button.onclick = () => selectWeapon(i)
  $('weapons').append(button)
})
$('arc').onclick = () => {
  if (!playing()) return
  high = !high
  if (!target) target = game.trace()
  autoAim()
}
$('fuse').onclick = () => {
  if (!playing()) return
  game.fuse = (game.fuse % 4) + 1
  autoAim()
}
function updateDeck() {
  const g = game,
    p = g.active,
    grenade = g.weapon === 0,
    can = playing()
  const txt = (id, v) => {
    if ($(id).textContent !== v) $(id).textContent = v
  }
  txt('moveText', 'Movimento ' + Math.ceil((g.left / BW.MOVE) * 100) + '%')
  $('moveBar').style.width = (g.left / BW.MOVE) * 100 + '%'
  Array.from($('weapons').children).forEach((b, i) => {
    b.disabled = !can
    b.classList.toggle('chosen', g.weapon === i)
  })
  $('fire').disabled = !can || !g.ready
  txt(
    'fire',
    p.side
      ? 'Bot jogando'
      : g.phase !== 'play'
        ? 'Aguarde'
        : !g.ready
          ? 'No ar'
          : pressed?.time > 0.16 && grenade
            ? 'Solte!'
            : ['Lançar', 'Atirar', 'Chutar', 'Passar'][g.weapon],
  )
  $('options').hidden = $('chargeBar').parentElement.hidden = !grenade
  $('fuse').disabled = $('arc').disabled = !can
  $('chargeBar').style.width = g.power + '%'
  txt('arc', high ? 'Arco alto · R' : 'Arco baixo · R')
  txt('fuse', 'Pavio ' + g.fuse + 's · F')
  const mode = pinned ? 'Fixa' : 'Mira'
  const angle = Math.round((Math.asin(Math.sin(g.angle)) * 180) / Math.PI)
  txt(
    'numbers',
    grenade
      ? mode + ' ' + angle + '°　 Força ' + Math.round(g.power) + '%'
      : g.weapon === 1
        ? (pinned ? 'Fixa' : 'Rifle') + '　' + angle + '°'
        : weapons[g.weapon],
  )
  txt(
    'explain',
    grenade
      ? ''
      : g.weapon === 1
        ? 'Corpo 32  •  Cabeça 50'
        : g.weapon === 2
          ? 'Dano 19 + empurrão'
          : '',
  )
  $('banner').style.opacity = flash > 0 ? 1 : 0
}
function attack() {
  if (!playing()) return
  if (game.ready && game.weapon === 0) {
    game.active.lastAngle = game.angle
    game.active.lastPower = game.power
  }
  if (!game.fire()) hint('Espere aterrissar', 0.6)
  else resetInput()
}
function begin(id) {
  if (playing() && game.ready && !pressed) pressed = { id, time: 0 }
}
function release(id) {
  if (pressed?.id === id) {
    pressed = null
    attack()
  }
}
function point(e) {
  if (!playing() || pinned || (e.pointerType === 'touch' && e.type === 'pointermove' && !e.buttons))
    return
  const r = $('world').getBoundingClientRect()
  target = { x: ((e.clientX - r.x) * 1440) / r.width, y: ((e.clientY - r.y) * 810) / r.height }
  const power = game.power
  autoAim()
  if (pressed?.time > 0.16) game.power = power
}
$('world').onpointermove = point
$('world').onwheel = (e) => {
  if (playing()) {
    target = null
    game.power = BW.clamp(game.power - Math.sign(e.deltaY) * (e.shiftKey ? 1 : 3), 5, 100)
  }
}
for (const el of [$('world'), $('fire')]) {
  el.onpointerdown = (e) => {
    if (!playing() || e.button !== 0) return
    if (el === $('world')) {
      point(e)
      if (e.pointerType === 'touch') return
    }
    el.setPointerCapture(e.pointerId)
    begin(e.pointerId)
  }
  el.onpointerup = (e) => release(e.pointerId)
  el.onpointercancel = () => (pressed = null)
}
$('fire').onclick = (e) => {
  if (!e.detail) attack()
}
$('world').oncontextmenu = (e) => {
  e.preventDefault()
  if (!playing()) return
  if (pressed) {
    pressed = null
    return
  }
  pinned = !pinned
  hint(pinned ? 'Mira fixa' : 'Mira livre', 0.62)
}
for (const b of $('touch').children) {
  const key = b.dataset.key
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    keys[key] = true
    if (key === 'KeyW') jump = true
  }
  b.onpointerup = b.onpointercancel = () => (keys[key] = false)
}
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && !e.repeat) {
    if (locked) {
      if (game?.phase !== 'over') closeModal()
    } else pauseGame()
    return
  }
  if (!playing() || e.ctrlKey || e.altKey || e.metaKey) return
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  keys[e.code] = true
  if (e.repeat) return
  if (e.code === 'KeyQ') {
    target = null
    game.setAim(Math.PI - game.angle)
  }
  if (e.code === 'KeyW') jump = true
  if (e.code === 'Space') begin('space')
  if (e.code === 'KeyR' && !game.weapon) $('arc').click()
  if (e.code === 'KeyF' && !game.weapon) $('fuse').click()
  if (/^Digit[1-4]$/.test(e.code)) selectWeapon(+e.code.slice(-1) - 1)
})
addEventListener('keyup', (e) => {
  keys[e.code] = false
  if (e.code === 'Space') release('space')
})
addEventListener('blur', () => {
  resetInput()
  if (game && !locked) pauseGame()
})
let last = performance.now(),
  acc = 0
function loop(now) {
  const dt = BW.clamp((now - last) / 1000, 0, 0.09)
  last = now
  if (!locked) {
    if (game) {
      flash -= dt
      acc += dt
      const diff = (a, b) => Number(!!keys[a]) - Number(!!keys[b])
      const input = {
        dir: diff('KeyD', 'KeyA'),
        jump,
        aim: diff('ArrowUp', 'ArrowDown'),
        power: diff('ArrowRight', 'ArrowLeft'),
        fine: keys.ShiftLeft || keys.ShiftRight,
      }
      if (input.aim || input.power) target = null
      while (acc >= BW.STEP) {
        if (pressed && game.weapon === 0) {
          pressed.time += BW.STEP
          if (pressed.time > 0.16) {
            game.power = 5 + Math.min(95, (pressed.time - 0.16) * 69)
            target = null
          }
        }
        const { x, y } = game.active
        game.step(input)
        jump = input.jump = false
        acc -= BW.STEP
        if (playing() && (x !== game.active.x || y !== game.active.y)) autoAim()
        events()
        if (locked) break
      }
      scene.draw(game, now / 1000, dt)
      updateDeck()
    }
    fx.tick(dt)
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
