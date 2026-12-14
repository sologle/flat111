import { sheet } from './cloth.js'
import { contour } from './forms.js'
import { rad } from './plan.js'

const power = (x, k) => Math.sign(x) * Math.abs(x) ** k

// Вдоль шва ткань собирается в короткие складки, середина выпуклая.
// На двух половинах совпадают все граничные точки, включая углы.
export function pillow(m, parent, x, y, z, w, h, d, c, rotation, kind = 'linen', support) {
  const g = m.group(x, y, z, 0, parent)
  g.rotation.set(...rotation.map(rad), 'ZYX')
  g.updateMatrix()
  const basis = g.matrix.elements
  const seed = x * 0.013 + z * 0.009
  function crease(t, depth, s) {
    const edge = t * 13 + s
    const band = Math.sin(edge * 1.77 + 4 * depth + Math.sin(edge))
    return (3.4 * Math.cos(edge * 1.5 + depth * 4) + 7 * Math.min(0, band) ** 3) * Math.exp(-5 * depth)
  }
  function point(a, b, side) {
    const u = a * 2 - 1,
      v = b * 2 - 1
    const du = 1 - Math.abs(u),
      dv = 1 - Math.abs(v)
    const loft = Math.pow(Math.max(0, (1 - u * u) * (1 - v * v)), 0.45)
    const p = (w * 0.5 - 8 * Math.sin(v * 4 + seed) - w * 0.025 * (1 - v * v) - 13 * Math.abs(v) ** 10) * u
    const q =
      (h * 0.5 - 15 * Math.abs(u) ** 10 - h * 0.048 * (1 - u * u)) * v -
      14 * Math.cos(u * 2.7 + seed) * Math.abs(v) ** 4
    const wrinkle = crease(u, dv, seed + v * 1.9) + crease(v, du, -seed - u)
    const bulge = loft * (d * 0.5 + 7 * Math.sin(u * 4 + seed) + 4 * Math.cos(v * 5.2 - seed))
    const sag = 15 * u * u - 8 * v + 9 * Math.sin(v * 2.8 + seed) * u
    const depthOffset = sag + side * (bulge + Math.min(1, loft * 3) * wrinkle)
    if (support === undefined) return [p, q, depthOffset]
    // Низ подушки сминается о сиденье, независимо от её поворота.
    const bottom = y + p * basis[1] + q * basis[5] + depthOffset * basis[9]
    const press = support - bottom
    const lift = 0.5 * (press + Math.sqrt(press * press + 64))
    return [p + lift * basis[1], q + lift * basis[5], depthOffset + lift * basis[9]]
  }
  for (const s of [-1, 1])
    m.shape(
      sheet(26, 24, (a, b) => point(a, b, s), s < 0),
      0,
      0,
      0,
      c,
      kind,
      g,
    )
  const edge = []
  for (const [x0, y0, dx, dy] of [
    [0, 0, 1, 0],
    [1, 0, 0, 1],
    [1, 1, -1, 0],
    [0, 1, 0, -1],
  ])
    for (let i = 0; i < 10; i++) edge.push(point(x0 + (dx * i) / 10, y0 + (dy * i) / 10, 0))
  m.pipe([...edge, edge[0]], 2.6, c, kind, g)
}

// Скруглённые панели обивки. Внутренние сечения формируют натяжение
// между швами, а высота сохраняется даже у мягкого края.
function pad(m, g, x, y, z, w, h, d, c, kind = 'linen', round = 0.26) {
  const sections = w > 740 ? 72 : 48
  const profile = [
    [0, -1],
    [0.87, -1],
    [0.952, -0.97],
    [0.986, -0.89],
    [0.997, -0.78],
    [1, -0.38],
    [1, -0.17],
    [1, 0],
    [1, 0.21],
    [1, 0.41],
    [0.998, 0.58],
    [0.994, 0.79],
    [0.979, 0.915],
    [0.948, 0.973],
    [0.88, 1],
    [0.8, 1],
    [0.72, 1],
    [0.63, 1],
    [0.54, 1],
    [0.45, 1],
    [0.36, 1],
    [0.27, 1],
    [0.18, 1],
    [0.09, 1],
    [0, 1],
  ]
  const rim = (angle, r) => [
    (power(Math.cos(angle), round) * r * w) / 2,
    (power(Math.sin(angle), round) * r * d) / 2,
  ]
  const geo = contour(profile.length, sections, (j, a) => {
    const [r, t] = profile[j]
    const [u, v] = rim(a, r)
    // Середина остаётся на проектной высоте, край обивки плавно опускается.
    const crown = -Math.min(14, h * 0.077) * Math.max(0, t) ** 4 * Math.pow(Math.max(0, (r - 0.8) / 0.2), 2)
    return [u, (t * h) / 2 + crown, v]
  })
  // В центре верхней и нижней плоскости окружность стягивается в точку.
  // Все её копии имеют одну нормаль, в том числе у вырожденных треугольников.
  const row = sections + 1
  for (let i = 0; i < row; i++) {
    geo.attributes.normal.setXYZ(i, 0, -1, 0)
    geo.attributes.normal.setXYZ((profile.length - 1) * row + i, 0, 1, 0)
  }
  m.shape(geo, x, y, z, c, kind, g)
  const seam = Array.from({ length: sections + 1 }, (_, i) => {
    const [u, v] = rim((2 * Math.PI * i) / sections, 0.995)
    return [x + u, y + 0.39 * h, z + v]
  })
  m.pipe(seam, 3.6, kind === 'velvet' ? '#3d553a' : '#948574', kind, g)
}

