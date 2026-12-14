import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

// На телефоне при повороте камеры могут остаться тени от предыдущего кадра.
// Эмулируем потерю копирования глубины при сглаживании. Если цвет и глубина
// рисуются вместе, вторая отрисовка того же ракурса должна дать тот же кадр.
const url = process.argv[2] || pathToFileURL(resolve('docs/index.html')).href
const exe = '/usr/bin/google-chrome'
const browser = await chromium.launch({
  executablePath: existsSync(exe) ? exe : undefined,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const issues = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const copy = gl.blitFramebuffer
    window.lostDepth = false
    window.missed = 0
    gl.blitFramebuffer = function (...args) {
      if (window.lostDepth && args[8] & this.DEPTH_BUFFER_BIT) {
        args[8] &= ~this.DEPTH_BUFFER_BIT
        window.missed++
      }
      return copy.apply(this, args)
    }
  })
  await page.goto(url)
  await page.locator('#plan').tap()
  await page.locator('#labels button').nth(3).tap()
  await page.locator('body[data-mode="walk"]').waitFor()
  const settle = () =>
    page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
        ),
    )
  const shot = async () => {
    await settle()
    return page.screenshot({ clip: { x: 0, y: 95, width: 390, height: 575 }, scale: 'css' })
  }
  const cdp = await page.context().newCDPSession(page)
  // Снимаем сам кадр поворота, до отпускания пальца и отрисовки в полном
  // разрешении. Обработчик сцены регистрирует свой кадр первым.
  await page.evaluate(() => {
    const canvas = document.getElementById('view')
    canvas.addEventListener('pointermove', () => {
      requestAnimationFrame(() => {
        window.turnFrame = canvas.toDataURL()
      })
    })
  })
  const drag = async (dx, dy) => {
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    await page.evaluate(() => {
      window.turnFrame = null
    })
    // Воспроизводим начало каждого жеста после паузы, при одинаковом масштабе.
    await page.waitForTimeout(120)
    await send('touchStart', [{ x: 193, y: 383 }])
    await send('touchMove', [{ x: 193 + dx, y: 383 + dy }])
    await page.waitForFunction(() => !!window.turnFrame)
    const moving = await page.evaluate(() => window.turnFrame)
    await send('touchEnd', [])
    await settle()
    return moving
  }
  const original = await shot()
  await page.evaluate(() => (window.lostDepth = true))
  const duringTurn = await drag(164, 81)
  const changed = await shot()
  await page.evaluate(() => (window.lostDepth = false))
  const duringReturn = await drag(-164, -81)
  const restored = await shot()
  const duringRepeat = await drag(164, 81)
  const expected = await shot()
  await page.evaluate(() => (window.lostDepth = true))
  const stick = await page.locator('#stick').boundingBox()
  const x = stick.x + stick.width / 2,
    y = stick.y + stick.height / 2
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', [{ x, y }])
  await send('touchMove', [{ x, y: y - 37 }])
  await settle()
  await send('touchEnd', [])
  const walked = await shot()
  assert.ok(!walked.equals(expected), 'При движении джойстиком кадр не изменился')
  await page.locator('#plan').tap()
  await page.locator('#labels button').nth(3).tap()
  const returned = await shot()
  const missed = await page.evaluate(() => window.missed)
  console.log(
    'Пропуски переноса глубины',
    missed,
    'Одинаковые кадры при повторном повороте',
    changed.equals(expected),
  )
  assert.ok(!original.equals(changed), 'Камера не повернулась')
  assert.ok(duringTurn !== duringReturn, 'Не удалось прочитать разные кадры во время поворота')
  assert.ok(duringTurn === duringRepeat, 'Во время поворота видны следы прежнего кадра')
  assert.ok(restored.equals(original), 'После обратного поворота кадр не восстановился')
  assert.ok(changed.equals(expected), 'При потере переноса глубины видны следы прежнего кадра')
  assert.ok(returned.equals(original), 'После прогулки на исходном месте осталось другое изображение')
  assert.equal(missed, 0, 'Кадр по-прежнему зависит от копирования глубины')
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
