import type { CSSProperties, KeyboardEvent } from "react"
import { ArrowRight, ChevronDown, RotateCcw } from "lucide-react"
import { formatOperand } from "@/calculator/expression"
import { formatAnswer, isCompleteNumber } from "@/calculator/number"
import { isUnary, OPERATION_NAMES, OPERATIONS, type Operation } from "@/calculator/operations"
import type { CalculationRequest } from "@/calculator/client"
import type { Side } from "@/calculator/state"
import { useCalculatorSurface } from "../shared/calculator-context"
import type { Design } from "../types"
import "@fontsource-variable/gabarito"
import "./sentence.css"

/** The calculator as a question. The blanks are native fields, and each operation has its own color. */
function Sentence() {
  const { state, press } = useCalculatorSurface()
  const { operation, answer, failure, pending, history } = state
  const chosen = operation ?? "add"
  const last = answer === null && !failure ? history.at(-1) : history.at(-2)

  return (
    <div className="sentence" data-operation={operation ?? "none"}>
      <form
        className="sentence-question"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          press("equals")
        }}
      >
        <span className="sentence-words">{isUnary(chosen) ? "What is the" : "What is"}</span>
        {!isUnary(chosen) && <Blank side="left" />}
        <OperationChoice />
        <Blank side={isUnary(chosen) ? "left" : "right"} />
        <span className="sentence-result">
          {failure ? (
            <span className="sentence-problem">{failure.message}</span>
          ) : answer !== null ? (
            <Answer text={formatAnswer(answer)} />
          ) : (
            <button type="submit" className="sentence-ask" data-busy={pending !== null || undefined}>
              {pending ? "Working it out" : "Work it out"}
              <ArrowRight aria-hidden />
            </button>
          )}
        </span>
      </form>
      <footer className="sentence-foot">
        <OperationList chosen={operation} />
        <div className="sentence-last">
          {last && "result" in last.outcome && <LastAnswer request={last.request} result={last.outcome.result} />}
          <button type="button" onClick={() => press("clear")}>
            <RotateCcw aria-hidden />
            Start again
          </button>
        </div>
      </footer>
    </div>
  )
}

function Answer({ text }: { text: string }) {
  return (
    <output className="sentence-answer" style={{ "--length": text.length } as CSSProperties}>
      <span>It is</span> <strong>{text}</strong>
    </output>
  )
}

/** One blank in the sentence. It is as wide as the number in it. */
function Blank({ side }: { side: Side }) {
  const { state, edit, press } = useCalculatorSurface()
  const text = formatOperand(state[side])
  const isWrong = state.failure !== null && (side === "right" || isUnary(state.operation ?? "add"))

  function change(typed: string) {
    const value = typed.replaceAll(",", "").replace("−", "-")
    if (/^-?\d*\.?\d*$/.test(value) && value.replace(/\D/g, "").length <= 15) edit({ [side]: value })
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") press("clear")
  }

  return (
    <span className="sentence-blank" data-value={text || "0"}>
      <input
        value={text}
        size={1}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        aria-label={side === "left" ? "First number" : "Second number"}
        aria-invalid={isWrong || (text !== "" && !isCompleteNumber(state[side]) && !state[side].endsWith("."))}
        onChange={(event) => change(event.target.value)}
        onFocus={(event) => event.target.select()}
        onKeyDown={onKeyDown}
      />
    </span>
  )
}

/** Shows the words of the operation. A native select is on top of them, so phones open their own picker. */
function OperationChoice() {
  const { state, edit } = useCalculatorSurface()
  const chosen = state.operation ?? "add"
  return (
    <span className="sentence-choice">
      <span aria-hidden>{OPERATIONS[chosen].phrase}</span>
      <ChevronDown aria-hidden />
      <select
        aria-label="Operation"
        value={chosen}
        onChange={(event) => edit({ operation: event.target.value as Operation })}
      >
        {OPERATION_NAMES.map((name) => (
          <option key={name} value={name}>
            {OPERATIONS[name].phrase}
          </option>
        ))}
      </select>
    </span>
  )
}

function OperationList({ chosen }: { chosen: Operation | null }) {
  const { edit } = useCalculatorSurface()
  return (
    <div className="sentence-operations" role="group" aria-label="Operation">
      {OPERATION_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          data-operation={name}
          aria-pressed={chosen === name}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => edit({ operation: name })}
        >
          {OPERATIONS[name].phrase}
        </button>
      ))}
    </div>
  )
}

function LastAnswer({ request, result }: { request: CalculationRequest; result: string }) {
  const { recall } = useCalculatorSurface()
  const [left, right] = request.operands.map(formatOperand)
  const { phrase } = OPERATIONS[request.operation]
  const question = isUnary(request.operation) ? `The ${phrase} ${left}` : `${left} ${right ? phrase : "percent"} ${right ?? ""}`
  return (
    <button type="button" title="Use this answer" onClick={() => recall(result)}>
      {question.trim()} is <strong>{formatAnswer(result)}</strong>
    </button>
  )
}

export const sentence: Design = {
  id: "sentence",
  name: "Sentence",
  idea: "Ask the question in words and fill in the blanks. Each operation gives the page its own color.",
  bestFor: "Children, new users, and people who dislike calculators.",
  risk: "It is slower than keys for a long list of numbers.",
  reuses: ["Gabarito", "Lucide"],
  palettes: [
    { id: "poster", name: "Poster", swatch: ["#ffd02e", "#ff7d5c", "#17130f"] },
    { id: "gelato", name: "Gelato", swatch: ["#ffd9e4", "#cfeedd", "#4b1238"] },
    { id: "dusk", name: "Dusk", swatch: ["#40246e", "#0f5468", "#ffe9c9"] },
    { id: "ink", name: "Ink", swatch: ["#ffffff", "#111111", "#ff4a1f"] },
  ],
  Component: Sentence,
}
