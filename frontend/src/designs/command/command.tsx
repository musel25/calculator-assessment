import { useState } from "react"
import { Command as Cmdk } from "cmdk"
import { Check, Copy, CornerDownLeft, TriangleAlert } from "lucide-react"
import { requestExpression } from "@/calculator/expression"
import { formatAnswer } from "@/calculator/number"
import type { CalculatorKey, HistoryEntry } from "@/calculator/state"
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { CalcKey } from "../shared/calc-key"
import { useCalculatorSurface } from "../shared/calculator-context"
import { ExpressionText } from "../shared/expression-text"
import { Fit } from "../shared/fit"
import { KEY_INFO } from "../shared/key-info"
import { KeyGlyph } from "../shared/key-glyph"
import { Keypad } from "../shared/keypad"
import { TALL_KEYPAD } from "../shared/layouts"
import type { Design } from "../types"
import { useTypedText } from "./use-typed-text"
import "@fontsource-variable/hanken-grotesk"
import "./command.css"

const CONTINUE_WITH: CalculatorKey[] = ["add", "subtract", "multiply", "divide", "power", "sqrt", "percent"]

/** One line to type on. The rest of the panel reacts to it. */
function CommandDesign() {
  const { state, recall } = useCalculatorSurface()
  const { text, isReadable, change } = useTypedText()
  const earlier = state.history.slice(0, state.answer === null ? undefined : -1).reverse()

  return (
    <div className="command">
      <Command shouldFilter={false} loop label="Calculator" className="command-panel">
        <div className="command-line">
          <Cmdk.Input
            value={text}
            onValueChange={change}
            placeholder="Type 15% of 80"
            aria-invalid={!isReadable || state.failure !== null}
          />
        </div>
        <CommandList className="command-list">
          <CommandGroup>
            <MainItem isReadable={isReadable} />
          </CommandGroup>
          <div className="command-continue">
            {CONTINUE_WITH.map((name) => (
              <CalcKey key={name} name={name}>
                <span>
                  <KeyGlyph name={name} />
                </span>
                {KEY_INFO[name].label}
              </CalcKey>
            ))}
          </div>
          {earlier.length > 0 && (
            <CommandGroup heading="Earlier answers">
              {earlier.map((entry) => (
                <EarlierItem key={entry.id} entry={entry} onRecall={recall} />
              ))}
            </CommandGroup>
          )}
        </CommandList>
        <footer className="command-hints">
          <span>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> Choose
          </span>
          <span>
            <Kbd>Enter</Kbd> Run
          </span>
          <span>
            <Kbd>Esc</Kbd> Clear
          </span>
        </footer>
      </Command>
      <Keypad keys={TALL_KEYPAD} className="keypad-tall command-keys" />
    </div>
  )
}

/** The first row. It calculates, and then it holds the answer, so Enter always does the next useful thing. */
function MainItem({ isReadable }: { isReadable: boolean }) {
  const { state, press } = useCalculatorSurface()
  const [copied, setCopied] = useState<string | null>(null)
  const { answer, failure, pending } = state

  if (!isReadable) {
    return (
      <CommandItem value="main" className="command-main" data-problem>
        <TriangleAlert aria-hidden />
        <span>Type one calculation, such as 345 × 1.08 or 15% of 80.</span>
      </CommandItem>
    )
  }
  if (failure) {
    return (
      <CommandItem value="main" className="command-main" data-problem onSelect={() => press("equals")}>
        <TriangleAlert aria-hidden />
        <span>{failure.message}</span>
      </CommandItem>
    )
  }
  if (answer !== null) {
    const figure = formatAnswer(answer)
    const isCopied = copied === answer
    return (
      <CommandItem
        value="main"
        className="command-main"
        onSelect={() => navigator.clipboard.writeText(answer).then(() => setCopied(answer))}
      >
        <Fit text={figure} className="command-figure" />
        <span className="command-action">
          {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {isCopied ? "Copied" : "Copy"}
        </span>
      </CommandItem>
    )
  }
  return (
    <CommandItem value="main" className="command-main" onSelect={() => press("equals")}>
      <span className="command-figure" data-waiting={pending !== null || undefined}>
        {pending ? "Working" : "Calculate"}
      </span>
      <span className="command-action">
        <CornerDownLeft aria-hidden />
        Enter
      </span>
    </CommandItem>
  )
}

function EarlierItem({ entry, onRecall }: { entry: HistoryEntry; onRecall: (value: string) => void }) {
  const { id, request, outcome } = entry
  const isFailed = "failure" in outcome
  return (
    <CommandItem
      value={`earlier-${id}`}
      disabled={isFailed}
      className="command-earlier"
      onSelect={() => !isFailed && onRecall(outcome.result)}
    >
      <span>
        <ExpressionText expression={requestExpression(request)} />
      </span>
      <strong>{isFailed ? "No answer" : formatAnswer(outcome.result)}</strong>
    </CommandItem>
  )
}

export const command: Design = {
  id: "command",
  name: "Command",
  idea: "One line to type on, as in a command bar. It understands “15% of 80” and “12 divided by 5”.",
  bestFor: "People who never lift their hands from the keyboard.",
  risk: "On a computer it has no number keys on screen, so you must type.",
  reuses: ["shadcn/ui", "cmdk", "Lucide", "Hanken Grotesk"],
  palettes: [
    { id: "lilac", name: "Lilac", swatch: ["#b7a3ff", "#ffffff", "#4b22d0"] },
    { id: "signal", name: "Signal", swatch: ["#ff5b38", "#fff6f1", "#c22a0c"] },
    { id: "lagoon", name: "Lagoon", swatch: ["#0c8f8c", "#073d3f", "#ffcf4d"] },
    { id: "midnight", name: "Midnight", swatch: ["#1a2270", "#10164d", "#8fd3ff"] },
    { id: "lime", name: "Lime", swatch: ["#c3ec3c", "#18220a", "#c3ec3c"] },
  ],
  Component: CommandDesign,
}
