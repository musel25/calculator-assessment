/** Every operation the calculator API supports, with the words and symbols the interface needs. */
export const OPERATIONS = {
  add: { symbol: "+", label: "Add", phrase: "plus", operands: 2 },
  subtract: { symbol: "−", label: "Subtract", phrase: "minus", operands: 2 },
  multiply: { symbol: "×", label: "Multiply", phrase: "times", operands: 2 },
  divide: { symbol: "÷", label: "Divide", phrase: "divided by", operands: 2 },
  power: { symbol: "^", label: "Power", phrase: "to the power of", operands: 2 },
  sqrt: { symbol: "√", label: "Square root", phrase: "square root of", operands: 1 },
  percentage: { symbol: "%", label: "Percent", phrase: "percent of", operands: 2 },
} as const

export type Operation = keyof typeof OPERATIONS

export const OPERATION_NAMES = Object.keys(OPERATIONS) as Operation[]

export const isUnary = (operation: Operation) => OPERATIONS[operation].operands === 1
