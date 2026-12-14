import { leaf } from './cloth.js'
import { rad } from './plan.js'
const brass = '#b79565',
  liner = '#c7b097',
  edge = '#dbc6aa'
export function grooves(m, g, x, y, z, w, h, color, spacing = 22) {
  const count = Math.floor(w / spacing)
  for (let j = 0; j < count; j++)
    m.box(x - w / 2 + ((j + 0.5) * w) / count, y, z, (w / count) * 0.69, h, 10, color, 'wood', 0, g)
}
// Локальная ось +Z направлена из шкафа в комнату. Ноль по высоте у низа корпуса.
export function carcass(m, g, w, h, d, count = 2, color = liner, moving = [], topPanel = true) {
  const { box } = m
  for (const sign of [-1, 1]) box(sign * (w / 2 - 9), h / 2, 0, 18, h, d, color, 'wood', 0, g)
  box(0, h / 2, -d / 2 + 6, w - 36, h - 20, 12, color, 'wood', 0, g)
  const shelves = []
  for (let j = 0; j <= count + 1; j++) {
    if (!topPanel && j === count + 1) continue
    const y = 9 + ((h - 18) * j) / (count + 1)
    if (!moving.includes(j)) {
      box(0, y, 0, w - 36, 18, d - 10, edge, 'wood', 0, g)
      continue
    }
    const slide = m.group(0, y, 0, 0, g)
    box(0, 0, 0, w - 53, 18, d - 20, color, 'wood', 2, slide)
    box(0, 13, d / 2 - 12, w - 53, 42, 6, brass, 'metal', 1, slide)
    for (const sign of [-1, 1]) box(sign * (w / 2 - 25), 0, 0, 12, 22, d - 30, brass, 'metal', 1, g)
    shelves.push(slide)
  }
  return shelves
}
export function sliding(m, slide, door, name, w, d) {
  const a = m.action(slide, name, 'pz', d * 0.64)
  a.bounds = [-w / 2, -9, -d / 2, w / 2, 135, d / 2]
  a.behind = door.userData.action
  a.verbs = ['Выдвинуть', 'Задвинуть']
}
export function front(m, g, x, y, z, w, h, name, color, opts = {}) {
  const { box, group, action } = m,
    dir = opts.right ? -1 : 1
  const leaf = group(x - (dir * w) / 2, y, z, 0, g)
  const center = (dir * w) / 2
  const a = action(leaf, name, 'ry', -dir * rad(opts.angle ?? 94))
  a.bounds = [Math.min(0, dir * w), -h / 2, -13, Math.max(0, dir * w), h / 2, 17]
  box(center, 0, 0, w - 4, h - 4, 20, color, opts.kind ?? 'wood', 2, leaf)
  if (opts.flute) grooves(m, leaf, center, (opts.flute - h) / 2, 14, w - 6, opts.flute, color, 20)
  if (opts.pull !== false) {
    const length = opts.longPull ? 1110 : Math.min(300, h * 0.43)
    box(dir * (w - 36), Math.min(0, 990 - y), 24, 9, length, 23, opts.pull || brass, 'metal', 2, leaf)
  }
  return leaf
}
export function drawer(m, g, x, y, z, w, h, d, name, c, kind = 'wood') {
  const { group, action, box } = m
  const tray = group(x, y, z, 0, g)
  action(tray, name, 'pz', d * 0.8).bounds = [-w / 2, -h / 2, -d, w / 2, h / 2, 12]
  box(0, 0, 0, w - 5, h - 5, 21, c, kind, 3, tray)
  box(0, -h * 0.35, -d / 2, w - 38, 12, d - 20, edge, 'wood', 0, tray)
  box(0, 0, -d + 18, w - 38, h * 0.74, 15, liner, 'wood', 0, tray)
  for (const s of [-1, 1]) box(s * (w / 2 - 25), 0, -d / 2, 12, h * 0.74, d - 15, liner, 'wood', 0, tray)
  box(0, h * 0.32, 18, Math.min(w * 0.44, 195), 9, 19, brass, 'metal', 3, tray)
  return tray
}
export function cabinet(
  m,
  {
    x,
    z,
    y = 0,
    w,
    h,
    d,
    angle = 0,
    n = 2,
    draw = 0,
    color,
    name = 'Шкаф',
    kind,
    flute,
    pull,
    clothes = false,
    longPull = false,
    top = 0,
  },
) {
  const { box, rod, group } = m
  const g = group(x, y, z, angle)
  const width = w / n
  for (let j = 0; j < n; j++) {
    const cx = (j + 0.5) * width - w / 2
    const bay = group(cx, 0, 0, 0, g)
    const rail = clothes && j % 2 === 0
    const trays = carcass(
      m,
      bay,
      width,
      h,
      d - 26,
      rail || draw ? 0 : Math.floor(h / 460),
      liner,
      clothes && !rail ? [2, 3] : [],
    )
    if (rail) {
      box(0, h - top - 42, 0, width - 36, 19, d - 50, edge, 'wood', 0, bay)
      rod(0, h - top - 140, 0, 12, width - 38, brass, 'metal', bay, [0, 0, 90])
      for (let i = -1; i <= 1; i++) {
        const u = i * 90
        m.pipe(
          [
            [u, h - top - 130, 0],
            [u, h - top - 184, 0],
            [u, h - top - 235, 170],
          ],
          6,
          edge,
          'wood',
          bay,
        )
        box(u, h - top - 585, 0, 62, 740, 380, ['#857261', '#e2ddd2', '#5a625f'][i + 1], 'fabric', 29, bay)
      }
    } else if (clothes) {
      for (let i = 1; i < 4; i++)
        for (let k = 0; k < 2; k++)
          box(
            5 * k,
            (i === 1 ? 9 + (h - 18) / (Math.floor(h / 460) + 1) : 0) + 44 + 70 * k,
            24,
            width * 0.69,
            70,
            d * 0.63,
            k ? '#c5bba4' : '#e0d9c9',
            'fabric',
            27,
            i === 1 ? bay : trays[i - 2],
          )
    }
    if (draw) {
      for (let k = 0; k < draw; k++)
        drawer(m, bay, 0, ((k + 0.5) * h) / draw, d / 2, width, h / draw, d - 40, name, color, kind)
    } else {
      const right = j % 2 !== 0
      const door = front(m, bay, 0, (h - top) / 2, d / 2, width, h - top, name, color, {
        right,
        kind,
        flute,
        pull,
        longPull,
      })
      for (const tray of trays) sliding(m, tray, door, 'Полка с бельём', width - 53, d - 46)
      if (top)
        front(m, bay, 0, h - top / 2, d / 2, width, top, 'Антресоль', color, { right, kind, pull: false })
    }
  }
  return g
}
export function books(m, g, x, y, z, count = 6) {
  const palette = ['#b96c42', '#ded3ba', '#626961', '#d5aa74', '#343432', '#efe7de']
  for (let j = 0; j < count; j++) {
    const h = 161 + Math.sin(j * 4) * 33
    m.box(x + j * 29, y + h / 2, z, 27, h, 128, palette[j % 6], 'plain', 2, g)
    m.box(x + j * 29, y + h * 0.72, z + 65, 20, 4, 1, '#e6d9bb', 'plain', 0, g)
  }
}
export function plant(m, g, x, y, z, s = 1) {
  const pot = m.group(x, y, z, 0, g)
  pot.scale.setScalar(s)
  m.rod(0, 86, 0, 73, 170, '#b3a38f', 'stone', pot, undefined, 92)
  m.rod(0, 171, 0, 88, 4, '#423728', 'plain', pot)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.39,
      b = 49 + (i % 5) * 20
    const dx = Math.cos(a) * b,
      dz = Math.sin(a) * b,
      h = 310 + (i % 7) * 60
    m.pipe(
      [
        [0, 161, 0],
        [dx * 0.3, h * 0.75, dz * 0.38],
        [dx, h, dz],
      ],
      3,
      '#536044',
      'plain',
      pot,
    )
    const tone = ['#355535', '#71834a', '#4c622f', '#536b38'][i % 4]
    leaf(m, pot, dx, h, dz, a, 150 + (i % 4) * 19, tone)
    if (i % 3 === 0) leaf(m, pot, dx, h, dz, a + 1.5, 138, tone)
  }
}
export function screen(m, x, y, z, w, angle) {
  const g = m.group(x, y, z, angle),
    h = (w * 9) / 16
  m.box(0, 0, 0, w, h, 34, '#242525', 'metal', 9, g)
  m.box(0, 0, 19, w - 17, h - 17, 7, '#252629', 'metal', 2, g)
  m.box(0, -h / 2 + 3, 23, 8, 2, 2, '#c38d51', 'sign', 0, g)
}
