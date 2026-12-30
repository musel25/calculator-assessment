import type { CalculatorKey } from "@/calculator/state"
import { CalcKey } from "./calc-key"

interface KeypadProps {
  keys: CalculatorKey[]
  className?: string
}

export const Keypad = ({ keys, className = "" }: KeypadProps) => (
  <div className={`keypad ${className}`}>
    {keys.map((name) => (
      <CalcKey key={name} name={name} />
    ))}
  </div>
)
