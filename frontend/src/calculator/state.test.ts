import { describe, expect, it } from "vitest"
import { toFailure } from "./client"
import { evaluate } from "./mock-client"
import {
  calculatorReducer,
  INITIAL_STATE,
  type CalculatorKey,
  type CalculatorState,
  type ExpressionEdit,
} from "./state"

const WORDS: Record<string, CalculatorKey> = {
  "+": "add",
  "-": "subtract",
  "*": "multiply",
  "/": "divide",
  "^": "power",
  "%": "percent",
  ".": "decimal",
  "=": "equals",
  r: "sqrt",
  n: "negate",
  "<": "backspace",
  C: "clear",
}

const press = (state: CalculatorState, key: string) =>
  calculatorReducer(state, { type: "press", key: WORDS[key] ?? (key as CalculatorKey) })

/** Answers the request that is in flight, as the service would. */
function settle(state: CalculatorState): CalculatorState {
  if (!state.pending) return state
  const { id, request } = state.pending
  try {
    return settle(calculatorReducer(state, { type: "resolved", id, result: evaluate(request), durationMs: 1 }))
  } catch (error) {
    return calculatorReducer(state, { type: "rejected", id, failure: toFailure(error), durationMs: 1 })
  }
}

/** Presses each key and waits for the service after every one. */
const run = (keys: string, from = INITIAL_STATE) => [...keys].reduce((state, key) => settle(press(state, key)), from)

/** Presses every key before the service answers, as a fast typist does. */
const runFast = (keys: string) => settle([...keys].reduce(press, INITIAL_STATE))

const view = ({ left, operation, right, answer, failure }: CalculatorState) => ({
  left,
  operation,
  right,
  answer,
  failure: failure?.code ?? null,
})

describe("basic operations", () => {
  it.each([
    ["12+30=", "42"],
    ["12-30=", "-18"],
    ["6*7=", "42"],
    ["84/12=", "7"],
    ["2^10=", "1024"],
    [".1+.2=", "0.3"],
    ["1/3=", "0.3333333333333333333333333333333333"],
  ])("%s answers %s", (keys, answer) => {
    expect(run(keys).answer).toBe(answer)
  })

  it("keeps the expression next to the answer", () => {
    expect(view(run("84/12="))).toEqual({ left: "84", operation: "divide", right: "12", answer: "7", failure: null })
  })
})

describe("entry", () => {
  it("accepts one decimal point and drops leading zeros", () => {
    expect(run("007.5.5").left).toBe("7.55")
    expect(run(".5").left).toBe("0.5")
  })

  it("stops at 15 digits", () => {
    expect(run("12345678901234567").left).toBe("123456789012345")
  })

  it("changes the sign of the active number", () => {
    expect(run("5n").left).toBe("-5")
    expect(run("5nn").left).toBe("5")
    expect(run("8*2n=").answer).toBe("-16")
  })

  it("starts a negative number with minus", () => {
    expect(run("-5+2=").answer).toBe("-3")
  })

  it("replaces the operator when the second number is empty", () => {
    expect(run("8+*").operation).toBe("multiply")
  })

  it("deletes one step at a time: digit, operator, digit", () => {
    expect(view(run("12+3<"))).toMatchObject({ left: "12", operation: "add", right: "" })
    expect(view(run("12+3<<"))).toMatchObject({ left: "12", operation: null })
    expect(view(run("12+3<<<"))).toMatchObject({ left: "1", operation: null })
  })

  it("clears the calculation and keeps the history", () => {
    const state = run("2+2=C")
    expect(view(state)).toEqual({ left: "", operation: null, right: "", answer: null, failure: null })
    expect(state.history).toHaveLength(1)
  })
})

