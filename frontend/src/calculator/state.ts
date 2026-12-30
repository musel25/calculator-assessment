import { FAILURES, type CalculationFailure, type CalculationRequest } from "./client"
import { completeEntry, countDigits, isCompleteNumber, MAX_ENTRY_DIGITS } from "./number"
import { isUnary, type Operation } from "./operations"

export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"

/** Everything a person can press, on screen or on a keyboard. */
export type CalculatorKey =
  | Digit
  | "decimal"
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "power"
  | "sqrt"
  | "percent"
  | "negate"
  | "backspace"
  | "clear"
  | "equals"

type Side = "left" | "right"

interface PendingCalculation {
  id: number
  request: CalculationRequest
  /** Where the result goes: the answer, or back into the second operand. */
  target: "answer" | "right"
  /** The operator that was pressed to continue from this result. */
  next?: Operation
}

export interface CalculatorState {
  left: string
  operation: Operation | null
  right: string
  answer: string | null
  failure: CalculationFailure | null
  pending: PendingCalculation | null
  /** Keys that a person pressed while a request was in flight. They replay when the answer arrives. */
  queued: CalculatorKey[]
  nextId: number
}

export type CalculatorAction =
  | { type: "press"; key: CalculatorKey }
  | { type: "resolved"; id: number; result: string }
  | { type: "rejected"; id: number; failure: CalculationFailure }

export const INITIAL_STATE: CalculatorState = {
  left: "",
  operation: null,
  right: "",
  answer: null,
  failure: null,
  pending: null,
  queued: [],
  nextId: 1,
}

/** The operand that the next digit changes. */
export const activeSide = (state: CalculatorState): Side =>
  state.operation && !isUnary(state.operation) ? "right" : "left"

export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case "press":
      // Only clear acts at once while the service works.
      return state.pending && action.key !== "clear"
        ? { ...state, queued: [...state.queued, action.key] }
        : press(state, action.key)
    case "resolved":
      return state.pending?.id === action.id ? resolve(state, action.result) : state
    case "rejected":
      return state.pending?.id === action.id ? { ...state, pending: null, queued: [], failure: action.failure } : state
  }
}

function press(state: CalculatorState, key: CalculatorKey): CalculatorState {
  switch (key) {
    case "clear":
      return { ...INITIAL_STATE, nextId: state.nextId }
    case "equals":
      return pressEquals(state)
    case "backspace":
      return pressBackspace(state)
    case "decimal":
      return pressDecimal(state)
    case "negate":
      return pressNegate(state)
    case "percent":
      return pressPercent(state)
    case "sqrt":
      return pressSquareRoot(state)
    case "add":
    case "subtract":
    case "multiply":
    case "divide":
    case "power":
      return pressOperator(state, key)
    default:
      return pressDigit(state, key)
  }
}

/** Gives the state that new input applies to: a finished answer starts over, and a failed operand is replaced. */
function forNewEntry(state: CalculatorState): CalculatorState {
  if (state.answer !== null) return { ...state, left: "", operation: null, right: "", answer: null }
  if (state.failure) return { ...state, [activeSide(state)]: "", failure: null }
  return state
}

function pressDigit(state: CalculatorState, digit: Digit): CalculatorState {
  const base = forNewEntry(state)
  const side = activeSide(base)
  const entry = base[side]
  if (countDigits(entry) >= MAX_ENTRY_DIGITS) return base
  const isLoneZero = entry === "0" || entry === "-0"
  return { ...base, [side]: isLoneZero ? entry.replace("0", digit) : entry + digit }
}

function pressDecimal(state: CalculatorState): CalculatorState {
  const base = forNewEntry(state)
  const side = activeSide(base)
  const entry = base[side]
  if (entry.includes(".")) return base
  return { ...base, [side]: entry === "" || entry === "-" ? `${entry}0.` : `${entry}.` }
}

function pressNegate(state: CalculatorState): CalculatorState {
  const base = fromAnswer(state)
  const side = activeSide(base)
  const entry = base[side]
  return { ...base, failure: null, [side]: entry.startsWith("-") ? entry.slice(1) : `-${entry}` }
}

