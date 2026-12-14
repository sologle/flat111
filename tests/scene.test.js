import { finish, lightCapacity } from '../src/surface.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { apartment } from '../src/scene.js'
import { doors } from '../src/plan.js'
const material = new T.MeshBasicMaterial({ side: T.DoubleSide })
const { actions, scene } = apartment({
  uniforms: { lights: { value: Array(lightCapacity) } },
  opaque: material,
  glass: material,
})
test('Детали с петлями и направляющими возвращаются в исходное положение', () => {
  const leaves = actions.filter((a) => a.delta)
  assert.ok(leaves.length >= 85)
  for (const a of leaves) {
    const before = new T.Box3().setFromObject(a.g)
    assert.ok(!before.isEmpty(), a.name)
    a.target[a.prop] += a.delta
    const after = new T.Box3().setFromObject(a.g)
    assert.ok(after.min.toArray().every(Number.isFinite), a.name)
    assert.ok(!after.equals(before), a.name)
    a.target[a.prop] = a.base
    assert.ok(new T.Box3().setFromObject(a.g).equals(before))
  }
  console.log('Подвижных деталей', leaves.length)
})
test('Отдельное управление лампами, семь комнат, доступные выключатели', () => {
  const groups = new Set(actions.filter((a) => a.light !== undefined).map((a) => a.light))
  assert.ok(groups.size >= 18)
  for (let i = 0; i < 7; i++) assert.ok(groups.has(i))
  console.log('Групп освещения', groups.size)
})
test('Телевизоры и монитор не висят в прихожей и за дверью', () => {
  scene.updateMatrixWorld(true)
  const raycaster = new T.Raycaster()
  function visible(origin, dir) {
    raycaster.set(new T.Vector3(...origin), new T.Vector3(...dir))
    const hit = raycaster.intersectObjects(scene.children, true)[0]
    return [Math.round(hit.point.x), hit.object.geometry.attributes.props.getX(hit.face.a)]
  }
  assert.deepEqual(visible([5300, 1338, 6950], [-1, 0, 0]), [3443, 5])
  assert.deepEqual(visible([1870, 1115, 7810], [1, 0, 0]), [2828, 5])
  assert.deepEqual(visible([9290, 1370, 4670], [-1, 0, 0]), [7864, 5])
})
test('Размер и сторона открытия дверей в модели соответствуют плану', () => {
  const leaves = actions.filter((a) => a.door)
  assert.equal(doors.length, leaves.length)
  for (const [i, d] of doors.entries()) {
    const a = leaves[i]
    for (const t of [0, 0.5, 1]) {
      a.target[a.prop] = a.base + a.delta * t
      const xyz = a.g.localToWorld(new T.Vector3(d.width, 0, 0))
      const [x, z, r, w] = a.obstacle(t)
      assert.ok(Math.abs(xyz.x - x - w * Math.cos((r * Math.PI) / 180)) < 1e-5)
      assert.ok(Math.abs(xyz.z - z + w * Math.sin((r * Math.PI) / 180)) < 1e-5)
    }
    a.target[a.prop] = a.base
  }
})

test('Клавиши на стенах доступны, в каждой зоне есть выключатель основного света', () => {
  const keys = actions.filter((a) => a.rocker)
  assert.ok(keys.length >= 13)
  assert.deepEqual([...new Set(keys.map((a) => a.light).filter((n) => n < 7))].sort(), [0, 1, 2, 3, 4, 5, 6])
  for (const a of keys) {
    const p = a.g.localToWorld(new T.Vector3(0, 0, 0))
    const dir = a.g.getWorldDirection(new T.Vector3())
    const ray = new T.Raycaster(p.clone().addScaledVector(dir, 375), dir.negate())
    assert.equal(ray.intersectObjects(scene.children, true)[0].object.userData.action?.name, a.name, a.name)
  }
})
test('Выдвинуть полку можно после открытия фасада, видны поверхность и содержимое', () => {
  const trays = actions.filter((a) => a.behind)
  assert.ok(trays.length >= 5)
  for (const a of trays) {
    assert.ok(a.behind.delta)
    assert.ok(a.delta > 200)
    assert.equal(a.axis, 'pz')
    assert.ok(a.g.children[0].geometry.attributes.position.count > 36)
  }
})

test('Уровни мебели в готовой сцене, мм', () => {
  scene.updateMatrixWorld(true)
  const check = (x, z, expected, name) => {
    const ray = new T.Raycaster(new T.Vector3(x, 1300, z), new T.Vector3(0, -1, 0))
    const hit = ray.intersectObjects(scene.children, true)[0]
    assert.equal(Math.round(hit.point.y), expected, name)
  }
  check(4990, 3840, 924, 'Остров')
  check(5190, 5400, 773, 'Стол')
  check(5550, 5800, 0, 'Проход')
  check(6770, 6950, 504, 'Сиденье дивана')
  check(9190, 1540, 559, 'Поверхность воды')
})

