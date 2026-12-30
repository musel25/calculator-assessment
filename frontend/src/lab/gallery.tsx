import type { CalculatorKey } from "@/calculator/state"
import type { Calculator } from "@/calculator/use-calculator"
import { DESIGNS } from "@/designs/registry"
import { DesignFrame } from "@/designs/shared/design-frame"
import { formatRoute } from "./route"

interface GalleryProps {
  calculator: Calculator
  heldKey: CalculatorKey | null
}

/** Every design in every palette, live. All of them follow the same calculator. */
export const Gallery = ({ calculator, heldKey }: GalleryProps) => (
  <main className="mx-auto max-w-7xl px-6 py-10">
    <h1 className="text-3xl font-semibold tracking-tight">Calculator designs</h1>
    <p className="mt-2 text-muted-foreground">
      Type on your keyboard: each picture calculates. Select a picture to use that design.
    </p>
    {DESIGNS.map((design) => (
      <section key={design.id} className="mt-14">
        <h2 className="text-xl font-semibold">{design.name}</h2>
        <p className="mt-1 max-w-prose text-muted-foreground">{design.idea}</p>
        <ul className="mt-5 flex flex-wrap gap-5">
          {design.palettes.map((palette) => (
            <li key={palette.id}>
              <a
                className="block rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-foreground"
                href={formatRoute({ view: "full", pick: { design: design.id, palette: palette.id }, sample: null })}
              >
                <div className="h-[390px] w-[180px] overflow-hidden rounded-xl">
                  <div className="h-[845px] w-[390px] origin-top-left scale-[0.4615]">
                    <DesignFrame
                      design={design}
                      palette={palette.id}
                      calculator={calculator}
                      heldKey={heldKey}
                      isPreview
                    />
                  </div>
                </div>
                <span className="mt-2 block text-sm font-medium">{palette.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </main>
)
