# Calculator

A calculator with a React frontend and a Go service. The service does all the arithmetic.

[![Watch the demo](docs/calculator.webp)](docs/demo.mp4)

**[Try it live: calculator.musel.dev](https://calculator.musel.dev)** · **[▶ Watch the demo video](docs/demo.mp4)**

## Run it

**With Docker** (one command, one image):

```sh
docker build -t calculator . && docker run --rm -p 8080:8080 calculator
```

Open http://localhost:8080.

**Without Docker** (Go 1.24+ and Node.js 22+), in two terminals:

```sh
cd backend && go run .
```

```sh
cd frontend && npm install && npm run dev
```

Open http://localhost:5173.

If port 8080 is in use, start with `PORT=8090 go run .` and `API_URL=http://localhost:8090 npm run dev`.

## API

There is one endpoint: `POST /api/v1/calculations`.

```sh
curl localhost:8080/api/v1/calculations -d '{"operation":"multiply","operands":["345","1.08"]}'
# 200 {"result":"372.6"}

curl localhost:8080/api/v1/calculations -d '{"operation":"sqrt","operands":["144"]}'
# 200 {"result":"12"}

curl localhost:8080/api/v1/calculations -d '{"operation":"divide","operands":["1","0"]}'
# 422 {"error":{"code":"DIVISION_BY_ZERO","message":"division by zero"}}
```

| Operation | Operands |
| --- | --- |
| `add` `subtract` `multiply` `divide` `power` | two |
| `sqrt` | one |
| `percentage` | one (`15` → `0.15`), or two (`10`, `200` → 10% of 200 = `20`) |

| Status | Meaning | Codes |
| --- | --- | --- |
| `400` | The request is wrong | `INVALID_REQUEST` `UNKNOWN_OPERATION` `WRONG_OPERAND_COUNT` `INVALID_OPERAND` |
| `422` | The request is correct, but there is no answer | `DIVISION_BY_ZERO` `NEGATIVE_SQUARE_ROOT` `UNDEFINED_POWER` `OUT_OF_RANGE` |

## Tests

```sh
cd backend && go test -cover ./...
cd frontend && npm run check && npm run coverage
```

| Part | Statements covered |
| --- | --- |
| Backend, arithmetic | 98% |
| Backend, HTTP | 88% |
| Frontend | 97% |

There are 61 backend tests and 119 frontend tests.

Why these test cases:

- **`0.1 + 0.2`**: normal computer numbers get this wrong.
- **`1 ÷ 3`**: the answer never ends, so it must be rounded.
- **`1 ÷ 0`, `√−1`, `(−8)^0.5`**: there is no real answer.
- **`0 ^ −1`**: this is a hidden division by zero.
- **`10 ^ 999`**: the answer is too large to show.
- **`2 ^ 1e300`**: a small request must not block the server.
- **`one`, `3.`, `NaN`, `1,000`**: these are not valid numbers.
- **Bad JSON, extra fields, a very large body**: a client can send anything.
- **Fast typing**: keys that you press during a request must not get lost.
- **Service is down**: the numbers stay, and equals tries again.

## Deployment

The live version runs on my own VPS.

- Docker runs the same image as above, from [`compose.yaml`](compose.yaml).
- nginx receives the traffic and adds HTTPS, with a free Let's Encrypt certificate.
- To update it: `git pull && docker compose up -d --build`.

## Decisions

**Numbers**

- Numbers travel as text, because JSON numbers lose digits.
- The service uses `apd` for exact decimals, because Go has no decimal type of its own.
- Answers have up to 34 digits. The display rounds them to 12.

**Code**

- One endpoint for all operations, so a new operation is one new line in a table.
- The Go service uses the standard library for HTTP. It needs no framework.
- The frontend logic is one pure function. It is easy to test without a browser.
- The page and the API have the same address, so CORS is not necessary.

**Design**

- I explored five different designs, compared them, and polished one.
- The early designs reused shadcn/ui components. The final one has its own look, so I drew it in plain CSS.
- Each material has a job: a metal case, soft rubber keys, and a glass display.
- One light at the top left makes all highlights and shadows, so the depth looks real.
- Colors group the keys: numbers, operators, functions, and equals.
- Two AI models reviewed the design in rounds, and I fixed what they found.

![The five designs](docs/designs.webp)

**People**

- You can use the mouse, touch, or the keyboard (`R` root, `^` power, `N` sign, `Esc` clear).
- Errors say what to do next.
- It supports screen readers, visible focus, and reduced motion.
- It works from 320 px phones to large screens. I tested it in Chrome and Firefox.
- On a slow computer, the 3D tilt switches off by itself.

## Assumptions

- External libraries are allowed. The service uses one: [`apd`](https://github.com/cockroachdb/apd).
- Exact answers matter more than speed.
- Operations run in the order that you type them, as on a pocket calculator: `2 + 3 × 4` is 20.
- `200 + 10 %` adds 10% of 200. `200 × 10 %` multiplies by 0.1.
- `0 ^ 0` is 1, as in most calculators.
- Numbers go from 1e-300 to 1e300.
- There are no users and no saved history, because the task does not ask for them.

## Folders

| Folder | Content |
| --- | --- |
| `backend/internal/calculator` | The arithmetic |
| `backend/internal/api` | HTTP and JSON |
| `frontend/src/calculator` | The logic and the API client |
| `frontend/src/device` | The look |

More: [prompts that I used](PROMPTS.md) · [parts from other projects](THIRD_PARTY.md)
