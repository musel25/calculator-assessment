import type { CalculatorKey } from "@/calculator/state"

/** Four columns and six rows, with the operators down the right side. "clear" and "0" are two columns wide. */
export const TALL_KEYPAD: CalculatorKey[] = [
  "sqrt", "power", "negate", "backspace",
  "clear", "percent", "divide",
  "7", "8", "9", "multiply",
  "4", "5", "6", "subtract",
  "1", "2", "3", "add",
  "0", "decimal", "equals",
]

/** Six columns and four rows. "0" is two columns wide and "equals" is two rows tall. */
export const WIDE_KEYPAD: CalculatorKey[] = [
  "sqrt", "7", "8", "9", "divide", "clear",
  "power", "4", "5", "6", "multiply", "backspace",
  "percent", "1", "2", "3", "subtract", "equals",
  "negate", "0", "decimal", "add",
]
