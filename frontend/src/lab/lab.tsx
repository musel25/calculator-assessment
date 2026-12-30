import { useEffect, useMemo } from "react"
import { useCalculatorKeyboard } from "@/calculator/keyboard"
import { useCalculator } from "@/calculator/use-calculator"
import { findDesign, findPalette } from "@/designs/registry"
import { DesignFrame } from "@/designs/shared/design-frame"
import { Gallery } from "./gallery"
import { createLabClient, isSampleId, SAMPLES } from "./samples"
import { useRoute } from "./use-route"

/** One calculator drives every design on the page, so each design shows the same calculation. */
export function Lab() {
  const route = useRoute()
  const client = useMemo(() => createLabClient(), [])
  const sample = route.view === "full" && isSampleId(route.sample) ? route.sample : "answer"
  const calculator = useCalculator(client, SAMPLES[sample].state)
  const heldKey = useCalculatorKeyboard(calculator.press)
  const { load } = calculator

  useEffect(() => load(SAMPLES[sample].state), [load, sample])

  if (route.view === "full") {
    const design = findDesign(route.pick.design)
    return (
      <main className="h-dvh w-full">
        <h1 className="sr-only">{design.name} calculator</h1>
        <DesignFrame
          design={design}
          palette={findPalette(design, route.pick.palette).id}
          calculator={calculator}
          heldKey={heldKey}
        />
      </main>
    )
  }
  return <Gallery calculator={calculator} heldKey={heldKey} />
}
