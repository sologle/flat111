import test from 'node:test'
import assert from 'node:assert/strict'
import { rooms, doors, floors, pieces } from '../src/plan.js'
import { space, route, roomAt } from '../src/walk.js'

test('Рабочий план и габариты, мм', () => {
  assert.equal(rooms.length, 7)
  assert.deepEqual(
    doors.slice(1).map((d) => [d.width, d.h]),
    [
      [700, 2200],
      [800, 2200],
      [700, 2200],
      [800, 2200],
    ],
  )
  assert.deepEqual(pieces.island, [4295, 3550, 6595, 4300])
  assert.deepEqual(pieces.table, [4995, 4300, 5895, 5700])
  assert.deepEqual(pieces.bath, [8745, 165, 9495, 1865])
  assert.equal(
    rooms.reduce((s, r) => s + Math.round(r.area * 10), 0),
    759,
  )
})
test('Каждая точка на плане доступна из прихожей при открытых дверях', () => {
  const world = space()
  for (const [id, r] of rooms.entries()) {
    assert.equal(roomAt(...r.at), id, r.title)
    assert.ok(world.free(...r.at), r.title)
    assert.ok(route(world, rooms[0].at, r.at), r.title)
  }
})
test('Через стену и закрытую дверь пройти нельзя', () => {
  const open = space(),
    shut = space(doors.slice(1).map((d) => [...d.p, d.angle, d.width, 46]))
  assert.equal(open.free(3200, 5000), true)
  assert.equal(shut.free(3200, 5000), false)
  assert.equal(open.free(3200, 5900), false)
  assert.equal(shut.free(5400, 3950), false)
  assert.equal(shut.free(120, 250), false)
  assert.equal(route(shut, rooms[0].at, rooms[4].at), null)
})
test('Покрытия помещений не наложены друг на друга', () => {
  for (const [i, [a, b, c, d]] of floors.entries())
    for (const [w, x, y, z] of floors.slice(i + 1)) {
      assert.ok(Math.max(a, w) >= Math.min(c, y) || Math.max(b, x) >= Math.min(d, z))
    }
})
test('Распахнутые полотна оставляют маршрут во все комнаты', () => {
  const w = space(doors.map((d) => [...d.p, d.angle + d.swing, d.width, 46]))
  for (const room of rooms) {
    const path = route(w, [2996, 2290], room.at)
    assert.ok(path, room.title)
    assert.deepEqual(path.at(-1), room.at)
  }
})
test('Свободное пространство у острова по чертежу', () => {
  assert.equal(pieces.island[1] - pieces.units[3], 950)
  assert.equal(pieces.island[0] - 3315, 980)
  assert.equal(7575 - pieces.island[2], 980)
})

test('Камера после перехода с плана стоит за пределами хода двери', () => {
  for (const r of rooms)
    for (let k = 0; k <= 50; k++) {
      const w = space(doors.map((d) => [...d.p, d.angle + (d.swing * k) / 50, d.width, 46]))
      assert.ok(w.free(...r.at), r.title)
    }
})

test('Площадь покрытия с дверными проёмами близка к экспликации', () => {
  const area = floors.reduce((sum, [a, b, c, d]) => sum + ((c - a) * (d - b)) / 1e6, 0)
  console.log('Покрытие пола, м²', area.toFixed(3))
  assert.ok(Math.abs(area - 75.9) < 0.2)
})

test('Стойка с растениями у кровати перекрывает только своё место у окна', () => {
  const world = space()
  assert.equal(world.free(11012, 6369), false)
  assert.ok(route(world, rooms[6].at, [10100, 6400]))
})
