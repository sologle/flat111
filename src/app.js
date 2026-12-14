import { sunlight, contact } from './shadows.js'
import { loadTextures } from './textures.js'
import { mirrors } from './mirrors.js'
import * as T from 'three'
import { apartment } from './scene.js'
import { rooms, rad } from './plan.js'
import { space, roomAt, route, blocksView } from './walk.js'
import { controls } from './controls.js'
const $ = (id) => document.getElementById(id)
const canvas = $('view')
function fail(e) {
  document.body.dataset.mode = 'loading'
  $('wait').textContent =
    'Не удалось показать квартиру. Откройте файл в современном браузере с включённым WebGL 2 и обновите страницу.'
  console.error(e)
}
window.addEventListener('error', (e) => fail(e.error || e.message))
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fail('WebGL context lost')
})
canvas.addEventListener('webglcontextrestored', () => location.reload())
async function start() {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const { scene, paints, actions, outdoor, roof } = apartment()
  const reflect = mirrors(scene, actions, renderer)
  const uniforms = paints.uniforms
  Object.assign(uniforms, await loadTextures())
  const sun = sunlight(renderer, scene, uniforms),
    shade = contact(renderer)
  const camera = new T.PerspectiveCamera(69, 1, 18, 32800),
    map = new T.OrthographicCamera(-1, 1, 1, -1, 20, 31000)
  map.position.set(5700, 14800, 4350)
  map.up.set(0, 0, -1)
  map.lookAt(5700, 0, 4350)
  const pointer = new T.Vector2(),
    ray = new T.Raycaster()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let mode = 'entrance',
    x = 2490,
    z = -1390,
    yaw = 0,
    pitch = -0.082,
    room = 0,
    flight = 0,
    last = 0,
    frame = 0,
    path = [],
    day = 1,
    selected,
    pointed,
    noticeTimer
  let beforeMap = 'entrance',
    mapScale = 1,
    restRatio = 1,
    flightStart = 0,
    hoverFrame = 0,
    looking = false
  const leafs = actions.filter((a) => a.door),
    entry = leafs[0]
  const goals = uniforms.lights.value.slice()
  const accent = rooms.map((_, i) => actions.filter((a) => a.accent && a.room === i))
  let nextEmitter = 0
  accent.forEach((list, i) => {
    const start = nextEmitter
    for (const a of list) {
      const p = new T.Box3().setFromObject(a.g).getCenter(new T.Vector3()).multiplyScalar(0.001)
      uniforms.accents.value[nextEmitter++].set(p.x, p.y, p.z, a.light)
    }
    uniforms.accentIndex.value[i].set(start, nextEmitter)
  })
  const curtains = actions.filter((a) => a.name === 'Штора')
  const lit = (id) => !!goals[id] || accent[id].some((a) => goals[a.light])
  const { body } = document,
    labels = $('labels')
  const panel = $('panel')
  const clamp = T.MathUtils.clamp
  function notify(t, duration = 2300) {
    clearTimeout(noticeTimer)
    $('welcome').textContent = t
    noticeTimer = setTimeout(() => ($('welcome').textContent = ''), duration)
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function locationInfo() {
    const r = rooms[room]
    $('place').textContent = mode === 'plan' ? 'План квартиры' : mode === 'walk' ? r.title : 'Квартира 111'
    $('area').textContent = mode === 'walk' ? r.area.toLocaleString('ru') + ' м²' : ''
    $('light').setAttribute('aria-pressed', String(lit(room)))
    $('light').setAttribute('aria-label', (lit(room) ? 'Выключить' : 'Включить') + ' свет · ' + r.title)
    $('day').querySelector('span').textContent = day ? 'Вечер' : 'День'
    $('day').setAttribute('aria-label', day ? 'Включить вечер' : 'Включить день')
  }
  function switchMode(next) {
    input.stop()
    mode = body.dataset.mode = next
    path = []
    pointed = undefined
    selected = undefined
    $('hint').textContent = ''
    notify('')
    roof.visible = outdoor.visible = mode !== 'plan'
    uniforms.plan.value = +(mode === 'plan')
    locationInfo()
    resize()
  }
  function lens(progress) {
    const outside = Math.max(69, T.MathUtils.radToDeg(2 * Math.atan(0.382 / camera.aspect)))
    const inside = clamp(72 / camera.aspect ** 0.4, 61, 90)
    camera.fov = outside + (inside - outside) * progress
    camera.updateProjectionMatrix()
  }
  // Запас разрешения сглаживает тонкие линии в неподвижном кадре на ПК.
  // Во время движения и на сенсорном экране сохраняем прежний бюджет пикселей.
  const touch = matchMedia('(pointer: coarse)').matches
  const restPixels = touch ? 1850000 : 3000000
  function resize() {
    const w = innerWidth,
      h = innerHeight
    const density = touch ? devicePixelRatio : Math.max(1.5, devicePixelRatio)
    restRatio = Math.min(density, 1.75, Math.sqrt(restPixels / (w * h)))
    if (canvas.width !== Math.floor(w * restRatio) || canvas.height !== Math.floor(h * restRatio)) {
      renderer.setPixelRatio(restRatio)
      renderer.setSize(w, h, false)
    }
    camera.aspect = w / h
    lens(mode === 'entrance' || mode === 'flight' ? 0 : 1)
    mapScale = Math.min((w - 26) / 12100, Math.max(165, h - (h < 501 ? 118 : 190)) / 9450)
    map.left = -(map.right = w / (mapScale * 2))
    map.bottom = -(map.top = h / (mapScale * 2))
    map.updateProjectionMatrix()
    if (mode === 'plan') drawLabels()
    request()
  }
  function drawLabels() {
    labels.replaceChildren()
    function place(el, u, v) {
      el.style.left = innerWidth * 0.5 + (u - 5700) * mapScale + 'px'
      el.style.top = innerHeight * 0.5 + (v - 4350) * mapScale + 'px'
      labels.append(el)
    }
    rooms.forEach((r, i) => {
      const b = document.createElement('button')
      b.textContent = r.title
      b.setAttribute('aria-current', String(room === i && beforeMap === 'walk'))
      b.onclick = () => jump(i)
      place(b, ...r.label)
    })
    if (beforeMap === 'walk') {
      const dot = document.createElement('i')
      dot.style.rotate = Math.PI - yaw + 'rad'
      place(dot, x, z)
    }
  }
  function toggleMap() {
    if (mode === 'flight') return
    if (mode === 'plan') return switchMode(beforeMap)
    beforeMap = mode
    switchMode('plan')
  }
  function jump(i) {
    const previous = [room, x, z, yaw, pitch]
    room = i
    const r = rooms[i]
    ;[x, z] = r.at
    yaw = rad(r.look)
    pitch = -0.25
    // Если открытая створка зашла на точку обзора, отступаем в пределах этой комнаты.
    if (!world.free(x, z)) {
      let found = false
      for (let d = 100; d < 1900 && !found; d += 100)
        for (let k = 0; k < 16; k++) {
          const u = x + d * Math.cos((k * Math.PI) / 8),
            v = z + d * Math.sin((k * Math.PI) / 8)
          if (roomAt(u, v) === room && world.free(u, v)) {
            x = u
            z = v
            found = true
            break
          }
        }
      if (!found) {
        ;[room, x, z, yaw, pitch] = previous
        notify('Нет свободного места для перехода')
        return
      }
    }
    switchMode('walk')
  }
  function enter() {
    if (mode !== 'entrance') return
    entry.open = true
    flightStart = last = performance.now()
    flight = 0
    switchMode('flight')
  }
  function switchRoom(id) {
    const value = +!lit(id)
    goals[id] = value
    for (const a of accent[id]) goals[a.light] = value
    locationInfo()
    request()
    notify(rooms[id].title + ' · Свет ' + (value ? 'включён' : 'выключен'), 1400)
  }
  function lighting(a) {
    const id = a.light
    goals[id] = 1 - goals[id]
    if (mode === 'walk') notify(a.name + ' · ' + (goals[id] ? 'включён' : 'выключен'), 1400)
    locationInfo()
    request()
  }
  function perform(a) {
    if (mode === 'entrance') return enter()
    if (!a || mode !== 'walk') return
    if (a.light !== undefined) return lighting(a)
    if (a.enter && !a.door) return
    path = []
    if (a.behind && (!a.behind.open || a.behind.t < 1)) {
      notify('Сначала откройте дверцу')
      return
    }
    if (a.open && actions.some((other) => other.behind === a && (other.open || other.t > 0))) {
      notify('Сначала задвиньте полку или корзину')
      return
    }
    a.open = !a.open
    last = performance.now()
    request()
  }
  function verb(a) {
    return (a.verbs || ['Открыть', 'Закрыть'])[+a.open]
  }
  function actionText(a) {
    if (a.light !== undefined) return a.name + ' · ' + (goals[a.light] ? 'Выключить' : 'Включить')
    return a.name + ' · ' + verb(a)
  }
  // На телефоне вокруг маленьких клавиш оставляем отступ для пальца.
  // Луч до центра клавиши гарантирует, что перед ней нет другой преграды.
  const switches = actions.filter((a) => a.rocker)
  function nearbySwitch(u, v) {
    for (const a of switches) {
      const center = a.g.getWorldPosition(new T.Vector3())
      if (center.distanceTo(camera.position) > 4000) continue
      const screen = center.clone().project(camera)
      if (screen.z > 1 || screen.z < 0) continue
      const dx = ((screen.x + 1) * innerWidth) / 2 - u,
        dy = ((1 - screen.y) * innerHeight) / 2 - v
      if (Math.hypot(dx, dy) > 19) continue
      ray.setFromCamera(screen, camera)
      if (ray.intersectObjects(scene.children, true)[0]?.object.userData.action === a) return a
    }
  }
  function pick(u, v, touch = false) {
    pointer.set((u / innerWidth) * 2 - 1, 1 - (v / innerHeight) * 2)
    ray.setFromCamera(pointer, camera)
    const hits = ray.intersectObjects(scene.children, true)
    const hit = hits.find((h) => !h.object.userData.glass || h.object.userData.action)
    if (!hit) return {}
    if (hit.object.userData.action && hit.distance < 4000) return { a: hit.object.userData.action }
    if (touch) {
      const a = nearbySwitch(u, v)
      if (a) return { a }
    }
    const { x, y, z } = hit.point
    if (y <= 32 && roomAt(x, z) >= 0) return { to: [x, z] }
    return {}
  }
  function click(u, v) {
    if (mode === 'plan') {
      const id = roomAt(5700 + (u - innerWidth / 2) / mapScale, 4350 + (v - innerHeight / 2) / mapScale)
      if (id >= 0) jump(id)
    } else if (mode === 'entrance') enter()
    else if (mode === 'walk') {
      const { a, to } = pick(u, v, true)
      if (a) return perform(a)
      if (to) {
        path = route(world, [x, z], to) || []
        if (!path.length) notify('Проход занят. Выберите свободное место или откройте дверь.')
        request()
      }
    }
  }
  function listItems() {
    const root = $('content')
    $('heading').textContent = rooms[room].title
    root.replaceChildren()
    const relevant = actions.filter((a) => {
      if (a.light !== undefined) return a.room === room && a.accent !== undefined
      if (a.enter && !a.door) return false
      if (a.behind && !a.behind.open) return false
      if (a.door) return [[0], [0, 1], [2, 3, 4], [2, 5], [2, 6]][leafs.indexOf(a)].includes(room)
      return a.room === room || (a.name === 'Обеденный стол' && room === 3)
    })
    const index = new Map()
    for (const a of relevant) {
      const b = document.createElement('button'),
        state = document.createElement('span')
      const n = (index.get(a.name) || 0) + 1
      index.set(a.name, n)
      b.textContent = a.name + (relevant.filter((t) => t.name === a.name).length > 1 ? ' ' + n : '')
      state.textContent = a.light !== undefined ? (goals[a.light] ? 'Выключить' : 'Включить') : verb(a)
      b.append(state)
      b.onclick = () => {
        panel.close()
        perform(a)
      }
      root.append(b)
    }
    input.stop()
    panel.showModal()
  }
  function manual() {
    $('heading').textContent = 'Как осмотреть квартиру'
    $('content').replaceChildren($('manual').content.cloneNode(true))
    $('download').hidden = location.protocol === 'file:'
    input.stop()
    panel.showModal()
  }
  function reset() {
    for (const a of actions) {
      a.t = 0
      a.open = false
      a.target[a.prop] = a.base
    }
    world = space(blockers())
    goals.fill(1)
    day = 1
    x = 2490
    z = -1390
    yaw = 0
    pitch = -0.082
    room = 0
    switchMode('entrance')
  }
  $('panel').addEventListener('click', (e) => {
    if (e.target === panel || e.target.closest('#close')) panel.close()
    const cmd = e.target.dataset.do
    if (!cmd) return
    panel.close()
    if (cmd === 'reset') reset()
    if (cmd === 'all') {
      goals.fill(rooms.some((_, i) => lit(i)) ? 0 : 1)
      goals[7] = 1
      locationInfo()
      request()
    }
  })
  $('plan').onclick = $('back').onclick = toggleMap
  $('enter').onclick = enter
  $('day').onclick = () => {
    day = 1 - day
    locationInfo()
    request()
  }
  $('light').onclick = () => switchRoom(room)
  $('help').onclick = manual
  $('items').onclick = listItems
  $('hint').onclick = () => perform(selected)
  $('full').hidden = !document.fullscreenEnabled
  $('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      $('full').hidden = true
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const title = document.fullscreenElement ? 'Выйти из полноэкранного режима' : 'Во весь экран'
    $('full').title = title
    $('full').setAttribute('aria-label', title)
  })
  const input = controls({
    canvas,
    stick: $('stick'),
    request,
    click,
    toggleMap,
    allowed: () => mode === 'walk' && !panel.open,
    mode: () => mode,
    help: manual,
    act: () => (mode === 'entrance' ? enter() : perform(pick(innerWidth / 2, innerHeight / 2).a)),
    look(dx, dy) {
      looking = true
      yaw += dx * 0.004
      pitch = clamp(pitch + dy * 0.004, -1.37, 1.22)
      pointed = undefined
      request()
    },
    hover(u, v) {
      pointed = [u, v]
      if (!frame && !hoverFrame)
        hoverFrame = requestAnimationFrame(() => {
          hoverFrame = 0
          if (!frame && mode === 'walk') updateFocus()
        })
    },
  })
  // Ориентированный прямоугольник подвижной детали в плоскости пола.
  function obstacle(a) {
    if (a.door) return a.obstacle(glide(a.t))
    if (!a.bounds || !a.t) return null
    const [l, b, f, r, t, k] = a.bounds
    const u = a.g.localToWorld(new T.Vector3(l, (t + b) / 2, (f + k) / 2))
    const e = a.g.matrixWorld.elements
    const height = Math.abs(e[5]) * (t - b) + Math.abs(e[9]) * (k - f)
    if (u.y - height / 2 > 1770 || u.y + height / 2 < 130) return null
    const depth = Math.hypot(e[4], e[6]) * (t - b) + Math.hypot(e[8], e[10]) * (k - f)
    return [u.x, u.z, (Math.atan2(-e[2], e[0]) * 180) / Math.PI, r - l, depth]
  }
  function blockers() {
    return actions.map(obstacle).filter(Boolean)
  }
  let world = space(blockers())
  function move(dt) {
    const { forward, right, turn } = input.vector(dt)
    yaw += turn * dt * 1.65
    let dx = 0,
      dz = 0
    if (forward || right) {
      path = []
      pointed = undefined
      dx = Math.sin(yaw) * forward - Math.cos(yaw) * right
      dz = Math.cos(yaw) * forward + Math.sin(yaw) * right
    } else if (path.length) {
      dx = path[0][0] - x
      dz = path[0][1] - z
      if (Math.hypot(dx, dz) < 65) {
        path.shift()
        return true
      }
    }
    if (!dx && !dz) return !!turn
    const k = (dt * 1540) / Math.max(1, Math.hypot(dx, dz))
    dx *= k
    dz *= k
    const prev = [x, z]
    if (world.free(x + dx, z)) x += dx
    if (world.free(x, z + dz)) z += dz
    if (prev[0] === x && prev[1] === z && dt > 0) path = []
    return true
  }
  function glide(t) {
    t = clamp(t, 0, 1)
    return t * t * (3 - 2 * t)
  }
  function draw(now) {
    frame = 0
    const elapsed = (now - last) / 1000
    const dt = Math.min(0.062, Math.max(0, elapsed))
    const lightStep = reduced ? 1 : Math.min(0.2, Math.max(0, elapsed))
    last = now
    let animate = looking,
      dirty = false
    looking = false
    for (const a of actions) {
      const target = +a.open
      if (a.t === target) continue
      const next =
        a.t +
        Math.sign(target - a.t) *
          Math.min(
            Math.abs(target - a.t),
            reduced
              ? 1
              : Math.max(0, mode === 'flight' ? elapsed : Math.min(0.16, elapsed)) * (a.door ? 1.32 : 2.1),
          )
      const previous = a.t
      a.t = next
      a.target[a.prop] = a.base + a.delta * glide(next)
      const shape = obstacle(a)
      if (shape && blocksView(mode, beforeMap, x, z, shape)) {
        a.open = !a.open
        a.t = previous
        a.target[a.prop] = a.base + a.delta * glide(previous)
        notify('Сделайте шаг в сторону, чтобы освободить место.')
      }
      animate = dirty = true
    }
    if (dirty) world = space(blockers())
    for (let i = 0; i < goals.length; i++) {
      const v = uniforms.lights.value,
        delta = goals[i] - v[i]
      if (delta) {
        v[i] += Math.sign(delta) * Math.min(Math.abs(delta), lightStep * 4)
        animate = true
      }
    }
    for (const a of actions)
      if (a.rocker) {
        a.g.rotation.x = (0.5 - uniforms.lights.value[a.light]) * 0.19
      }
    const daylight = uniforms.openness.value
    daylight.fill(1)
    for (const a of curtains) daylight[a.room] -= 0.44 * glide(a.t)
    daylight[2] = daylight[0] = daylight[3]
    const diff = day - uniforms.day.value
    if (diff) {
      uniforms.day.value += Math.sign(diff) * Math.min(Math.abs(diff), lightStep * 1.9)
      animate = true
    }
    if (mode === 'flight') {
      flight = reduced ? 4 : (now - flightStart) / 1000
      const w = glide((flight - 0.49) / 2.16),
        turn = glide((flight - 1.6) / 1.34)
      lens(w)
      x = 2490 + turn * 506
      z = -1390 + w * 3680
      yaw = turn * 0.83
      pitch = -0.082 - 0.084 * turn
      camera.position.y = 1290 + w * 284
      if (flight >= 2.95) {
        dirty = true
        switchMode('walk')
        notify('Потяните, чтобы осмотреться. Нажмите на пол, чтобы подойти.', 4400)
      }
      animate = true
    }
    if (mode === 'walk') {
      if (!panel.open && move(dt)) animate = true
      const id = roomAt(x, z)
      if (id !== room && id >= 0) {
        room = id
        locationInfo()
      }
      camera.position.y = 1574
    } else if (mode === 'entrance') camera.position.y = 1290
    camera.position.x = x
    camera.position.z = z
    camera.rotation.set(pitch, Math.PI + yaw, 0, 'YXZ')
    // Снижаем разрешение только во время движения. На остановке возвращаем полное.
    const ratio = animate
      ? Math.min(restRatio, Math.sqrt(650000 / (innerWidth * innerHeight)), elapsed > 0.09 ? 0.78 : 1.15)
      : restRatio
    if (Math.abs(renderer.getPixelRatio() - ratio) > 0.001) renderer.setPixelRatio(ratio)
    reflect(camera, -1)
    sun((dirty && mode !== 'flight') || mode === 'entrance', mode)
    reflect(camera, mode === 'walk' ? room : -1)
    if (mode === 'plan') renderer.render(scene, map)
    // От движения зависит разрешение, но тени и цвет рисуем одним способом.
    else shade(scene, camera)
    if (mode === 'walk' && !animate) updateFocus()
    else if (mode === 'walk') {
      selected = undefined
      $('hint').textContent = ''
    } else canvas.style.cursor = mode === 'entrance' ? 'pointer' : 'default'
    if (animate) request()
  }
  function updateFocus() {
    const focus = pick(...(pointed ?? [innerWidth / 2, innerHeight / 2]))
    selected = focus.a
    const hint = selected ? actionText(selected) : ''
    if ($('hint').textContent !== hint) $('hint').textContent = hint
    canvas.style.cursor = focus.a ? 'pointer' : focus.to ? 'crosshair' : 'grab'
  }
  addEventListener('resize', resize)
  switchMode('entrance')
}
start().catch(fail)
