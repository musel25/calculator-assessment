import type { CSSProperties } from "react"
import { expressionSymbol, mainFigure, stateExpression } from "@/calculator/expression"
import type { CalculatorState } from "@/calculator/state"
import { SEGMENTS, toPlaces } from "./segments"
import "./display.css"

/** The display has room for the longest number: fifteen digits and a sign. */
const PLACES = 16

/** One pane of black glass. The solar cell and the LCD are under it. */
export function Display({ state }: { state: CalculatorState }) {
  return (
    <div className="glass">
      <div className="glass-strip" aria-hidden>
        <span className="nameplate">Cobalt 22</span>
        <span className="solar">
          <i /> <i /> <i /> <i />
        </span>
      </div>
      <div className="lcd">
        <Line state={state} />
        {state.failure ? (
          <p className="lcd-message">{state.failure.message}</p>
        ) : (
          <Digits figure={mainFigure(state)} />
        )}
        <span className="lcd-flag" data-on={state.pending !== null || undefined} aria-hidden>
          BUSY
        </span>
      </div>
    </div>
  )
}

/** The calculation in small dots, from the first operator on. A long one makes the dots smaller, so nothing is cut off. */
function Line({ state }: { state: CalculatorState }) {
  const expression = stateExpression(state)
  const parts = expression.operation
    ? [expression.before, expressionSymbol(expression), expression.after, state.answer !== null ? "=" : ""]
    : []
  const text = parts.filter(Boolean).join(" ")
  return (
    <p className="lcd-line" style={{ "--length": text.length } as CSSProperties}>
      {text}
    </p>
  )
}

/** Seven-segment digits. The segments that are off stay visible as a weak shadow, as on a real LCD. */
function Digits({ figure }: { figure: string }) {
  const places = toPlaces(figure)
  return (
    <p className="lcd-digits" style={{ "--count": places.length } as CSSProperties}>
      <span className="sr-only">{figure}</span>
      {Array.from({ length: PLACES }, (_, index) => {
        const lit = places[index - (PLACES - places.length)] ?? ""
        return (
          <svg key={index} viewBox="0 0 72 113" aria-hidden>
            {SEGMENTS.map(({ name, path }) => (
              <path key={name} d={path} data-on={lit.includes(name) || undefined} />
            ))}
          </svg>
        )
      })}
    </p>
  )
}