export function sofa(m, x, z, w, d, a, c, colors) {
  const g = m.group(x, 0, z, a)
  m.box(0, 58, 0, w - 90, 99, d - 124, '#594635', 'wood', 12, g)
  // Корпус внутри обивки нужен и для затенения пола у основания.
  m.box(0, 226, 11, w - 42, 242, d - 60, c, 'linen', 29, g)
  pad(m, g, 0, 472, -d / 2 + 119, w - 50, 618, 236, c)
  for (const s of [-1, 1]) {
    pad(m, g, s * (w / 2 - 68), 408, 0, 136, 694, d, c)
    // Отдельная подушка сиденья выступает над нижним каркасом.
    pad(m, g, (s * (w - 270)) / 4, 425, 92, (w - 276) / 2, 158, d - 184, c, 'linen', 0.225)
  }
  const office = w < 2200
  const spacing = office ? 364 : 424
  for (const [i, tone] of colors.entries()) {
    const size = office ? 421 : i === 2 ? 390 : 449
    const shape = office ? 'velvet' : ['velvet', 'check', 'velvet', 'check'][i]
    pillow(
      m,
      g,
      (i - 1.5) * spacing,
      646 + (i % 2) * 11,
      -132 + (i % 2) * 79,
      size,
      size * 0.99,
      218,
      tone,
      [-16 - 3 * (i % 3), [9, -13, 15, -18][i], [11, -8, 14, -12][i]],
      shape,
      501,
    )
  }
}

// Спинка обеденного стула оборачивается вокруг сиденья.
// Нижняя кромка остаётся приподнятой, между подушкой и спинкой виден каркас.
export function diningChair(m, x, z, angle) {
  const g = m.group(x, 0, z, angle)
  const green = '#476642',
    frame = '#554333'
  pad(m, g, 0, 438, 5, 490, 93, 475, green, 'velvet', 0.6)
  const arc = (u, t, depth) => {
    const a = (u - 0.5) * Math.PI * 1.26
    const r = 224 + depth + 10 * t
    const top = 770 + 84 * Math.cos(a)
    return [Math.sin(a) * r, 504 + (top - 504) * t, -Math.cos(a) * r]
  }
  const back = contour(39, 20, (row, a) => {
    const end = Math.min(1, Math.sqrt(Math.min(row, 38 - row) / 1.7))
    return arc(row / 38, 0.5 + 0.5 * end * power(Math.cos(a), 0.28), end * 28 * power(Math.sin(a), 0.49))
  })
  m.shape(back, 0, 0, 0, green, 'velvet', g)
  m.pipe(
    Array.from({ length: 39 }, (_, i) => arc(i / 38, 0.024, 23)),
    2.6,
    '#35482b',
    'velvet',
    g,
  )
  for (const s of [-1, 1]) {
    for (const front of [-1, 1]) {
      const px = s * (front === 1 ? 238 : 167),
        pz = front === 1 ? 107 : -194
      m.box(px * 0.745, 467, pz, Math.abs(px) * 0.51 + 9, 13, 15, frame, 'metal', 0, g)
      m.rod(px, 319, pz, 8, 632, frame, 'metal', g, undefined, 8, 10)
      m.rod(px, 16, pz, 8.5, 31, '#af8655', 'metal', g)
      m.rod(px, 636, pz, 9, 7, '#ad8452', 'metal', g)
      m.box(px * 0.5, 398, pz, Math.abs(px) + 7, 13, 16, frame, 'metal', 0, g)
    }
    m.box(s * 115, 398, -42, 15, 12, 311, frame, 'metal', 0, g)
  }
}

export function loungeChair(m, x, z, angle, office = false) {
  const g = m.group(x, 0, z, angle)
  const c = office ? '#cac0ae' : '#cebfa9'
  const height = office ? 465 : 426
  const width = office ? 525 : 651
  const depth = office ? 490 : 605
  const lift = office ? 515 : 565
  const back = contour(27, 30, (i, a) => {
    const v = i / 26,
      u = power(Math.cos(a), 0.49)
    const neck = 1 - 0.31 * Math.exp(-(((v - 0.42) / 0.24) ** 2))
    const r = Math.min(1, Math.sqrt(Math.min(i, 26 - i) / 2))
    const fold = u * u * 107 - 67 * v + 54 * (1 - v)
    return [
      width * 0.49 * u * neck * r,
      height - 68 + lift * v,
      -depth * 0.408 + fold + 69 * power(Math.sin(a), 0.41) * r,
    ]
  })
  m.shape(back, 0, 0, 0, c, 'linen', g)
  pad(m, g, 0, height - 47, 5, width, 127, depth, c, 'linen', 0.61)
  m.rod(0, (height - 79) / 2, 0, 29, height - 79, '#282421', 'metal', g)
  for (let i = 0; i < 5; i++) {
    const foot = m.group(0, 0, 0, 72 * i, g)
    m.box(0, 72, width * 0.216, 32, 28, width * 0.46, '#3f3831', 'metal', 8, foot, [14, 0, 0])
    if (office) m.rod(0, 26, width * 0.43, 26, 38, '#302c2a', 'metal', foot, [0, 0, 90])
    else m.rod(0, 13, width * 0.42, 16, 26, '#282421', 'metal', foot)
  }
}
