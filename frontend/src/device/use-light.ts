import { useEffect, type RefObject } from "react"

/**
 * Moves the light with the pointer. The stylesheet reads --light-x and --light-y, from -1 to 1,
 * and uses them to tilt the calculator and to move the reflection on the glass.
 */
export function useLight(scene: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (
      !window.matchMedia?.("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches
    ) {
      return
    }
    const setLight = (x: number, y: number) => {
      scene.current?.style.setProperty("--light-x", x.toFixed(3))
      scene.current?.style.setProperty("--light-y", y.toFixed(3))
    }
    const follow = ({ clientX, clientY }: PointerEvent) =>
      setLight((clientX / window.innerWidth) * 2 - 1, (clientY / window.innerHeight) * 2 - 1)
    const rest = () => setLight(0, 0)

    window.addEventListener("pointermove", follow)
    document.documentElement.addEventListener("pointerleave", rest)
    return () => {
      window.removeEventListener("pointermove", follow)
      document.documentElement.removeEventListener("pointerleave", rest)
    }
  }, [scene])
}
