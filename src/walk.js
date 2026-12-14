import { floors, solids, walls, rad } from './plan.js'
const radius = 158
export function roomAt(x, z) {
  return floors.find(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d)?.[4] ?? -1
}
function near(x, z, a, b, c, d, r) {
  const dx = Math.max(0, a - x, x - c),
    dz = Math.max(0, b - z, z - d)
  return dx * dx + dz * dz < r * r
}
export function hitsLeaf(x, z, [a, b, angle, w, thick], r = radius) {
  const t = rad(angle),
    u = x - a,
    v = z - b
  return near(
    u * Math.cos(t) - v * Math.sin(t),
    u * Math.sin(t) + v * Math.cos(t),
    0,
    -thick / 2,
    w,
    thick / 2,
    r,
  )
}
export function space(leaves = []) {
  const blocks = [
    ...walls,
    ...solids,
    [0, 8715, 3095, 8900],
    [4455, 8550, 6435, 8750],
    [8760, 6865, 10460, 7100],
    [1915, 660, 3030, 830],
  ]
  function free(x, z) {
    return (
      roomAt(x, z) >= 0 &&
      !blocks.some(([a, b, c, d]) => near(x, z, a, b, c, d, radius)) &&
      !leaves.some((leaf) => hitsLeaf(x, z, leaf))
    )
  }
  function clear([x, z], [a, b]) {
    const n = Math.ceil(Math.hypot(a - x, b - z) / 55)
    for (let i = 1; i <= n; i++) if (!free(x + ((a - x) * i) / n, z + ((b - z) * i) / n)) return false
    return true
  }
  return { free, clear }
}
// За один щелчок строим путь по сетке, затем выкидываем лишние повороты.
export function route(world, from, to) {
  if (!world.free(...to)) return null
  if (world.clear(from, to)) return [to]
  const step = 100,
    queue = [from],
    seen = new Set(),
    parent = new Map([[from, null]])
  for (let k = 0; k < queue.length; k++) {
    const p = queue[k]
    if (Math.hypot(to[0] - p[0], to[1] - p[1]) < 160 && world.clear(p, to)) {
      const result = [to]
      for (let v = p; v; v = parent.get(v)) {
        while (result.length > 1 && world.clear(v, result[1])) result.shift()
        result.unshift(v)
      }
      return result.slice(1)
    }
    for (const [u, v] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ]) {
      const next = [p[0] + u, p[1] + v],
        key = Math.round(next[0] / step) * 200 + Math.round(next[1] / step)
      if (seen.has(key)) continue
      seen.add(key)
      if (world.free(...next) && world.clear(p, next)) {
        queue.push(next)
        parent.set(next, p)
      }
    }
  }
  return null
}

// План сохраняет позицию прогулки. Пока камера смотрит сверху,
// движущиеся створки должны оставить место для возвращения.
export function blocksView(mode, beforeMap, x, z, shape) {
  const walking = mode === 'walk' || (mode === 'plan' && beforeMap === 'walk')
  return walking && hitsLeaf(x, z, shape)
}
