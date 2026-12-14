import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Один дополнительный вид для ближайшей к центру взгляда отражающей поверхности.
// Зеркала вне текущей комнаты и на движущихся фасадах дают матовый блик.
export function mirrors(scene, actions, renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return () => {}
  const shader = {
    ...Reflector.ReflectorShader,
    uniforms: { ...Reflector.ReflectorShader.uniforms, strength: { value: 1 } },
    fragmentShader: `
 uniform sampler2D tDiffuse;
 uniform float strength;
 varying vec4 vUv;
 void main(){
 vec3 reflected=texture2DProj(tDiffuse,vUv).rgb;
 gl_FragColor=vec4(reflected*vec3(.87,.86,.84)+vec3(.063,.06,.053),strength);
 }`,
  }
  const list = []
  function add(zone, x, y, z, angle, geometry, { closet = false, strength = 1, horizontal = false } = {}) {
    const size = strength < 1 ? 384 : zone === 6 || zone === 5 ? 768 : 448
    const mirror = new Reflector(geometry, {
      shader,
      textureWidth: size,
      textureHeight: size,
      multisample: 0,
      clipBias: 0.0001,
    })
    mirror.position.set(x, y, z)
    if (horizontal) mirror.rotation.x = -Math.PI / 2
    else mirror.rotation.y = angle
    if (strength < 1) {
      mirror.material.uniforms.strength.value = strength
      mirror.material.transparent = true
      mirror.material.depthWrite = false
    }
    mirror.visible = false
    mirror.raycast = () => {}
    scene.add(mirror)
    list.push({ zone, mirror, closet, strength })
  }
  add(5, 8050, 1560, 120, 0, new T.CircleGeometry(548, 52))
  add(1, 1370, 1560, 1583, 0, new T.PlaneGeometry(551, 890))
  add(0, 4055, 1330, 873, 0, new T.PlaneGeometry(435, 2650))
  add(0, 5533, 1265, 946, -Math.PI / 2, new T.PlaneGeometry(1860, 2521), { closet: true })
  add(6, 11359, 1420, 6086, -Math.PI / 2, new T.PlaneGeometry(370, 2810))
  add(6, 11359, 1420, 3356, -Math.PI / 2, new T.PlaneGeometry(370, 2810))
  // На лакированных поверхностях под отражением сохраняется собственный рисунок.
  add(2, 5745, 936.5, 3890, 0, new T.PlaneGeometry(445, 513), { horizontal: true, strength: 0.26 })
  add(3, 5640, 408.8, 7180, 0, new T.CircleGeometry(427, 48), { horizontal: true, strength: 0.17 })
  for (const [zone, x, y, z, w, angle] of [
    [3, 3444, 1338, 6950, 1670, Math.PI / 2],
    [4, 2997, 1300, 6220, 970, -Math.PI / 2],
    [6, 7865, 1370, 4670, 1100, Math.PI / 2],
  ])
    add(zone, x, y, z, angle, new T.PlaneGeometry(w - 17, (w * 9) / 16 - 17), { strength: 0.22 })
  const dir = new T.Vector3(),
    v = new T.Vector3()
  return (camera, room) => {
    camera.getWorldDirection(dir)
    let best,
      score = 0.16
    for (const { zone, mirror, closet, strength } of list) {
      mirror.visible = false
      if (zone !== room || (closet && actions.some((a) => a.name === 'Гардероб у входа' && a.t > 0))) continue
      const dot = v.subVectors(mirror.position, camera.position).normalize().dot(dir)
      if (dot > score && (strength === 1 || dot > 0.45)) {
        best = mirror
        score = dot
      }
    }
    if (best) best.visible = true
  }
}
