import { describe, expect, it } from "vitest"
import { parseCalculation } from "./parse"

const parts = (text: string) => {
  const parsed = parseCalculation(text)
  return parsed && [parsed.left, parsed.operation, parsed.right]
}

describe("typed calculations", () => {
  it.each([
    ["345 * 1.08", ["345", "multiply", "1.08"]],
    ["345x1.08", ["345", "multiply", "1.08"]],
    ["12 divided by 5", ["12", "divide", "5"]],
    ["12/5", ["12", "divide", "5"]],
    ["5 - -3", ["5", "subtract", "-3"]],
    ["-5-3", ["-5", "subtract", "3"]],
    ["2 ^ 10", ["2", "power", "10"]],
    ["2**10", ["2", "power", "10"]],
    ["1,250 plus 4", ["1250", "add", "4"]],
    ["15% of 80", ["15", "percentage", "80"]],
    ["15 percent", ["15", "percentage", ""]],
    ["sqrt 144", ["144", "sqrt", ""]],
    ["√(144)", ["144", "sqrt", ""]],
    ["The square root of 2", ["2", "sqrt", ""]],
    [".5 + .25", ["0.5", "add", "0.25"]],
  ])("reads %j", (text, expected) => expect(parts(text)).toEqual(expected))

  it.each([
    ["", ["", null, ""]],
    ["-", ["-", null, ""]],
    ["12.", ["12.", null, ""]],
    ["345 *", ["345", "multiply", ""]],
    ["345 * -", ["345", "multiply", "-"]],
    ["sqrt", ["", "sqrt", ""]],
  ])("reads the unfinished text %j", (text, expected) => expect(parts(text)).toEqual(expected))

  it.each(["twelve", "1.2.3", "5 + 3 + 2", "* 4", "sqrt -"])("does not read %j", (text) =>
    expect(parts(text)).toBeNull()
  )
})
