import { pieces } from './plan.js'
import { headboardArt, triptych, plantStand, stillLife } from './decor.js'
import { bedding } from './cloth.js'
import { pillow, sofa, loungeChair } from './upholstery.js'
import { cabinet, books, plant, screen, grooves, carcass, front } from './joinery.js'
import { chair } from './common.js'

const bone = '#ece1d1',
  oak = '#8b684e',
  dark = '#292623',
  gold = '#b7905b'
function rug(m, x, z, w, d) {
  m.box(x, 8, z, w, 15, d, '#d7cabe', 'rug', 6)
}
export function living(m) {
  const { zone, group, box, rod, ball, pipe } = m
  zone(3)
  rug(m, 5380, 7030, 2850, 2280)
  sofa(m, 7075, 7060, 2460, 1000, -90, '#b0a694', ['#c59550', '#d7d1c5', '#437759', '#ccc9c3'])
  loungeChair(m, 4385, 8030, 137)
  const table = group(5640, 0, 7180)
  rod(0, 386, 0, 429, 44, '#392f2a', 'stone', table, undefined, 429, 48)
  for (let i = 0; i < 3; i++) {
    const support = group(0, 0, 0, i * 60, table)
    for (const dx of [-305, 305]) box(dx, 190, 0, 15, 359, 20, gold, 'metal', 3, support)
    for (const y of [26, 361]) box(0, y, 0, 619, 16, 20, gold, 'metal', 3, support)
  }
  const album = group(57, 410, 62, 17, table)
  box(0, 21, 0, 253, 32, 325, bone, 'plain', 2, album)
  for (const y of [2, 39]) box(0, y, 0, 261, 5, 330, dark, 'plain', 1, album)
  box(-127, 21, 0, 8, 36, 329, dark, 'plain', 1, album)
  for (let k = 0; k < 5; k++) box(-35, 42, -101 + k * 12, 125 - k * 7, 1, 6, '#ddceac', 'plain', 0, album)
  rod(24, 42, 38, 74, 1, '#967967', 'plain', album)
  rod(49, 43, 38, 54, 1, dark, 'plain', album)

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
  triptych(m)
  rod(7500, 1430, 5520, 8, 1450, dark, 'metal')
  rod(7516, 879, 5520, 12, 93, dark, 'metal', undefined, [0, 0, 90])
  rod(7439, 1948, 5520, 82, 37, dark, 'metal', undefined, undefined, 68, 31)
  ball(7440, 1912, 5520, 135, 95, 135, '#ffe7bb', 'light', m.lamp('Бра гостиной'))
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
  sofa(m, 515, 6275, 2000, 1030, 90, '#b9ab98', ['#534745', '#534548', '#d5912e', '#e4a048'])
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
  for (let row = 0; row < 5; row++)
    for (let k = 0; k < 15; k++) box((k - 7) * 24, 797, 55 + 24 * row, 21, 5, 21, '#63605c', 'plain', 0, desk)
  ball(-294, 799, 94, 67, 43, 117, '#bdb7ad', 'plain', desk)
  box(-294, 820, 81, 5, 6, 24, dark, 'metal', 0, desk)
  loungeChair(m, 1895, 7810, 90, true)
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
    pillow(m, bed, s * 389, 799, 347, 751, 515, 266, '#e4d7cc', [-22, 0, -s * 5])
    pillow(m, bed, s * 302, 810, 601, 555, 476, 212, '#564b49', [-21, 0, s * 7], 'velvet')

    box(s * 1365, 1420, 12, 375, 2840, 32, '#bab5a7', 'mirror', 0, bed)
    grooves(m, bed, s * 1010, 1430, 29, 312, 2840, '#b49982', 15)
  }
  headboardArt(m, bed)
  pillow(m, bed, 17, 769, 794, 478, 284, 172, '#8e8581', [-14, -8, 6], 'check')
  // Небольшая настольная лампа с янтарным основанием.
  const bedside = m.lamp('Лампа на тумбе', 11153, 546, 3690)
  rod(0, 12, 0, 74, 20, gold, 'metal', bedside)
  ball(0, 121, 0, 134, 209, 134, '#bb8d63', 'glass', bedside)
  rod(0, 158, 0, 11, 308, gold, 'metal', bedside)
  rod(0, 332, 0, 122, 139, '#b3a08d', 'light', bedside, undefined, 103, 36)
  rod(0, 263, 0, 121, 4, '#ffe9c9', 'light', bedside)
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
  rod(11110, 1490, 5850, 139, 98, '#ffeaca', 'light', m.lamp('Подвес у кровати'), undefined, 138, 40)
  rod(11110, 1550, 5850, 38, 28, dark, 'metal')
  rod(11110, 2877, 5850, 73, 28, gold, 'metal')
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
  const [left, near, right, far] = pieces.seat
  chair(m, (left + right) / 2, (near + far) / 2, -90, bone)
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
  const [x0, z0, x1, z1] = pieces.plantStand
  plantStand(m, (x0 + x1) / 2, (z0 + z1) / 2)
  stillLife(m, g)
}
