import type { CSSProperties, ReactNode } from "react"
import { mainFigure, requestExpression, stateExpression } from "@/calculator/expression"
import { formatAnswer } from "@/calculator/number"
import type { HistoryEntry } from "@/calculator/state"
import { useCalculatorSurface } from "../shared/calculator-context"
import { Keypad } from "../shared/keypad"
import { TALL_KEYPAD, WIDE_KEYPAD } from "../shared/layouts"
import { RadicalIcon } from "../shared/radical-icon"
import type { Design } from "../types"
import { sumWidth, toSquares, toSum, type Sum } from "./sum"
import "@fontsource-variable/shantell-sans/full.css"
import "./sheet.css"

/** Squared paper from school. Each digit has its own square, and the grid carries the layout. */
function Sheet() {
  const { state, recall } = useCalculatorSurface()
  const { history, answer, failure } = state
  const isSettled = answer !== null || failure !== null
  const earlier = (isSettled ? history.slice(0, -1) : history).slice(-6)

  return (
    <div className="sheet">
      <div className="sheet-page">
        <section className="sheet-earlier" aria-label="Earlier sums">
          <ol>
            {earlier.map((entry) => (
              <li key={entry.id}>
                <EarlierSum entry={entry} onRecall={recall} />
              </li>
            ))}
          </ol>
        </section>
        <CurrentSum />
        <section aria-label="Keypad" className="sheet-keys">
          <Keypad keys={TALL_KEYPAD} className="keypad-tall" />
          <Keypad keys={WIDE_KEYPAD} className="keypad-wide" />
        </section>
      </div>
    </div>
  )
}

function CurrentSum() {
  const { state } = useCalculatorSurface()
  const { left, operation, answer, failure, pending } = state
  const isEmpty = left === "" && operation === null
  const expression = isEmpty ? { before: mainFigure(state), operation, after: "" } : stateExpression(state)
  const sum = toSum(expression, answer === null ? "" : formatAnswer(answer))
  return (
    <section className="sheet-current" aria-label="Sum" data-empty={isEmpty || undefined}>
      <WrittenSum sum={sum} isBusy={pending !== null} hasLine={operation !== null}>
        {answer !== null && <Mark kind="tick" row={sum.rows.length} />}
        {failure && <Mark kind="cross" row={sum.rows.length - 1} />}
        {failure && <p className="sheet-note">{failure.message}</p>}
      </WrittenSum>
    </section>
  )
}

function EarlierSum({ entry, onRecall }: { entry: HistoryEntry; onRecall: (value: string) => void }) {
  const { request, outcome } = entry
  const isFailed = "failure" in outcome
  const result = isFailed ? "" : formatAnswer(outcome.result)
  return (
    <button
      type="button"
      className="sheet-sum-button"
      disabled={isFailed}
      title={isFailed ? undefined : "Use this answer"}
      onClick={() => !isFailed && onRecall(outcome.result)}
    >
      <WrittenSum sum={toSum(requestExpression(request), isFailed ? "×" : result)} hasLine />
    </button>
  )
}

interface WrittenSumProps {
  sum: Sum
  hasLine: boolean
  isBusy?: boolean
  children?: ReactNode
}

function WrittenSum({ sum, hasLine, isBusy = false, children }: WrittenSumProps) {
  return (
    <div className="sheet-sum" style={{ "--squares": sumWidth(sum) } as CSSProperties} data-line={hasLine || undefined}>
      {sum.rows.map(({ sign, number, exponent }, index) => (
        <p key={index} className="sheet-row">
          {sign && (
            <span className="sheet-square" data-sign>
              {sign === "√" ? <RadicalIcon /> : sign}
            </span>
          )}
          <Squares text={number} />
          {exponent && (
            <sup>
              <Squares text={exponent} />
            </sup>
          )}
        </p>
      ))}
      <p className="sheet-row" data-answer>
        {isBusy ? (
          <span className="sheet-thinking">
            <i /> <i /> <i />
          </span>
        ) : (
          <Squares text={sum.answer} />
        )}
      </p>
      {children}
    </div>
  )
}

/** Screen readers get the whole number. Only the eyes get the squares. */
const Squares = ({ text }: { text: string }) => (
  <>
    <span className="sr-only">{text.trim()}</span>
    {toSquares(text).map((square, index, all) => (
      <span key={all.length - index} className="sheet-square" aria-hidden>
        {square[0]}
        {square[1] && <i>{square[1]}</i>}
      </span>
    ))}
  </>
)

/** The teacher's red pen, next to one row of the sum. */
const Mark = ({ kind, row }: { kind: "tick" | "cross"; row: number }) => (
  <svg className="sheet-mark" style={{ "--row": row } as CSSProperties} viewBox="0 0 40 40" fill="none" aria-hidden>
    {kind === "tick" ? (
      <path pathLength={1} d="M5 23c3 2 6 6 8 11C18 21 25 11 36 5" />
    ) : (
      <>
        <path pathLength={1} d="M8 7c8 8 16 17 25 26" />
        <path pathLength={1} d="M32 6C23 14 15 23 7 34" />
      </>
    )}
  </svg>
)

export const sheet: Design = {
  id: "sheet",
  name: "Squared paper",
  idea: "Sums set out by hand. Each digit gets one square, and the grid of the page is also the grid of the layout.",
  bestFor: "Students, and people who want to see how a sum is built.",
  risk: "A number with more than twelve digits gets small, because the paper has a fixed number of squares.",
  reuses: ["Shantell Sans"],
  palettes: [
    { id: "quadrille", name: "Quadrille", swatch: ["#fcfdff", "#b7d2f3", "#1d3fbb"] },
    { id: "chalkboard", name: "Chalkboard", swatch: ["#21473a", "#3d6354", "#ffe27a"] },
    { id: "engineering", name: "Engineering pad", swatch: ["#e8f1cc", "#a5c684", "#2b2f2a"] },
    { id: "night", name: "Gel pens", swatch: ["#191b3d", "#343a78", "#ff9ecb"] },
    { id: "blush", name: "Blush", swatch: ["#ffe4e7", "#f2a9b5", "#8a1038"] },
  ],
  Component: Sheet,
}
