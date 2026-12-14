export function controls({
  canvas,
  stick,
  request,
  click,
  toggleMap,
  allowed,
  mode,
  act,
  look,
  hover,
  help,
}) {
  const keys = new Set()
  let drag,
    joystick,
    ax = 0,
    az = 0,
    wheel = 0
  const events = [
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'KeyQ',
    'KeyE',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
  ]
  function stopStick() {
    ax = az = 0
    joystick = null
    stick.firstElementChild.style.transform = ''
  }
  function stop() {
    keys.clear()
    drag = null
    wheel = 0
    stopStick()
  }
  addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey) return
    if ((e.code === 'Escape' && mode() === 'plan') || (e.code === 'KeyM' && !e.repeat)) return toggleMap()
    if (e.code === 'KeyH' && !e.repeat) return help()
    if (e.code === 'Space' || e.code === 'Enter') {
      if (e.target.closest('button,a')) return
      e.preventDefault()
      if (!e.repeat) act()
      return
    }
    if (events.includes(e.code) && allowed()) {
      e.preventDefault()
      keys.add(e.code)
      request()
    }
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  canvas.addEventListener('pointerdown', (e) => {
    if (drag || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, distance: 0 }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (e.pointerType === 'mouse' && allowed()) hover(e.clientX, e.clientY)
      return
    }
    if (e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag.distance += Math.hypot(dx, dy)
    drag.x = e.clientX
    drag.y = e.clientY
    if (drag.distance > 5 && allowed()) look(dx, dy)
  })
  canvas.addEventListener('pointerup', (e) => {
    if (e.pointerId !== drag?.id) return
    if (drag.distance < 9) click(e.clientX, e.clientY)
    drag = null
  })
  canvas.addEventListener('pointercancel', () => (drag = null))
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!allowed()) return
      e.preventDefault()
      wheel = Math.max(-0.4, Math.min(0.4, wheel - e.deltaY * 0.0015))
      request()
    },
    { passive: false },
  )
  function steer(e) {
    if (e.pointerId !== joystick || !allowed()) return
    const rect = stick.getBoundingClientRect(),
      r = rect.width * 0.31
    const u = e.clientX - rect.x - rect.width / 2,
      v = e.clientY - rect.y - rect.height / 2
    const len = Math.max(Math.hypot(u, v), r)
    ax = u / len
    az = -v / len
    stick.firstElementChild.style.transform = 'translate(' + ax * r + 'px,' + -az * r + 'px)'
    request()
  }
  stick.addEventListener('pointerdown', (e) => {
    joystick = e.pointerId
    stick.setPointerCapture(joystick)
    steer(e)
  })
  stick.addEventListener('pointermove', steer)
  for (const event of ['pointerup', 'lostpointercapture', 'pointercancel'])
    stick.addEventListener(event, stopStick)
  function vector(dt) {
    const down = (a, b) => +(keys.has(a) || keys.has(b))
    const forward = az + down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + Math.sign(wheel)
    const right = ax + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
    wheel -= Math.sign(wheel) * Math.min(Math.abs(wheel), dt)
    return { forward, right, turn: down('KeyQ') - down('KeyE') }
  }
  return { vector, stop }
}
