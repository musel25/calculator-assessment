import type { Expression } from "@/calculator/expression"
import { OPERATIONS } from "@/calculator/operations"

/** One written sum: the rows above the line, and the answer below it. */
export interface Sum {
  rows: SumRow[]
  answer: string
}

export interface SumRow {
  sign: string
  number: string
  /** A small number at the top right of the row. */
  exponent?: string
}

/** Sets a calculation out in columns, as schools teach it. */
export function toSum({ before, operation, after }: Expression, answer: string): Sum {
  switch (operation) {
    case null:
      return { rows: [{ sign: "", number: before }], answer }
    case "sqrt":
      return { rows: [{ sign: "√", number: after }], answer }
    case "power":
      return { rows: [{ sign: "", number: before, exponent: after }], answer }
    case "percentage":
      return after
        ? { rows: [{ sign: "", number: after }, { sign: "×", number: `${before}%` }], answer }
        : { rows: [{ sign: "", number: `${before}%` }], answer }
    default: {
      const rows = [
        { sign: "", number: before },
        { sign: OPERATIONS[operation].symbol, number: after },
      ]
      // Only a sum or a difference needs its decimal points in one column.
      return operation === "add" || operation === "subtract" ? alignPoints({ rows, answer }) : { rows, answer }
    }
  }
}

/** Adds empty squares after the shorter fractions, so all decimal points are in one column. */
function alignPoints({ rows, answer }: Sum): Sum {
  const texts = [...rows.map((row) => row.number), answer]
  const places = Math.max(...texts.map(fractionDigits))
  const pad = (text: string) => (text === "" ? text : text + " ".repeat(places - fractionDigits(text)))
  return { rows: rows.map((row) => ({ ...row, number: pad(row.number) })), answer: pad(answer) }
}

const fractionDigits = (text: string) => (text.split(".")[1] ?? "").length

/** Splits a number into squares. A comma or a point shares the square of the digit before it. */
export const toSquares = (text: string) => text.match(/.[.,]?/gu) ?? []

/** The number of squares in the widest row. */
export const sumWidth = ({ rows, answer }: Sum) =>
  Math.max(
    toSquares(answer).length,
    ...rows.map(
      (row) => toSquares(row.number).length + (row.sign ? 1 : 0) + Math.ceil(toSquares(row.exponent ?? "").length / 2)
    )
  )
