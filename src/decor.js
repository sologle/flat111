import { sheet } from './cloth.js'
import { plant } from './joinery.js'

const bronze = '#96724b',
  ivory = '#dfd5c7',
  ink = '#292523'
// Рельеф из дерева и натянутого полотна. Рисунок собирается из отдельных
// панелей в локальных координатах стены.
export function triptych(m) {
  const panel = m.group(7554, 1710, 7070, -90)
  for (const s of [-1, 0, 1]) {
    const x = 715 * s
    m.box(x, 0, 0, 673, 933, 32, '#dfd5ca', 'linen', 2, panel)
    const right = s > 0
    const a = right ? 1 : -1
    m.box(x - 240 * a, 0, 23, 101, 925, 15, s === 0 ? '#967158' : '#c6af99', 'wood', 0, panel)
    if (s === 0) {
      for (const y of [181, -150]) {
        const curve = Array.from({ length: 14 }, (_, j) => [
          x - 289 + j * 33,
          y + 42 * Math.sin(j * 0.5 + y),
          28,
        ])
        m.pipe(curve, 6, '#ac9786', 'plain', panel)
      }
      continue
    }
    const relief = (u, v) => {
      const t = 2 * u - 1
      const end = 248 * Math.sqrt(Math.max(0, 1 - t * t))
      return [x + 75 * a + 246 * t, a * (464 - v * (132 + end)), 30 + 5 * Math.sin(Math.PI * v)]
    }
    m.shape(sheet(30, 5, relief, a > 0), 0, 0, 0, '#805d49', 'wood', panel)
    m.box(x - a * 109, a * 299, 21, 132, 330, 9, '#e8dfd3', 'linen', 1, panel)
    m.box(x - a * 82, -a * 282, 31, 190, 360, 21, '#aa8b72', 'wood', 44, panel)
  }
}
export function headboardArt(m, bed) {
  m.box(0, 1770, 26, 1595, 1040, 54, '#e0d9ce', 'linen', 8, bed)
  // Слева — сегмент круга. Справа канавки повторяют вложенные арки.
  m.shape(
    sheet(4, 38, (u, v) => [
      -791 + 233 * u * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)),
      1255 + v * 1030,
      61,
    ]),
    0,
    0,
    0,
    '#ba9c85',
    'linen',
    bed,
  )
  for (let j = 0; j < 20; j++) {
    const r = 28 + 23 * j
    const x = 190
    const arc = Array.from({ length: 19 }, (_, k) => {
      const t = (k * Math.PI) / 18
      return [x - r * Math.sin(t), 1770 + r * Math.cos(t), 59]
    })
    m.pipe(
      [[790, 1770 + r, 59], [x + 40, 1770 + r, 59], ...arc, [x + 40, 1770 - r, 59], [790, 1770 - r, 59]],
      3.3,
      '#b3a08d',
      'plain',
      bed,
    )
  }
}

export function plantStand(m, x, z) {
  const g = m.group(x, 0, z)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const leg = m.group(186 * s, 903, 142 * t, 0, g)
      m.box(0, 0, 0, 14, 1810, 14, ink, 'metal', 0, leg, [0, 0, s * 3])
    }
  }
  for (const [j, y] of [160, 666, 1172, 1680].entries()) {
    const width = 460 - j * 54
    m.box(0, y, 0, width, 23, 305, ink, 'metal', 3, g)
    if (j === 0 || j === 2) plant(m, g, -42, y + 12, 0, j === 0 ? 0.73 : 0.66)
    else {
      m.rod(62, y + 76, 0, 62, 132, ivory, 'plain', g, undefined, 83)
      m.rod(62, y + 165, 0, 36, 49, ivory, 'plain', g)
      m.rod(62, y + 190, 0, 29, 2, '#48372b', 'plain', g)
    }
  }
}
export function stillLife(m, g) {
  m.rod(-380, 832, -112, 63, 103, '#b99f84', 'glass', g)
  m.rod(-380, 839, -112, 37, 106, '#a08b72', 'metal', g)
  for (let j = 0; j < 7; j++) {
    const angle = Math.cos(5 * j) * 23
    const h = 295 + Math.sin(j * 4) * 60
    const stalk = m.group(-380, 842, -109 + 12 * Math.sin(j), 0, g)
    stalk.rotation.z = (angle * Math.PI) / 180
    m.rod(0, h / 2, 0, 2, h, bronze, 'wood', stalk, undefined, 1, 6)
    for (let k = 0; k < 4; k++)
      m.rod(0, h - 50 + k * 33, 0, 22 - k * 4, 89, '#ba9f7d', 'linen', stalk, undefined, 13 - k * 3, 8)
  }
  for (const [i, tone] of [ivory, '#63524b', '#e6e1d6'].entries()) {
    m.box(-240 + i * 27, 880, -142, 25, 198 + 11 * i, 132, tone, 'plain', 2, g)
    m.box(-240 + i * 27, 924, -75, 18, 4, 2, bronze, 'metal', 0, g)
  }
}
export function toiletries(m, x, y, z) {
  const g = m.group(x, y, z)
  m.box(0, 3, 0, 177, 7, 107, '#b8a797', 'stone', 3, g)
  for (const s of [-1, 1]) {
    const h = s > 0 ? 118 : 107
    const color = s > 0 ? '#604533' : '#c3b39c'
    m.rod(s * 39, h / 2 + 6, 0, 31, h, color, 'plain', g)
    m.rod(s * 39, h + 13, 0, 31, 16, color, 'plain', g, undefined, 14)
    m.rod(s * 39, h * 0.54, 0, 31.6, 49, '#ede7dd', 'plain', g)
    for (let j = 0; j < 3; j++)
      m.box(s * 39, h * 0.54 + 5 - j * 7, 32, j === 0 ? 26 : 15, 2, 1, ink, 'plain', 0, g)
    m.rod(s * 39, h + 33, 0, 14, 26, ink, 'metal', g)
    m.rod(s * 39, h + 50, 0, 6, 16, bronze, 'metal', g)
    m.box(s * 39 + 6, h + 59, 6, 39, 7, 14, ink, 'metal', 2, g)
  }
}
