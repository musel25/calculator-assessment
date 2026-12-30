export const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true

/** Plays a short animation on an element, unless the person asked for less motion. */
export function play(element: Element | null, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  if (!element?.animate || prefersReducedMotion()) return Promise.resolve()
  return element.animate(keyframes, options).finished.then(
    () => {},
    () => {}
  )
}
