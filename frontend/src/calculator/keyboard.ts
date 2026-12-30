import { useEffect, useState } from "react"
import type { CalculatorKey, Digit } from "./state"

const KEYS: Record<string, CalculatorKey> = {
  ".": "decimal",
  ",": "decimal",
  "+": "add",
  "-": "subtract",
  "*": "multiply",
  x: "multiply",
  "/": "divide",
  "^": "power",
  "%": "percent",
  r: "sqrt",
  n: "negate",
  "=": "equals",
  enter: "equals",
  backspace: "backspace",
  delete: "clear",
  escape: "clear",
}

export function keyFromEvent({ key }: Pick<KeyboardEvent, "key">): CalculatorKey | null {
  return /^[0-9]$/.test(key) ? (key as Digit) : (KEYS[key.toLowerCase()] ?? null)
}

/** Lets the whole page act as the keypad. Returns the key that is down now, so the screen can show it. */
export function useCalculatorKeyboard(press: (key: CalculatorKey) => void): CalculatorKey | null {
  const [heldKey, setHeldKey] = useState<CalculatorKey | null>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || activatesButton(event)) return
      const key = keyFromEvent(event)
      if (!key) return
      event.preventDefault()
      setHeldKey(key)
      if (!event.repeat || key === "backspace") press(key)
    }
    const release = () => setHeldKey(null)
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", release)
    window.addEventListener("blur", release)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", release)
      window.removeEventListener("blur", release)
    }
  }, [press])

  return heldKey
}

/** Enter on a focused button presses that button, as on every web page. */
const activatesButton = ({ key, target }: KeyboardEvent) => key === "Enter" && target instanceof HTMLButtonElement
