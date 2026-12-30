import type { ComponentProps, CSSProperties } from "react"

/** The width of a number, counted in digits. A comma or a point takes less than half a digit. */
const digitWidths = (text: string) =>
  Array.from(text).reduce((width, character) => width + (/[,. ]/.test(character) ? 0.42 : 1), 0)

interface FitProps extends ComponentProps<"span"> {
  text: string
}

/**
 * A number that gets smaller when it gets longer, so it stays on one line.
 * CSS sets --fit-width (the room), --fit-advance (the digit width in em) and --fit-max (the largest size).
 */
export function Fit({ text, className = "", style, children, ...props }: FitProps) {
  return (
    <span
      className={`fit ${className}`}
      style={{ ...style, "--fit-units": Math.max(digitWidths(text), 1) } as CSSProperties}
      {...props}
    >
      {children ?? text}
    </span>
  )
}
