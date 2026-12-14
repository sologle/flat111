import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { rooms } from '../src/plan.js'

const url = process.argv[2] || pathToFileURL(resolve('docs/index.html')).href
const local = url.startsWith('file:')
const exe = '/usr/bin/google-chrome'
const browser = await chromium.launch({
  executablePath: existsSync(exe) ? exe : undefined,
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
// Свет измеряем по самой сцене, без панелей и подписей. В исходном
// ракурсе гостиной штор в кадре нет, меняется только освещённость.
async function brightness(page) {
  const shot = await page.screenshot({ clip: { x: 50, y: 215, width: 290, height: 315 } })
  return page.evaluate(
    async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 32
      canvas.height = 32
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, 32, 32)
      const rgb = ctx.getImageData(0, 0, 32, 32).data
      let total = 0
      for (let i = 0; i < rgb.length; i += 4)
        total += 0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2]
      return Math.round(total / 1024)
    },
    'data:image/png;base64,' + shot.toString('base64'),
  )
}

async function verify(mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 960, height: 600 },
    isMobile: mobile,
    hasTouch: mobile,
    offline: local,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const action = mobile ? 'tap' : 'click'
  const node = (id) => page.locator('#' + id)
  const press = (id) => node(id)[action]()
  const wait = (mode) => page.locator('body[data-mode="' + mode + '"]').waitFor({ state: 'attached' })
  const settle = () =>
    page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
        ),
    )
  page.setDefaultTimeout(20000)
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('requestfailed', (r) => issues.push(r.url().slice(0, 100)))
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.status())
  })
  if (local)
    page.on('request', (r) => {
      if (r.url().startsWith('http')) issues.push('External dependency')
    })
  const t0 = Date.now()
  await page.goto(url)
  await wait('entrance')
  await settle()
  console.log(mobile ? 'Телефон' : 'Компьютер', 'старт с отрисовкой', Date.now() - t0, 'мс')
  const entrance = Date.now()
  if (mobile) await page.touchscreen.tap(191, 511)
  else await press('enter')
  await wait('walk')
  console.log('Вход', Date.now() - entrance, 'мс')
  assert.equal(await node('place').innerText(), 'Прихожая')
  await press('plan')
  const labels = page.locator('#labels button')
  assert.equal(await labels.count(), 7)
  const bounds = await labels.evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()))
  for (const [i, b] of bounds.entries()) {
    assert.ok(b.x >= -0.01 && b.right <= page.viewportSize().width + 0.01, rooms[i].title)
    for (const a of bounds.slice(0, i)) {
      assert.ok(
        a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y,
        'Подписи наложились на плане',
      )
    }
  }
  for (const i of [1, 5, 4, 6, 3, 2]) {
    await labels.nth(i)[action]()
    await wait('walk')
    assert.equal(await node('place').innerText(), rooms[i].title)
    if (i !== 2) await press('plan')
  }
  await press('light')
  assert.equal(await node('light').getAttribute('aria-pressed'), 'false')
  await press('light')
  assert.equal(await node('light').getAttribute('aria-pressed'), 'true')
  await press('day')
  assert.equal(await node('day').getAttribute('aria-label'), 'Включить день')
  await press('day')
  await press('items')
  const item = (name) => node('content').getByRole('button', { name })
  const switchPos = mobile ? [262, 396] : [575, 267]
  const counter = item(/Подсветка столешницы/)
  assert.match(await counter.innerText(), /Выключить/)
  await press('close')
  const hit = () => (mobile ? page.touchscreen.tap(...switchPos) : page.mouse.click(...switchPos))
  await hit()
  await settle()
  await press('items')
  assert.match(await counter.innerText(), /Включить/)
  await counter[action]()
  await settle()
  await press('items')
  assert.match(await counter.innerText(), /Выключить/)
  const fridge = node('content').getByRole('button', { name: /Холодильник/ })
  assert.match(await fridge.innerText(), /Открыть/)
  await fridge[action]()
  await settle()
  await press('items')
  assert.match(await fridge.innerText(), /Закрыть/)
  const shelf = item(/Полка холодильника 2/)
  await page.waitForTimeout(720)
  await shelf[action]()
  await settle()
  await press('items')
  assert.match(await shelf.innerText(), /Задвинуть/)
  await fridge[action]()
  await press('items')
  assert.match(await fridge.innerText(), /Закрыть/)
  await shelf[action]()
  await page.waitForTimeout(1150)
  await press('items')
  await fridge[action]()
  await settle()
  await press('items')
  assert.match(await fridge.innerText(), /Открыть/)
  const drawer = node('content')
    .getByRole('button', { name: /Ящик острова 1\D/ })
    .first()
  await drawer[action]()
  await settle()
  await press('items')
  assert.match(await drawer.innerText(), /Закрыть/)
  await drawer[action]()
  await settle()
  await press('plan')
  await labels.nth(6)[action]()
  const door = node('content').getByRole('button', { name: /Дверь в спальню/ })
  await press('items')
  await door[action]()
  await page.waitForTimeout(1400)
  await press('items')
  assert.match(await door.innerText(), /Закрыть/)
  await door[action]()
  await settle()
  await press('plan')
  await labels.nth(3)[action]()
  await settle()
  if (mobile) {
    await press('light')
    await settle()
    const natural = await brightness(page)
    for (let i = 0; i < 2; i++) {
      await press('items')
      const curtain = item(/Штора/).nth(i)
      assert.match(await curtain.innerText(), /Задёрнуть/)
      await curtain[action]()
      await settle()
    }
    const dim = await brightness(page)
    await press('light')
    await settle()
    const lit = await brightness(page)
    console.log('Яркость гостиной с открытыми шторами, с закрытыми и с лампами', natural, dim, lit)
    assert.ok(natural > dim + 5, 'Задёрнутые шторы должны уменьшить дневной свет')
    assert.ok(lit > dim + 5, 'Лампы должны осветить гостиную и при закрытых шторах')
  }
  const before = await page.screenshot()
  if (mobile) {
    const cdp = await page.context().newCDPSession(page)
    const drag = async (x, y, dx, dy) => {
      const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
      await send('touchStart', [{ x, y }])
      await send('touchMove', [{ x: x + dx, y: y + dy }])
      await page.waitForTimeout(380)
      await send('touchEnd', [])
    }
    await drag(164, 311, 98, 36)
    await settle()
    const rotated = await page.screenshot()
    assert.ok(!rotated.equals(before), 'Поворот пальцем')
    await drag(73, 766, 3, -41)
    await settle()
    assert.ok(!rotated.equals(await page.screenshot()), 'Движение с джойстиком')
  } else {
    await page.keyboard.down('KeyW')
    await page.waitForTimeout(530)
    await page.keyboard.up('KeyW')
    await settle()
    assert.ok(!before.equals(await page.screenshot()), 'Движение клавишами')
    await page.keyboard.press('KeyM')
    await wait('plan')
    await page.keyboard.press('Escape')
    await wait('walk')
  }
  await press('help')
  if (!local) assert.ok(await node('download').isVisible())
  await page.locator('[data-do=reset]')[action]()
  await wait('entrance')
  console.log(
    'Пройдены вход, план, перемещение, дверь, ящик, холодильник, полка, выключатель на стене, свет, вечер, сброс',
  )
  await page.close()
}
try {
  await verify(false)
  await verify(true)
  assert.deepEqual(issues, [])
  console.log('Ошибок нет')
} finally {
  await browser.close()
}
