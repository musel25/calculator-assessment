import { CalculationError, FAILURES, type CalculationErrorCode, type CalculatorClient } from "./client"

interface ErrorBody {
  error?: { code?: string; message?: string }
}

const TIMEOUT_MS = 10_000

/** Calls the calculator service on the same address as the page. */
export function createHttpClient(): CalculatorClient {
  return {
    async calculate(request, signal) {
      const response = await fetch("/api/v1/calculations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), ...(signal ? [signal] : [])]),
      })
      if (!response.ok) throw await toError(response)
      const { result } = (await response.json()) as { result: string }
      return result
    },
  }
}

async function toError(response: Response): Promise<CalculationError> {
  const body = (await response.json().catch(() => ({}))) as ErrorBody
  const code = body.error?.code
  // The interface owns the wording for failures it knows. It shows the service's own text for new ones.
  if (code && code in FAILURES) return new CalculationError(FAILURES[code as CalculationErrorCode])
  if (response.status < 500 && body.error?.message) {
    return new CalculationError({ code: "INVALID_OPERAND", message: body.error.message })
  }
  return new CalculationError(FAILURES.UNAVAILABLE)
}
