import { lightCapacity } from '../src/surface.js'
import { crc32, deflateSync } from 'node:zlib'
import { apartment } from '../src/scene.js'
import { bakeLight } from './light.js'

function uint(n) {
  const data = Buffer.alloc(4)
  data.writeUInt32BE(n)
  return data
}
function chunk(type, payload) {
  const content = Buffer.concat([Buffer.from(type), payload])
  return Buffer.concat([uint(payload.length), content, uint(crc32(content))])
}

// В PNG храним раздельно видимость окружения, верхнего света и окна.
// Без цветового профиля, чтобы браузер не менял численные коэффициенты.
export function lightImage() {
  const triangles = []
  function collect(geo) {
    // Миллиметровый кант в несколько раз уже шага карты. Его учитывает
    // контактная тень уже в браузере.
    if (geo.type === 'TubeGeometry' && geo.parameters.radius < 5) return
    const points = geo.attributes.position.array
    const mesh = new Float32Array(geo.index.count * 3)
    let offset = 0
    for (const id of geo.index.array) {
      mesh[offset++] = points[3 * id]
      mesh[offset++] = points[3 * id + 1]
      mesh[offset++] = points[3 * id + 2]
    }
    triangles.push(mesh)
  }
  const { atlas } = apartment({ uniforms: { lights: { value: Array(lightCapacity) } } }, collect)
  const { width, height } = atlas
  const rgb = bakeLight({ ...atlas, triangles })
  const stride = width * 3
  const raw = Buffer.alloc((stride + 1) * height)
  for (let row = 0; row < height; row++) {
    raw.set(rgb.subarray(row * stride, (row + 1) * stride), row * (stride + 1) + 1)
  }
  console.log('Карта света', width, '×', height, 'для', atlas.charts.length, 'граней')
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', Buffer.concat([uint(width), uint(height), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(raw, { level: 7 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
