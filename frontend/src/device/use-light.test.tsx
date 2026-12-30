import { fireEvent, render, screen } from "@testing-library/react"
import { useRef } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useLight } from "./use-light"

function Scene() {
  const scene = useRef<HTMLElement>(null)
  useLight(scene)
  return <main ref={scene} />
}

const useDevice = (hasMouse: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: hasMouse }))
const movePointer = () => fireEvent.pointerMove(window, { clientX: window.innerWidth, clientY: 0 })

let frames: FrameRequestCallback[] = []

/** Draws some frames that each take this long. */
async function drawFrames(milliseconds: number) {
  for (let frame = 1; frame <= 20; frame++) {
    for (const draw of frames.splice(0)) draw(frame * milliseconds)
    await Promise.resolve()
    await Promise.resolve()
  }
}

beforeEach(() => {
  frames = []
  vi.stubGlobal("requestAnimationFrame", (draw: FrameRequestCallback) => frames.push(draw))
})
afterEach(() => vi.unstubAllGlobals())

describe("useLight", () => {
  it("tilts the calculator to the pointer", async () => {
    useDevice(true)
    render(<Scene />)
    expect(screen.getByRole("main")).not.toHaveAttribute("data-tilt")
    movePointer()
    await drawFrames(16)
    expect(screen.getByRole("main")).toHaveAttribute("data-tilt")
    expect(screen.getByRole("main").style.getPropertyValue("--light-x")).toBe("1.000")
  })

  it("stops on a computer that draws too slowly", async () => {
    useDevice(true)
    render(<Scene />)
    movePointer()
    await drawFrames(150)
    movePointer()
    expect(screen.getByRole("main")).not.toHaveAttribute("data-tilt")
    expect(screen.getByRole("main").style.getPropertyValue("--light-x")).toBe("")
  })

  it("does nothing on a touch screen", () => {
    useDevice(false)
    render(<Scene />)
    movePointer()
    expect(screen.getByRole("main")).not.toHaveAttribute("data-tilt")
  })
})
