import * as T from 'three'

// Сетка ткани с общей нормалью на сгибах, у которой можно показать и изнанку.
export function sheet(cols, rows, sample, reverse = false) {
  const positions = [],
    indices = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      positions.push(...sample(i / cols, j / rows))
      if (i && j) {
        const d = j * (cols + 1) + i,
          a = d - cols - 2
        if (reverse) indices.push(a, d - 1, d, a, d, a + 1)
        else indices.push(a, d, d - 1, a, a + 1, d)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.userData.grid = [cols + 1, rows + 1]
  return geo
}
export function curtain(m, g, side, w, h, c, thin = false) {
  const waves = thin ? 18 : Math.max(4, Math.round(w / 108))
  const shape = (u, v) => {
    const swing = (1 - v) * Math.sin(17 * u + 3.1 * v)
    const phase = u * waves * 2 * Math.PI + 0.6 * Math.sin(u * 19 + 2 * v) + 0.9 * swing
    const fold = Math.cos(phase) + 0.18 * Math.sin(2 * phase)
    const volume = (thin ? 19 : 41) * (0.83 + 0.12 * Math.cos(v * 5.2) + 0.087 * Math.sin(u * 19 - v))
    const x = -side * (w * u + 3 * Math.sin(u * 15) * (1 - v))
    const y = 8 + v * h + Math.sin(phase * 1.1) * 2.1 * (1 - v)
    return [x, y, (thin ? 77 : -13) + volume * fold + 7 * Math.sin(6 * v + u * 5) + 5 * swing]
  }
  const front = side === -1
  const kind = thin ? 'sheer' : 'drape'
  m.shape(sheet(waves * 10, 13, shape, front), 0, 0, 0, c, kind, g)
  if (!thin) {
    m.shape(sheet(waves * 10, 13, shape, !front), 0, 0, 2, c, kind, g)
    for (const v of [0.026, 0.962]) {
      m.pipe(
        Array.from({ length: waves * 8 + 1 }, (_, j) => {
          const [x, y, z] = shape(j / (waves * 8), v)
          return [x, y, z - 1]
        }),
        1.4,
        '#77665a',
        kind,
        g,
      )
    }
  }
}

// Край уходит вниз по дуге, затем свисает рядом с боковиной кровати.
function blanketPoint(u, v, top) {
  const along = 2 * u - 1,
    s = Math.sign(along),
    a = Math.abs(along)
  const amount = Math.max(0, (a - 0.73) / 0.27)
  const drop = Math.pow(amount, 1.56)
  const angle = Math.min(1, amount * 2.7) * Math.PI * 0.5
  const x = s * (Math.min(a, 0.73) * 1060 + Math.sin(angle) * (top ? 109 : 71))
  const z = top
    ? 1145 + 752 * v + 74 * along + 10 * Math.cos(12 * u + 2 * v)
    : 650 + 1504 * v + 9 * Math.sin(9 * u)
  // Оба слоя повторяют складки в одной точке матраса, хотя длина
  // и угол укладки пледа отличаются от нижнего одеяла.
  const alongBed = (z - 650) / 1504
  const wave = Math.sin(alongBed * 18 + u * 7) + 0.42 * Math.sin(alongBed * 44 + u * 9)
  const crease =
    5 * Math.sin(16 * u + 8 * alongBed) +
    2.5 * Math.cos(45 * u - 9 * alongBed) +
    6 * Math.cos(21 * alongBed + Math.sin(u * 11))
  const fall = top ? 358 : 267
  const hem = top ? 11 * Math.cos(6.283 * v) * Math.exp(-5 * Math.min(v, 1 - v)) : 0
  const pleat = Math.sin(9 * v + 2 * u) + 0.71 * Math.sin(22 * v - u * 4)
  const ridge = Math.exp(-(((v - 0.69 + 0.057 * Math.sin(7 * u)) / 0.043) ** 2)) * 19
  // Волны от подворота плавно затухают к середине кровати.
  const sideFold =
    Math.exp(-((a - 0.79) ** 2) / 0.065) * Math.sin(29 * alongBed + u * 5 + Math.sin(8 * alongBed))
  const tuck = Math.exp(-((v - 0.12 - 0.024 * Math.sin(9 * u)) ** 2) / 0.003)
  const y = (top ? 687 + ridge + 10 * pleat + 21 * tuck : 655) - fall * drop + crease + hem + 13 * sideFold
  return [x + s * drop * wave * 18, y, z]
}
export function bedding(m, g) {
  const duvet = (u, v) => blanketPoint(u, v, false)
  const throwPoint = (u, v) => blanketPoint(u, v, true)
  m.shape(sheet(82, 40, duvet, true), 0, 0, 0, '#504c50', 'duvet', g)
  m.shape(sheet(82, 44, throwPoint, true), 0, 0, 0, '#766664', 'throw', g)
  for (const v of [0, 1]) {
    // Небольшой подворот закрывает зазор между слоями текстиля.
    for (const top of [false, true]) {
      const turn = (u, f) => {
        const [x, y, z] = blanketPoint(u, v, top)
        const height = top ? 44 : 101
        const dx = Math.abs(x) > 785 ? Math.sign(x) * f * (top ? 57 : 29) : 0
        return [x - dx, y - height * f, z + (v ? 1 : -1) * Math.sin(f * Math.PI) * (top ? 7 : 22)]
      }
      m.shape(sheet(82, 6, turn, v === 1), 0, 0, 0, top ? '#796c65' : '#534e50', top ? 'throw' : 'duvet', g)
    }
    const hem = Array.from({ length: 83 }, (_, j) => throwPoint(j / 82, v))
    m.pipe(hem, 6, '#746460', 'fabric', g)
  }
  for (const s of [-1, 1]) {
    const u = s === -1 ? 0 : 1
    for (let j = 0; j < 68; j++) {
      const [x, y, z] = throwPoint(u, j / 67)
      m.pipe(
        [
          [x, y, z],
          [x + s * 4, y - 15, z + 2],
          [x + s * 2, y - 73 + 12 * Math.sin(j), z + 4 * Math.sin(j * 4)],
        ],
        2.65,
        '#75645c',
        'fabric',
        g,
      )
    }
  }
}

export function leaf(m, g, x, y, z, a, len, color) {
  const shape = (u, v) => {
    const w = (2 * u - 1) * Math.pow(Math.sin(v * Math.PI), 0.78) * len * 0.235
    const l = len * v * 0.84
    const rise = len * (0.36 * Math.sin(v * Math.PI * 0.86) - 0.28 * v * v) - Math.abs(w) * 0.39
    return [
      x + Math.cos(a) * l + Math.sin(a) * w,
      y + rise + 0.09 * w * Math.sin(v * 22),
      z + Math.sin(a) * l - Math.cos(a) * w,
    ]
  }
  for (const back of [false, true]) m.shape(sheet(4, 9, shape, back), 0, 0, 0, color, 'leaf', g)
  m.pipe(
    Array.from({ length: 6 }, (_, j) => shape(0.5, j * 0.18)),
    1.12,
    '#8a9458',
    'plain',
    g,
  )
}
