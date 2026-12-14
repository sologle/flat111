import { doors, rad } from './plan.js'
const brass = '#eac27d',
  ink = '#302c28'
export function entrance(m) {
  const { zone, box, rod, group, outdoor, action } = m
  zone(7, outdoor)
  box(2490, -60, -1020, 7600, 120, 3300, '#938c80', 'concrete')
  box(2490, 2820, -1010, 7600, 120, 3300, '#b3a896', 'wall')
  for (const s of [-1, 1]) {
    const X = (d) => 2490 + s * d
    box(X(2180), 1380, 590, 3260, 2760, 110, '#97816a', 'wood')
    box(X(762), 1380, 510, 407, 2760, 55, '#73533d', 'wood')
    for (let i = 0; i < 16; i++) box(X(584 + i * 24), 1380, 468, 14, 2760, 39, '#9b7955', 'wood', 2, outdoor)
    box(X(1740), 1380, 490, 1540, 2760, 71, '#c7bcac', 'concrete')
    box(X(2540), 1380, 494, 55, 2760, 92, ink, 'metal')
    box(X(2950), 1380, 505, 750, 2760, 60, '#514233', 'wood')
    box(X(3480), 1380, -800, 180, 2760, 2950, '#82766a', 'wall')
    box(X(1980), 50, 434, 2800, 100, 24, '#534537', 'metal')
    box(X(1080), 1490, 442, 90, 160, 50, ink, 'metal', 8, outdoor)
    rod(X(1080), 1490, 382, 52, 385, '#40352a', 'metal')
    for (const s2 of [-1, 1]) {
      rod(X(1080), 1490 + 189 * s2, 382, 53, 18, brass, 'brass')
      rod(X(1080), 1490 + 200 * s2, 382, 49, 6, '#ffe9b9', 'light')
    }
  }
  box(2490, 2450, 533, 1120, 620, 130, '#775438', 'wood')
  box(2490, 2210, 425, 1140, 48, 212, '#372e26', 'metal')
  box(2490, 2185, 370, 1040, 6, 23, '#ffecb3', 'light')
  box(2490, 5, -10, 1090, 10, 660, '#3e3830', 'mat', 4, outdoor)
  for (const dz of [-290, 290]) box(2490, 11, dz - 10, 1010, 2, 6, '#897660')
  for (const dx of [-505, 505]) box(2490 + dx, 11, -10, 6, 2, 580, '#897660')
  const bell = group(3210, 1200, 454)
  box(0, 0, 0, 75, 134, 28, ink, 'metal', 9, bell)
  rod(0, 0, -13, 23, 5, '#ffdeac', 'light', bell, [90, 0, 0])
  rod(0, 0, -18, 19, 7, ink, 'metal', bell, [90, 0, 0])
  action(bell, 'Войти', 'pz', 0).enter = true
}
function number(m, g) {
  // Рельефные цифры и небольшие фаски на лицевой панели.
  for (const x of [342, 480, 618]) {
    m.box(x, 1530, -69, 23, 189, 12, brass, 'sign', 3, g)
    m.box(x + 15, 1611, -69, 60, 22, 12, brass, 'sign', 3, g, [0, 0, -32])
    m.box(x, 1438, -69, 80, 12, 12, brass, 'sign', 2, g)
  }
  m.rod(480, 1320, -69, 13, 16, brass, 'brass', g, [90, 0, 0])
  m.rod(480, 1320, -78, 9, 3, ink, 'metal', g, [90, 0, 0])
}
export function hangDoors(m) {
  const { box, rod, group, action, zone, roof } = m
  for (const [i, d] of doors.entries()) {
    const {
      p: [x, z],
      angle,
      width: w,
      h,
      swing,
      frame: [a, b, c, e],
    } = d
    const room = [0, 0, 4, 5, 6][i],
      front = i === 0
    zone(room, roof)
    box((a + c) / 2, (h + 3010) / 2, (b + e) / 2, c - a, 3010 - h, e - b, '#e1dace', 'wall')
    zone(room)
    const frame = group(x, 0, z, angle)
    const trim = front ? '#362f29' : '#c6bcad',
      depth = front ? 316 : Math.min(c - a, e - b)
    const dz = front ? -25 : [0, (a + c) / 2 - x, -((a + c) / 2 - x), z - (b + e) / 2, (b + e) / 2 - z][i]
    for (const t of [-1, 1])
      box(t === -1 ? -28 : w + 28, h / 2, dz, 52, h + 12, depth + 6, trim, 'wood', 2, frame)
    box(w / 2, h + 12, dz, w + 105, 28, depth + 6, trim, 'wood', 1, frame)
    const g = group(0, 0, 0, 0, frame)
    const act = action(g, d.name, 'ry', rad(swing), (t) => [x, z, angle + swing * t, w, front ? 116 : 45])
    act.door = true
    act.enter = front
    const thickness = front ? 108 : 44
    box(
      w / 2,
      h / 2 + 5,
      0,
      w - 6,
      h - 10,
      thickness,
      front ? '#312a25' : i === 1 ? '#ede7df' : '#ae947d',
      front ? 'wall' : 'wood',
      3,
      g,
    )
    if (front) {
      zone(7)
      for (const dx of [-21, w + 21]) box(dx, h / 2, -169, 73, h + 86, 65, ink, 'metal', 3, frame)
      box(w / 2, h + 27, -169, w + 115, 76, 65, ink, 'metal', 3, frame)
      box(w / 2, h / 2, -59, w - 16, h - 15, 9, '#674630', 'wood', 2, g)
      for (const dx of [86, w - 86]) {
        box(dx, h / 2, -64, 6, h - 18, 3, '#211d1a', 'metal', 0, g)
        box(dx - 4, h / 2, -64, 1.7, h - 18, 3, brass, 'brass', 0, g)
      }
      for (const y of [195, 1905]) box(w / 2, y, -64, w - 172, 4, 3, '#221d18', 'metal', 0, g)
      number(m, g)
      box(w / 2, h / 2, 56, w - 12, h - 12, 7, '#c9b99c', 'wood', 1, g)
      box(w - 133, 1000, -72, 67, 290, 15, '#272421', 'metal', 6, g)
      zone(room)
    }
    for (const sign of [-1, 1]) {
      const at = thickness / 2
      const c = front ? brass : '#57544e'
      for (const y of [904, 1020])
        rod(w - (front ? 133 : 76), y, (at + (front ? 26 : 9)) * sign, 25, 18, c, 'metal', g, [90, 0, 0])
      rod(w - (front ? 133 : 76), 1020, (at + 40) * sign, 13, 53, c, 'metal', g, [90, 0, 0])
      box(w - (front ? 190 : 130), 1020, (at + 65) * sign, 139, 23, 28, c, 'metal', 6, g)
      rod(w - (front ? 133 : 76), 904, (at + (front ? 37 : 21)) * sign, 7, 9, ink, 'metal', g, [90, 0, 0])
    }
  }
}
