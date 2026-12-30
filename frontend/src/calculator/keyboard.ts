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
  Enter: "equals",
  Backspace: "backspace",
  Delete: "clear",
  Escape: "clear",
}

export function keyFromEvent(event: Pick<KeyboardEvent, "key">): CalculatorKey | null {
  if (/^[0-9]$/.test(event.key)) return event.key as Digit
  return KEYS[event.key] ?? KEYS[event.key.toLowerCase()] ?? null
}

/** Lets the whole page act as the keypad. Returns the key that is down now, so the screen can show it. */
export function useCalculatorKeyboard(press: (key: CalculatorKey) => void, enabled = true): CalculatorKey | null {
  const [heldKey, setHeldKey] = useState<CalculatorKey | null>(null)

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return
      if (ownsTheKey(event)) return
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
  }, [press, enabled])

  return heldKey
}

/** Text fields keep every key. A focused control keeps Enter and Space, which activate it. */
function ownsTheKey(event: KeyboardEvent): boolean {
  const target = event.target
  if (!(target instanceof HTMLElement)) return false
  if (target.closest("input, textarea, select, [contenteditable=true], [role=listbox], [role=menu], [role=slider]")) return true
  const isActivation = event.key === "Enter" || event.key === " "
  return isActivation && target.closest("button, a, [role=button], [role=option]") !== null
}
