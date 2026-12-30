import type { CalculatorKey, CalculatorState, Digit } from "@/calculator/state"

export type KeyKind = "digit" | "operator" | "function" | "edit" | "equals"

interface KeyInfo {
  label: string
  kind: KeyKind
  /** The key on a physical keyboard, in the format that aria-keyshortcuts needs. */
  shortcut: string
}

const digits = Object.fromEntries(
  Array.from("0123456789", (digit) => [digit, { label: digit, kind: "digit", shortcut: digit }])
) as Record<Digit, KeyInfo>

export const KEY_INFO: Record<CalculatorKey, KeyInfo> = {
  ...digits,
  decimal: { label: "Decimal point", kind: "digit", shortcut: "." },
  add: { label: "Add", kind: "operator", shortcut: "+" },
  subtract: { label: "Subtract", kind: "operator", shortcut: "-" },
  multiply: { label: "Multiply", kind: "operator", shortcut: "*" },
  divide: { label: "Divide", kind: "operator", shortcut: "/" },
  power: { label: "Power", kind: "function", shortcut: "^" },
  sqrt: { label: "Square root", kind: "function", shortcut: "R" },
  percent: { label: "Percent", kind: "function", shortcut: "%" },
  negate: { label: "Change sign", kind: "function", shortcut: "N" },
  backspace: { label: "Delete last digit", kind: "edit", shortcut: "Backspace" },
  clear: { label: "Clear", kind: "edit", shortcut: "Escape" },
  equals: { label: "Equals", kind: "equals", shortcut: "Enter" },
}

/** True for the operator that waits for its second number. */
export const isArmed = (state: CalculatorState, key: CalculatorKey) =>
  state.operation === key && state.right === "" && state.answer === null
