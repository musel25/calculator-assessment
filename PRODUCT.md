# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React with TypeScript for the frontend. Go for the backend (preferred by the brief). The frontend uses Vite and plain CSS. The calculator is one object with its own material and light, so a component library does not help.

## Users

- **Primary:** a person who needs one quick, correct answer. They use a laptop with a keyboard or a phone with one thumb.
- **Secondary:** the engineers who evaluate the take-home. They run it, read the code, try to break it and compare it with other submissions.

## Product Purpose

A full-stack calculator. The React frontend sends each operation to a backend microservice over a REST API and shows the result. Success means that a first-time user gets a correct answer without instructions, and that a reviewer finds the code clean, tested and easy to change.

## Positioning

The arithmetic runs in a service, not in the page. Every answer on screen is a response from the API, so the interface can show the request, the wait, the result and the failure honestly.

## Operating Context

Short sessions, many times a day. Users type more than they click on desktop. On a phone they tap. Reviewers also open the network panel, resize the window and enter invalid input on purpose.

## Capabilities and Constraints

- Operations: addition, subtraction, multiplication and division. Optional: exponentiation, square root and percentage.
- The backend validates input and returns JSON. Division by zero and invalid data return errors.
- The frontend validates input, handles errors and supports small screens.
- Unit tests cover both layers.
- Effort budget in the brief: 2 to 4 hours. Correctness, clarity and maintainability come before extra features.
- Decided: the visual direction is a cobalt blue pocket calculator with soft rubber keys. It won against four other designs.

## Evidence on Hand

No user research, metrics or brand assets. Do not invent testimonials, usage numbers or performance claims.

## Product Principles

1. The answer is the largest thing on the screen.
2. The expression stays visible, so the user can check what was calculated.
3. The keyboard and the pointer do the same things.
4. An error names the problem and the next step, and it never destroys the input.
5. The object obeys one light and one point of view, so every shadow explains the form.

## Accessibility & Inclusion

WCAG 2.2 AA is the target (inferred, not stated in the brief): full keyboard use, visible focus, announced results, 44 px touch targets, and support for reduced motion.
