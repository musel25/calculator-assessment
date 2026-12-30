/** The operations of the calculator service, with the symbol for the display and the words for a screen reader. */
export const OPERATIONS = {
  add: { symbol: "+", words: "plus" },
  subtract: { symbol: "−", words: "minus" },
  multiply: { symbol: "×", words: "times" },
  divide: { symbol: "÷", words: "divided by" },
  power: { symbol: "^", words: "to the power of" },
  sqrt: { symbol: "√", words: "square root of" },
  percentage: { symbol: "%", words: "percent" },
} as const

export type Operation = keyof typeof OPERATIONS

/** True when the operation needs one number, as in √9 and 15%. */
export const isUnary = (operation: Operation) => operation === "sqrt" || operation === "percentage"
