import { Fragment } from "react"
import { expressionSymbol, type Expression } from "@/calculator/expression"
import { RadicalIcon } from "./radical-icon"

/** One calculation in a line. CSS can style the numbers and the operator apart. */
export function ExpressionText({ expression }: { expression: Expression }) {
  const { before, operation, after } = expression
  if (operation === "sqrt") {
    return (
      <Fragment>
        <span className="sr-only">square root of </span>
        <span className="expression-operator" data-tight>
          <RadicalIcon />
        </span>
        {after}
      </Fragment>
    )
  }
  return (
    <Fragment>
      {before}
      {operation && (
        <span className="expression-operator" data-tight={operation === "percentage" || undefined}>
          {expressionSymbol(expression)}
        </span>
      )}
      {after}
    </Fragment>
  )
}
