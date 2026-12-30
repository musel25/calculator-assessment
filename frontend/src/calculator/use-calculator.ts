import { useCallback, useEffect, useReducer } from "react"
import { toFailure, type CalculatorClient } from "./client"
import {
  calculatorReducer,
  INITIAL_STATE,
  type CalculatorAction,
  type CalculatorKey,
  type CalculatorState,
} from "./state"

export interface Calculator {
  state: CalculatorState
  press: (key: CalculatorKey) => void
}

/** Holds one calculation. The reducer decides what to send, and one effect sends it. */
export function useCalculator(client: CalculatorClient): Calculator {
  const [state, dispatch] = useReducer(calculatorReducer, INITIAL_STATE)
  const { pending } = state

  useEffect(() => {
    if (!pending) return
    const { id, request } = pending
    const controller = new AbortController()
    const settle = (action: CalculatorAction) => {
      if (!controller.signal.aborted) dispatch(action)
    }
    client.calculate(request, controller.signal).then(
      (result) => settle({ type: "resolved", id, result }),
      (error) => settle({ type: "rejected", id, failure: toFailure(error) })
    )
    return () => controller.abort()
  }, [client, pending])

  const press = useCallback((key: CalculatorKey) => dispatch({ type: "press", key }), [])
  return { state, press }
}