describe("after an answer", () => {
  it("starts a new calculation when a digit follows", () => {
    expect(view(run("2+2=9"))).toMatchObject({ left: "9", operation: null, right: "", answer: null })
  })

  it("continues from the answer when an operator follows", () => {
    expect(run("2+2=*10=").answer).toBe("40")
  })

  it("repeats the last step when equals follows", () => {
    expect(run("5+3===").answer).toBe("14")
  })

  it("returns to editing when backspace follows", () => {
    expect(view(run("2+22=<<="))).toMatchObject({ right: "2", answer: "4" })
  })
})

describe("chained operations", () => {
  it("runs from left to right", () => {
    expect(run("2+3*4=").answer).toBe("20")
  })

  it("replays input that arrives before the service answers", () => {
    expect(runFast("2+3*4=").answer).toBe("20")
    expect(runFast("100/4-5=").answer).toBe("20")
  })

  it("cancels the request when the user clears", () => {
    const state = [..."2+2=C"].reduce(press, INITIAL_STATE)
    expect(state.pending).toBeNull()
    const late = calculatorReducer(state, { type: "resolved", id: 1, result: "4", durationMs: 1 })
    expect(late.answer).toBeNull()
  })
})

describe("square root and percent", () => {
  it("takes the root before or after the number", () => {
    expect(run("144r").answer).toBe("12")
    expect(run("r144=").answer).toBe("12")
  })

  it("takes the root of the second number only", () => {
    expect(view(run("10+16r"))).toMatchObject({ left: "10", operation: "add", right: "4", answer: null })
  })

  it("reads a percent alone, as a factor, and as a share of the first number", () => {
    expect(run("15%").answer).toBe("0.15")
    expect(run("200*10%=").answer).toBe("20")
    expect(run("200+10%=").answer).toBe("220")
  })
})

describe("failures", () => {
  it("explains division by zero and keeps the input", () => {
    expect(view(run("84/0="))).toEqual({
      left: "84",
      operation: "divide",
      right: "0",
      answer: null,
      failure: "DIVISION_BY_ZERO",
    })
  })

  it("replaces the failed number with the next digit", () => {
    expect(run("84/0=2=").answer).toBe("42")
  })

  it("rejects the root of a negative number", () => {
    expect(run("9nr").failure?.code).toBe("NEGATIVE_SQUARE_ROOT")
  })

  it("asks for a missing number", () => {
    expect(run("5+=").failure?.code).toBe("INCOMPLETE")
  })

  it("records failures in the history", () => {
    expect(run("1/0=").history[0].outcome).toHaveProperty("failure.code", "DIVISION_BY_ZERO")
  })

  it("lets equals retry after the service was unavailable", () => {
    const sent = [..."2+2="].reduce(press, INITIAL_STATE)
    const failed = calculatorReducer(sent, {
      type: "rejected",
      id: sent.pending!.id,
      failure: toFailure(new TypeError("Failed to fetch")),
      durationMs: 1,
    })
    expect(failed.failure?.code).toBe("UNAVAILABLE")
    expect(settle(press(failed, "=")).answer).toBe("4")
  })
})

describe("form input", () => {
  it("changes one part at a time and calculates the result", () => {
    const edits: ExpressionEdit[] = [{ left: "15" }, { operation: "percentage" }, { right: "80" }]
    const state = edits.reduce<CalculatorState>(
      (current, change) => calculatorReducer(current, { type: "edit", change }),
      INITIAL_STATE
    )
    expect(settle(press(state, "=")).answer).toBe("12")
  })

  it("removes the old answer when a part changes", () => {
    const edited = calculatorReducer(run("2+3="), { type: "edit", change: { right: "4" } })
    expect(edited).toMatchObject({ left: "2", operation: "add", right: "4", answer: null })
  })

  it("puts an earlier answer into the number that is waiting", () => {
    const waiting = run("10+")
    expect(calculatorReducer(waiting, { type: "recall", value: "7" }).right).toBe("7")
    expect(calculatorReducer(run("2+2="), { type: "recall", value: "7" }).left).toBe("7")
  })
})
