import { windowFor } from '../src/plan.js'

// Иерархия ограничивающих параллелепипедов ускоряет расчёт мягких теней.
// Узлы идут в глубину. Последнее поле показывает, сколько пропустить при промахе.
function tracer(boxes) {
  const tree = []
  function branch(list) {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    for (const box of list)
      for (let k = 0; k < 3; k++) {
        b[k] = Math.min(b[k], box[k])
        b[k + 3] = Math.max(b[k + 3], box[k + 3])
      }
    const index = tree.length
    tree.push(...b, 0)
    if (list.length === 1) return
    let axis = 0
    for (const k of [1, 2]) if (b[k + 3] - b[k] > b[axis + 3] - b[axis]) axis = k
    list.sort((a, b) => a[axis] + a[axis + 3] - b[axis] - b[axis + 3])
    const half = list.length >> 1
    branch(list.slice(0, half))
    branch(list.slice(half))
    tree[index + 6] = tree.length
  }
  if (boxes.length) branch(boxes.slice())
  const nodes = Float64Array.from(tree)
  return function clear(x, y, z, dx, dy, dz) {
    const u = 1 / (dx || 1e-8),
      v = 1 / (dy || 1e-8),
      w = 1 / (dz || 1e-8)
    for (let j = 0; j < nodes.length;) {
      const x1 = (nodes[j] - x) * u,
        x2 = (nodes[j + 3] - x) * u
      const y1 = (nodes[j + 1] - y) * v,
        y2 = (nodes[j + 4] - y) * v
      const z1 = (nodes[j + 2] - z) * w,
        z2 = (nodes[j + 5] - z) * w
      const near = Math.max(0, Math.min(x1, x2), Math.min(y1, y2), Math.min(z1, z2))
      const far = Math.min(1, Math.max(x1, x2), Math.max(y1, y2), Math.max(z1, z2))
      const skip = nodes[j + 6]
      if (near >= far) j = skip || j + 7
      else if (skip) j += 7
      else return false
    }
    return true
  }
}
// Косинусно-взвешенная полусфера. Ближние лучи уточняют стык,
// дальние учитывают тень соседней мебели.
const directions = Array.from({ length: 24 }, (_, j) => {
  const angle = j * 2.39996323
  const r = Math.sqrt((j + 0.5) / 24)
  const d = [205, 470, 1040, 680][j % 4]
  return [Math.cos(angle) * r * d, Math.sin(angle) * r * d, Math.sqrt(1 - r * r) * d]
})
export function bakeLight({ charts, obstacles, width, height }) {
  const clear = tracer(obstacles)
  const pixels = new Uint8Array(width * height * 3)
  const p = [0, 0, 0],
    ray = [0, 0, 0]
  for (const face of charts) {
    const { axis, sign, u, v, w, h, min, max, room } = face
    const win = windowFor(room)
    p[axis] = (sign > 0 ? max[axis] : min[axis]) + 5 * sign
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        p[u] = min[u] + (max[u] - min[u]) * Math.min(0.997, Math.max(0.003, i / (w - 1)))
        p[v] = min[v] + (max[v] - min[v]) * Math.min(0.997, Math.max(0.003, j / (h - 1)))
        const [x, y, z] = p
        let ao = 0,
          overhead = 0,
          sky = 0
        for (const d of directions) {
          ray[axis] = sign * d[2]
          ray[u] = d[0]
          ray[v] = d[1]
          if (clear(x, y, z, ray[0], ray[1], ray[2])) ao++
        }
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
  }
  return pixels
}
