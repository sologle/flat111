// Проверка пересечения луча с треугольником с двух сторон.
// В листе дерева записаны первая вершина и два вектора сторон.
function hit(t, k, x, y, z, dx, dy, dz) {
  const bx = t[k + 6],
    by = t[k + 7],
    bz = t[k + 8]
  const px = dy * bz - dz * by,
    py = dz * bx - dx * bz,
    pz = dx * by - dy * bx
  const ax = t[k + 3],
    ay = t[k + 4],
    az = t[k + 5]
  const det = ax * px + ay * py + az * pz
  if (Math.abs(det) < 1e-8) return false
  x -= t[k]
  y -= t[k + 1]
  z -= t[k + 2]
  const u = (x * px + y * py + z * pz) / det
  if (u < 0 || u > 1) return false
  const qx = y * az - z * ay,
    qy = z * ax - x * az,
    qz = x * ay - y * ax
  const v = (dx * qx + dy * qy + dz * qz) / det
  if (v < 0 || v + u > 1) return false
  const distance = (bx * qx + by * qy + bz * qz) / det
  return distance > 0 && distance < 1
}
// Иерархия ограничивающих параллелепипедов ускоряет расчёт мягких теней.
// Узлы идут в глубину. Последнее поле показывает, сколько пропустить при промахе.
export function tracer(boxes, triangles) {
  const volumes = boxes.slice()
  const data = new Float32Array(triangles.reduce((size, t) => size + t.length, 0))
  let offset = 0
  for (const mesh of triangles) {
    for (let i = 0; i < mesh.length; i += 9) {
      const bounds = []
      for (let j = 0; j < 3; j++) {
        const a = mesh[i + j],
          b = mesh[i + j + 3],
          c = mesh[i + j + 6]
        bounds[j] = Math.min(a, b, c)
        bounds[j + 3] = Math.max(a, b, c)
        data[offset + j] = a
        data[offset + j + 3] = b - a
        data[offset + j + 6] = c - a
      }
      // Отрицательное значение отличает сетку от сплошного параллелепипеда.
      bounds[6] = -offset - 1
      volumes.push(bounds)
      offset += 9
    }
  }
  const tree = []
  function branch(list) {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    for (const box of list)
      for (let k = 0; k < 3; k++) {
        b[k] = Math.min(b[k], box[k])
        b[k + 3] = Math.max(b[k + 3], box[k + 3])
      }
    const index = tree.length
    tree.push(...b, list.length === 1 ? (list[0][6] ?? 0) : 0)
    if (list.length === 1) return
    let axis = 0
    for (const k of [1, 2]) if (b[k + 3] - b[k] > b[axis + 3] - b[axis]) axis = k
    list.sort((a, b) => a[axis] + a[axis + 3] - b[axis] - b[axis + 3])
    const half = list.length >> 1
    branch(list.slice(0, half))
    branch(list.slice(half))
    tree[index + 6] = tree.length
  }
  if (volumes.length) branch(volumes)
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
      if (near > far || far <= 0 || near >= 1) j = skip > 0 ? skip : j + 7
      else if (skip === 0 || (skip < 0 && hit(data, -skip - 1, x, y, z, dx, dy, dz))) return false
      else j += 7
    }
    return true
  }
}
