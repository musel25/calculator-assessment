import type { Design, Palette } from "./types"
import { command } from "./command/command"
import { pocket } from "./pocket/pocket"
import { sentence } from "./sentence/sentence"
import { sheet } from "./sheet/sheet"
import { tape } from "./tape/tape"

export const DESIGNS: [Design, ...Design[]] = [pocket, tape, sheet, command, sentence]

export const findDesign = (id: string): Design => DESIGNS.find((design) => design.id === id) ?? DESIGNS[0]

export const findPalette = (design: Design, id: string): Palette =>
  design.palettes.find((palette) => palette.id === id) ?? design.palettes[0]
