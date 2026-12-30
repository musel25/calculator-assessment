/** The parts of one place on the display. The letters are the names from the data sheets of real displays. */
export const SEGMENTS = [
  { name: "a", path: "M6 0H50L52.1 2.1L41.2 13H14.8L3.9 2.1Z" },
  { name: "b", path: "M53.9 3.9L56 6V49.1H49.9L43 42.2V14.8Z" },
  { name: "c", path: "M56 50.9V94L53.9 96.1L43 85.2V57.8L49.9 50.9Z" },
  { name: "d", path: "M50 100H6L3.9 97.9L14.8 87H41.2L52.1 97.9Z" },
  { name: "e", path: "M2.1 96.1L0 94V50.9H6.1L13 57.8V85.2Z" },
  { name: "f", path: "M2.1 3.9L13 14.8V42.2L6.1 49.1H0V6Z" },
  { name: "g", path: "M8.4 50L14.9 43.5H41.1L47.6 50L41.1 56.5H14.9Z" },
  { name: ".", path: "M59 89.5H69V100H59Z" },
  { name: ",", path: "M62.5 101.5H69L64 112H59.5Z" },
]

const SHAPES: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "−": "g",
  e: "adefg",
}

const MARKS: Record<string, string> = { ".": ".", ",": ".," }

/**
 * Gives the segments that are on in each place: "−1.5" becomes ["g", "bc.", "acdfg"].
 * A point or a comma shares the place of the digit before it.
 */
export function toPlaces(figure: string): string[] {
  const places = figure.match(/[^.,][.,]?/g) ?? []
  return places.map(([character, mark]) => (SHAPES[character] ?? "") + (MARKS[mark] ?? ""))
}