function pressOperator(state: CalculatorState, operation: Operation): CalculatorState {
  const base = { ...fromAnswer(state), failure: null }
  if (base.left === "" || base.left === "-") {
    // A leading minus starts a negative number. Any other operator starts from zero.
    return operation === "subtract" ? { ...base, left: "-", operation: null } : { ...base, left: "0", operation }
  }
  const request = toRequest(base)
  if (request && !state.failure) return send(base, { request, target: "answer", next: operation })
  return { ...base, operation }
}

function pressSquareRoot(state: CalculatorState): CalculatorState {
  const base = { ...fromAnswer(state), failure: null }
  if (activeSide(base) === "right") {
    if (!isCompleteNumber(completeEntry(base.right))) return base
    return send(base, { request: { operation: "sqrt", operands: [completeEntry(base.right)] }, target: "right" })
  }
  const next: CalculatorState = { ...base, operation: "sqrt" }
  const request = toRequest(next)
  return request ? send(next, { request, target: "answer" }) : next
}

function pressPercent(state: CalculatorState): CalculatorState {
  const base = { ...fromAnswer(state), failure: null }
  if (activeSide(base) === "right") {
    const percent = completeEntry(base.right)
    if (!isCompleteNumber(percent)) return base
    // "200 + 10%" means 10% of 200. "200 × 10%" means 200 × 0.1.
    const isShareOfLeft = base.operation === "add" || base.operation === "subtract"
    const operands = isShareOfLeft ? [percent, completeEntry(base.left)] : [percent]
    return send(base, { request: { operation: "percentage", operands }, target: "right" })
  }
  const percent = completeEntry(base.left)
  if (!isCompleteNumber(percent)) return base
  return send(
    { ...base, operation: "percentage" },
    { request: { operation: "percentage", operands: [percent] }, target: "answer" }
  )
}

function pressEquals(state: CalculatorState): CalculatorState {
  if (state.answer !== null) {
    // A second equals repeats the last step on the answer: 5 + 3 = 8, = 11, = 14.
    if (!state.operation || isUnary(state.operation) || state.right === "") return state
    return pressEquals({ ...state, left: state.answer, answer: null })
  }
  if (!state.operation) return state
  const request = toRequest(state)
  if (!request) return { ...state, failure: FAILURES.INCOMPLETE }
  return send({ ...state, failure: null }, { request, target: "answer" })
}

function pressBackspace(state: CalculatorState): CalculatorState {
  if (state.answer !== null) return { ...state, answer: null }
  const base = { ...state, failure: null }
  const side = activeSide(base)
  if (base[side] !== "") return { ...base, [side]: removeLast(base[side]) }
  return { ...base, operation: null }
}

const removeLast = (entry: string) => (entry.includes("e") ? "" : entry.slice(0, -1))

/** Continues from a finished answer: the answer becomes the first operand. */
function fromAnswer(state: CalculatorState): CalculatorState {
  if (state.answer === null) return state
  return { ...state, left: state.answer, operation: null, right: "", answer: null }
}

function toRequest(state: CalculatorState): CalculationRequest | null {
  if (!state.operation) return null
  const operands = [state.left, state.right].slice(0, isUnary(state.operation) ? 1 : 2).map(completeEntry)
  return operands.every(isCompleteNumber) ? { operation: state.operation, operands } : null
}

function send(state: CalculatorState, pending: Omit<PendingCalculation, "id">): CalculatorState {
  return { ...state, pending: { ...pending, id: state.nextId }, nextId: state.nextId + 1 }
}

function resolve(state: CalculatorState, result: string): CalculatorState {
  const { target, next } = state.pending!
  const settled: CalculatorState = { ...state, pending: null, queued: [] }
  const answered: CalculatorState = next
    ? { ...settled, left: result, operation: next, right: "" }
    : { ...settled, [target]: result }
  return state.queued.reduce((current, key) => calculatorReducer(current, { type: "press", key }), answered)
}
