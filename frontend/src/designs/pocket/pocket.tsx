import type { CSSProperties } from "react"
import { mainFigure, stateExpression } from "@/calculator/expression"
import type { CalculatorKey, CalculatorState } from "@/calculator/state"
import { Case } from "@/components/synthkit/case"
import { Key, type KeyProps } from "@/components/synthkit/key"
import type { Color, Finish } from "@/lib/synthkit"
import { useCalculatorSurface } from "../shared/calculator-context"
import { ExpressionText } from "../shared/expression-text"
import { KEY_INFO, type KeyKind } from "../shared/key-info"
import { KeyGlyph } from "../shared/key-glyph"
import type { Design } from "../types"
import "./pocket.css"

/** Each palette is a different product: its own case, its own key shape and its own key colors. */
interface Model {
  body: Color
  finish: Finish
  profile: NonNullable<KeyProps["profile"]>
  keys: Record<KeyKind, Color>
}

const MODELS: Record<string, Model> = {
  marigold: {
    body: "carbon",
    finish: "matte",
    profile: "round",
    keys: { digit: "umber", operator: "gunmetal", function: "graphite", edit: "graphite", equals: "ochre" },
  },
  chalk: {
    body: "chalk",
    finish: "powder-coat",
    profile: "round",
    keys: { digit: "chalk", operator: "steel", function: "fog", edit: "fog", equals: "tangerine" },
  },
  cobalt: {
    body: "cobalt",
    finish: "matte",
    profile: "dish",
    keys: { digit: "chalk", operator: "sky", function: "navy", edit: "navy", equals: "tangerine" },
  },
  signal: {
    body: "signal",
    finish: "matte",
    profile: "flat",
    keys: { digit: "cream", operator: "carbon", function: "brick", edit: "brick", equals: "ochre" },
  },
  divisumma: {
    body: "ochre",
    finish: "matte",
    profile: "rubber",
    keys: { digit: "ochre", operator: "ochre", function: "ochre", edit: "ochre", equals: "ochre" },
  },
  fern: {
    body: "fern",
    finish: "powder-coat",
    profile: "sculpt",
    keys: { digit: "cream", operator: "putty", function: "fern", edit: "fern", equals: "tangerine" },
  },
}

/** Where a key sits: column and row, then width and height in cells. */
type Place = [key: CalculatorKey, column: number, row: number, width?: number, height?: number]

const TALL: Place[] = [
  ["sqrt", 1, 1], ["power", 2, 1], ["negate", 3, 1], ["backspace", 4, 1],
  ["clear", 1, 2, 2], ["percent", 3, 2], ["divide", 4, 2],
  ["7", 1, 3], ["8", 2, 3], ["9", 3, 3], ["multiply", 4, 3],
  ["4", 1, 4], ["5", 2, 4], ["6", 3, 4], ["subtract", 4, 4],
  ["1", 1, 5], ["2", 2, 5], ["3", 3, 5], ["add", 4, 5],
  ["0", 1, 6, 2], ["decimal", 3, 6], ["equals", 4, 6],
]

const WIDE: Place[] = [
  ["sqrt", 1, 1], ["7", 2, 1], ["8", 3, 1], ["9", 4, 1], ["divide", 5, 1], ["clear", 6, 1],
  ["power", 1, 2], ["4", 2, 2], ["5", 3, 2], ["6", 4, 2], ["multiply", 5, 2], ["backspace", 6, 2],
  ["percent", 1, 3], ["1", 2, 3], ["2", 3, 3], ["3", 4, 3], ["subtract", 5, 3], ["equals", 6, 3, 1, 2],
  ["negate", 1, 4], ["0", 2, 4, 2], ["decimal", 4, 4], ["add", 5, 4],
]

/** Rows that the display and the strip above it use, before the first row of keys. */
const HEAD_ROWS = 2.25

function Pocket({ palette }: { palette: string }) {
  const model = MODELS[palette] ?? MODELS.marigold
  return (
    <div className="pocket" data-shell={model.body}>
      <Device model={model} places={TALL} columns={4} className="pocket-tall" />
      <Device model={model} places={WIDE} columns={6} className="pocket-wide" />
    </div>
  )
}

