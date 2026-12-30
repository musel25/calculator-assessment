import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { App } from "./App"
import type { CalculatorClient } from "./calculator/client"
import { createMockClient } from "./calculator/mock-client"

const instantClient = createMockClient({ latencyMs: 0 })
const silentClient: CalculatorClient = { calculate: () => new Promise(() => {}) }

const key = (name: string) => screen.getByRole("button", { name })
const status = () => screen.getByRole("status")

async function click(...names: string[]) {
  for (const name of names) await userEvent.click(key(name))
}

describe("the calculator", () => {
  it("calculates with the keys on the screen", async () => {
    render(<App client={instantClient} />)
    await click("3", "4", "5", "Multiply", "1", "Decimal point", "0", "8", "Equals")
    expect(await screen.findByText("372.6")).toBeInTheDocument()
    expect(screen.getByText("345 × 1.08 =")).toBeInTheDocument()
    expect(status()).toHaveTextContent("345 times 1.08 equals 372.6")
  })

  it("calculates with the keyboard and moves the same key on the screen", async () => {
    const user = userEvent.setup()
    render(<App client={instantClient} />)
    await user.keyboard("6*{7>}")
    expect(key("7")).toHaveAttribute("data-held")
    await user.keyboard("{/7}{Enter}")
    expect(key("7")).not.toHaveAttribute("data-held")
    expect(await screen.findByText("42")).toBeInTheDocument()
  })

  it("lets Enter calculate after a click, because a click does not take the focus", async () => {
    render(<App client={instantClient} />)
    await click("6", "Multiply", "7")
    await userEvent.keyboard("{Enter}")
    expect(await screen.findByText("42")).toBeInTheDocument()
  })

  it("keeps an operator half down until its second number starts", async () => {
    render(<App client={instantClient} />)
    await click("8", "Divide")
    expect(key("Divide")).toHaveAttribute("data-armed")
    await click("2")
    expect(key("Divide")).not.toHaveAttribute("data-armed")
  })

  it("explains a failure and accepts a correction", async () => {
    render(<App client={instantClient} />)
    await userEvent.keyboard("84/0=")
    await waitFor(() => expect(status()).toHaveTextContent("You cannot divide by zero. Change the second number."))
    await userEvent.keyboard("2=")
    expect(await screen.findByText("42")).toBeInTheDocument()
  })

  it("shows that the service is busy", async () => {
    render(<App client={silentClient} />)
    expect(screen.getByText("BUSY")).not.toHaveAttribute("data-on")
    await userEvent.keyboard("1+1=")
    expect(screen.getByText("BUSY")).toHaveAttribute("data-on")
  })

  it("gives every key a different name", () => {
    render(<App client={instantClient} />)
    const names = screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))
    expect(new Set(names).size).toBe(22)
  })
})
