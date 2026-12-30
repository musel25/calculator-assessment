import { createContext, use } from "react"
import type { CalculatorKey } from "@/calculator/state"
import type { Calculator } from "@/calculator/use-calculator"

export interface CalculatorSurface extends Calculator {
  /** The key that is down on the physical keyboard, so the key on screen can go down with it. */
  heldKey: CalculatorKey | null
}

export const CalculatorContext = createContext<CalculatorSurface | null>(null)

export function useCalculatorSurface(): CalculatorSurface {
  const surface = use(CalculatorContext)
  if (!surface) throw new Error("A design must be inside a DesignFrame.")
  return surface
}
