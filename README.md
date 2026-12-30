# Calculator

A full-stack calculator. A React and TypeScript frontend sends each operation to a calculator service over a REST API.

![The calculator on a desktop screen](docs/calculator.webp)

## Status

| Part | State |
| --- | --- |
| Frontend | Ready |
| Backend (Go) | Not started. Until it exists, the frontend uses an in-memory client that follows the same contract. |

## Run the frontend

You need Node.js 22.13 or later.

```sh
cd frontend
npm install
npm run dev
```

To use a real service, set its address:

```sh
VITE_API_URL=http://localhost:8080 npm run dev
```

Run all checks with `npm run check`. Print the test coverage with `npm run coverage`.

## Keys

| Keyboard | Action |
| --- | --- |
| `0`–`9`, `.` | Enter a number |
| `+` `-` `*` `/` `^` | Add, subtract, multiply, divide, power |
| `R`, `%`, `N` | Square root, percent, change sign |
| `Enter` or `=` | Equals |
| `Backspace`, `Escape` | Delete the last digit, clear |

## API contract

`POST /api/v1/calculations`

```json
{ "operation": "multiply", "operands": ["345", "1.08"] }
```

`200 OK`

```json
{ "result": "372.6" }
```

A failure has a status of 400 or higher and an error body:

```json
{ "error": { "code": "DIVISION_BY_ZERO", "message": "…" } }
```

| Operation | Operands |
| --- | --- |
| `add` `subtract` `multiply` `divide` `power` | 2 |
| `sqrt` | 1 |
| `percentage` | 1 or 2. `["15"]` gives `0.15`. `["10", "200"]` gives 10% of 200. |

Error codes: `DIVISION_BY_ZERO`, `NEGATIVE_SQUARE_ROOT`, `OUT_OF_RANGE`, `INVALID_OPERAND`.

## Design decisions

- **Numbers are decimal strings.** A JSON number is a binary fraction in most languages, so `0.1 + 0.2` would not be exact.
- **The logic is one pure reducer.** It has no React and no network code. All rules, for example "a digit after an answer starts a new number", have unit tests.
- **The interface shows the real state of a request.** `BUSY` shows a wait, and `ERROR` shows a failure with the next step. A failure keeps the numbers, so the user can correct them.
- **The look has rules.** There is one light at the top left and one point of view. The case is metal, the keys are soft rubber and the display is under glass. It is plain CSS, without pictures or a graphics library.
- **One set of elements, two layouts.** Phones get a 4 × 6 keypad. Wide and low screens get a 6 × 4 keypad.
- **Accessibility.** Real buttons with names, a visible focus, spoken answers, support for reduced motion, and keys of at least 44 px on common screens.

I built five designs and compared them before I selected this one. The other four are in the Git history (commit `19a27e4`).

![The five designs](docs/designs.webp)

## Assumptions

- Percent works as on a pocket calculator. `200 + 10 %` adds 10% of 200. `200 × 10 %` multiplies by 0.1.
- A second press of equals repeats the last step: `5 + 3 =` gives 8, then 11, then 14.
- Operations run in the order of entry, as on a pocket calculator. There is no operator precedence.

Parts from other projects are listed in [THIRD_PARTY.md](THIRD_PARTY.md).
