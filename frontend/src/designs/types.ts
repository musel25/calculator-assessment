import type { ComponentType } from "react"

export interface Palette {
  id: string
  name: string
  /** Ground, main surface and accent. The lab shows them as the swatch. */
  swatch: [ground: string, surface: string, accent: string]
}

export interface Design {
  id: string
  name: string
  /** What this design tries, in one sentence. */
  idea: string
  bestFor: string
  risk: string
  /** Projects and fonts that this design takes parts from. */
  reuses: string[]
  palettes: [Palette, ...Palette[]]
  /** Reads the calculator from context. CSS takes most colors from data-palette on the frame. */
  Component: ComponentType<{ palette: string }>
}
