import { useEffect, type RefObject } from "react"

const FRAMES_TO_MEASURE = 9
const SLOW_FRAME_MS = 50

/**
 * Moves the light with the pointer. The stylesheet reads --light-x and --light-y, from -1 to 1,
 * and uses them to tilt the calculator and to move the reflection on the glass.
 */
export function useLight(scene: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = scene.current
    const canTilt = window.matchMedia?.(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches
    if (!element || !canTilt) return

    const setLight = (x: number, y: number) => {
      element.style.setProperty("--light-x", x.toFixed(3))
      element.style.setProperty("--light-y", y.toFixed(3))
    }
    const follow = ({ clientX, clientY }: PointerEvent) => {
      if (!element.hasAttribute("data-tilt")) {
        element.setAttribute("data-tilt", "")
        void isDrawingSlow().then((isSlow) => isSlow && stop())
      }
      setLight((clientX / window.innerWidth) * 2 - 1, (clientY / window.innerHeight) * 2 - 1)
    }
    const rest = () => setLight(0, 0)
    const stop = () => {
      window.removeEventListener("pointermove", follow)
      document.documentElement.removeEventListener("pointerleave", rest)
      element.removeAttribute("data-tilt")
      element.style.removeProperty("--light-x")
      element.style.removeProperty("--light-y")
    }

    window.addEventListener("pointermove", follow)
    document.documentElement.addEventListener("pointerleave", rest)
    return stop
  }, [scene])
}

/** Measures some frames. The median ignores one slow frame at the start. */
async function isDrawingSlow(): Promise<boolean> {
  const times: number[] = []
  for (let frame = 0; frame <= FRAMES_TO_MEASURE; frame++) times.push(await new Promise(requestAnimationFrame))
  const durations = times.slice(1).map((time, index) => time - times[index])
  return durations.sort((a, b) => a - b)[Math.floor(durations.length / 2)] > SLOW_FRAME_MS
}
