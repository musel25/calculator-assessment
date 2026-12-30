import { describe, expect, it } from "vitest"
import { formatAnswer } from "../calculator/number"
import { toPlaces } from "./segments"

describe("toPlaces", () => {
  it("turns on the segments of each digit", () => {
    expect(toPlaces("108")).toEqual(["bc", "abcdef", "abcdefg"])
  })

  it("puts a point or a comma in the place of the digit before it", () => {
    expect(toPlaces("1,234.5")).toEqual(["bc.,", "abdeg", "abcdg", "bcfg.", "acdfg"])
  })

  it("keeps a point at the end while a person types", () => {
    expect(toPlaces("0.")).toEqual(["abcdef."])
  })

  it("shows the minus sign as the middle segment", () => {
    expect(toPlaces("−7")).toEqual(["g", "abc"])
  })

  it.each(["1e21", "-1.5e-9", "-123456789012", "0.000001", "99999999999.9"])(
    "has a shape for every character of the answer %s",
    (value) => {
      expect(toPlaces(formatAnswer(value))).not.toContain("")
    }
  )
})
