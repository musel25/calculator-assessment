import { useCallback, useEffect, useMemo, useReducer } from "react"
import { toFailure, type CalculatorClient } from "./client"
import type { Operation } from "./operations"
import { calculatorReducer, INITIAL_STATE, type CalculatorKey, type CalculatorState, type Side } from "./state"

export interface Calculator {
  state: CalculatorState
  press: (key: CalculatorKey) => void
  setOperand: (side: Side, value: string) => void
  setOperation: (operation: Operation | null) => void
  recall: (value: string) => void
  clearHistory: () => void
  load: (state: CalculatorState) => void
}

/** Holds one calculation. The reducer decides what to send, and one effect sends it. */
export function useCalculator(client: CalculatorClient, initialState = INITIAL_STATE): Calculator {
  const [state, dispatch] = useReducer(calculatorReducer, initialState)
  const { pending } = state

  useEffect(() => {
    if (!pending) return
    const { id, request } = pending
    const controller = new AbortController()
    const startedAt = performance.now()
    const elapsed = () => Math.round(performance.now() - startedAt)
    client.calculate(request, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) dispatch({ type: "resolved", id, result, durationMs: elapsed() })
      },
      (error) => {
        if (!controller.signal.aborted) {
          dispatch({ type: "rejected", id, failure: toFailure(error), durationMs: elapsed() })
        }
      }
    )
    return () => controller.abort()
  }, [client, pending])

  const press = useCallback((key: CalculatorKey) => dispatch({ type: "press", key }), [])
  const setOperand = useCallback((side: Side, value: string) => dispatch({ type: "setOperand", side, value }), [])
  const setOperation = useCallback((operation: Operation | null) => dispatch({ type: "setOperation", operation }), [])
  const recall = useCallback((value: string) => dispatch({ type: "recall", value }), [])
  const clearHistory = useCallback(() => dispatch({ type: "clearHistory" }), [])
  const load = useCallback((next: CalculatorState) => dispatch({ type: "load", state: next }), [])

  return useMemo(
    () => ({ state, press, setOperand, setOperation, recall, clearHistory, load }),
    [state, press, setOperand, setOperation, recall, clearHistory, load]
  )
}
