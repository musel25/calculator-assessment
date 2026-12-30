import type { CalculatorClient } from "./calculator/client"
import { createHttpClient } from "./calculator/http-client"
import { useCalculatorKeyboard } from "./calculator/keyboard"
import { createMockClient } from "./calculator/mock-client"
import { useCalculator } from "./calculator/use-calculator"
import { Device } from "./device/device"

const API_URL: string | undefined = import.meta.env.VITE_API_URL

/** Without the address of the calculator service, the same contract runs in the browser. */
const defaultClient = API_URL ? createHttpClient(API_URL) : createMockClient()

export function App({ client = defaultClient }: { client?: CalculatorClient }) {
  const { state, press } = useCalculator(client)
  const heldKey = useCalculatorKeyboard(press)
  return <Device state={state} heldKey={heldKey} onPress={press} />
}
