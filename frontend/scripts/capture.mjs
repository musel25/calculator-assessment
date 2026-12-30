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

/** What to type for each state. "hold:" keeps that key down. "wait" freezes the clock, so no answer can arrive. */
const STATES = {
  empty: "",
  typing: "345*1.0",
  operator: "345*",
  waiting: "345*1.08=",
  answer: "345*1.08=",
  error: "345/0=",
  long: "987654321.12*-123456.789=",
  large: "1234567*1000=",
  pressed: "345*1.08=",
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
    const [state, rest = "phone"] = shot.split(":")
    const [size, scale = size === "phone" ? 2 : 1] = rest.split("@")
    const [width, height] = SIZES[size] ?? size.split("x").map(Number)
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: Number(scale) })
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) problems.add(`${shot}: ${message.text().slice(0, 300)}`)
    })
    page.on("pageerror", (error) => problems.add(`${shot}: ${error.message}`))
    if (state === "waiting") await page.clock.install()
    await page.goto(base)
    await page.locator(".device").waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (state === "waiting") await page.clock.pauseAt(Date.now() + 60_000)
    for (const key of STATES[state].replace(/\*-/, "*n")) await page.keyboard.press(key === "=" ? "Enter" : key)
    if (state === "pressed") await page.keyboard.down("6")
    if (state !== "waiting") await page.waitForTimeout(600)
    await page.screenshot({ path: join(folder, `${state}-${size}.png`) })
    await page.close()
  }
}