test('У спинки стула верх виден снаружи', () => {
  const ray = new T.Raycaster(new T.Vector3(4484, 1000, 4590), new T.Vector3(0, -1, 0))
  const hit = ray.intersectObjects(scene.children, true)[0]
  assert.ok(hit.point.y > 830 && hit.face.normal.y > 0.9)
})

test('У штор подписаны реальные действия', () => {
  const curtains = actions.filter((a) => a.name === 'Штора')
  assert.equal(curtains.length, 6)
  for (const a of curtains) {
    assert.ok(a.delta > 0)
    assert.deepEqual(a.verbs, ['Задёрнуть', 'Раздвинуть'])
  }
})
test('Если открыть план посреди анимации, дверь не займёт место возврата', async () => {
  const { blocksView, space } = await import('../src/walk.js')
  const leaf = actions.find((a) => a.name === 'Дверь в гостевой санузел')
  const from = [2350, 2730]
  assert.ok(space([leaf.obstacle(0)]).free(...from))
  assert.equal(space([leaf.obstacle(1)]).free(...from), false)
  for (const mode of ['walk', 'plan']) {
    assert.equal(blocksView(mode, 'walk', ...from, leaf.obstacle(0)), false)
    assert.equal(blocksView(mode, 'walk', ...from, leaf.obstacle(1)), true)
  }
  assert.equal(blocksView('plan', 'entrance', ...from, leaf.obstacle(1)), false)
})

test('Настольная лампа в спальне управляется отдельно от подвеса и потолка', () => {
  const lamps = actions.filter((a) => a.room === 6 && !a.rocker && a.light !== undefined)
  const bedside = lamps.find((a) => a.name === 'Лампа на тумбе')
  assert.ok(bedside.accent)
  assert.ok(lamps.every((a) => a === bedside || a.light !== bedside.light))
})

test('Оба ящика туалетного столика проходят над спинкой кресла', () => {
  const drawers = actions.filter((a) => a.name === 'Ящик туалетного столика')
  assert.equal(drawers.length, 2)
  const triangle = new T.Triangle()
  for (const a of drawers) {
    const sweep = new T.Box3().setFromObject(a.g)
    a.target[a.prop] = a.base + a.delta
    sweep.expandByObject(a.g)
    a.target[a.prop] = a.base
    // За передним краем столешницы проверяем весь объём хода ящика.
    sweep.min.x = 8501
    assert.ok(sweep.max.x > 8800)
    scene.traverse((mesh) => {
      if (!mesh.isMesh || mesh.userData.action) return
      const { index, attributes, boundingBox } = mesh.geometry
      if (!sweep.intersectsBox(boundingBox.clone().applyMatrix4(mesh.matrixWorld))) return
      for (let i = 0; i < index.count; i += 3) {
        triangle.a.fromBufferAttribute(attributes.position, index.getX(i)).applyMatrix4(mesh.matrixWorld)
        triangle.b.fromBufferAttribute(attributes.position, index.getX(i + 1)).applyMatrix4(mesh.matrixWorld)
        triangle.c.fromBufferAttribute(attributes.position, index.getX(i + 2)).applyMatrix4(mesh.matrixWorld)
        if (sweep.intersectsTriangle(triangle)) assert.fail('На пути ящика стоит мебель')
      }
    })
  }
})

test('На кровати нижнее одеяло не проступает сквозь складки пледа', () => {
  const bed = []
  scene.traverse((mesh) => {
    if (mesh.isMesh && mesh.geometry.attributes.props.getY(0) === 6 && !mesh.userData.action) bed.push(mesh)
  })
  const down = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0))
  for (let x = 9645; x <= 10095; x += 90) {
    for (let z = 3936; z <= 5541; z += 70) {
      down.ray.origin.set(x, 950, z)
      const [hit] = down.intersectObjects(bed)
      assert.equal(
        hit.object.geometry.attributes.props.getX(hit.face.a),
        finish.throw,
        'Пересечение тканей у точки ' + [x, z],
      )
    }
  }
})

test('Тюль остаётся за портьерами при любом раскрытии штор', () => {
  // При движении штора растягивается вдоль X, поэтому зазор по Z
  // должен сохраняться и для соседних складок с разными координатами X.
  const sheer = new Map()
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const { position, props } = mesh.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      if (props.getX(i) !== finish.sheer) continue
      const room = props.getY(i)
      const point = mesh.localToWorld(new T.Vector3().fromBufferAttribute(position, i))
      sheer.set(room, Math.min(sheer.get(room) ?? Infinity, point.z))
    }
  })
  assert.equal(sheer.size, 3)
  for (const a of actions.filter((a) => a.name === 'Штора')) {
    const edge = new T.Box3().setFromObject(a.g, true).max.z
    assert.ok(edge < sheer.get(a.room), `Штора в комнате ${a.room} пересекает тюль на глубине ${edge} мм`)
  }
})
