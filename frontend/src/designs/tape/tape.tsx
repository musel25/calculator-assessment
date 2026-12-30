import { useLayoutEffect, useRef, type RefObject } from "react"
import { Scissors } from "lucide-react"
import { mainFigure, requestExpression, stateExpression } from "@/calculator/expression"
import { formatAnswer } from "@/calculator/number"
import type { HistoryEntry } from "@/calculator/state"
import { Stamp } from "@/components/bevel/stamp"
import { useCalculatorSurface } from "../shared/calculator-context"
import { ExpressionText } from "../shared/expression-text"
import { Fit } from "../shared/fit"
import { Keypad } from "../shared/keypad"
import { TALL_KEYPAD, WIDE_KEYPAD } from "../shared/layouts"
import { play } from "../shared/motion"
import type { Design } from "../types"
import "@fontsource-variable/martian-mono/standard.css"
import "@fontsource-variable/host-grotesk"
import "./tape.css"

/** A printing calculator. Every result feeds the paper up, so the history is the tape itself. */
function Tape() {
  const { state, clearHistory } = useCalculatorSurface()
  const strip = useRef<HTMLDivElement>(null)

  async function tearOff() {
    await play(strip.current, [{}, { translate: "4% -108%", rotate: "3deg" }], {
      duration: 280,
      easing: "cubic-bezier(0.5, 0, 0.9, 0.4)",
    })
    clearHistory()
  }

  return (
    <div className="tape">
      <Paper strip={strip} />
      <section className="tape-machine" aria-label="Keypad">
        <div className="tape-lip">
          <span className="tape-lamp" data-on={state.pending !== null || undefined} />
          <button type="button" className="tape-tear" disabled={state.history.length === 0} onClick={tearOff}>
            <Scissors aria-hidden />
            Tear off
          </button>
        </div>
        <Keypad keys={TALL_KEYPAD} className="tape-keys keypad-tall" />
        <Keypad keys={WIDE_KEYPAD} className="tape-keys keypad-wide" />
      </section>
    </div>
  )
}

function Paper({ strip }: { strip: RefObject<HTMLDivElement | null> }) {
  const { state, recall } = useCalculatorSurface()
  const { history, answer, failure } = state
  const isSettled = answer !== null || failure !== null
  // The last calculation stays on the open line, near the slot, until the next one starts.
  const printed = isSettled ? history.slice(0, -1) : history
  const lineCount = useRef(printed.length)
  const roll = useRef<HTMLElement>(null)
  const figure = mainFigure(state)

  useLayoutEffect(() => {
    roll.current?.scrollTo?.(0, roll.current.scrollHeight)
    if (printed.length > lineCount.current) {
      // The paper moves in steps, as a printer motor moves it.
      play(strip.current, [{ translate: "0 34px" }, { translate: "0 0" }], { duration: 220, easing: "steps(5)" })
    }
    lineCount.current = printed.length
  }, [printed.length, isSettled, strip])

  return (
    <section ref={roll} className="tape-roll" aria-label="Tape" tabIndex={0}>
      <div className="tape-strip" ref={strip}>
        <ol>
          {printed.map((entry) => (
            <TapeLine key={entry.id} entry={entry} onRecall={recall} />
          ))}
        </ol>
        <div className="tape-open">
          <p className="tape-expression">
            <ExpressionText expression={stateExpression(state)} />
            {answer !== null && <span className="expression-operator">=</span>}
          </p>
          {failure ? (
            <div className="tape-failure">
              <p>{failure.message}</p>
              <Stamp animate aria-hidden>
                Void
              </Stamp>
            </div>
          ) : (
            <p className="tape-total" data-negative={figure.startsWith("−") || undefined}>
              <Fit text={figure} />
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function TapeLine({ entry, onRecall }: { entry: HistoryEntry; onRecall: (value: string) => void }) {
  const { request, outcome } = entry
  const expression = <ExpressionText expression={requestExpression(request)} />
  if ("failure" in outcome) {
    return (
      <li className="tape-line" data-void>
        <s>{expression}</s>
        <span>void</span>
      </li>
    )
  }
  const result = formatAnswer(outcome.result)
  return (
    <li>
      <button
        type="button"
        className="tape-line"
        data-negative={result.startsWith("−") || undefined}
        title="Use this result"
        onClick={() => onRecall(outcome.result)}
      >
        <span>{expression}</span>
        <strong>{result}</strong>
      </button>
    </li>
  )
}

export const tape: Design = {
  id: "tape",
  name: "Tape",
  idea: "A printing calculator. Each answer pushes the paper up, so the history is always in view.",
  bestFor: "People who add up a list and want to check every line.",
  risk: "The paper needs height, so the keys are smaller on short phones.",
  reuses: ["Bevel", "Martian Mono", "Host Grotesk"],
  palettes: [
    { id: "billiard", name: "Billiard", swatch: ["#0f5a43", "#fdfcf7", "#f0533a"] },
    { id: "carbon", name: "Carbon copy", swatch: ["#5b1328", "#ffc9d6", "#ffe14d"] },
    { id: "canary", name: "Canary", swatch: ["#1c2f6b", "#ffe873", "#ff7a45"] },
    { id: "airmail", name: "Airmail", swatch: ["#e8502f", "#d3e6f7", "#16307a"] },
    { id: "lavender", name: "Lavender", swatch: ["#c8b8f0", "#fffdfa", "#2f1b54"] },
  ],
  Component: Tape,
}
