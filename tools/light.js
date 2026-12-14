import { windowFor } from '../src/plan.js'
import { tracer } from './trace.js'

// Косинусно-взвешенная полусфера. Ближние лучи уточняют стык,
// дальние учитывают тень соседней мебели.
const directions = Array.from({ length: 24 }, (_, j) => {
  const angle = j * 2.39996323
  const r = Math.sqrt((j + 0.5) / 24)
  const d = [205, 470, 1040, 680][j % 4]
  return [Math.cos(angle) * r * d, Math.sin(angle) * r * d, Math.sqrt(1 - r * r) * d]
})
export function bakeLight({ charts, obstacles, width, height, triangles = [] }) {
  const clear = tracer(obstacles, triangles)
  const pixels = new Uint8Array(width * height * 3)
  const p = [0, 0, 0],
    ray = [0, 0, 0]
  for (const face of charts) {
    const { axis, sign, u, v, w, h, min, max, room } = face
    const win = windowFor(room)
    if (!face.normal) p[axis] = (sign > 0 ? max[axis] : min[axis]) + 5 * sign
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        let ao = 0,
          overhead = 0,
          sky = 0
        if (face.normal) {
          const id = j * w + i
          const { normal, position } = face
          const nx = normal.getX(id),
            ny = normal.getY(id),
            nz = normal.getZ(id)
          const x = (p[0] = position.getX(id) + nx * 4)
          const y = (p[1] = position.getY(id) + ny * 4)
          const z = (p[2] = position.getZ(id) + nz * 4)
          // Строим ортонормированный базис полусферы вокруг нормали к ткани.
          const side = nz < 0 ? -1 : 1
          const a = -1 / (side + nz),
            b = nx * ny * a
          for (const [t, s, d] of directions) {
            const dx = (1 + side * nx * nx * a) * t + b * s + nx * d
            const dy = side * b * t + (side + ny * ny * a) * s + ny * d
            const dz = -side * nx * t - ny * s + nz * d
            if (clear(x, y, z, dx, dy, dz)) ao++
          }
        } else {
          p[u] = min[u] + (max[u] - min[u]) * Math.min(0.997, Math.max(0.003, i / (w - 1)))
          p[v] = min[v] + (max[v] - min[v]) * Math.min(0.997, Math.max(0.003, j / (h - 1)))
          if (!clear(p[0], p[1], p[2], 0, 0, 0)) continue
          for (const d of directions) {
            ray[axis] = sign * d[2]
            ray[u] = d[0]
            ray[v] = d[1]
            if (clear(p[0], p[1], p[2], ray[0], ray[1], ray[2])) ao++
          }
        }
        const [x, y, z] = p
        if (ao) {
          for (let n = 0; n < 10; n++) {
            const a = n * 2.39996323
            const r = Math.sqrt((n + 0.5) / 10)
            let dx = Math.cos(a) * r * 1020,
              dz = Math.sin(a) * r * 1020
            if (axis === 0) dx = sign * Math.abs(dx)
            if (axis === 2) dz = sign * Math.abs(dz)
            if (clear(x, y, z, dx, Math.max(90, 2460 - y), dz)) overhead++
          }
          if (win && z > 1100 && z < win[1]) {
            for (let n = 0; n < 16; n++) {
              const wx = win[0] + win[2] * (((n % 4) + 0.36 + 0.14 * Math.sin(n)) / 4)
              const wy = win[3] + win[4] * ((Math.floor(n / 4) + 0.48 + 0.23 * Math.cos(n * 5)) / 4)
              if (clear(x, y, z, wx - x, wy - y, win[1] - z - 35)) sky++
            }
          }
        }
        const k = ((j + face.y) * width + face.x + i) * 3
        pixels[k] = Math.round((255 * ao) / directions.length)
        pixels[k + 1] = Math.round((255 * overhead) / 10)
        pixels[k + 2] = Math.round((255 * sky) / 16)
      }
    // Сглаживание только внутри грани, чтобы соседний шкаф не окрасил стену.
    for (const [step, count, lines, stride] of [
      [3, w, h, 3 * width],
      [3 * width, h, w, 3],
    ]) {
      if (count < 3) continue
      for (let line = 0; line < lines; line++)
        for (let c = 0; c < 3; c++) {
          let k = 3 * (face.y * width + face.x) + stride * line + c
          let prev = pixels[k]
          for (let n = 0; n < count; n++, k += step) {
            const now = pixels[k],
              next = n === count - 1 ? now : pixels[k + step]
            pixels[k] = Math.round((prev + now * 2 + next) / 4)
            prev = now
          }
        }
    }
    // Концы ряда совпадают в пространстве, но при размытии получали
    // разные значения от соседей. Объединяем их, чтобы не было полосы.
    if (face.closed) {
      for (let j = 0; j < h; j++) {
        const first = ((face.y + j) * width + face.x) * 3,
          last = first + (w - 1) * 3
        for (let c = 0; c < 3; c++) {
          const joint = Math.round((pixels[first + c] + pixels[last + c]) / 2)
          pixels[first + c] = pixels[last + c] = joint
        }
      }
    }
  }
  return pixels
}
