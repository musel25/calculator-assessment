import type { CalculatorKey } from "../calculator/state"

const TEXT: Partial<Record<CalculatorKey, string>> = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
  percent: "%",
  negate: "±",
  equals: "=",
  clear: "C",
}

/** The mark that is printed on a key. The root and the delete sign are drawn, because the font does not have them. */
export function Glyph({ name }: { name: CalculatorKey }) {
  switch (name) {
    case "sqrt":
      return (
        <svg viewBox="0 0 24 24" className="glyph" aria-hidden>
          <path d="M3 13.6 6.2 12l4 8.2L15 4.5h6.4" />
        </svg>
      )
    case "decimal":
      return (
        <svg viewBox="0 0 24 24" className="glyph" aria-hidden>
          <circle cx="12" cy="13.2" r="1.3" fill="currentColor" />
        </svg>
      )
    case "backspace":
      return (
        <svg viewBox="0 0 24 24" className="glyph" aria-hidden>
          <path d="M8.4 5.5h11.5v13H8.4L2.4 12zM11.6 9.4l5 5.2M16.6 9.4l-5 5.2" />
        </svg>
      )
    case "power":
      return (
        <span className="glyph-power">
          x<sup>y</sup>
        </span>
      )
    default:
      return TEXT[name] ?? name
  }
}
