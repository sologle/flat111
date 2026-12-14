import { diningChair } from './upholstery.js'
import { basin, backrest } from './forms.js'
import { cabinet, carcass, sliding, front, grooves, plant } from './joinery.js'
import { pieces, diners } from './plan.js'
const oak = '#886445',
  ivory = '#d7c8b7',
  black = '#262322',
  brass = '#b4945e',
  milk = '#f1ede4'
export function chair(m, x, z, angle, c, scale = 1) {
  const g = m.group(x, 0, z, angle)
  g.scale.setScalar(scale)
  m.box(0, 464, 0, 486, 124, 469, c, 'fabric', 59, g)
  backrest(m, g, c)
  m.rod(0, 414, 0, 208, 27, '#695445', 'metal', g)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      m.rod(s * 208, 229, t * 180, 11, 458, '#46382b', 'metal', g, [t * -6, 0, s * 5], 15, 10)
  }
}
export function hall(m) {
  const { zone, group, box, ball, rod, pipe } = m
  zone(0)
  cabinet(m, {
    x: 5850,
    z: 946,
    w: 1870,
    h: 2530,
    d: 606,
    angle: -90,
    n: 4,
    name: 'Гардероб у входа',
    kind: 'mirror',
    color: '#c4b8ac',
    pull: '#312824',
    clothes: true,
  })
  const utility = group(2505, 0, 3395, 180)
  carcass(m, utility, 1130, 2585, 666, 0)
  box(-170, 1240, 0, 18, 2470, 642, ivory, 'wood', 0, utility)
  for (const y of [469, 1340]) {
    box(169, y, 0, 605, 852, 579, milk, 'plain', 18, utility)
    rod(169, y - 40, 292, 228, 35, '#928f87', 'metal', utility, [90, 0, 0])
    rod(169, y - 40, 315, 180, 22, '#1f2729', 'metal', utility, [90, 0, 0])
    box(169, y + 292, 290, 576, 140, 11, '#c7c4c0', 'plain', 2, utility)
    rod(171, y + 300, 305, 49, 26, '#cfc9bc', 'metal', utility, [90, 0, 0])
  }
  box(0, 1860, 0, 1094, 23, 664, ivory, 'wood', 0, utility)
  box(45, 2210, 0, 846, 434, 285, milk, 'plain', 81, utility)
  rod(-350, 840, 115, 22, 1570, '#897a63', 'metal', utility)
  box(-350, 90, 115, 230, 60, 159, '#6d665d', 'plain', 14, utility)
  for (const s of [-1, 1])
    front(m, utility, s * 282, 1300, 337, 564, 2550, 'Хозяйственный шкаф', '#c8b5a4', {
      right: s > 0,
      pull: false,
    })
  box(3100, 1332, 3395, 55, 2664, 690, oak, 'wood')
  box(3890, 1330, 842, 1010, 2660, 21, ivory, 'wood')
  box(4055, 1330, 860, 440, 2660, 18, '#ddd1bb', 'mirror')
  grooves(m, m.scene, 3670, 1325, 858, 310, 2640, '#b09983', 18)
  const panel = group(3310, 1590, 845)
  box(0, 0, 0, 380, 600, 24, '#e1dbd4', 'metal', 0, panel)
  for (let row = 0; row < 3; row++)
    for (let j = -3; j < 4; j++) box(j * 42, 150 - row * 150, 22, 34, 61, 23, black, 'plain', 0, panel)
  front(m, panel, 0, 33, 51, 554, 1800, 'Панель щитка', '#ccbdab', { pull: false })
  cabinet(m, { x: 3930, z: 990, w: 1000, h: 180, d: 231, y: 665, n: 1, draw: 1, color: oak, name: 'Консоль' })
  for (const x of [3150, 3450]) for (const z of [948, 1230]) rod(x, 70, z, 14, 140, brass, 'metal')
  box(3270, 283, 1100, 500, 396, 500, '#406245', 'fabric', 170)
  for (const x of [3790, 3880]) rod(x, 880, 985, 28, 64, '#3f332d', 'metal', undefined, undefined, 45)
  plant(m, m.scene, 4240, 856, 985, 0.45)
  function ring(x, y, r, z, vertical) {
    const pts = Array.from({ length: 41 }, (_, i) => {
      const a = (i * Math.PI) / 20
      return [x + r * Math.cos(a), y + (vertical ? r * Math.sin(a) : 0), z + (vertical ? 0 : r * Math.sin(a))]
    })
    pipe(
      pts,
      vertical ? 10 : 17,
      '#ffe8b6',
      'light',
      vertical ? m.lamp('Бра у зеркала') : m.lamp('Кольцо в прихожей', 0, 0, 0, false),
    )
  }
  ring(3690, 1910, 133, 965, true)
  rod(3690, 1910, 907, 71, 113, brass, 'metal', undefined, [90, 0, 0])
  ring(2520, 2620, 572, 1695, false)
  for (const x of [3500, 3590, 3680]) box(x, 1440, 858, 12, 100, 10, black, 'metal')
}
function oven(m, y, h, name) {
  const { group, box, rod, action } = m
  const g = group(4500, y, 2598)
  box(0, h / 2, -238, 541, h - 23, 60, black, 'metal', 2, g)
  for (const a of [0.28, 0.58]) box(0, h * a, -115, 536, 14, 213, '#635b52', 'metal', 0, g)
  const leaf = group(0, 0, 0, 0, g)
  action(leaf, name, 'rx', Math.PI * 0.48).bounds = [-294, 0, -12, 294, h - 110, 13]
  box(0, (h - 108) / 2, 0, 593, h - 112, 22, '#171819', 'metal', 6, leaf)
  box(0, h * 0.4, 13, 494, h * 0.42, 3, '#302c27', 'metal', 0, leaf)
  for (const x of [-219, 219]) box(x, h - 158, 35, 18, 19, 49, '#5c544e', 'metal', 3, leaf)
  box(0, h - 158, 60, 474, 20, 17, '#938b81', 'metal', 5, leaf)
  for (const sign of [-1, 1]) box(0, h * 0.4 + sign * h * 0.209, 16, 491, 3, 2, '#645b52', 'metal', 0, leaf)
  box(0, h - 54, 0, 592, 102, 22, black, 'metal', 0, g)
  for (const x of [-145, 145]) rod(x, h - 50, 18, 28, 28, '#b2a898', 'metal', g, [90, 0, 0])
  box(0, h - 53, 15, 117, 41, 4, '#101417', 'metal', 2, g)
  for (const x of [-145, 145]) {
    rod(x, h - 50, 34, 24, 5, '#615c55', 'metal', g, [90, 0, 0])
    box(x, h - 29, 37, 2, 11, 2, '#e7d8c6', 'sign', 0, g)
    for (let j = -4; j <= 4; j++) {
      const t = j * 0.46
      box(x + 38 * Math.sin(t), h - 50 + 38 * Math.cos(t), 13, 2, 4, 1, '#b5aea7', 'plain', 0, g, [
        0,
        0,
        (-t * 180) / Math.PI,
      ])
    }
  }
  for (const x of [-32, -12, 12, 32]) {
    for (const dy of [-10, 10]) box(x, h - 53 + dy, 18, 10, 1.8, 1, '#e6b47c', 'sign', 0, g)
    for (const dx of [-6, 6]) box(x + dx, h - 53, 18, 1.8, 18, 1, '#e6b47c', 'sign', 0, g)
  }
  for (const dy of [-4, 4]) box(0, h - 53 + dy, 18, 2, 2, 1, '#e6b47c', 'sign', 0, g)
}
export function kitchen(m) {
  const { zone, box, group, rod, ball, pipe, action } = m
  zone(2)
  const stone = '#ded1bf'
  box(5450, 1260, 2007, 2490, 2430, 12, oak, 'wood')
  for (const x of [4208, 4794, 6106, 6691]) box(x, 1325, 2300, 18, 2648, 598, oak, 'wood')
  cabinet(m, { x: 4500, z: 2300, w: 581, h: 566, d: 598, n: 1, draw: 2, name: 'Ящик пенала', color: oak })
  oven(m, 570, 580, 'Духовой шкаф')
  oven(m, 1150, 428, 'Микроволновая печь')
  cabinet(m, {
    x: 4500,
    z: 2300,
    w: 578,
    h: 1080,
    d: 597,
    n: 1,
    y: 1580,
    name: 'Пенал',
    color: oak,
    pull: false,
  })
  const cold = group(6400, 0, 2300)
  const trays = carcass(m, cold, 590, 2660, 565, 6, milk, [2, 3, 4])
  for (const tray of trays)
    for (let k = 0; k < 4; k++) {
      const x = -166 + 96 * k
      rod(x, 89, 89, 35, 157, k % 2 ? milk : '#a5aa79', 'plain', tray)
      rod(x, 171, 89, 33, 12, black, 'metal', tray)
      rod(x, 77, 89, 36, 64, '#dfc59c', 'plain', tray)
    }
  for (const [y, h, name] of [
    [351, 695, 'Морозильник'],
    [1320, 1230, 'Холодильник'],
    [2300, 712, 'Шкаф над холодильником'],
  ]) {
    const door = front(m, cold, 0, y, 298, 582, h, name, oak, { right: true, pull: false })
    if (name === 'Холодильник')
      for (const tray of trays) sliding(m, tray, door, 'Полка холодильника', 537, 545)
  }
  const base = group(5450, 0, 2300)
  carcass(m, base, 1290, 855, 565, 0, ivory, [], false)
  pipe(
    [
      [5720, 765, 2310],
      [5720, 540, 2310],
      [5720, 530, 2155],
      [5720, 460, 2110],
      [5720, 415, 2000],
    ],
    23,
    '#8e8b81',
  )
  rod(5720, 702, 2310, 42, 102, '#625f5a', 'metal')

  const dw = group(-418, 78, 300, 0, base)
  action(dw, 'Посудомоечная машина', 'rx', Math.PI * 0.49).bounds = [-215, 0, -14, 215, 755, 14]
  box(0, 388, 0, 443, 769, 23, ivory, 'wood', 2, dw)
  for (const y of [280, 520]) {
    const rack = group(-418, y, 0, 0, base)
    sliding(m, rack, dw, 'Корзина для посуды', 403, 486)
    for (let n = 0; n < 10; n++) box(0, 0, 225 - 50 * n, 399, 7, 6, '#848079', 'metal', 2, rack)
    for (let n = 0; n < 9; n++) box(47 * n - 188, 1, 0, 5, 7, 463, '#848079', 'metal', 2, rack)
    for (const sign of [-1, 1]) {
      box(197 * sign, 62, 0, 7, 119, 453, '#99918a', 'metal', 1, rack)
      box(0, 63, 226 * sign, 397, 14, 9, black, 'metal', 2, rack)
    }
    if (y === 280)
      for (let n = 0; n < 6; n++) rod(-127 + 44 * n, 105, 19, 104, 17, milk, 'plain', rack, [0, 0, 88], 98)
  }
  front(m, base, 25, 446, 300, 440, 806, 'Под мойкой', ivory, { pull: false })
  front(m, base, 453, 446, 300, 404, 806, 'Под мойкой', ivory, { pull: false, right: true })
  for (const [x, z, w, d] of [
    [5160, 2305, 720, 610],
    [6010, 2305, 180, 610],
    [5720, 2067, 400, 134],
    [5720, 2548, 400, 124],
  ])
    box(x, 874, z, w, 48, d, stone, 'stone')
  basin(m, 5720, 736, 2310, 425, 382, 168, '#393939', 'metal')
  box(5450, 1180, 2020, 1300, 585, 32, stone, 'stone')

  // Высокий смеситель с круглым изливом, цангой и отдельным рычагом.
  const arch = Array.from({ length: 15 }, (_, j) => {
    const a = (j * Math.PI) / 14
    return [5700, 1185 + 90 * Math.sin(a), 2180 - 90 * Math.cos(a)]
  })
  pipe([[5700, 904, 2090], [5700, 1150, 2090], ...arch, [5700, 1135, 2270]], 13, black)
  rod(5700, 902, 2090, 29, 8, black, 'metal')
  rod(5700, 982, 2090, 21, 155, black, 'metal')
  rod(5700, 1124, 2270, 15, 34, black, 'metal')
  rod(5700, 1106, 2270, 12, 4, '#615950', 'metal')
  rod(5730, 1017, 2090, 20, 43, black, 'metal', undefined, [0, 0, 90])
  rod(5752, 1054, 2090, 5, 96, black, 'metal')
  cabinet(m, {
    x: 5450,
    z: 2186,
    w: 1296,
    h: 735,
    d: 344,
    n: 3,
    y: 1460,
    name: 'Навесной шкаф',
    color: '#e4dbce',
    pull: false,
    kind: 'plain',
  })
  box(5450, 1451, 2310, 1286, 14, 32, '#ffe6ad', 'light', 0, m.lamp('Подсветка столешницы'))
  const top = group(5450, 2196, 2180)
  carcass(m, top, 1298, 460, 340, 0, oak)
  for (const s of [-1, 1])
    front(m, top, s * 324, 230, 180, 646, 454, 'Витрина', '#77746e', {
      right: s > 0,
      kind: 'glass',
      pull: false,
    })
  for (let k = 0; k < 8; k++) {
    rod(-501 + k * 142, 116, 55, 28, 168, k % 2 ? milk : brass, 'metal', top)
    rod(-501 + k * 142, 230, 55, 13, 65, brass, 'metal', top)
  }
  // Гарнитур и остров оставляют 950 мм для прохода.
  const [a, b, c, d] = pieces.island,
    x = (a + c) / 2,
    z = (b + d) / 2
  cabinet(m, {
    x,
    z: z + 12,
    w: c - a - 16,
    h: 780,
    d: 699,
    y: 40,
    n: 4,
    angle: 180,
    draw: 3,
    name: 'Ящик острова',
    color: '#c6b199',
    kind: 'wood',
  })
  box(x, 33, z, 2180, 66, 610, '#554531', 'wood')
  box(x, 462, 4276, c - a - 20, 760, 42, '#c6b199', 'wood')
  box(x, 824, z, c - a - 15, 58, d - b - 24, oak, 'wood')
  box(x, 885, z, c - a, 78, d - b, '#f1dfca', 'stone', 8)
  box(5745, 930, 3890, 450, 12, 518, black, 'metal', 4)
  for (const [dx, dz, r] of [
    [-90, -94, 83],
    [-90, 98, 70],
    [95, 0, 108],
  ]) {
    const line = Array.from({ length: 44 }, (_, j) => [
      5745 + dx + r * Math.cos((j * 2 * Math.PI) / 43),
      937.5,
      3890 + dz + r * Math.sin((j * 2 * Math.PI) / 43),
    ])
    pipe(line, 1.15, '#afada3')
  }
  for (let i = 0; i < 8; i++) {
    box(5650 + i * 26, 937, 4108, 13, 1.4, 2, '#b3a79c', 'plain')
    if (i === 2 || i === 5) box(5650 + i * 26, 937, 4108, 2, 1.4, 13, '#b3a79c', 'plain')
  }
  rod(5745, 2365, 3890, 175, 600, milk, 'plain', m.roof, undefined, 175, 48)
  rod(5745, 2064, 3890, 169, 8, '#423d38', 'metal', m.roof, undefined, 169, 48)
  rod(5745, 2062, 3890, 157, 8, '#928a7d', 'metal', m.roof)
  zone(2, m.roof)
  for (let i = -5; i <= 5; i++) box(5745, 2056, 3890 + i * 7, 188, 4, 3, '#454139', 'metal', 0, m.roof)
  const light = m.lamp('Вытяжка')
  for (const dz of [-76, 76]) rod(5745, 2056, 3890 + dz, 27, 6, '#ffeabf', 'light', light)
  zone(2)
  rod(4725, 981, 3900, 93, 110, '#d7e3de', 'glass', undefined, undefined, 165, 42)
  rod(4725, 929, 3900, 84, 9, '#a89685', 'metal')
  for (let i = 0; i < 24; i++) {
    const a = (2 * Math.PI * i) / 24
    pipe(
      [
        [4725 + 89 * Math.cos(a), 931, 3900 + 89 * Math.sin(a)],
        [4725 + 163 * Math.cos(a), 1035, 3900 + 163 * Math.sin(a)],
      ],
      1.3,
      '#ecddca',
      'glass',
    )
  }

  const rim = Array.from({ length: 37 }, (_, j) => [
    4725 + 165 * Math.cos((j * Math.PI) / 18),
    1037,
    3900 + 165 * Math.sin((j * Math.PI) / 18),
  ])
  pipe(rim, 3, '#e6d9cd', 'metal')
  for (let i = 0; i < 8; i++) {
    const theta = (i * Math.PI) / 3
    const radius = i < 6 ? 86 : 39
    const x = 4725 + radius * Math.cos(theta),
      z = 3900 + radius * Math.sin(theta)
    const y = i < 6 ? 989 : i === 6 ? 1059 : 1063
    const offset = i === 7 ? -64 : 0
    ball(x + offset, y, z, 82, 80, 84, i % 2 ? '#e59029' : '#de731c', 'fruit')
    rod(x + offset, y + 39, z, 5, 4, '#58672f', 'plain')
  }
  const table = group(5445, 743, 4300)
  box(0, 0, 700, 900, 60, 1400, '#8e745c', 'wood', 5, table)
  const extension = action(table, 'Обеденный стол', 'sz', 600 / 1400)
  extension.bounds = [-450, -30, 0, 450, 30, 1400]
  extension.verbs = ['Разложить', 'Сложить']
  box(5445, 357, 5150, 57, 714, 850, '#78604b', 'wood', 3)
  box(5445, 357, 5350, 574, 714, 54, '#78604b', 'wood', 3)
  for (const [cx, cz] of diners) diningChair(m, cx, cz, cx < 5000 ? 90 : -90)
  // Композиция из полых керамических ваз на обеденном столе.
  for (let j = 0; j < 3; j++) {
    const c = ['#283328', '#eee7d6', '#3a2c25'][j]
    const g = group(5260 + j * 177, 774, 5010 + [72, -9, 24][j], [-21, 12, 39][j])
    const factor = [0.72, 1.1, 0.9][j]
    g.scale.setScalar(factor)
    const points = Array.from({ length: 31 }, (_, i) => {
      const a = (i * Math.PI) / 15
      return [69 * Math.sin(a), 119 + 83 * Math.cos(a), 6 * Math.cos(2 * a)]
    })
    pipe(points, 39, c, 'stone', g)
    rod(0, 16, 0, 63, 32, c, 'stone', g, undefined, 52)
    rod(0, 231, 6, 36, 64, c, 'stone', g, undefined, 28)
    rod(0, 264, 6, 21, 3, '#392d22', 'plain', g)
  }
  zone(3, m.roof)
  const pendant = m.lamp('Свет над столом')
  for (const s of [-1, 1]) {
    const points = Array.from({ length: 23 }, (_, j) => [
      4920 + j * 48,
      1790 + s * 113 * Math.sin((j * Math.PI) / 11),
      5090 + 36 * s * Math.sin(j * 0.5),
    ])
    pipe(points, 20, brass, 'metal', pendant)
    pipe(
      points.map(([a, b, c]) => [a, b - 11, c + 6]),
      14,
      '#fff2ca',
      'light',
      pendant,
    )
    rod(5448 + s * 434, 2310, 5090, 3, 1185, black, 'metal', m.roof)
  }
  zone(2)
  for (let k = 0; k < 3; k++)
    ball(7260 + 41 * Math.sin(k * 4), 1260 + k * 322, 2052, 425, 275, 68, '#684333', 'wood', undefined, [
      0,
      0,
      (-1) ** k * 16,
    ])
}
