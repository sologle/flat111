import { toiletries } from './decor.js'
import { basin } from './forms.js'
import { cabinet, carcass, plant, front } from './joinery.js'
const china = '#faf7f1',
  ink = '#302b29',
  cotto = '#ba694c',
  brown = '#876b5c',
  linen = '#cdb6a0'
function toilet(m, x, z) {
  const g = m.group(x, 0, z, 90)
  m.box(0, 1020, 10, 242, 117, 18, ink, 'metal', 6, g)
  m.ball(0, 249, 254, 369, 367, 558, china, 'plain', g)
  m.box(0, 300, 116, 350, 230, 232, china, 'plain', 38, g)
  m.ball(0, 407, 278, 363, 62, 534, '#b1a99e', 'plain', g)
  const lid = m.group(0, 435, 35, 0, g)
  m.action(lid, 'Крышка унитаза', 'rx', -1.54)
  m.box(0, 0, 211, 362, 27, 425, china, 'plain', 12, lid)
  m.ball(0, 0, 336, 355, 32, 336, china, 'plain', lid)
  m.rod(-282, 625, 71, 55, 115, '#ece8df', 'plain', g, [0, 0, 90])
  m.rod(-282, 625, 70, 19, 139, ink, 'metal', g, [0, 0, 90])
}
function tap(m, x, z) {
  const rear = z + 12
  m.rod(x, 766, rear, 25, 11, ink, 'metal')
  m.rod(x, 900, rear, 16, 266, ink, 'metal')
  m.rod(x, 1046, rear, 19, 37, ink, 'metal')
  m.box(x, 1068, rear + 44, 24, 8, 112, ink, 'metal', 3)
  m.rod(x, 1014, rear + 86, 12, 172, ink, 'metal', undefined, [90, 0, 0])
  m.rod(x, 1005, rear + 168, 12, 37, ink, 'metal')
  m.rod(x, 985, rear + 168, 10, 5, '#786d61', 'metal')
  basin(m, x, 759, z + 215, 536, 353, 159, china, 'ceramic')
}
function shower(m, x, z, s) {
  m.rod(x, 1610, z, 15, 1440, ink, 'metal')
  m.rod(x, 2310, z + 175 * s, 15, 350, ink, 'metal', undefined, [90, 0, 0])
  m.rod(x, 2285, z + 345 * s, 142, 27, ink, 'metal')
  for (const sign of [-1, 1]) {
    m.rod(x + sign * 116, 987, z - 28 * s, 23, 61, ink, 'metal', undefined, [90, 0, 0])
    m.rod(x + sign * 157, 987, z, 34, 32, '#655749', 'metal', undefined, [0, 0, 90])
  }
  m.rod(x, 987, z, 34, 314, ink, 'metal', undefined, [0, 0, 90])
  m.pipe(
    [
      [x, 987, z],
      [x - 72, 521, z + 30 * s],
      [x - 159, 490, z + 60 * s],
      [x - 150, 1390, z + 63 * s],
    ],
    10,
    ink,
  )
  m.rod(x - 142, 1475, z + 64 * s, 22, 242, ink, 'metal', undefined, [0, 0, 12])
}
export function wet(m) {
  const { box, rod, group, zone, action } = m
  zone(1)
  box(505, 1675, 1538, 839, 11, 45, '#ffecc5', 'light', 0, m.lamp('Подсветка душа'))
  box(520, 1440, 1524, 931, 2878, 16, cotto, 'thin')
  box(67, 1440, 1942, 20, 2880, 853, cotto, 'thin')
  box(1110, 50, 3143, 1110, 100, 14, linen, 'slab')
  box(505, 36, 1950, 900, 72, 854, china, 'slab', 32)
  shower(m, 458, 1610, 1)
  box(739, 1075, 1606, 279, 13, 141, ink, 'metal', 3)
  toiletries(m, 739, 1082, 1606)
  toilet(m, 507, 2730)
  cabinet(m, {
    x: 1370,
    z: 1740,
    w: 600,
    d: 418,
    h: 431,
    n: 1,
    draw: 2,
    y: 301,
    color: '#baa392',
    name: 'Тумба под раковиной',
  })
  box(1370, 735, 1740, 600, 45, 450, china, 'stone')
  tap(m, 1370, 1565)
  toiletries(m, 1523, 758, 1583)
  box(1370, 1560, 1536, 583, 944, 26, '#ffedc8', 'light', 8, m.lamp('Подсветка зеркала'))
  box(1370, 1560, 1547, 576, 926, 42, ink, 'metal', 19)
  box(1370, 1560, 1572, 557, 903, 16, china, 'mirror')
  box(280, 1080, 2357, 443, 2140, 12, '#8ba4a0', 'glass')
  box(951, 1080, 1723, 10, 2140, 413, '#99a5a1', 'glass')
  for (const [x, z, a, s] of [
    [504, 2357, 43, 1],
    [950, 1936, 223, -1],
  ]) {
    const g = group(x, 62, z, a)
    action(g, 'Душевая створка', 'ry', s > 0 ? -1.28 : 1.28)
    box(154, 1038, 0, 310, 2076, 12, '#aec3c5', 'glass', 0, g)
    rod(271, 975, 20, 9, 180, ink, 'metal', g)
    box(6, 1038, 0, 12, 2076, 17, ink, 'metal', 0, g)
  }
  for (let j = 0; j < 9; j++) box(1380, 900 + j * 103, 3090, 605, 21, 29, ink, 'metal', 7)
  for (const x of [1120, 1640]) rod(x, 1312, 3100, 14, 935, ink, 'metal')
  zone(5)
  box(8137, 1438, 42, 2714, 2876, 14, linen, 'taupe')
  box(6910, 1435, 1415, 260, 2870, 900, brown, 'stone')
  box(6900, 1435, 509, 235, 2870, 950, linen, 'taupe')
  box(6910, 1440, 730, 260, 2870, 460, linen, 'taupe')
  box(9489, 1435, 951, 12, 2870, 1830, brown, 'stone')
  box(7450, 1435, 1856, 834, 2870, 14, linen, 'taupe')
  box(9080, 1435, 1856, 813, 2870, 14, linen, 'taupe')
  toilet(m, 7040, 1370)
  cabinet(m, {
    x: 7832,
    z: 295,
    w: 1620,
    d: 501,
    h: 407,
    y: 310,
    n: 3,
    draw: 2,
    name: 'Ящик ванной',
    color: '#755039',
  })
  box(7833, 736, 300, 1627, 52, 510, '#d5c7b9', 'stone')
  tap(m, 8050, 127)
  toiletries(m, 8446, 763, 263)
  rod(8050, 1560, 83, 568, 24, '#ffe7c0', 'light', m.lamp('Подсветка зеркала'), [90, 0, 0], 568, 52)
  rod(8050, 1560, 105, 550, 27, china, 'mirror', undefined, [90, 0, 0], 550, 52)
  const shelf = group(7234, 1035, 181)
  carcass(m, shelf, 368, 1220, 244, 3, '#765139')
  const shelfLights = m.lamp('Подсветка витрины', 7234, 1035, 181)
  for (let j = 0; j < 4; j++) {
    rod(-42, 88 + j * 300, 0, 48, 121, j % 2 ? china : '#c78d59', 'plain', shelf)
    box(0, 283 + j * 300, 109, 312, 9, 12, '#ffe8ae', 'light', 0, shelfLights)
  }
  front(m, shelf, 0, 610, 137, 360, 1212, 'Витрина ванной', '#cfb597', { kind: 'glass', pull: false })
  plant(m, m.scene, 7528, 769, 395, 0.48)
  const tub = group(9120, 0, 1015)
  box(0, 256, 0, 750, 510, 1700, brown, 'stone', 12, tub)
  box(0, 509, 0, 750, 62, 1700, china, 'plain', 29, tub)
  box(0, 546, 0, 622, 26, 1501, '#c6d6d5', 'water', 12, tub)
  for (const s of [-1, 1]) {
    box(337 * s, 575, 0, 74, 89, 1694, china, 'plain', 33, tub)
    box(0, 575, 783 * s, 744, 89, 131, china, 'plain', 40, tub)
  }
  rod(0, 561, -612, 34, 6, '#646568', 'metal', tub)
  shower(m, 9130, 85, 1)
  box(8752, 1370, 429, 14, 1540, 735, '#a1aaa2', 'glass')
  box(8740, 1370, 74, 26, 1540, 26, ink, 'metal')
  for (const x of [7560, 7610, 7660]) rod(x, 1410, 1802, 14, 1108, ink, 'metal')
}
