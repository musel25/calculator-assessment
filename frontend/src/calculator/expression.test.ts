import { describe, expect, it } from "vitest"
import { FAILURES } from "./client"
import { announcement, expressionLine, mainFigure } from "./expression"
import { INITIAL_STATE, type CalculatorState } from "./state"

const state = (part: Partial<CalculatorState>): CalculatorState => ({ ...INITIAL_STATE, ...part })

describe("expressionLine", () => {
  it.each<[string, Partial<CalculatorState>]>([
    ["", { left: "345" }],
    ["345 ×", { left: "345", operation: "multiply" }],
    ["1,250 × −4", { left: "1250", operation: "multiply", right: "-4" }],
    ["345 × 1.08 =", { left: "345", operation: "multiply", right: "1.08", answer: "372.6" }],
    ["√144", { left: "144", operation: "sqrt" }],
    ["15% =", { left: "15", operation: "percentage", answer: "0.15" }],
  ])("shows %j", (line, part) => {
    expect(expressionLine(state(part))).toBe(line)
  })

  it("rounds an operand that came from a long answer", () => {
    const third = "0.3333333333333333333333333333333333"
    expect(expressionLine(state({ left: third, operation: "add" }))).toBe("0.33333333333 +")
  })
})

describe("mainFigure", () => {
  it.each<[string, string, Partial<CalculatorState>]>([
    ["starts at zero", "0", {}],
    ["shows the operand that is typed now", "1.", { left: "345", operation: "multiply", right: "1." }],
    ["keeps the first operand until the second starts", "345", { left: "345", operation: "multiply" }],
    [
      "shows the answer when there is one",
      "372.6",
      { left: "345", operation: "multiply", right: "1.08", answer: "372.6" },
    ],
  ])("%s", (_, figure, part) => {
    expect(mainFigure(state(part))).toBe(figure)
  })
})

describe("announcement", () => {
  it.each<[string, Partial<CalculatorState>]>([
    ["", {}],
    ["", { left: "2", operation: "add", right: "3" }],
    ["4,140 divided by", { left: "4140", operation: "divide" }],
    ["square root of", { operation: "sqrt" }],
    ["4,140 divided by 12 equals 345", { left: "4140", operation: "divide", right: "12", answer: "345" }],
    ["minus 5 plus 3 equals minus 2", { left: "-5", operation: "add", right: "3", answer: "-2" }],
    ["square root of 144 equals 12", { left: "144", operation: "sqrt", answer: "12" }],
    ["15 percent equals 0.15", { left: "15", operation: "percentage", answer: "0.15" }],
    [
      "2 to the power of 60 equals 1.152922 times 10 to the power of 18",
      { left: "2", operation: "power", right: "60", answer: "1152921504606846976" },
    ],
    [
      FAILURES.DIVISION_BY_ZERO.message,
      { left: "1", operation: "divide", right: "0", failure: FAILURES.DIVISION_BY_ZERO },
    ],
  ])("says %j", (words, part) => {
    expect(announcement(state(part))).toBe(words)
  })
})
