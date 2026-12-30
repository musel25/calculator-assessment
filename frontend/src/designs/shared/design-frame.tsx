import { useMemo, type CSSProperties } from "react"
import { announcement } from "@/calculator/expression"
import type { CalculatorKey } from "@/calculator/state"
import type { Calculator } from "@/calculator/use-calculator"
import type { Design } from "../types"
import { CalculatorContext } from "./calculator-context"
import "./shared.css"

interface DesignFrameProps {
  design: Design
  palette: string
  calculator: Calculator
  heldKey?: CalculatorKey | null
  /** A picture of the design: it follows the calculator, but nobody can use it. */
  isPreview?: boolean
  style?: CSSProperties
}

/** Gives a design its calculator, its colors and its size. Each design lays itself out from the size of this frame. */
export function DesignFrame({ design, palette, calculator, heldKey = null, isPreview = false, style }: DesignFrameProps) {
  const surface = useMemo(() => ({ ...calculator, heldKey }), [calculator, heldKey])
  return (
    <CalculatorContext value={surface}>
      <div className="design-frame" data-design={design.id} data-palette={palette} inert={isPreview} style={style}>
        <design.Component palette={palette} />
        {!isPreview && (
          <p role="status" className="sr-only">
            {announcement(calculator.state)}
          </p>
        )}
      </div>
    </CalculatorContext>
  )
}
