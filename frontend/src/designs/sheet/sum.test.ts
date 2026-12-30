import { describe, expect, it } from "vitest"
import { sumWidth, toSquares, toSum } from "./sum"

describe("a written sum", () => {
  it("puts the operator before the second number", () => {
    expect(toSum({ before: "345", operation: "multiply", after: "1.08" }, "372.6")).toEqual({
      rows: [
        { sign: "", number: "345" },
        { sign: "×", number: "1.08" },
      ],
      answer: "372.6",
    })
  })

  it("puts the decimal points of an addition in one column", () => {
    const { rows, answer } = toSum({ before: "12", operation: "add", after: "0.25" }, "12.25")
    expect(rows.map((row) => row.number)).toEqual(["12  ", "0.25"])
    expect(answer).toBe("12.25")
  })

  it("writes a percentage of a number as a multiplication", () => {
    expect(toSum({ before: "15", operation: "percentage", after: "80" }, "12").rows).toEqual([
      { sign: "", number: "80" },
      { sign: "×", number: "15%" },
    ])
  })

  it("raises the exponent of a power", () => {
    expect(toSum({ before: "2", operation: "power", after: "10" }, "1,024").rows).toEqual([
      { sign: "", number: "2", exponent: "10" },
    ])
  })
})

describe("squares", () => {
  it("gives each digit a square and lets a comma or point share one", () => {
    expect(toSquares("−1,250.5")).toEqual(["−", "1,", "2", "5", "0.", "5"])
  })

  it("counts the operator in the width", () => {
    expect(sumWidth(toSum({ before: "1,250", operation: "multiply", after: "4,000" }, "5"))).toBe(5)
  })
})
