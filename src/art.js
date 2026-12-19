const Art = (() => {
  const caps = ['Shinobi', 'Rōnin', 'Gatinho', 'Coroa', 'Aviador', 'Coelho']
  const dye = ['#148af5', '#fa4351', '#05c8a0', '#905aff', '#ff8a18', '#f64ca0']
  const ink = '#271930'
  function artist(c) {
    function fill(color, w = 0, stroke = ink) {
      c.fillStyle = color
      c.fill()
      if (w) {
        c.strokeStyle = stroke
        c.lineWidth = w
        c.stroke()
      }
    }
    function path(d, color, w = 0, stroke = ink) {
      const p = new Path2D(d)
      if (color) {
        c.fillStyle = color
        c.fill(p)
      }
      if (w) {
        c.lineWidth = w
        c.strokeStyle = stroke
        c.stroke(p)
      }
    }
    function oval(x, y, a, b, color, w = 0, rot = 0) {
      c.beginPath()
      c.ellipse(x, y, a, b, rot, 0, Math.PI * 2)
      fill(color, w)
    }
    function rect(x, y, w, h, r, color, line = 0) {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      fill(color, line)
    }
    return { path, oval, rect }
  }
  function hero(c, u, x, y, scale = 1, t = 0, weapon = -1, angle = 0, kick = false) {
    c.save()
    c.translate(x, y)
    c.scale(scale * (u.dir || 1), scale)
    c.lineJoin = c.lineCap = 'round'
    const { path, oval, rect } = artist(c),
      color = dye[u.tint],
      hat = u.hat
    const run = u.moving ? Math.sin(u.walk * 0.11) : 0
    const air = u.grounded === false
    if (u.hit > 0) c.rotate(-0.26)
    const swing = air ? 7 : run * 8
    oval(-18 - swing, -8 - (air ? 9 : 0), 15, 8, '#49324c', 4)
    oval(18 + swing, kick ? -34 : -8 - (air ? 2 : 0), 15, kick ? 15 : 8, '#49324c', 4)
    c.translate(0, (air ? -3 : Math.sin(3 * t) * 1.7 - Math.abs(run) * 3) - 1)
    // Little jacket and the two tails of a wind-blown scarf
    path('M-25 -34 Q-50 -36 -68 -19 L-59 -15 L-61 -6 Q-40 -23 -22 -20Z', color, 4)
    path('M-23 -43 Q-48 -57 -76 -42 L-66 -37 L-70 -29 Q-45 -39 -20 -28Z', color, 4)
    path('M-24 -45 L-28 -14 Q0 -5 28 -14 L22 -45Z', color, 4)
    path('M-18 -36 L9 -12 M21 -37 L-5 -16', null, 6, ink)
    rect(-7, -21, 14, 9, 2, '#ffcd39', 3)
    // Toast with a double baked crust
    const loaf =
      'M-41 -46 L-43 -76 C-59 -86 -52 -110 -29 -113 Q-13 -118 3 -113 Q22 -117 36 -110 C55 -104 55 -85 43 -77 L42 -46 Q40 -31 25 -31 L-24 -31 Q-39 -31 -41 -46Z'
    path(loaf, '#b95223', 5)
    c.save()
    c.translate(1, -6)
    c.scale(0.96, 0.9)
    path(loaf, '#ffac39')
    c.translate(3, -10)
    c.scale(0.88, 0.86)
    path(loaf, '#fff1b7', 2, '#e88a30')
    c.restore()
    path('M-40 -93 Q-39 -104 -24 -105', null, 5, '#ffe681')
    for (const [a, b] of [
      [-31, -72],
      [32, -48],
      [-22, -42],
      [31, -80],
    ])
      oval(a, b, 2, 2, '#e9ad59')
    oval(-24, -53, 9, 5, '#ff9882')
    oval(31, -53, 7, 5, '#ff9882')
    if (u.hit > 0) {
      path('M-22 -68 L-9 -60 L-22 -55 M27 -68 L15 -60 L27 -55', null, 5)
    } else {
      for (const i of [-1, 1]) {
        oval(4 + i * 18, -64, 5, 9, ink)
        oval(5 + i * 18, -68, 1.6, 2, 'white')
        path('M' + (4 + i * 7) + ' -70 l' + i * 19 + ' -8', null, 5)
      }
    }
    path('M-4 -52 Q5 -45 14 -54', null, 4)
    if (hat === 0 || hat === 2 || hat === 5) {
      if (hat === 2)
        for (const i of [-1, 1]) {
          c.save()
          c.scale(i, 1)
          path('M10 -106 Q42 -148 45 -126 L48 -91Z', color, 4)
          path('M24 -106 L39 -123 L41 -100Z', '#ffacce')
          c.restore()
        }
      if (hat === 5)
        for (const i of [-1, 1]) {
          oval(i * 22, -127, 13, 32, '#fff1e2', 4, i * -0.22)
          oval(i * 22, -127, 6, 23, '#ff92ae', 0, i * -0.22)
        }
      path('M-48 -98 Q0 -103 48 -97 L48 -80 Q0 -85 -48 -80Z', color, 4)
      path('M-43 -94 Q-10 -98 37 -94', null, 3, '#ffffff88')
      rect(-12, -102, 32, 23, 6, '#e5f9ff', 3)
      path('M4 -99 L12 -91 L4 -83 L-4 -91Z', color, 2)
    } else if (hat === 1) {
      path('M-46 -83 Q-51 -52 -25 -33 M46 -83 Q52 -52 27 -33', null, 4)
      path('M-65 -88 Q-48 -102 -4 -129 Q1 -133 6 -129 Q46 -103 65 -88 Q9 -73 -65 -88Z', '#f79b24', 5)
      path('M-58 -90 L0 -128 L59 -90 Q24 -98 -58 -90', '#ffda62')
      for (let i = -2; i < 3; i++) path('M0 -125 L' + i * 21 + ' -91', null, 2, '#ba6020')
      path('M-65 -88 Q0 -77 65 -88', null, 6)
      path('M-37 -82 Q0 -78 37 -82', null, 4, color)
    } else if (hat === 3) {
      path('M-31 -95 L-43 -130 L-17 -116 L0 -141 L16 -116 L43 -130 L31 -95Z', '#ffca27', 5)
      rect(-35, -103, 70, 12, 5, '#ffe15e', 3)
      oval(0, -109, 9, 11, color, 3)
    } else {
      rect(-49, -99, 98, 17, 6, '#6a4035', 4)
      for (const i of [-1, 1]) {
        oval(2 + i * 22, -92, 20, 18, '#ffc037', 4)
        oval(2 + i * 22, -92, 14, 13, '#48dcff', 3)
        path('M' + (i * 22 - 5) + ' -90 l9 -9', null, 5, 'white')
      }
    }
    oval(-30, -24, 12, 11, '#ffde95', 4)
    c.save()
    c.translate(27, -27)
    if (weapon === 1) {
      c.translate(0, -23)
      c.rotate(u.dir === -1 ? angle - Math.PI : -angle)
      rect(-5, -7, 67, 15, 3, '#4b506a', 4)
      rect(13, -11, 20, 9, 2, '#ffb331', 3)
      rect(50, -9, 9, 20, 2, '#8899ae', 3)
      rect(-2, 3, 16, 16, 3, '#8a4b30', 3)
    }
    oval(5, 0, 12, 11, '#ffde95', 4)
    if (weapon === 0) {
      oval(17, -11, 14, 15, '#557150', 4)
      rect(11, -30, 12, 8, 2, '#ffd356', 3)
      path('M7 -13 h20 M17 -22 v20', null, 3)
    }
    c.restore()
    c.restore()
  }
  function portrait(el, u, scale = 1) {
    const c = el.getContext('2d')
    c.clearRect(0, 0, el.width, el.height)
    c.save()
    c.scale(el.width / 200, el.height / 200)
    hero(c, u, 105, 175, scale, 0)
    c.restore()
  }
  function terrain(g) {
    const el = document.createElement('canvas')
    el.width = 1440
    el.height = 680
    const c = el.getContext('2d'),
      { oval, path, rect } = artist(c)
    let seed = 3525
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    c.fillStyle = '#573e55'
    c.fillRect(0, 0, 1440, 680)
    // Faceted slabs
    for (let y = 395; y < 720; y += 39)
      for (let x = -50; x < 1480; ) {
        const w = 24 + Math.floor(rand() * 58),
          h = 37 + rand() * 24
        c.save()
        c.translate(x, y - rand() * 8)
        c.scale(w / 50, h / 50)
        path(
          'M1 3 L33 0 L49 13 L45 42 L14 49 L0 32Z',
          ['#a05b45', '#9b5847', '#875053', '#bb7350', '#78424a'][Math.floor(rand() * 5)],
          2,
          '#5c3744',
        )
        path('M1 3 L33 0 L49 13 L24 11 L9 23Z', '#ffbf743d')
        path('M45 42 L14 49 L0 32 L19 37 L37 28 L49 13Z', '#411f4044')
        c.restore()
        x += w
      }
    for (let i = 0; i < 1200; i++)
      oval(rand() * 1440, 430 + rand() * 247, rand() * 4, rand() * 2, '#361f4038')
    const shade = c.createLinearGradient(0, 480, 0, 680)
    shade.addColorStop(0, '#571a3800')
    shade.addColorStop(1, '#291a4de6')
    c.fillStyle = shade
    c.fillRect(0, 400, 1440, 280)
    c.clearRect(0, 0, 1440, 410)
    let mask = c.getImageData(0, 0, 1440, 680)
    for (let y = 410; y < 680; y++)
      for (let x = 0; x < 1440; x++) {
        const i = (y * 1440 + x) * 4
        if (!g.solid(x, y)) {
          mask.data[i + 3] = 0
          continue
        }
        const depth = y - BW.surface(x)
        const rim = !g.solid(x - 3, y) || !g.solid(x + 3, y) || !g.solid(x, y + 4)
        const edge = !g.solid(x, y - 4)
        let color = rim ? [56, 34, 63] : edge ? [255, 179, 84] : null
        const wave = Math.sin(x * 0.084) * 3 + Math.cos(x * 0.237) * 2 + Math.cos(x * 0.32) * 1.2
        if (depth < 33 + wave && !rim)
          color =
            depth < 4
              ? [244, 255, 118]
              : depth < 11 + wave
                ? [161, 228, 43]
                : depth < 18 + wave
                  ? [97, 181, 41]
                  : depth < 24 + wave
                    ? [38, 122, 59]
                    : depth < 27 + wave
                      ? [61, 63, 41]
                      : [239, 147, 60]
        if (color) mask.data.set(color, i)
      }
    c.putImageData(mask, 0, 0)
    for (let x = 16; x < 1428; x += 3) {
      const y = BW.surface(x)
      if (!y || !g.solid(x, y)) continue
      if (rand() > 0.37)
        path(
          'M' + x + ' ' + (y + 6) + ' l' + (rand() * 10 - 5) + ' ' + (-7 - rand() * 10) + ' l6 14Z',
          rand() > 0.5 ? '#cce936' : '#8cca31',
        )
      if (rand() < 0.065) {
        oval(x, y - 4, 4, 4, '#fff5cd')
        oval(x, y - 4, 2, 2, '#ffa829')
      }
      if (rand() < 0.036) {
        const h = rand() * 58 + 25
        for (let j = 0; j < h; j += 6)
          oval(
            x + Math.sin(j * 0.1) * 4,
            y + 18 + j,
            4,
            7,
            j % 4 ? '#529825' : '#95c529',
            1,
            j % 4 ? 0.7 : -0.7,
          )
      }
    }
    return el
  }
  function torii(c, x, y, s) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    const { rect, path, oval } = artist(c)
    for (let i of [-1, 1]) {
      rect(i * 52 - 6, -126, 12, 129, 2, '#c53628', 3)
      rect(i * 52 - 8, -26, 16, 26, 1, '#313153', 2)
      rect(i * 52 - 3, -114, 3, 83, 0, '#ff8750')
      rect(i * 74 - 1, -92, 2, 27, 0, '#52243f')
      oval(i * 74, -59, 10, 14, '#ff5640', 2)
      rect(i * 74 - 6, -75, 12, 5, 1, '#462439')
      rect(i * 74 - 6, -47, 12, 5, 1, '#462439')
    }
    rect(-83, -98, 166, 9, 1, '#ed4d31', 3)
    path('M-97 -138 Q0 -120 97 -138 L82 -118 Q0 -107 -82 -118Z', '#d73324', 3)
    path('M-103 -143 Q0 -125 103 -143 L95 -134 Q0 -118 -95 -134Z', '#233758', 3)
    rect(-11, -118, 22, 32, 1, '#f6b539', 3)
    rect(-7, -114, 14, 24, 1, '#304361')
    path('M0 -111 l5 9 -5 9 -5 -9Z', '#ffd664')
    c.restore()
  }
  return { hero, portrait, terrain, torii, caps, dye, artist }
})()
