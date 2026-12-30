import { describe, expect, it } from "vitest"
import { formatRoute, parseRoute, type Route } from "./route"

describe("lab addresses", () => {
  const routes: Route[] = [
    { view: "gallery" },
    { view: "full", pick: { design: "tape", palette: "carbon" }, sample: "error" },
    { view: "full", pick: { design: "tape", palette: "carbon" }, sample: null },
  ]

  it.each(routes)("reads back what it writes: %j", (route) => {
    expect(parseRoute(formatRoute(route))).toEqual(route)
  })

  it.each(["", "#", "#/", "#/nothing", "#/full/"])("opens the gallery for %j", (hash) => {
    expect(parseRoute(hash)).toEqual({ view: "gallery" })
  })
})
