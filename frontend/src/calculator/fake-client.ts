import Decimal from "decimal.js"
import { CalculationError, FAILURES, type CalculationRequest, type CalculatorClient } from "./client"
import { isCompleteNumber } from "./number"

/** Stands in for the Go service in the unit tests. It follows the same contract and the same failure codes. */
const Precise = Decimal.clone({ precision: 34, toExpNeg: -30, toExpPos: 30 })
const LARGEST_EXPONENT = 300

export function createFakeClient({ latencyMs = 0 } = {}): CalculatorClient {
  return {
    async calculate(request, signal) {
      await wait(latencyMs, signal)
      return evaluate(request)
    },
  }
}

export function evaluate({ operation, operands }: CalculationRequest): string {
  if (!operands.every(isCompleteNumber)) throw new CalculationError(FAILURES.INVALID_OPERAND)
  const [a, b] = operands.map((operand) => new Precise(operand))
  const result = compute()
  if (!result.isFinite() || result.e > LARGEST_EXPONENT) throw new CalculationError(FAILURES.OUT_OF_RANGE)
  return result.toString()

  function compute(): Decimal {
    switch (operation) {
      case "add":
        return a.plus(b)
      case "subtract":
        return a.minus(b)
      case "multiply":
        return a.times(b)
      case "divide":
        if (b.isZero()) throw new CalculationError(FAILURES.DIVISION_BY_ZERO)
        return a.div(b)
      case "power":
        if (a.isZero() && b.isNegative() && !b.isZero()) throw new CalculationError(FAILURES.DIVISION_BY_ZERO)
        if (a.isNegative() && !b.isInteger()) throw new CalculationError(FAILURES.UNDEFINED_POWER)
        return a.pow(b)
      case "sqrt":
        if (a.isNegative() && !a.isZero()) throw new CalculationError(FAILURES.NEGATIVE_SQUARE_ROOT)
        return a.sqrt()
      case "percentage":
        return a.div(100).times(b ?? 1)
    }
  }
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((done, cancel) => {
    const timer = setTimeout(done, ms)
    signal?.addEventListener("abort", () => {
      clearTimeout(timer)
      cancel(signal.reason)
    })
  })
}
