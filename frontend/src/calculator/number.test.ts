import { describe, expect, it } from "vitest"
import { formatAnswer, formatEntry, isCompleteNumber } from "./number"

describe("formatEntry", () => {
  it.each([
    ["", ""],
    ["7", "7"],
    ["1234", "1,234"],
    ["1234567.891", "1,234,567.891"],
    ["12.", "12."],
    ["0.50", "0.50"],
    ["-1234.5", "−1,234.5"],
    ["-", "−"],
    ["1.5e+21", "1.5e21"],
    ["1.5e-9", "1.5e−9"],
  ])("shows %j as %j", (text, shown) => {
    expect(formatEntry(text)).toBe(shown)
  })
})

describe("formatAnswer", () => {
  it.each([
    ["0", "0"],
    ["372.6", "372.6"],
    ["0.3", "0.3"],
    ["1234567.5", "1,234,567.5"],
    ["0.3333333333333333333333333333333333", "0.33333333333"],
    ["1000000000000000", "1e15"],
    ["0.00000012345", "1.2345e−7"],
    ["-42", "−42"],
    ["1e+40", "1e40"],
  ])("shows %s as %s", (value, shown) => {
    expect(formatAnswer(value)).toBe(shown)
  })

  it("rounds to the digits that a small display can hold", () => {
    expect(formatAnswer("2.718281828459045", 6)).toBe("2.71828")
    expect(formatAnswer("1234567", 6)).toBe("1.23457e6")
  })
})

describe("isCompleteNumber", () => {
  it.each(["0", "12", "-0.5", "1e+21"])("accepts %s", (text) => expect(isCompleteNumber(text)).toBe(true))
  it.each(["", "-", "3.", ".5", "1.2.3", "abc", "1,000"])("rejects %j", (text) =>
    expect(isCompleteNumber(text)).toBe(false)
  )
})
