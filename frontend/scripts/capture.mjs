/**
 * Takes pictures of the calculator in a real browser, for design reviews.
 *
 *   node scripts/capture.mjs <output folder> <state:size[@scale]>...
 *
 * state is one of the names in STATES. size is phone, desktop or WIDTHxHEIGHT.
 * The dev server must run (APP_URL, default http://localhost:5199).
 */
import { mkdir } from "node:fs/promises"
import { join } from "node:path"
import { chromium } from "playwright"

/**
 * type: the keys to press first. hold: a key that stays down. tabs: how often to press Tab.
 * pointer: the place of the mouse, as parts of the screen. frozen: stops the clock, so no answer can arrive.
 */
const STATES = {
  empty: {},
  typing: { type: "345*1.0" },
  operator: { type: "345*" },
  waiting: { type: "345*1.08=", frozen: true },
  answer: { type: "345*1.08=" },
  error: { type: "345/0=" },
  long: { type: "987654321.12*123456.789n=" },
  root: { type: "144r" },
  pressed: { type: "345*1.08=", hold: "6" },
  focus: { type: "345*1.08=", tabs: 9 },
  "light-left": { type: "345*1.08=", pointer: [0.02, 0.05] },
  "light-right": { type: "345*1.08=", pointer: [0.98, 0.95] },
}
const SIZES = { phone: [390, 844], desktop: [1280, 800] }
const WORKERS = 6

const [folder, ...shots] = process.argv.slice(2)
const base = process.env.APP_URL ?? "http://localhost:5199"
await mkdir(folder, { recursive: true })

const browser = await chromium.launch()
const queue = [...shots]
const problems = new Set()
await Promise.all(Array.from({ length: Math.min(WORKERS, shots.length) }, work))
await browser.close()
for (const problem of problems) console.log(problem)

async function work() {
  for (let shot = queue.shift(); shot; shot = queue.shift()) {
    const [name, rest = "phone"] = shot.split(":")
    const [size, scale = size === "phone" ? 2 : 1] = rest.split("@")
    const [width, height] = SIZES[size] ?? size.split("x").map(Number)
    const { type = "", hold, tabs = 0, pointer, frozen } = STATES[name]

    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: Number(scale) })
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) problems.add(`${shot}: ${message.text().slice(0, 300)}`)
    })
    page.on("pageerror", (error) => problems.add(`${shot}: ${error.message}`))

    if (frozen) await page.clock.install()
    await page.goto(base)
    await page.locator(".device").waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (frozen) await page.clock.pauseAt(Date.now() + 60_000)

    for (const key of type) await page.keyboard.press(key === "=" ? "Enter" : key)
    for (let tab = 0; tab < tabs; tab++) await page.keyboard.press("Tab")
    if (hold) await page.keyboard.down(hold)
    if (pointer) await page.mouse.move(pointer[0] * width, pointer[1] * height)
    await page.waitForTimeout(pointer ? 900 : 600)
    await page.screenshot({ path: join(folder, `${name}-${size}.png`) })
    await page.close()
  }
}
