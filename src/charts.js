import * as T from 'three'
import { pieces } from './plan.js'

// Одинаковая разметка при сборке и в браузере. На карте остаются только
// неподвижные грани. Подвижные детали освещаются в реальном времени.
const width = 1024
const spacing = 40 // мм между точками расчёта
export function lightAtlas(collect) {
  const charts = [],
    obstacles = []
  // Неподвижная часть столешницы вне зависимости от положения удлинителя.
  const [x0, z0, x1, z1] = pieces.table
  obstacles.push([x0, 713, z0, x1, 773, z1])
  function add(geo, fixed) {
    const { position, props } = geo.attributes
    const lightUV = new T.BufferAttribute(new Float32Array(position.count * 2), 2)
    geo.setAttribute('lightUV', lightUV)
    const kind = props.getX(0)
    if (!fixed || [6, 7, 11, 19].includes(kind)) return
    geo.computeBoundingBox()
    const { min: lo, max: hi } = geo.boundingBox
    const min = lo.toArray(),
      max = hi.toArray(),
      size = max.map((a, i) => a - min[i])
    const room = props.getY(0)
    // Сетка ткани уже имеет прямоугольную развёртку. Расчёт использует
    // настоящую позицию и нормаль каждой точки, включая замкнутые спинки.
    if (room !== 7 && geo.userData.grid && Math.max(...size) > 95 && kind !== 22) {
      const [w, h] = geo.userData.grid
      charts.push({
        w,
        h,
        room,
        position,
        normal: geo.attributes.normal,
        lightUV,
        closed: geo.userData.closed,
      })
    }
    // Треугольники нужны только сборщику. В браузере не создаём вторую копию.
    if (!geo.userData.box && Math.max(...size) > 60 && room !== 7) collect?.(geo)
    // Крупные объёмы и тонкие перекрытия. Изогнутые трубки, листья и мелкий
    // декор не должны отбрасывать тень сплошной коробки.
    if (geo.userData.box && Math.max(...size) > 100 && Math.min(...size) > 2) {
      obstacles.push([...min, ...max])
    }
    if (!geo.userData.box || room === 7) return
    for (let axis = 0; axis < 3; axis++) {
      const u = axis === 0 ? 2 : 0,
        v = axis === 1 ? 2 : 1
      if (Math.min(size[u], size[v]) < 82 || size[u] * size[v] < 52000) continue
      for (const sign of [-1, 1]) {
        const face = sign > 0 ? max[axis] : min[axis]
        if (axis === 1 && (face < 0 || face > 2950)) continue
        const ids = []
        const index = geo.index.array
        const onFace = (id) => Math.abs(position.getComponent(id, axis) - face) < 0.01
        for (let j = 0; j < index.length; j += 3) {
          const a = index[j],
            b = index[j + 1],
            c = index[j + 2]
          if (onFace(a) && onFace(b) && onFace(c)) ids.push(a, b, c)
        }
        if (!ids.length) continue
        charts.push({
          axis,
          u,
          v,
          sign,
          room,
          min,
          max,
          ids,
          position,
          lightUV,
          w: Math.ceil(size[u] / spacing) + 1,
          h: Math.ceil(size[v] / spacing) + 1,
        })
      }
    }
  }
  function pack() {
    charts.sort((a, b) => b.h - a.h)
    let x = 0,
      y = 0,
      row = 0
    for (const c of charts) {
      if (x + c.w > width) {
        y += row
        row = 0
        x = 0
      }
      c.x = x
      c.y = y
      row = Math.max(row, c.h)
      x += c.w
    }
    const height = y + row
    if (!height || height > 2048) throw Error('Размер карты освещения вне диапазона')
    for (const c of charts) {
      if (c.normal) {
        for (let i = 0; i < c.position.count; i++) {
          c.lightUV.setXY(i, (c.x + 0.5 + (i % c.w)) / width, (c.y + 0.5 + Math.floor(i / c.w)) / height)
        }
        delete c.lightUV
        continue
      }
      const offset = (j, i) => (c.position.getComponent(j, i) - c.min[i]) / (c.max[i] - c.min[i])
      for (const j of c.ids)
        c.lightUV.setXY(
          j,
          (c.x + 0.5 + offset(j, c.u) * (c.w - 1)) / width,
          (c.y + 0.5 + offset(j, c.v) * (c.h - 1)) / height,
        )
      delete c.position
      delete c.lightUV
      delete c.ids
    }
    return { charts, obstacles, width, height }
  }
  return { add, pack }
}
