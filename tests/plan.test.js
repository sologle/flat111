import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms, doors, floors, pieces} from '../src/plan.js'
import {space, route, roomAt} from '../src/walk.js'

test('Рабочий план и габариты, мм',()=>{
 assert.equal(rooms.length,7)
 assert.deepEqual(doors.slice(1).map(d=>[d.width,d.h]),[[700,2200],[800,2200],[700,2200],[800,2200]])
 assert.deepEqual(pieces.island,[4295,3550,6595,4300])
 assert.deepEqual(pieces.table,[4995,4300,5895,5700])
 assert.deepEqual(pieces.bath,[8745,165,9495,1865])
 assert.equal(rooms.reduce((s,r)=>s+Math.round(r.area*10),0),759)
})
test('Каждая точка на плане доступна из прихожей при открытых дверях',()=>{
 const world=space()
 for(const [id,r] of rooms.entries()){
  assert.equal(roomAt(...r.at),id,r.title)
  assert.ok(world.free(...r.at),r.title)
  assert.ok(route(world,rooms[0].at,r.at),r.title)
 }
})
test('Через стену и закрытую дверь пройти нельзя',()=>{
 const open=space(), shut=space(doors.slice(1).map(d=>[...d.p,d.angle,d.width,46]))
 assert.equal(open.free(3200,5000),true)
 assert.equal(shut.free(3200,5000),false)
 assert.equal(open.free(3200,5900),false)
 assert.equal(shut.free(5400,3950),false)
 assert.equal(shut.free(120,250),false)
 assert.equal(route(shut,rooms[0].at,rooms[4].at),null)
})
test('Покрытия помещений не наложены друг на друга',()=>{
 for (const [i,[a,b,c,d]] of floors.entries()) for(const [w,x,y,z] of floors.slice(i+1)){
 assert.ok(Math.max(a,w)>=Math.min(c,y)||Math.max(b,x)>=Math.min(d,z))
 }
})
