import type { Operation } from "./operations"
import type { ExpressionEdit } from "./state"

/** The words and signs that people type for each operation. The longer ones come first, so "divided by" wins over "/". */
const SPELLINGS: [Operation, string][] = [
  ["add", String.raw`\+|plus|and`],
  ["subtract", String.raw`-|−|–|minus|less`],
  ["power", String.raw`\*\*|\^|to the power of`],
  ["multiply", String.raw`\*|×|·|x|times|multiplied by`],
  ["divide", String.raw`\/|÷|:|divided by|over`],
]

const NUMBER = String.raw`[-−]?(?:\d[\d,]*\.?\d*|\.\d+)`
const ROOT = new RegExp(String.raw`^(?:√|sqrt|(?:the )?square root(?: of)?|root(?: of)?)\s*\(?\s*(${NUMBER})?\s*\)?$`)
const PERCENTAGE = new RegExp(String.raw`^(${NUMBER})\s*(?:%|percent)\s*(?:of)?\s*(${NUMBER})?$`)
const BINARY = SPELLINGS.map(
  ([operation, spelling]) =>
    [operation, new RegExp(String.raw`^(${NUMBER})\s*(?:${spelling})\s*(${NUMBER}|[-−])?$`)] as const
)
const LONE_NUMBER = new RegExp(String.raw`^(${NUMBER}|[-−])?$`)

/** Reads one typed calculation, such as "345 * 1.08", "15% of 80" or "sqrt 144". Returns null when it is not one. */
export function parseCalculation(text: string): Required<ExpressionEdit> | null {
  const typed = text.trim().toLowerCase()

  const lone = typed.match(LONE_NUMBER)
  if (lone) return { left: toOperand(lone[1]), operation: null, right: "" }

  const root = typed.match(ROOT)
  if (root) return { left: toOperand(root[1]), operation: "sqrt", right: "" }

  const percentage = typed.match(PERCENTAGE)
  if (percentage) {
    return { left: toOperand(percentage[1]), operation: "percentage", right: toOperand(percentage[2]) }
  }

  for (const [operation, pattern] of BINARY) {
    const match = typed.match(pattern)
    if (match) return { left: toOperand(match[1]), operation, right: toOperand(match[2]) }
  }
  return null
}

function toOperand(typed = ""): string {
  const plain = typed.replaceAll(",", "").replace("−", "-")
  return plain.replace(/^(-?)\./, "$10.")
}