interface DeviceProps {
  model: Model
  places: Place[]
  columns: number
  className: string
}

function Device({ model, places, columns, className }: DeviceProps) {
  const { state, press, heldKey } = useCalculatorSurface()
  const rows = HEAD_ROWS + Math.max(...places.map(([, , row, , height = 1]) => row + height - 1))
  return (
    <div className={`pocket-device ${className}`} style={{ "--columns": columns, "--rows": rows } as CSSProperties}>
      <Case cols={columns} rows={rows} color={model.body} finish={model.finish} bed="none">
        <div className="pocket-head" style={{ gridColumn: "1 / -1", gridRow: `1 / span ${HEAD_ROWS * 8}` }}>
          <div className="pocket-strip">
            <span className="pocket-solar" aria-hidden>
              <i /> <i /> <i /> <i />
            </span>
          </div>
          <Lcd state={state} />
        </div>
        {places.map(([name, column, row, width = 1, height = 1]) => {
          const { label, kind, shortcut } = KEY_INFO[name]
          return (
            <Key
              key={name}
              at={`${column},${row + HEAD_ROWS}`}
              span={`${width}x${height}`}
              profile={model.profile}
              legendAt="center"
              color={model.keys[kind]}
              legend={<KeyGlyph name={name} />}
              flush
              silent
              className="pocket-key"
              data-held={heldKey === name || undefined}
              aria-label={label}
              aria-keyshortcuts={shortcut}
              onMouseDown={(event) => event.preventDefault()}
              onPress={() => press(name)}
            />
          )
        })}
      </Case>
    </div>
  )
}

const LCD_DIGITS = 10

/** A reflective display: a dot-matrix line for the calculation, and seven-segment digits for the number. */
function Lcd({ state }: { state: CalculatorState }) {
  if (state.failure) {
    return (
      <div className="pocket-lcd" data-failed>
        <p className="pocket-message">{state.failure.message}</p>
      </div>
    )
  }
  const digits = mainFigure(state).replaceAll(",", "").replace("−", "-").toUpperCase()
  const cells = Math.max(LCD_DIGITS, digits.replaceAll(".", "").length)
  const isBusy = state.pending !== null
  return (
    <div className="pocket-lcd" style={{ "--cells": cells } as CSSProperties}>
      <p className="pocket-line">
        <span>
          <ExpressionText expression={stateExpression(state)} />
          {state.answer !== null && <span className="expression-operator">=</span>}
        </span>
        <span className="pocket-flag" data-on={isBusy || undefined} aria-hidden>
          BUSY
        </span>
      </p>
      <p className="pocket-digits">
        <span className="pocket-ghost" aria-hidden>
          {"8.".repeat(cells)}
        </span>
        <span>{digits}</span>
      </p>
    </div>
  )
}

export const pocket: Design = {
  id: "pocket",
  name: "Pocket",
  idea: "A real object. Keys travel, plastic catches the light, and the display is a true LCD.",
  bestFor: "People who want a calculator to feel like one.",
  risk: "The display holds one calculation, so earlier results are not visible.",
  reuses: ["SynthKit", "DSEG7", "Doto"],
  palettes: [
    { id: "marigold", name: "Marigold", swatch: ["#f3b21b", "#1c1c1e", "#de9a16"] },
    { id: "chalk", name: "Chalk", swatch: ["#c9c5bb", "#eceae5", "#fd8706"] },
    { id: "cobalt", name: "Cobalt", swatch: ["#f1c8c0", "#284bb6", "#fd8706"] },
    { id: "signal", name: "Signal", swatch: ["#f6c9d3", "#f74807", "#de9a16"] },
    { id: "divisumma", name: "Ochre", swatch: ["#1f5a5e", "#de9a16", "#de9a16"] },
    { id: "fern", name: "Fern", swatch: ["#e8d9b0", "#116e25", "#fd8706"] },
  ],
  Component: Pocket,
}
