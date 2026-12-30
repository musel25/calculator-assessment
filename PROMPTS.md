# Prompts

I built this project with an AI coding agent (Claude Code).

These are my real requests, in the real order. I edited the wording to make them clear and short. "Why" is a summary of the reason for the result.

## 1. Explore the design

> Build a full-stack calculator with React and Go. Start with the frontend only.
> Show me many different layouts and colors, so I can compare them.
> Reuse open-source components where you can. Do not build what already exists.

- **Result:** five designs, with several colors each, that all used the same logic.
- **Why:** it is cheap to compare rough versions, and expensive to polish the wrong one.

## 2. Review in rounds

> Have a design council of different AI models review the work.
> Continue for as many rounds as necessary, until they find nothing important.

- **Result:** two other models gave a score, a list of defects, and exact fixes for each round.
- **Why:** a reviewer that did not build the design sees more problems.

## 3. Choose one early

> Do not polish all five designs. Show me rough versions, and I choose one.

- **Result:** a gallery with all designs side by side.

## 4. Polish the winner

> Use the blue pocket calculator. Give it more depth. Make it look more premium.

- **Result:** one light, one point of view, and real shadows for the case and the keys.
- **Why:** depth looks real only when all shadows follow the same rule.
- **Also:** I removed the other designs, so the code stays small. They are still in the Git history.

## 5. Change the material

> Make the keys softer, like rubber.

- **Result:** no sharp edges, a matt skin, and a small dent when you press a key.
- **Why:** hard edges and sharp highlights say "plastic". Wide curves and strong colors in the shade say "rubber".

## 6. Finish the product

> Finish everything: the Go service, tests, Docker, and a demo video.
> Make the README as clear and simple as possible.
> List the libraries, the design work, and the reason for each test case. Use one line for each.

- **Result:** the service tests came before the code. 2,500 random answers agreed with a second decimal library.
- **Why:** the tests name the hard cases first, so the code stays simple.

## What worked well

- Say what you want, and also what you do **not** want.
- Compare rough options before you polish one.
- Ask for proof: tests, screenshots, and real requests.
- Let a different model review the work.
- Work in small commits, so each step is easy to check.
