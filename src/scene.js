import { model } from './model.js'
import { entrance, hangDoors } from './doors.js'
import { hall, kitchen } from './common.js'
import { living, office, bedroom, air } from './lounge.js'
import { wet } from './wet.js'
import { shell, electrical } from './shell.js'
export function apartment(paints, collect) {
  const m = model(paints)
  shell(m)
  entrance(m)
  hangDoors(m)
  hall(m)
  kitchen(m)
  air(m, 7190, 2420, 2116, 0)
  living(m)
  office(m)
  bedroom(m)
  wet(m)
  electrical(m)
  m.atlas = m.bake(collect)
  return m
}
