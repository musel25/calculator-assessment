# Calculator frontend

React 19, TypeScript and Vite. See the [main README](../README.md) for the product and the design decisions.

| Command            | Result                                                   |
| ------------------ | -------------------------------------------------------- |
| `npm run dev`      | Starts the dev server                                    |
| `npm run build`    | Checks the types and builds to `dist/`                   |
| `npm run check`    | Runs the type check, ESLint, Prettier and the unit tests |
| `npm run coverage` | Runs the unit tests and prints the coverage              |

## Structure

| Folder                | Content                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/calculator`      | The logic, without any look: a pure reducer, the API contract, the HTTP client, the in-memory client and the keyboard |
| `src/device`          | The look: case, display and keypad                                                                                    |
| `scripts/capture.mjs` | Takes pictures of all states in a real browser, for design reviews                                                    |
