import { useState } from "react"
import { expressionSymbol, formatOperand, stateExpression } from "@/calculator/expression"
import { keyFromEvent } from "@/calculator/keyboard"
import { parseCalculation } from "@/calculator/parse"
import type { CalculatorState, ExpressionEdit } from "@/calculator/state"
import { useCalculatorSurface } from "../shared/calculator-context"
import { KEY_INFO } from "../shared/key-info"

interface Draft {
  text: string
  parts: Required<ExpressionEdit>
  isReadable: boolean
}

/**
 * Connects a free text line to the calculator. The line keeps the exact text that the person typed.
 * When the calculation changes from somewhere else, the line shows the new calculation.
 */
export function useTypedText() {
  const { state, edit, press } = useCalculatorSurface()
  const [draft, setDraft] = useState<Draft | null>(null)
  const isDraftCurrent = draft !== null && isSameCalculation(draft.parts, state)

  function change(text: string) {
    const parsed = parseCalculation(text)
    if (parsed) {
      const parts = { ...parsed, left: withFullPrecision(parsed.left, state.left) }
      setDraft({ text, parts, isReadable: true })
      edit(parts)
      return
    }
    const next = keyFromEvent({ key: text.slice(-1) })
    if (next && KEY_INFO[next].kind === "operator" && parseCalculation(text.slice(0, -1))?.right) {
      // "5 + 3 +" calculates 5 + 3 first and continues with 8, as the keys do.
      setDraft(null)
      press(next)
      return
    }
    const { left, operation, right } = state
    setDraft({ text, parts: { left, operation, right }, isReadable: false })
  }

  return {
    text: isDraftCurrent ? draft.text : typedText(state),
    isReadable: !isDraftCurrent || draft.isReadable,
    change,
  }
}

const isSameCalculation = (parts: Required<ExpressionEdit>, state: CalculatorState) =>
  parts.left === state.left && parts.operation === state.operation && parts.right === state.right

/** The line shows a long answer rounded. When the person continues from it, the calculator keeps every digit. */
const withFullPrecision = (typed: string, exact: string) =>
  typed === formatOperand(exact).replaceAll(",", "").replace("−", "-") ? exact : typed

function typedText(state: CalculatorState): string {
  const expression = stateExpression(state)
  const { before, operation, after } = expression
  if (!operation) return before
  if (operation === "sqrt") return `√${after}`
  if (operation === "percentage") return after ? `${before}% of ${after}` : `${before}%`
  return `${before} ${expressionSymbol(expression)} ${after}`
}
