import { useRef } from "react"
import { announcement } from "../calculator/expression"
import type { CalculatorKey, CalculatorState } from "../calculator/state"
import { Display } from "./display"
import { Keypad } from "./keypad"
import { useLight } from "./use-light"
import "./device.css"

interface DeviceProps {
  state: CalculatorState
  /** The key that is down on the physical keyboard. */
  heldKey: CalculatorKey | null
  onPress: (key: CalculatorKey) => void
}

/** The calculator as an object on a table, seen from slightly in front, with the light at the top left. */
export function Device({ state, heldKey, onPress }: DeviceProps) {
  const scene = useRef<HTMLElement>(null)
  useLight(scene)
  return (
    <main ref={scene} className="scene">
      <h1 className="sr-only">Calculator</h1>
      <div className="device">
        <div className="device-shadow" aria-hidden />
        <div className="device-wall" aria-hidden />
        <div className="device-face">
          <Display state={state} />
          <Keypad state={state} heldKey={heldKey} onPress={onPress} />
          <div className="device-light" aria-hidden />
        </div>
      </div>
      <p role="status" className="sr-only">
        {announcement(state)}
      </p>
    </main>
  )
}
