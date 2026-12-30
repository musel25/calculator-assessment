import { FAILURES, type CalculationRequest, type CalculatorClient } from "@/calculator/client"
import { createMockClient } from "@/calculator/mock-client"
import type { Operation } from "@/calculator/operations"
import { INITIAL_STATE, type CalculatorState, type HistoryEntry } from "@/calculator/state"

const done = (id: number, operation: Operation, operands: string[], result: string, durationMs: number): HistoryEntry => ({
  id,
  request: { operation, operands },
  outcome: { result },
  durationMs,
})

const HISTORY: HistoryEntry[] = [
  done(1, "multiply", ["1250", "4"], "5000", 182),
  done(2, "subtract", ["5000", "860"], "4140", 181),
  done(3, "divide", ["4140", "12"], "345", 184),
  done(4, "sqrt", ["144"], "12", 180),
  done(5, "percentage", ["15", "80"], "12", 183),
]

const BASE: CalculatorState = { ...INITIAL_STATE, history: HISTORY, nextId: 7 }

/** The lab client never answers this request, so the waiting state stays on screen long enough to look at. */
const HELD_REQUEST: CalculationRequest = { operation: "multiply", operands: ["345", "1.08"] }

const divisionByZero: CalculationRequest = { operation: "divide", operands: ["345", "0"] }

export const SAMPLES = {
  empty: { name: "Empty", state: INITIAL_STATE },
  typing: { name: "Typing", state: { ...BASE, left: "345", operation: "multiply", right: "1.0" } },
  waiting: {
    name: "Waiting",
    state: {
      ...BASE,
      left: "345",
      operation: "multiply",
      right: "1.08",
      pending: { id: 6, request: HELD_REQUEST, target: "answer" },
    },
  },
  answer: {
    name: "Answer",
    state: {
      ...BASE,
      left: "345",
      operation: "multiply",
      right: "1.08",
      answer: "372.6",
      history: [...HISTORY, done(6, "multiply", ["345", "1.08"], "372.6", 181)],
    },
  },
  error: {
    name: "Error",
    state: {
      ...BASE,
      left: "345",
      operation: "divide",
      right: "0",
      failure: FAILURES.DIVISION_BY_ZERO,
      history: [
        ...HISTORY,
        { id: 6, request: divisionByZero, outcome: { failure: FAILURES.DIVISION_BY_ZERO }, durationMs: 179 },
      ],
    },
  },
  long: {
    name: "Long number",
    state: {
      ...BASE,
      left: "987654321.123456",
      operation: "multiply",
      right: "-123456.789012345",
      answer: "-121932631125819.2",
      history: [
        ...HISTORY,
        done(6, "multiply", ["987654321.123456", "-123456.789012345"], "-121932631125819.2", 188),
      ],
    },
  },
} as const satisfies Record<string, { name: string; state: CalculatorState }>

export type SampleId = keyof typeof SAMPLES
export const SAMPLE_IDS = Object.keys(SAMPLES) as SampleId[]
export const isSampleId = (text: string | null): text is SampleId => text !== null && text in SAMPLES

export function createLabClient(): CalculatorClient {
  const mock = createMockClient()
  return {
    calculate: (request, signal) =>
      request === HELD_REQUEST ? new Promise(() => {}) : mock.calculate(request, signal),
  }
}
