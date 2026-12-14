import test from 'node:test'
import assert from 'node:assert/strict'
import { finishes, lightCapacity } from '../src/surface.js'
import { apartment } from '../src/scene.js'
import { bakeLight } from '../tools/light.js'

const { scene, atlas } = apartment({ uniforms: { lights: { value: Array(lightCapacity) } } })
test('Каждая неподвижная поверхность получает координаты карты в пределах текстуры', () => {
  let mapped = 0
  scene.traverse((obj) => {
    if (!obj.isMesh) return
    const light = obj.geometry.getAttribute('lightUV')
    assert.equal(light.count, obj.geometry.getAttribute('position').count)
    for (const n of light.array) {
      assert.ok(n >= 0 && n <= 1)
      if (n > 0) mapped++
    }
  })
  assert.ok(mapped > 1000)
  assert.ok(atlas.width <= 2048 && atlas.height <= 2048)
})
test('Непрозрачная перегородка затеняет пол, другая сторона сохраняет дневной свет', () => {
  const face = {
    axis: 1,
    sign: 1,
    u: 0,
    v: 2,
    min: [5100, 0, 6600],
    max: [5800, 0, 7200],
    room: 3,
    w: 5,
    h: 5,
    x: 0,
    y: 0,
  }
  const input = { charts: [face], width: 5, height: 5, obstacles: [] }
  const open = bakeLight(input)
  const blocked = bakeLight({ ...input, obstacles: [[3200, 0, 7600, 7600, 3100, 7650]] })
  assert.ok(open[2] > blocked[2] + 100)
  assert.equal(blocked[2], 0)
  const covered = bakeLight({ ...input, obstacles: [[3500, 200, 5100, 7500, 390, 8400]] })
  assert.ok(open[0] > covered[0] + 90)
  assert.ok(open[1] > covered[1] + 100)
})

test('Кабинет, гостиная и спальня освещаются из своих окон', () => {
  const {
    windows: { value: windows },
    paneHalfHeight,
  } = finishes().uniforms
  const mm = (n) => Math.round(n * 1000)
  for (const [room, x, z, w, h] of [
    [4, 1548, 8715, 3095, 2600],
    [3, 5445, 8550, 1980, 2286],
    [6, 9610, 6865, 1700, 2286],
    [2, 5445, 8550, 1980, 2286],
  ]) {
    const pane = windows[room]
    assert.equal(mm(paneHalfHeight.value[room] * 2), h)
    assert.deepEqual([mm(pane.x), mm(pane.z), mm(pane.w * 2)], [x, z, w])
  }
  assert.equal(windows[1].w + windows[5].w, 0)
})
test('Перегородка перед окном спальни перекрывает её дневной свет', () => {
  const face = {
    axis: 1,
    sign: 1,
    u: 0,
    v: 2,
    min: [9150, 0, 5000],
    max: [9720, 0, 5420],
    room: 6,
    w: 3,
    h: 3,
    x: 0,
    y: 0,
  }
  const input = { charts: [face], width: 3, height: 3, obstacles: [[8400, 0, 6500, 10800, 3000, 6660]] }
  assert.equal(bakeLight(input)[2], 0)
})

test('Геометрия использует общие вершины и хранит цвета в восьмибитных каналах', () => {
  let bytes = 0,
    expanded = 0
  scene.traverse((obj) => {
    if (!obj.isMesh) return
    const { index, attributes } = obj.geometry
    assert.ok(index)
    assert.equal(attributes.pigment.normalized, true)
    assert.equal(attributes.pigment.array.BYTES_PER_ELEMENT, 1)
    bytes += index.array.byteLength
    for (const a of Object.values(attributes)) {
      bytes += a.array.byteLength
      expanded += index.count * a.itemSize * 4
    }
  })
  assert.ok(bytes < expanded / 2)
})

test('Светильник в проходе кухни учитывает перепад потолка 225 мм', () => {
  const lamps = finishes().uniforms.lamps.value
  const height = (x) => Math.round(lamps.find((p) => Math.round(p.x * 1000) === x).y * 1000)
  assert.equal(height(6140), 2629)
  assert.equal(height(8190), 2854)
})
