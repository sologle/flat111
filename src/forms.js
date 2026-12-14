import * as T from 'three'

// Замкнутые поперечные сечения от днища до бортика и внутрь чаши.
// Скруглённый прямоугольник получается из окружности при степени меньше единицы.
export function contour(rows, sections, sample) {
  const pos = [],
    index = []
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < sections; i++) {
      pos.push(...sample(j, (2 * Math.PI * i) / sections))
      if (j === 0) continue
      const a = (j - 1) * sections + i,
        b = (j - 1) * sections + ((i + 1) % sections)
      index.push(a, a + sections, b, b, a + sections, b + sections)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
const signedPower = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e)
export function basin(m, x, y, z, w, d, h, c, k) {
  const profile = [
    [0.77, 0],
    [0.88, 0.045],
    [0.948, 0.18],
    [0.99, 0.53],
    [1, 0.95],
    [0.998, 0.986],
    [0.985, 1],
    [0.946, 1],
    [0.931, 0.98],
    [0.923, 0.93],
    [0.898, 0.55],
    [0.836, 0.32],
    [0.79, 0.265],
    [0.673, 0.21],
    [0.25, 0.158],
    [0.007, 0.14],
  ]
  const geo = contour(profile.length, 48, (i, t) => {
    const [r, level] = profile[i]
    return [
      r * w * 0.5 * signedPower(Math.cos(t), 0.4),
      h * level,
      r * d * 0.5 * signedPower(Math.sin(t), 0.4),
    ]
  })
  m.shape(geo, x, y, z, c, k)
  m.rod(x, y + h * 0.16, z, 24, 7, '#817c75', 'metal')
  m.rod(x, y + h * 0.16 + 4, z, 16, 5, '#433c35', 'metal')
}

// Гнутая спинка с подлокотниками, непрерывно переходит от одного края к другому.
export function backrest(m, g, c) {
  const geo = contour(37, 18, (j, a) => {
    const t = (j / 36 - 0.5) * Math.PI * 1.13
    // Низкая спинка у туалетного столика проходит под обоими ящиками.
    const h = 553 + 62 * Math.cos(t)
    const cap = Math.min(1, Math.sqrt(Math.min(j, 36 - j) / 2))
    const y = signedPower(Math.cos(a), 0.25) * cap
    const r = 213 + signedPower(Math.sin(a), 0.45) * 40 * cap + y * 12
    return [Math.sin(t) * r, (490 + h) / 2 + ((h - 490) * y) / 2, -Math.cos(t) * r]
  })
  m.shape(geo, 0, 0, 0, c, 'fabric', g)
}
