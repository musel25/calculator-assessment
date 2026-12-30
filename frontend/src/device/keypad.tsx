import type { MouseEvent } from "react"
import type { CalculatorKey, CalculatorState } from "../calculator/state"
import { Glyph } from "./glyph"
import { KEYS, type KeyInfo } from "./keys"
import "./keypad.css"

interface KeypadProps {
  state: CalculatorState
  /** The key that is down on the physical keyboard. The same key goes down on screen. */
  heldKey: CalculatorKey | null
  onPress: (key: CalculatorKey) => void
}

export const Keypad = ({ state, heldKey, onPress }: KeypadProps) => (
  <div className="keypad">
    {KEYS.map((key) => (
      <Key
        key={key.name}
        info={key}
        isHeld={heldKey === key.name}
        isArmed={isArmed(state, key.name)}
        onPress={onPress}
      />
    ))}
  </div>
)

interface KeyProps {
  info: KeyInfo
  isHeld: boolean
  isArmed: boolean
  onPress: (key: CalculatorKey) => void
}

/** The button is the hole in the case. The body moves in it, and the hole hides the lower end of the body. */
const Key = ({ info: { name, label, kind, shortcut }, isHeld, isArmed, onPress }: KeyProps) => (
  <button
    type="button"
    className="key"
    data-key={name}
    data-kind={kind}
    data-held={isHeld || undefined}
    data-armed={isArmed || undefined}
    aria-label={label}
    aria-keyshortcuts={shortcut}
    onMouseDown={keepFocus}
    onClick={() => onPress(name)}
  >
    <span className="key-hole">
      <span className="key-body">
        <span className="key-cap">
          <span className="key-dish" />
          <span className="key-legend">
            <Glyph name={name} />
          </span>
        </span>
      </span>
    </span>
  </button>
)

/** A mouse press must not take the focus. If it did, Enter would press the last key again and not equals. */
const keepFocus = (event: MouseEvent) => event.preventDefault()

/** True for the operator that waits for its second number. */
const isArmed = (state: CalculatorState, key: CalculatorKey) =>
  state.operation === key && state.right === "" && state.answer === null
