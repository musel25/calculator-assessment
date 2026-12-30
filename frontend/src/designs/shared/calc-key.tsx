import type { ComponentProps, MouseEvent } from "react"
import type { CalculatorKey } from "@/calculator/state"
import { useCalculatorSurface } from "./calculator-context"
import { isArmed, KEY_INFO } from "./key-info"
import { KeyGlyph } from "./key-glyph"

/** A mouse press must not take the focus. If it did, Enter would press the last key again and not equals. */
const keepFocus = (event: MouseEvent) => event.preventDefault()

interface CalcKeyProps extends ComponentProps<"button"> {
  name: CalculatorKey
}

/** One calculator key without a look. CSS styles it with data-kind, data-held and data-armed. */
export function CalcKey({ name, children, ...props }: CalcKeyProps) {
  const { press, heldKey, state } = useCalculatorSurface()
  const { label, kind, shortcut } = KEY_INFO[name]
  return (
    <button
      type="button"
      data-key={name}
      data-kind={kind}
      data-held={heldKey === name || undefined}
      data-armed={isArmed(state, name) || undefined}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      onMouseDown={keepFocus}
      onClick={() => press(name)}
      {...props}
    >
      {children ?? <KeyGlyph name={name} />}
    </button>
  )
}
