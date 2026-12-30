import type { Operation } from "./operations"

/**
 * The contract between the interface and the calculator service.
 * Operands and results are decimal strings, so 0.1 + 0.2 stays exact on the wire.
 */
export interface CalculationRequest {
  operation: Operation
  operands: string[]
}

export type CalculationErrorCode =
  | "DIVISION_BY_ZERO"
  | "NEGATIVE_SQUARE_ROOT"
  | "UNDEFINED_POWER"
  | "OUT_OF_RANGE"
  | "INVALID_OPERAND"
  | "INCOMPLETE"
  | "UNAVAILABLE"

export interface CalculationFailure {
  code: CalculationErrorCode
  message: string
}

export class CalculationError extends Error {
  readonly code: CalculationErrorCode

  constructor({ code, message }: CalculationFailure) {
    super(message)
    this.name = "CalculationError"
    this.code = code
  }
}

export interface CalculatorClient {
  calculate(request: CalculationRequest, signal?: AbortSignal): Promise<string>
}

/** Each message names the problem and the next step. */
export const FAILURES = {
  DIVISION_BY_ZERO: {
    code: "DIVISION_BY_ZERO",
    message: "You cannot divide by zero. Change the second number.",
  },
  NEGATIVE_SQUARE_ROOT: {
    code: "NEGATIVE_SQUARE_ROOT",
    message: "A negative number has no real square root. Use zero or more.",
  },
  UNDEFINED_POWER: {
    code: "UNDEFINED_POWER",
    message: "This power has no real answer. Use a whole exponent.",
  },
  OUT_OF_RANGE: {
    code: "OUT_OF_RANGE",
    message: "The answer is too large or too small. Use other numbers.",
  },
  INVALID_OPERAND: {
    code: "INVALID_OPERAND",
    message: "That is not a number. Use digits and one decimal point.",
  },
  INCOMPLETE: {
    code: "INCOMPLETE",
    message: "A number is missing. Enter it, then press equals.",
  },
  UNAVAILABLE: {
    code: "UNAVAILABLE",
    message: "The calculator service did not answer. Press equals to try again.",
  },
} as const satisfies Record<CalculationErrorCode, CalculationFailure>

export function toFailure(error: unknown): CalculationFailure {
  if (error instanceof CalculationError) return { code: error.code, message: error.message }
  return FAILURES.UNAVAILABLE
}
