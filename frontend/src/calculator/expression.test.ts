import { describe, expect, it } from "vitest"
import { FAILURES } from "./client"
import {
  announcement,
  expressionSymbol,
  mainFigure,
  requestExpression,
  spokenExpression,
  stateExpression,
} from "./expression"
import { INITIAL_STATE, type CalculatorState } from "./state"

const state = (part: Partial<CalculatorState>): CalculatorState => ({ ...INITIAL_STATE, ...part })

describe("expressions", () => {
  it("splits a calculation around its operator", () => {
    const expression = requestExpression({ operation: "multiply", operands: ["1250", "4"] })
    expect(expression).toEqual({ before: "1,250", operation: "multiply", after: "4" })
    expect(expressionSymbol(expression)).toBe("×")
  })

  it("puts the root before its number", () => {
    expect(stateExpression(state({ operation: "sqrt", left: "144" }))).toEqual({
      before: "",
      operation: "sqrt",
      after: "144",
    })
  })

  it("reads a percentage with and without a base", () => {
    expect(expressionSymbol(requestExpression({ operation: "percentage", operands: ["15", "80"] }))).toBe("% of")
    expect(expressionSymbol(requestExpression({ operation: "percentage", operands: ["15"] }))).toBe("%")
  })

  it("rounds an operand that came from a long answer", () => {
    const third = "0.3333333333333333333333333333333333"
    expect(stateExpression(state({ left: third })).before).toBe("0.33333333333")
  })
})

describe("the main figure", () => {
  it("starts at zero", () => expect(mainFigure(INITIAL_STATE)).toBe("0"))
  it("shows the operand that is typed now", () =>
    expect(mainFigure(state({ left: "345", operation: "multiply", right: "1." }))).toBe("1."))
  it("keeps the first operand until the second starts", () =>
    expect(mainFigure(state({ left: "345", operation: "multiply" }))).toBe("345"))
  it("shows the answer when there is one", () =>
    expect(mainFigure(state({ left: "345", operation: "multiply", right: "1.08", answer: "372.6" }))).toBe("372.6"))
})

describe("words for screen readers", () => {
  it.each([
    [{ operation: "divide", operands: ["4140", "12"] }, "4,140 divided by 12"],
    [{ operation: "sqrt", operands: ["144"] }, "square root of 144"],
    [{ operation: "percentage", operands: ["15", "80"] }, "15 percent of 80"],
    [{ operation: "percentage", operands: ["15"] }, "15 percent"],
    [{ operation: "add", operands: ["-5", "3"] }, "minus 5 plus 3"],
  ] as const)("reads %j", (request, words) => {
    expect(spokenExpression({ operation: request.operation, operands: [...request.operands] })).toBe(words)
  })

  it("announces the answer, the failure, and nothing while the person types", () => {
    const request = { operation: "add" as const, operands: ["2", "3"] }
    const history = [{ id: 1, request, outcome: { result: "5" }, durationMs: 4 }]
    expect(announcement(state({ answer: "5", history }))).toBe("2 plus 3 equals 5")
    expect(announcement(state({ failure: FAILURES.DIVISION_BY_ZERO }))).toBe(FAILURES.DIVISION_BY_ZERO.message)
    expect(announcement(state({ left: "2", history }))).toBe("")
  })
})
