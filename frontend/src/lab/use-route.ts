import { useSyncExternalStore } from "react"
import { parseRoute, type Route } from "./route"

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

const readHash = () => window.location.hash

export const useRoute = (): Route => parseRoute(useSyncExternalStore(subscribe, readHash))
