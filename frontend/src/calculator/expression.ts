import { countDigits, formatAnswer, formatEntry, MAX_ENTRY_DIGITS } from "./number"
import { isUnary, OPERATIONS, type Operation } from "./operations"
import { activeSide, type CalculatorState } from "./state"

/** The calculation as one line: "345 × 1.08 =". It is empty until there is an operator. */
export function expressionLine({ left, operation, right, answer }: CalculatorState): string {
  if (!operation) return ""
  const parts = inReadingOrder(operation, OPERATIONS[operation].symbol, formatOperand(left), formatOperand(right))
  const line = parts.join(isUnary(operation) ? "" : " ")
  return answer === null ? line : `${line} =`
}

/** The large number: the answer, or the operand that the person types now. */
export function mainFigure(state: CalculatorState): string {
  if (state.answer !== null) return formatAnswer(state.answer)
  const entry = state[activeSide(state)] || state.left
  return entry === "" ? "0" : formatOperand(entry)
}

/** What a screen reader says: a failure, an answer, or an operator that waits for its number. */
export function announcement(state: CalculatorState): string {
  const { left, operation, right, answer, failure } = state
  if (failure) return failure.message
  if (!operation) return ""
  const parts = inReadingOrder(operation, OPERATIONS[operation].words, spoken(left), spoken(right))
  if (answer !== null) return [...parts, "equals", spoken(answer)].join(" ")
  return state[activeSide(state)] === "" ? parts.join(" ") : ""
}

/** The root comes before its number. Every other operator comes after the first number. */
const inReadingOrder = (operation: Operation, operator: string, left: string, right: string) =>
  (operation === "sqrt" ? [operator, left] : [left, operator, right]).filter(Boolean)

/** Shows an operand as typed. An operand that came from an earlier answer can have more digits, so it is rounded. */
const formatOperand = (text: string) => (countDigits(text) > MAX_ENTRY_DIGITS ? formatAnswer(text) : formatEntry(text))

const spoken = (number: string) =>
  formatOperand(number).replace("e", " times 10 to the power of ").replaceAll("−", "minus ")
