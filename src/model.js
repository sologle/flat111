import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { finish, finishes } from './surface.js'
import { rad } from './plan.js'

const cube = new T.BoxGeometry()
export function model(paints = finishes()) {
  const scene = new T.Scene(),
    roof = new T.Group(),
    outdoor = new T.Group()
  scene.add(roof, outdoor)
  scene.background = new T.Color(0xdfdfd5)
  const actions = [],
    batches = new Map()
  let room = 0,
    root = scene,
    nextChannel = 8
  function zone(n, group = scene) {
    room = n
    root = group
  }
  function group(x = 0, y = 0, z = 0, angle = 0, parent = root) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.y = rad(angle)
    parent.add(g)
    return g
  }
  function shape(geo, x, y, z, color, kind = 'plain', parent = root, rotation = [0, 0, 0]) {
    if (![x, y, z, ...rotation].every(Number.isFinite)) throw Error('Неверные координаты объекта')
    if (!(kind in finish) || !color) throw Error('Неизвестный материал ' + kind)
    if (geo.index) geo = geo.toNonIndexed()
    geo.deleteAttribute('uv')
    const count = geo.attributes.position.count
    const rgb = new T.Color(color).getRGB(new T.Color(), T.SRGBColorSpace)
    const pigment = new Float32Array(count * 3),
      props = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i += 3) {
      pigment[i] = rgb.r
      pigment[i + 1] = rgb.g
      pigment[i + 2] = rgb.b
      props[i] = finish[kind]
      props[i + 1] = room
      props[i + 2] = parent.userData.action?.light ?? room
    }
    geo.setAttribute('pigment', new T.BufferAttribute(pigment, 3))
    geo.setAttribute('props', new T.BufferAttribute(props, 3))
    geo.rotateX(rad(rotation[0]))
    geo.rotateY(rad(rotation[1]))
    geo.rotateZ(rad(rotation[2]))
    geo.translate(x, y, z)
    if (!batches.has(parent)) batches.set(parent, [[], []])
    batches.get(parent)[+(kind === 'glass')].push(geo)
  }
  function box(x, y, z, w, h, d, c, k = 'plain', r = 0, g = root, rot) {
    const geo = r
      ? new RoundedBoxGeometry(w, h, d, 1, Math.min(w / 2, h / 2, d / 2, r))
      : cube.clone().scale(w, h, d)
    shape(geo, x, y, z, c, k, g, rot)
  }
  function rod(x, y, z, r, h, c, k = 'plain', g = root, rot, top = r, sides = 20) {
    shape(new T.CylinderGeometry(top, r, h, sides), x, y, z, c, k, g, rot)
  }
  function ball(x, y, z, w, h, d, c, k = 'plain', g = root, rot) {
    shape(new T.SphereGeometry(1, 12, 8).scale(w / 2, h / 2, d / 2), x, y, z, c, k, g, rot)
  }
  function pipe(points, r, c, k = 'metal', g = root) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    shape(new T.TubeGeometry(curve, Math.max(4, points.length * 3), r, 8, false), 0, 0, 0, c, k, g)
  }
  function action(g, name, axis, delta, obstacle) {
    const target = axis[0] === 'r' ? g.rotation : axis[0] === 's' ? g.scale : g.position,
      prop = axis[1]
    const rec = { g, name, axis, delta, prop, target, base: target[prop], obstacle, t: 0, open: false, room }
    g.userData.action = rec
    actions.push(rec)
    return rec
  }
  function lamp(name, x = 0, y = 0, z = 0, secondary = true) {
    const g = group(x, y, z),
      a = action(g, name, 'py', 0)
    a.light = secondary ? nextChannel++ : room
    a.accent = secondary
    if (a.light >= paints.uniforms.lights.value.length) throw Error('Слишком много групп света')
    return g
  }
  function bake() {
    // Неподвижные детали объединяем, подвижные оставляем в координатах петель и направляющих.
    scene.updateMatrixWorld(true)
    const merged = new Map(),
      parts = new Map()
    for (const [g, arrays] of batches) {
      let p = g
      while (p !== scene && p !== outdoor && p !== roof && !p.userData.action) p = p.parent
      const matrix = p.matrixWorld.clone().invert().multiply(g.matrixWorld)
      arrays.forEach((list, k) =>
        list.forEach((item) => {
          let target = p
          if (p === scene) {
            const id = item.attributes.props.getY(0)
            if (!parts.has(id)) parts.set(id, group(0, 0, 0, 0, scene))
            target = parts.get(id)
          }
          if (!merged.has(target)) merged.set(target, [[], []])
          merged.get(target)[k].push(item.applyMatrix4(matrix))
        }),
      )
    }
    for (const [p, arr] of merged)
      arr.forEach((list, k) => {
        if (!list.length) return
        const geometry = mergeGeometries(list)
        geometry.computeBoundingBox()
        geometry.computeBoundingSphere()
        const mesh = new T.Mesh(geometry, k ? paints.glass : paints.opaque)
        p.add(mesh)
        mesh.userData.action = p.userData.action
        if (k) mesh.userData.glass = true
      })
    batches.clear()
    scene.updateMatrixWorld(true)
  }
  return {
    scene,
    roof,
    outdoor,
    zone,
    group,
    shape,
    box,
    ball,
    pipe,
    rod,
    paints,
    actions,
    action,
    lamp,
    bake,
  }
}
