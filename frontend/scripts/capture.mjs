/**
 * Takes pictures of designs, so people can review them side by side.
 *
 *   node scripts/capture.mjs <output folder> <design:palette:state:size>...
 *
 * size is phone, desktop or WIDTHxHEIGHT. The dev server must run (LAB_URL, default http://localhost:5199).
 */
import { mkdir } from "node:fs/promises"
import { join } from "node:path"
import { chromium } from "playwright"

const SIZES = { phone: [390, 844], desktop: [1280, 800] }
const WORKERS = 6

const [folder, ...shots] = process.argv.slice(2)
const base = process.env.LAB_URL ?? "http://localhost:5199"
await mkdir(folder, { recursive: true })

const browser = await chromium.launch()
const queue = [...shots]
const problems = []

await Promise.all(Array.from({ length: Math.min(WORKERS, shots.length) }, work))
await browser.close()
for (const problem of new Set(problems)) console.log(problem)

async function work() {
  for (let shot = queue.shift(); shot; shot = queue.shift()) {
    const [design, palette, state = "answer", size = "phone"] = shot.split(":")
    const [width, height] = SIZES[size] ?? size.split("x").map(Number)
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: size === "phone" ? 2 : 1 })
    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") problems.push(`${shot}: ${message.text().slice(0, 300)}`)
    })
    page.on("pageerror", (error) => problems.push(`${shot}: ${error.message}`))
    await page.goto(`${base}/#/full/${design}/${palette}?state=${state}`)
    await page.locator(".design-frame").waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(700)
    await page.screenshot({ path: join(folder, `${design}-${palette}-${state}-${size}.png`) })
    await page.close()
  }
}
