import { rooms, walls, floors, glazing } from './plan.js'
const plaster = '#e6dfd0'
export function shell(m) {
  const { box, zone, roof } = m
  for (const [a, b, c, d, i] of floors) {
    zone(i)
    const tile = [0, 1, 2, 5].includes(i) || (i === 4 && b > 7000)
    function floor(start, end, tiled) {
      box(
        (a + c) / 2,
        -43,
        (start + end) / 2,
        c - a,
        86,
        end - start,
        tiled ? '#d4c8b9' : '#a77e60',
        tiled ? 'slab' : 'plank',
      )
    }
    if (i === 4 && d > 7100) {
      floor(b, 7149, false)
      floor(7149, d, true)
    } else floor(b, d, tile)
    zone(i, roof)
    const h = i === 2 && a >= 7575 ? 2890 : rooms[i].h
    box((a + c) / 2, h + 160, (b + d) / 2, c - a + 1, 320, d - b + 1, '#faf6ee', 'wall')
  }
  for (const [a, b, c, d, i] of walls) {
    zone(i)
    const colors = ['#d7c6ad', '#ded3c3', '#e2d7c4', '#d5c9be', '#ddd3cb', '#a79887', '#dbd1c2']
    box(
      (a + c) / 2,
      1500,
      (b + d) / 2,
      c - a,
      3000,
      d - b,
      colors[i],
      i === 1 ? 'slab' : i === 5 ? 'stone' : 'wall',
    )
    box(
      (a + c) / 2,
      32,
      (b + d) / 2,
      c - a + 6,
      64,
      d - b + 6,
      i === 1 || i === 5 ? colors[i] : '#bfaf99',
      'plain',
    )
  }
  zone(0)
  box(2504, 1520, 3820, 1182, 3040, 160, plaster, 'wall')
  box(2504, 2816, 3395, 1182, 460, 690, '#c8b5a4', 'wood', 0, roof)
  // Доборы и фасадные простенки.
  zone(2)
  box(7200, 1448, 1998, 1350, 2896, 9, plaster, 'wall')
  zone(3)
  box(5460, 2778, 4302, 4290, 226, 11, plaster, 'wall', 0, roof)
  box(7603, 2778, 3050, 56, 226, 2500, plaster, 'wall', 0, roof)
  for (const [a, z, w, sill, h, i] of glazing) {
    zone(i)
    const mid = a + w / 2
    box(mid, sill / 2, z + 110, w, sill, 220, plaster, 'wall')
    box(mid, sill, z + 61, w + 24, 26, 198, '#f1e7d8', 'stone')
    box(mid, (3000 + h + sill) / 2, z + 110, w, 3000 - h - sill, 220, plaster, 'wall', 0, roof)
    box(mid, 1490, z + 260, w + 800, 3910, 24, '#c7e4f8', 'outside')
    const edges = i === 4 ? [0, 650, 1515, 2374, w] : [0, w * 0.26, w * 0.7, w]
    for (const dx of edges) box(a + dx, sill + h / 2, z + 70, 65, h, 89, '#837265', 'plain', 5)
    for (const y of [sill + 24, sill + h - 25, sill + h * 0.25]) box(mid, y, z + 70, w, 54, 76, '#8e8073')
    for (const s of [-1, 1]) box(mid + 270 * s, sill + 1060, z + 17, 18, 176, 25, '#aba79f', 'metal', 5)
    if (i === 3 || i === 4 || i === 6) {
      box(mid, 2, z - 120, 1510, 5, 205, '#635a53', 'metal')
      for (let k = 0; k < 95; k++) box(mid - 745 + k * 15.8, 5, z - 120, 10, 5, 198, '#b4ac9d', 'metal')
    }
    curtains(m, i, z, i === 4 ? 0 : i === 6 ? 7800 : 3315, i === 4 ? 3095 : i === 6 ? 11400 : 7575)
  }
}
function curtains(m, i, z, left, right) {
  const h = rooms[i].h - 25,
    span = right - left
  const fabric = i === 3 ? '#ae9680' : i === 4 ? '#b8b2a1' : '#9f927d'
  for (const s of [-1, 1]) {
    const g = m.group(s === -1 ? left : right, 0, z - 128)
    const width = i === 4 ? 330 : span * 0.23
    const drape = m.group(0, 0, 0, 0, g)
    const act = m.action(drape, 'Штора', 'sx', 0)
    act.delta = span / 2 / width - 1
    act.verbs = ['Задёрнуть', 'Раздвинуть']
    const n = 20
    for (let j = 0; j < n; j++) {
      const offset = (-s * (j + 0.5) * width) / n
      m.box(offset, h / 2 + 6, Math.cos(j * 2.15) * 29, width / n + 19, h, 78, fabric, 'fabric', 18, drape)
    }
    for (let j = 0; j < 20; j++)
      m.box(
        (-s * (j + 0.5) * span) / 40,
        h / 2 + 7,
        83 + 20 * Math.sin(j * 1.7),
        span / 40 + 14,
        h,
        7,
        '#fcf9eb',
        'glass',
        0,
        g,
      )
  }
}
const lights = [
  [
    [2830, 1550],
    [3630, 1550],
    [4470, 1550],
  ],
  [
    [935, 2280],
    [1460, 2740],
  ],
  [
    [4540, 3090],
    [5320, 3090],
    [6140, 3090],
    [8190, 2500],
  ],
  [
    [7070, 4310],
    [7070, 5200],
    [7070, 6180],
    [7070, 7120],
    [7070, 7900],
    [6060, 7900],
    [5120, 7900],
    [4210, 7900],
  ],
  [
    [1570, 4880],
    [1530, 6000],
    [1410, 7850],
    [2160, 7850],
  ],
  [
    [7630, 1300],
    [8430, 1300],
    [9040, 1300],
    [9020, 595],
  ],
  [
    [8730, 3700],
    [9710, 3700],
    [10600, 3700],
    [8730, 5680],
    [9710, 5680],
    [10600, 5680],
  ],
]
function switchAt(m, i, x, z, angle, y = 1010, fixture) {
  m.zone(i)
  const g = m.group(x, y, z, angle)
  const a = m.action(g, 'Свет · ' + (fixture || rooms[i].title), 'rx', 0)
  a.rocker = true
  a.light = fixture ? m.actions.find((rec) => rec.name === fixture && rec.room === i).light : i
  m.box(0, 0, 0, 87, 87, 11, '#393733', 'metal', 4, g)
  m.box(0, 0, 9, 73, 75, 12, '#5c564e', 'plain', 3, g)
  m.box(0, 18, 16, 23, 4, 4, '#ffd392', 'light', 0, g)
}
export function electrical(m) {
  const { box, rod, roof, zone } = m
  lights.forEach((list, i) => {
    zone(i, roof)
    const g = m.lamp('Основной свет', 0, 0, 0, false)
    for (const [x, z] of list) {
      const y = i === 2 && x > 7575 ? 2890 : rooms[i].h
      rod(x, y - 11, z, 47, 24, '#504f48', 'metal', g)
      rod(x, y - 24, z, 37, 5, '#fff2c8', 'light', g)
    }
  })
  zone(4, roof)
  const track = m.lamp('Трековые светильники')
  for (const z of [4800, 6620]) {
    box(1520, 2876, z, 2890, 40, 52, '#33302e', 'metal', 0, track)
    for (const x of [560, 1020, 2140, 2590]) rod(x, 2848, z, 29, 30, '#ffecd3', 'light', track)
  }
  zone(3, roof)
  box(5450, 2672, 4312, 4250, 13, 16, '#fff0c1', 'light', 0, m.lamp('Подсветка потолка'))
  zone(6, roof)
  box(11250, 2875, 4670, 24, 16, 3890, '#fff0c1', 'light', 0, m.lamp('Подсветка изголовья'))
  for (const v of [
    [0, 1932, 1720, 90],
    [1, 1932, 2910, 90],
    [2, 3333, 4176, 90],
    [3, 3333, 4270, 90],
    [3, 3333, 4364, 90, 1010, 'Свет над столом'],
    [4, 3333, 4458, 90],
    [5, 7710, 2019, 0],
    [6, 7820, 3310, 90],
    [4, 3080, 5540, -90, 1010, 'Трековые светильники'],
    [6, 11342, 3520, -90, 755, 'Подсветка изголовья'],
    [6, 11342, 5800, -90, 755, 'Подвес у кровати'],
    [5, 7449, 58, 0, 970, 'Подсветка зеркала'],
    [1, 1015, 1532, 0, 1050, 'Подсветка зеркала'],
    [2, 5040, 2047, 0, 1060, 'Подсветка столешницы'],
  ])
    switchAt(m, ...v)
}
