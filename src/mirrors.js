import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Один дополнительный вид только для зеркала, на которое сейчас смотрят.
// Зеркала вне текущей комнаты и на движущихся фасадах дают матовый блик.
export function mirrors(scene, actions, renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return () => {}
  const shader = {
    ...Reflector.ReflectorShader,
    fragmentShader: `
 uniform sampler2D tDiffuse;
 varying vec4 vUv;
 void main(){
 vec3 reflected=texture2DProj(tDiffuse,vUv).rgb;
 gl_FragColor=vec4(reflected*vec3(.87,.86,.84)+vec3(.063,.06,.053),1.);
 }`,
  }
  const list = []
  function add(zone, x, y, z, angle, geometry, closet = false) {
    const mirror = new Reflector(geometry, {
      shader,
      textureWidth: zone === 6 ? 768 : 448,
      textureHeight: zone === 6 ? 768 : 448,
      multisample: 0,
      clipBias: 0.0001,
    })
    mirror.position.set(x, y, z)
    mirror.rotation.y = angle
    mirror.visible = false
    mirror.raycast = () => {}
    scene.add(mirror)
    list.push({ zone, mirror, closet })
  }
  add(5, 8050, 1560, 120, 0, new T.CircleGeometry(548, 52))
  add(1, 1370, 1560, 1583, 0, new T.PlaneGeometry(551, 890))
  add(0, 4055, 1330, 873, 0, new T.PlaneGeometry(435, 2650))
  add(0, 5533, 1265, 946, -Math.PI / 2, new T.PlaneGeometry(1860, 2521), true)
  add(6, 11359, 1420, 6086, -Math.PI / 2, new T.PlaneGeometry(370, 2810))
  add(6, 11359, 1420, 3356, -Math.PI / 2, new T.PlaneGeometry(370, 2810))
  const dir = new T.Vector3(),
    v = new T.Vector3()
  return (camera, room) => {
    camera.getWorldDirection(dir)
    let best,
      score = 0.16
    for (const { zone, mirror, closet } of list) {
      mirror.visible = false
      if (zone !== room || (closet && actions.some((a) => a.name === 'Гардероб у входа' && a.t > 0))) continue
      const dot = v.subVectors(mirror.position, camera.position).normalize().dot(dir)
      if (dot > score) {
        best = mirror
        score = dot
      }
    }
    if (best) best.visible = true
  }
}
