import { Delete } from "lucide-react"
import type { CalculatorKey } from "@/calculator/state"
import { RadicalIcon } from "./radical-icon"

const TEXT: Partial<Record<CalculatorKey, string>> = {
  decimal: ".",
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
  percent: "%",
  negate: "±",
  equals: "=",
  clear: "C",
}

/** The mark on a key. Math signs come from the design's own font. The rest are drawn, because the fonts do not have them. */
export function KeyGlyph({ name }: { name: CalculatorKey }) {
  if (name === "sqrt") return <RadicalIcon />
  if (name === "backspace") return <Delete className="glyph-icon" aria-hidden />
  if (name === "power") {
    return (
      <span className="glyph-power">
        x<sup>y</sup>
      </span>
    )
  }
  return TEXT[name] ?? name
}
