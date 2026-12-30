import type { CalculatorKey, Digit } from "../calculator/state"

export type KeyKind = "digit" | "operator" | "function" | "equals"

export interface KeyInfo {
  name: CalculatorKey
  label: string
  kind: KeyKind
  /** The key on a physical keyboard, in the format that aria-keyshortcuts needs. */
  shortcut: string
}

const digit = (name: Digit): KeyInfo => ({ name, label: name, kind: "digit", shortcut: name })

/** All keys in tab order: first the functions, then the digits, the operators and equals. CSS places them. */
export const KEYS: KeyInfo[] = [
  { name: "sqrt", label: "Square root", kind: "function", shortcut: "R" },
  // The name of a key must contain the text that is printed on it. Voice control needs this.
  { name: "power", label: "Power, xy", kind: "function", shortcut: "^" },
  { name: "negate", label: "Change sign", kind: "function", shortcut: "N" },
  { name: "backspace", label: "Delete last digit", kind: "function", shortcut: "Backspace" },
  { name: "clear", label: "Clear", kind: "function", shortcut: "Escape" },
  { name: "percent", label: "Percent", kind: "function", shortcut: "%" },
  digit("7"),
  digit("8"),
  digit("9"),
  digit("4"),
  digit("5"),
  digit("6"),
  digit("1"),
  digit("2"),
  digit("3"),
  digit("0"),
  { name: "decimal", label: "Decimal point", kind: "digit", shortcut: "." },
  { name: "divide", label: "Divide", kind: "operator", shortcut: "/" },
  { name: "multiply", label: "Multiply", kind: "operator", shortcut: "*" },
  { name: "subtract", label: "Subtract", kind: "operator", shortcut: "-" },
  { name: "add", label: "Add", kind: "operator", shortcut: "+" },
  { name: "equals", label: "Equals", kind: "equals", shortcut: "Enter" },
]
