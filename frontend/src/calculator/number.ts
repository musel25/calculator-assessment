/** Digits a person can type into one operand. A double keeps 15 exactly. */
export const MAX_ENTRY_DIGITS = 15

const COMPLETE_NUMBER = /^-?\d+(\.\d+)?(e[+-]?\d+)?$/i

const MINUS = "−"

/** True when the text is a whole number that the service can accept ("12", "-0.5"), not a partial one ("-", "3."). */
export const isCompleteNumber = (text: string) => COMPLETE_NUMBER.test(text)

/** Closes a partial entry before it is sent: "3." becomes "3". */
export const completeEntry = (text: string) => (text.endsWith(".") ? text.slice(0, -1) : text)

export const countDigits = (text: string) => text.replace(/\D/g, "").length

/** Groups the integer part and keeps the decimals exactly as typed: "-1234.50" becomes "−1,234.50". */
export function formatEntry(text: string): string {
  const [mantissa, exponent] = text.toLowerCase().split("e")
  const negative = mantissa.startsWith("-")
  const [integer, fraction] = (negative ? mantissa.slice(1) : mantissa).split(".")
  const grouped = integer.replace(/\B(?=(\d{3})+$)/g, ",")
  const decimals = fraction === undefined ? "" : `.${fraction}`
  const power = exponent === undefined ? "" : `e${exponent.replace("+", "").replace("-", MINUS)}`
  return `${negative ? MINUS : ""}${grouped}${decimals}${power}`
}

/** Rounds an answer to the digits a display can hold, and switches to an exponent outside the readable range. */
export function formatAnswer(value: string, maxDigits = 12): string {
  const number = Number(value)
  if (!Number.isFinite(number)) return value
  if (number === 0) return "0"
  const magnitude = Math.abs(number)
  if (magnitude >= 10 ** maxDigits || magnitude < 1e-6) {
    const [mantissa, exponent] = number.toExponential(Math.min(6, maxDigits - 1)).split("e")
    return formatEntry(`${trimZeros(mantissa)}e${exponent}`)
  }
  return formatEntry(trimZeros(toPlainDecimal(number, maxDigits)))
}

function toPlainDecimal(number: number, maxDigits: number): string {
  const integerDigits = Math.max(1, Math.floor(Math.log10(Math.abs(number))) + 1)
  return number.toFixed(Math.max(0, maxDigits - integerDigits))
}

const trimZeros = (text: string) => (text.includes(".") ? text.replace(/\.?0+$/, "") : text)
