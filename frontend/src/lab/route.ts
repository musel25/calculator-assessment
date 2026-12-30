/** One design in one palette. The address keeps it, so a link opens exactly what its sender saw. */
export interface Pick {
  design: string
  palette: string
}

export type Route = { view: "gallery" } | { view: "full"; pick: Pick; sample: string | null }

export function parseRoute(hash: string): Route {
  const [path, query = ""] = hash.replace(/^#?\/?/, "").split("?")
  const [view, design, palette = ""] = path.split("/")
  if (view !== "full" || !design) return { view: "gallery" }
  return { view, pick: { design, palette }, sample: new URLSearchParams(query).get("state") }
}

export function formatRoute(route: Route): string {
  if (route.view === "gallery") return "#/"
  const { pick, sample } = route
  return `#/full/${pick.design}/${pick.palette}${sample ? `?state=${sample}` : ""}`
}
