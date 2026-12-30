import type { CSSProperties } from "react"
import { expressionLine, mainFigure } from "../calculator/expression"
import type { CalculatorState } from "../calculator/state"
import { SEGMENTS, toPlaces } from "./segments"
import "./display.css"

/** The sizes of the digits, as the number of places that fill the display. Fifteen digits and a sign fit in the last one. */
const SIZES = [8, 13, 16]
const MOST_PLACES = 16

/** One pane of black glass. The solar cell and the LCD are under it. */
export function Display({ state }: { state: CalculatorState }) {
  const line = expressionLine(state)
  const flag = state.failure ? "error" : state.pending ? "busy" : undefined
  return (
    <div className="glass">
      <div className="glass-strip" aria-hidden>
        <span className="nameplate">Cobalt 22</span>
        <span className="solar">
          <i /> <i /> <i /> <i />
        </span>
      </div>
      <div className="lcd">
        <p className="lcd-line" style={{ "--length": line.length } as CSSProperties}>
          {line}
        </p>
        <span className="lcd-flag" data-on={flag} aria-hidden>
          {flag === "error" ? "ERROR" : "BUSY"}
        </span>
        {state.failure ? <p className="lcd-message">{state.failure.message}</p> : <Digits figure={mainFigure(state)} />}
      </div>
    </div>
  )
}

/** Seven-segment digits. The segments that are off stay visible as a weak shadow, as on a real LCD. */
function Digits({ figure }: { figure: string }) {
  const lit = toPlaces(figure)
  const places = SIZES.find((size) => size >= lit.length) ?? MOST_PLACES
  return (
    <p className="lcd-digits" style={{ "--places": places } as CSSProperties}>
      <span className="sr-only">{figure}</span>
      {Array.from({ length: MOST_PLACES }, (_, index) => {
        const isLast = index === MOST_PLACES - 1
        const names = lit[index - (MOST_PLACES - lit.length)] ?? ""
        return (
          <svg key={index} viewBox="0 0 72 113" aria-hidden>
            {SEGMENTS.filter(({ name }) => !(isLast && name === ",")).map(({ name, path }) => (
              <path key={name} d={path} data-on={names.includes(name) || undefined} />
            ))}
          </svg>
        )
      })}
    </p>
  )
}
