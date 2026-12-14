import { bedding } from './cloth.js'
import { pillow } from './forms.js'
import { cabinet, books, plant, screen, grooves, carcass, front } from './joinery.js'
import { chair } from './common.js'

const bone = '#ece1d1',
  oak = '#8b684e',
  dark = '#292623',
  gold = '#b7905b'
export function cushions(m, g, colors, width = 404, y = 637) {
  colors.forEach((c, j) => {
    const x = (j - (colors.length - 1) / 2) * (width * 0.92)
    pillow(m, g, x, y - 13, -95, width * 1.12, width * 1.06, 188, c, [
      -16 - j * 3,
      j * 7 - 10,
      (-1) ** j * (11 + j * 2),
    ])
  })
}
function sofa(m, x, z, w, d, a, c, colors) {
  const g = m.group(x, 0, z, a)
  const { box } = m
  box(0, 125, 0, w - 90, 155, d - 130, '#5d503e', 'wood', 38, g)
  box(0, 252, 0, w, 259, d, c, 'fabric', 54, g)
  box(0, 525, -d / 2 + 128, w - 45, 517, 243, c, 'fabric', 68, g, [-5, 0, 0])
  for (let i = 0; i < 3; i++) {
    const cx = ((w - 313) * (i - 1)) / 3,
      sw = (w - 329) / 3
    box(cx, 408, 74, sw, 192, d - 196, c, 'fabric', 49, g)
    // Кант повторяет скругление подушки.
    for (const y of [353, 466]) {
      const points = []
      for (let j = 0; j <= 32; j++) {
        const theta = (Math.PI * j) / 16
        const round = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.205)
        points.push([
          cx + (sw / 2 - 3) * round(Math.cos(theta)),
          y,
          74 + ((d - 196) / 2 - 3) * round(Math.sin(theta)),
        ])
      }
      m.pipe(points, 3.8, c, 'fabric', g)
    }
  }
  for (const s of [-1, 1]) box(s * (w / 2 - 78), 427, 5, 156, 521, d - 48, c, 'fabric', 44, g)
  cushions(m, g, colors, 373, 687)
}
function rug(m, x, z, w, d) {
  m.box(x, 8, z, w, 15, d, '#d7cabe', 'rug', 6)
}
export function living(m) {
  const { zone, group, box, rod, ball, pipe } = m
  zone(3)
  rug(m, 5380, 7030, 2850, 2280)
  sofa(m, 7075, 7060, 2460, 1000, -90, '#b5aa9a', ['#cc914b', '#d2c8b7', '#275640', '#66645e'])
  chair(m, 4385, 8030, 137, '#eadac0', 1.23)
  const table = group(5640, 0, 7180)
  rod(0, 386, 0, 429, 44, '#392f2a', 'stone', table, undefined, 429, 48)
  for (let i = 0; i < 3; i++) {
    const support = group(0, 0, 0, i * 60, table)
    for (const dx of [-305, 305]) box(dx, 190, 0, 15, 359, 20, gold, 'metal', 3, support)
    for (const y of [26, 361]) box(0, y, 0, 619, 16, 20, gold, 'metal', 3, support)
  }
  box(51, 429, 47, 211, 37, 310, bone, 'plain', 2, table, [0, 17, 0])
  box(39, 454, 34, 196, 16, 287, dark, 'plain', 2, table, [0, 17, 0])
  const tv = group(3320, 0, 6950, 90)
  box(0, 1440, 18, 1910, 2880, 32, '#967c66', 'wood', 0, tv)
  grooves(m, tv, 0, 1450, 45, 1880, 2880, '#c4ac95', 21)
  cabinet(m, {
    x: 3550,
    z: 6950,
    w: 2800,
    h: 394,
    d: 441,
    y: 92,
    n: 4,
    angle: 90,
    draw: 1,
    name: 'Тумба под телевизором',
    color: '#e4ded5',
    kind: 'plain',
  })
  for (const s of [-1, 1]) {
    const rack = group(s * 1170, 500, 164, 0, tv)
    carcass(m, rack, 452, 2394, 305, 6, oak)
    for (const row of [0, 2, 3, 4, 5]) books(m, rack, -152, row * 339 + 18, 0, 9 + (row % 3))
    plant(m, rack, 0, 356, 0, 0.61)
  }
  screen(m, 3420, 1338, 6950, 1670, 90)
  box(3470, 2020, 6950, 121, 94, 1460, dark, 'metal', 12)
  const art = group(7560, 1710, 7070, -90)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 715
    box(x, 0, 0, 673, 933, 30, '#decab6', 'fabric', 3, art)
    box(x + 120, 0, 19, 76, 924, 8, '#957662', 'wood', 0, art)
    ball(x - 44, 164 * (j % 2 ? 1 : -1), 28, 355, 392, 10, j === 1 ? '#805a44' : '#a9866f', 'plain', art)
    box(x - 189, 0, 36, 185, 927, 8, '#ece0cf', 'fabric', 0, art)
  }
  rod(7500, 1430, 5520, 8, 1450, dark, 'metal')
  ball(7440, 1920, 5520, 123, 123, 123, '#ffe7bb', 'light', m.lamp('Бра гостиной'))
  pipe(
    [
      [7540, 1810, 5520],
      [7470, 1810, 5520],
      [7440, 1910, 5520],
    ],
    12,
    gold,
  )
  plant(m, m.scene, 3610, 504, 6200, 0.45)
}
export function air(m, x, y, z, angle) {
  const g = m.group(x, y, z, angle)
  m.box(0, 0, 0, 915, 290, 216, '#f2ede4', 'plain', 56, g)
  m.box(0, -86, 101, 801, 33, 12, '#605e53', 'metal', 4, g)
  m.box(260, 5, 111, 30, 7, 3, '#c8d59b', 'sign', 0, g)
}
export function office(m) {
  m.zone(4)
  const { group, box, rod, ball, pipe } = m
  cabinet(m, {
    x: 1548,
    z: 4151,
    w: 3070,
    d: 598,
    h: 2520,
    y: 69,
    n: 6,
    top: 499,
    pull: false,
    color: '#cbbeb1',
    name: 'Шкаф кабинета',
    kind: 'plain',
    clothes: true,
  })
  box(1548, 2740, 4151, 3095, 308, 628, '#e1d7cd', 'wall')
  sofa(m, 515, 6275, 2000, 1030, 90, '#c8b296', ['#53423a', '#594541', '#db9046', '#dc914b'])
  rug(m, 1600, 6170, 1500, 1945)
  air(m, 2972, 2450, 5010, -90)
  screen(m, 3021, 1300, 6220, 970, -90)
  cabinet(m, {
    x: 2895,
    z: 6320,
    w: 1570,
    d: 365,
    h: 340,
    y: 186,
    n: 2,
    angle: -90,
    draw: 1,
    name: 'Тумба кабинета',
    color: '#c3ae99',
  })
  plant(m, m.scene, 2790, 537, 6740, 0.65)
  for (let j = 0; j < 3; j++) {
    const g = group(2885, 2040, 5860 + j * 562, -90)
    carcass(m, g, 560, 341, 322, 0, '#96513b')
    books(m, g, -208, 18, 30, 12)
    front(m, g, 0, 170, 170, 556, 330, 'Полка с книгами', '#aab0ac', { kind: 'glass', pull: false })
  }
  for (const y of [1700, 2040, 2382]) box(2850, y, 7690, 471, 35, 1420, '#bba290', 'wood')
  plant(m, m.scene, 2750, 2061, 7460, 1.05)
  for (let j = 0; j < 2; j++) box(2744, 1850 + j * 33, 7820, 225, 32, 214, bone, 'plain')
  for (const y of [1560, 1810]) {
    const z = y === 1560 ? 6450 : 6020
    rod(27, y, z, 171, 47, '#bc5e44', 'metal', undefined, [0, 0, 90])
    ball(119, y, z, 130, 130, 130, '#fff0c8', 'light', m.lamp('Бра у дивана'))
  }
  const desk = group(2695, 0, 7810, -90)
  box(0, 757, 0, 1200, 48, 800, '#c8b9ac', 'wood', 12, desk)
  cabinet(m, {
    x: 2770,
    z: 7810,
    w: 1188,
    h: 131,
    d: 610,
    y: 609,
    n: 2,
    draw: 1,
    angle: -90,
    color: '#c8b9ac',
    name: 'Ящик стола',
  })
  screen(m, 2850, 1115, 7810, 666, -90)
  box(0, 934, -188, 66, 300, 45, dark, 'metal', 4, desk)
  box(0, 788, 104, 385, 15, 158, '#393636', 'metal', 5, desk)
  chair(m, 1895, 7810, 90, bone)
  for (let x = 0; x < 8; x++) rod(2780 + x * 13, 890, 6990, 6, 1720, '#dedcd2', 'metal')
  const swing = group(755, 0, 7940)
  rod(0, 2609, 0, 13, 425, dark, 'metal', swing)
  for (let j = 0; j < 29; j++) {
    const t = (2 * Math.PI * j) / 29,
      dx = 370 * Math.cos(t),
      dz = 370 * Math.sin(t)
    for (const a of [-0.39, 0.39])
      pipe(
        [
          [0, 2460, 0],
          [0.31 * dx, 1870, 0.31 * dz],
          [343 * Math.cos(t + a), 802 + 244 * Math.sin(t), 342 * Math.sin(t + a)],
          [dx, 550, dz],
        ],
        6,
        '#ccb997',
        'fabric',
        swing,
      )
  }
  ball(0, 495, 0, 769, 268, 761, '#a85440', 'fabric', swing)
  ball(0, 443, 0, 795, 235, 788, '#c9b797', 'fabric', swing)
}
export function bedroom(m) {
  m.zone(6)
  const { group, box, rod, ball } = m
  for (const x of [9400, 10870]) {
    cabinet(m, {
      x,
      z: 2315,
      w: 1000,
      d: 601,
      h: 2690,
      n: 2,
      clothes: true,
      flute: 890,
      pull: gold,
      longPull: true,
      color: '#e6ddd1',
      kind: 'plain',
      name: 'Платяной шкаф',
    })
  }
  const rack = group(10135, 0, 2315)
  carcass(m, rack, 470, 2690, 603, 7, oak)
  for (let j = 0; j < 8; j++) books(m, rack, -166, 18 + j * 334, 178, 11)
  rug(m, 9960, 4800, 2270, 2920)
  const bed = group(11391, 0, 4721, -90)
  for (const x of [-760, 760]) for (const z of [190, 2010]) rod(x, 127, z, 41, 254, oak, 'wood', bed)
  box(0, 287, 1081, 1762, 171, 2162, '#ddd0c0', 'fabric', 46, bed)
  box(0, 588, 88, 1762, 889, 160, '#d1c1ad', 'fabric', 70, bed)
  box(0, 471, 1159, 1600, 255, 2000, '#efebe4', 'fabric', 102, bed)
  box(0, 542, 1396, 1646, 188, 1540, '#534e50', 'fabric', 88, bed)
  bedding(m, bed)
  for (const s of [-1, 1]) {
    pillow(m, bed, s * 389, 781, 355, 751, 507, 246, '#e4d7cc', [-22, 0, -s * 5])
    pillow(m, bed, s * 272, 780, 551, 518, 431, 198, '#635956', [-21, 0, s * 7])
    box(s * 1365, 1420, 12, 375, 2840, 32, '#bab5a7', 'mirror', 0, bed)
    grooves(m, bed, s * 1010, 1430, 29, 312, 2840, '#b49982', 15)
  }
  box(0, 1800, 26, 1595, 1040, 54, '#efe6d9', 'fabric', 11, bed)
  for (let j = 0; j < 28; j++) {
    const r = 94 + j * 13
    m.pipe(
      Array.from({ length: 18 }, (_, k) => [
        286 + r * Math.cos(k * 0.185),
        1800 + r * Math.sin(k * 0.185),
        56,
      ]),
      3,
      '#bca98f',
      'wood',
      bed,
    )
  }
  for (const z of [3579, 5862])
    cabinet(m, {
      x: 11198,
      z,
      w: 514,
      h: 496,
      d: 381,
      y: 50,
      n: 1,
      draw: 2,
      angle: -90,
      name: 'Прикроватная тумба',
      color: '#d2c4b7',
    })
  ball(11110, 1490, 5850, 231, 123, 207, '#ffeaca', 'light', m.lamp('Подвес у кровати'))
  rod(11110, 2180, 5850, 4, 1360, gold, 'metal')
  const g = group(8150, 0, 5900, 90)
  box(0, 758, 0, 1200, 42, 700, '#d1bfa9', 'wood', 4, g)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) box(s * 579, 372, t * 326, 22, 744, 22, dark, 'metal', 0, g)
  cabinet(m, {
    x: 8190,
    z: 5900,
    w: 1090,
    h: 105,
    d: 520,
    y: 628,
    n: 2,
    draw: 1,
    angle: 90,
    name: 'Ящик туалетного столика',
    color: '#decfc3',
  })
  chair(m, 8780, 5770, -90, bone)
  screen(m, 7841, 1370, 4670, 1100, 90)
  m.pipe(
    [
      [7820, 1350, 6290],
      [7920, 1360, 6290],
      [8150, 1520, 6290],
    ],
    12,
    dark,
  )
  const deskLamp = m.lamp('Лампа у столика')
  rod(8160, 1480, 6290, 68, 124, dark, 'metal', deskLamp, [0, 0, 25], 35)
  rod(8188, 1422, 6290, 62, 6, '#ffe9c3', 'light', deskLamp, [0, 0, 25])
  plant(m, m.scene, 10972, 0, 6390, 1.58)
}
