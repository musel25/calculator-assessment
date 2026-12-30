import type { CalculationRequest } from "./client"
import { countDigits, formatAnswer, formatEntry, MAX_ENTRY_DIGITS } from "./number"
import { isUnary, OPERATIONS, type Operation } from "./operations"
import { activeSide, type CalculatorState } from "./state"

/** A calculation as three pieces, so a design can style the operator apart from the numbers. */
export interface Expression {
  before: string
  operation: Operation | null
  after: string
}

/** Shows an operand as typed. An operand that came from an earlier answer can have more digits, so it is rounded. */
export const formatOperand = (text: string) =>
  countDigits(text) > MAX_ENTRY_DIGITS ? formatAnswer(text) : formatEntry(text)

export function toExpression(operation: Operation | null, left: string, right: string): Expression {
  const before = formatOperand(left)
  if (operation && isUnary(operation)) return { before: "", operation, after: before }
  return { before, operation, after: operation ? formatOperand(right) : "" }
}

export const stateExpression = ({ operation, left, right }: CalculatorState) => toExpression(operation, left, right)

export const requestExpression = ({ operation, operands: [left, right = ""] }: CalculationRequest) =>
  toExpression(operation, left, right)

/** The symbol between the numbers. "15% of 80" is the one operation that needs a word. */
export const expressionSymbol = ({ operation, after }: Expression) =>
  operation === "percentage" && after ? "% of" : operation ? OPERATIONS[operation].symbol : ""

/** The number a one-line display shows: the answer, or the operand that the person types now. */
export function mainFigure(state: CalculatorState): string {
  if (state.answer !== null) return formatAnswer(state.answer)
  const entry = state[activeSide(state)] || state.left
  return entry === "" ? "0" : formatOperand(entry)
}

export const isWaitingForOperand = (state: CalculatorState) =>
  state.operation !== null && state.answer === null && state[activeSide(state)] === ""

/** The calculation in words, for screen readers: "345 times 1.08". */
export function spokenExpression({ operation, operands: [left, right] }: CalculationRequest): string {
  const a = spokenNumber(left)
  if (isUnary(operation)) return `${OPERATIONS[operation].phrase} ${a}`
  if (right === undefined) return `${a} percent`
  return `${a} ${OPERATIONS[operation].phrase} ${spokenNumber(right)}`
}

const spokenNumber = (text: string) => formatOperand(text).replace("−", "minus ")

/** What a screen reader hears when a calculation ends. */
export function announcement(state: CalculatorState): string {
  if (state.failure) return state.failure.message
  const last = state.history.at(-1)
  if (state.answer === null || !last || !("result" in last.outcome)) return ""
  return `${spokenExpression(last.request)} equals ${formatAnswer(last.outcome.result).replace("−", "minus ")}`
}
