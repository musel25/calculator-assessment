import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { CalculatorClient } from "./client"
import { useCalculatorKeyboard } from "./keyboard"
import { createMockClient } from "./mock-client"
import { useCalculator } from "./use-calculator"

function Harness({ client }: { client: CalculatorClient }) {
  const { state, press } = useCalculator(client)
  const heldKey = useCalculatorKeyboard(press)
  return (
    <>
      <output>{state.answer ?? state.failure?.message ?? (state.pending ? "waiting" : state.left)}</output>
      <span data-testid="held">{heldKey}</span>
      <button onClick={() => press("7")}>seven</button>
      <input aria-label="note" />
    </>
  )
}

describe("useCalculator with a keyboard", () => {
  it("calculates what the user types", async () => {
    render(<Harness client={createMockClient({ latencyMs: 0 })} />)
    await userEvent.keyboard("6*7{Enter}")
    expect(await screen.findByText("42")).toBeInTheDocument()
  })

  it("shows the message when the service fails", async () => {
    const client = { calculate: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")) }
    render(<Harness client={client} />)
    await userEvent.keyboard("1+1=")
    expect(await screen.findByText(/did not answer/)).toBeInTheDocument()
  })

  it("cancels the request when the page goes away", async () => {
    let signal: AbortSignal | undefined
    const client: CalculatorClient = {
      calculate: (_request, given) => {
        signal = given
        return new Promise(() => {})
      },
    }
    const { unmount } = render(<Harness client={client} />)
    await userEvent.keyboard("1+1=")
    unmount()
    expect(signal?.aborted).toBe(true)
  })

  it("leaves text fields and focused buttons alone", async () => {
    render(<Harness client={createMockClient({ latencyMs: 0 })} />)
    await userEvent.type(screen.getByLabelText("note"), "12")
    expect(screen.getByRole("status")).toBeEmptyDOMElement()

    act(() => screen.getByText("seven").focus())
    await userEvent.keyboard("{Enter}")
    expect(screen.getByRole("status")).toHaveTextContent("7")
  })

  it("reports the key that is down, so the screen can show it", async () => {
    const user = userEvent.setup()
    render(<Harness client={createMockClient({ latencyMs: 0 })} />)
    await user.keyboard("{5>}")
    expect(screen.getByTestId("held")).toHaveTextContent("5")
    await user.keyboard("{/5}")
    expect(screen.getByTestId("held")).toBeEmptyDOMElement()
  })
})
