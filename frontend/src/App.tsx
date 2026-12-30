import { useMemo } from "react"
import { useCalculatorKeyboard } from "./calculator/keyboard"
import { createHttpClient } from "./calculator/http-client"
import { createMockClient } from "./calculator/mock-client"
import { useCalculator } from "./calculator/use-calculator"
import { Device } from "./device/device"

const API_URL: string | undefined = import.meta.env.VITE_API_URL

/** Uses the calculator service when its address is set. Without one, the same contract runs in the browser. */
export function App() {
  const client = useMemo(() => (API_URL ? createHttpClient(API_URL) : createMockClient()), [])
  const calculator = useCalculator(client)
  const heldKey = useCalculatorKeyboard(calculator.press)
  return <Device calculator={calculator} heldKey={heldKey} />
}
