import { afterEach, describe, expect, it, vi } from "vitest"
import { createHttpClient } from "./http-client"
import { createFakeClient } from "./fake-client"

const respond = (status: number, body: unknown) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status }))
  )

afterEach(() => vi.unstubAllGlobals())

describe("createHttpClient", () => {
  const client = createHttpClient()
  const request = { operation: "divide", operands: ["84", "12"] } as const

  it("posts the operation and returns the result", async () => {
    respond(200, { result: "7" })
    await expect(client.calculate({ ...request, operands: [...request.operands] })).resolves.toBe("7")
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/calculations",
      expect.objectContaining({ method: "POST", body: '{"operation":"divide","operands":["84","12"]}' })
    )
  })

  it("explains a failure code that it knows", async () => {
    respond(422, { error: { code: "DIVISION_BY_ZERO", message: "division by zero" } })
    await expect(client.calculate({ operation: "divide", operands: ["1", "0"] })).rejects.toMatchObject({
      code: "DIVISION_BY_ZERO",
      message: "You cannot divide by zero. Change the second number.",
    })
  })

  it("shows the text of the service for a failure code that it does not know", async () => {
    respond(400, { error: { code: "UNKNOWN_OPERATION", message: "unknown operation" } })
    await expect(client.calculate({ operation: "add", operands: ["1", "1"] })).rejects.toMatchObject({
      message: "unknown operation",
    })
  })

  it("reports an unavailable service when the server fails without JSON", async () => {
    vi.stubGlobal("fetch", async () => new Response("<h1>Bad gateway</h1>", { status: 502 }))
    await expect(client.calculate({ operation: "add", operands: ["1", "1"] })).rejects.toMatchObject({
      code: "UNAVAILABLE",
    })
  })
})

describe("createFakeClient", () => {
  it("follows the contract, with a delay that can be cancelled", async () => {
    const client = createFakeClient({ latencyMs: 1 })
    await expect(client.calculate({ operation: "multiply", operands: ["1.1", "3"] })).resolves.toBe("3.3")

    const controller = new AbortController()
    const calculation = createFakeClient({ latencyMs: 1000 }).calculate(
      { operation: "add", operands: ["1", "1"] },
      controller.signal
    )
    controller.abort()
    await expect(calculation).rejects.toBeDefined()
  })

  it.each([
    [{ operation: "divide", operands: ["1", "0"] }, "DIVISION_BY_ZERO"],
    [{ operation: "sqrt", operands: ["-1"] }, "NEGATIVE_SQUARE_ROOT"],
    [{ operation: "power", operands: ["10", "999"] }, "OUT_OF_RANGE"],
    [{ operation: "power", operands: ["-8", "0.5"] }, "UNDEFINED_POWER"],
    [{ operation: "power", operands: ["0", "-1"] }, "DIVISION_BY_ZERO"],
    [{ operation: "add", operands: ["one", "1"] }, "INVALID_OPERAND"],
  ] as const)("rejects %j with %s", async (request, code) => {
    const client = createFakeClient()
    await expect(client.calculate({ ...request, operands: [...request.operands] })).rejects.toMatchObject({ code })
  })
})
