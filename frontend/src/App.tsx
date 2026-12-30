import type { CalculatorClient } from "./calculator/client"
import { createHttpClient } from "./calculator/http-client"
import { useCalculatorKeyboard } from "./calculator/keyboard"
import { useCalculator } from "./calculator/use-calculator"
import { Device } from "./device/device"

const defaultClient = createHttpClient()

export function App({ client = defaultClient }: { client?: CalculatorClient }) {
  const { state, press } = useCalculator(client)
  const heldKey = useCalculatorKeyboard(press)
  return <Device state={state} heldKey={heldKey} onPress={press} />
}
