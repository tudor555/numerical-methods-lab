# Numerical Methods Lab

An interactive web application for exploring numerical methods: nonlinear equations and systems, Cauchy problems and boundary-value problems.

Pick a method, type your own function or load a worked example, and see every step: each iterate, how fast the error shrinks, and how the methods compare with each other.

The application is available in English and Romanian, and everything is computed in the browser.

## Table of Contents

- [Platform Preview](#platform-preview)
- [Features](#features)
- [Implemented Labs](#implemented-labs)
  - [Nonlinear Equations](#nonlinear-equations)
  - [Nonlinear Systems](#nonlinear-systems)
  - [Cauchy Problems](#cauchy-problems)
  - [Boundary-Value Problems](#boundary-value-problems)
- [Method Comparisons](#method-comparisons)
- [Typing Expressions](#typing-expressions)
- [Technologies Used](#technologies-used)
- [Internationalization](#internationalization)
- [Project Structure](#project-structure)
- [Development](#development)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Platform Preview

![Home page with the 13 labs](docs/screenshots/home.png)

The home page lists all 13 labs. Each one opens a page with the same layout: how the method works, its parameters, the results and the comparisons.

## Features

The application includes **13 labs** covering **28 methods**. Each lab provides:

- a short explanation of every method, with its formulas, starting rule and stopping rule
- worked examples that fill in the form with one click
- editable functions, intervals, starting values, step counts and tolerances
- input checks shown next to the field, before the method runs
- the final result, the number of iterations or nodes, and a table with every step
- interactive charts with zoom, pan and PNG download
- the error against the exact solution, when it is known
- clear messages when a method fails, such as a zero derivative, an undefined value or divergence

## Implemented Labs

### Nonlinear Equations

Solve `f(x) = 0` and follow the iterates on the graph of the function.

![Newton's method for x³ − x − 1 = 0](docs/screenshots/nonlinear-equations.png)

| Lab | Topic                                      | Methods                                                              |
| --- | ------------------------------------------ | -------------------------------------------------------------------- |
| 1   | Newton's method and k-th roots             | Newton's (tangent) method, k-th root of c, successive approximations |
| 2   | Secant and Steffensen methods              | Secant method, Steffensen's method                                   |
| 3   | Halley's method and Chebyshev-type methods | Halley's method, Chebyshev's method                                  |
| 4   | Third-order iterative methods              | Combined tangent method, square roots with the third-order method    |

### Nonlinear Systems

Solve systems of two or three equations and watch the path the iterates take to the solution.

![Newton's method for a system of two equations](docs/screenshots/nonlinear-systems.png)

| Lab | Topic                                      | Methods                                                                 |
| --- | ------------------------------------------ | ----------------------------------------------------------------------- |
| 5   | Newton's method for 2×2 systems            | Newton's method, modified Newton's method                               |
| 6   | Successive approximations and Gauss–Seidel | Successive approximations, Gauss–Seidel for three and for two equations |

### Cauchy Problems

Approximate the solution of an initial-value problem on equally spaced nodes and compare it with the exact one.

![Classic Runge–Kutta method for y′ = y + x](docs/screenshots/cauchy-problems.png)

| Lab | Topic                                | Methods                                                                            |
| --- | ------------------------------------ | ---------------------------------------------------------------------------------- |
| 7   | Euler-type methods                   | Euler's method, modified Euler (midpoint) method, Euler–Heun method                |
| 8   | Runge–Kutta methods of order 2 and 3 | Heun's method, Runge–Kutta of order 2, Runge–Simpson method, Runge's method (1895) |
| 9   | Runge–Kutta methods of order 4       | Classic Runge–Kutta method, 3/8 rule                                               |
| 10  | First-order Cauchy problem           | Successive approximations with the trapezoidal rule                                |
| 12a | Second-order Cauchy problem          | Successive approximations with the trapezoidal rule                                |

### Boundary-Value Problems

Approximate a solution whose values are given at both ends of the interval.

![Finite differences for −x″ + x = f(t)](docs/screenshots/boundary-value-problems.png)

| Lab | Topic                                      | Methods                                                                        |
| --- | ------------------------------------------ | ------------------------------------------------------------------------------ |
| 11  | Second-order boundary-value problem        | Successive approximations through the Green's function                         |
| 12b | Fourth-order boundary-value problem        | Green's function method                                                        |
| 13  | Linear second-order boundary-value problem | Finite differences, with the tridiagonal system solved by the Thomas algorithm |

## Method Comparisons

Every lab page ends with comparisons on the lab's own examples. For equations and systems, they show the result and the number of iterations of each method. For Cauchy and boundary-value problems, they set the approximations next to the exact solution, node by node.

![Comparison of the methods in Lab 3](docs/screenshots/comparison.png)

## Typing Expressions

Functions are typed as plain text, for example:

```text
x^3 - x - 1
2 e^(-t) cos(t)
sqrt((x(y + 5) - 1) / 2)
```

- **Variables:** only the ones the field names, such as `x`, `x, y` or `t, x`.
- **Constants:** `pi` and `e`.
- **Functions:** such as `sin`, `cos`, `exp`, `ln`, `lg` and `sqrt`.
- **Products:** the `*` sign is optional, so `3x^2` and `x(y + 5)` both work.
- **Numbers:** numeric fields also accept constant expressions, such as `3*pi/8` or `1e-4`.

Where a method needs derivatives, the "Derive from f" button can fill them in.

## Technologies Used

| Purpose                 | Technology                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------- |
| Framework               | [Next.js 16](https://nextjs.org/docs) (App Router), [React 19](https://react.dev/)      |
| Language                | [TypeScript](https://www.typescriptlang.org/docs/)                                      |
| Styling                 | [Tailwind CSS 4](https://tailwindcss.com/docs)                                          |
| UI components and icons | [shadcn/ui](https://ui.shadcn.com/docs), [Lucide React](https://lucide.dev/guide/react) |
| Expression parsing      | [math.js](https://mathjs.org/docs/)                                                     |
| Math notation           | [KaTeX](https://katex.org/docs/)                                                        |
| Charts                  | [Plotly.js](https://plotly.com/javascript/)                                             |
| Tests                   | [Vitest](https://vitest.dev/guide/)                                                     |
| Formatting              | [Prettier](https://prettier.io/docs/), run before each commit                           |
| Package manager         | [Bun](https://bun.sh/docs)                                                              |

## Internationalization

The interface, the explanations and the error messages are available in English (default) and Romanian. The switch is in the header, and changing the language keeps the values already typed in.

Each language has its own dictionary with the same keys:

```text
src/i18n/
  en.ts
  ro.ts
```

The choice is stored for a year in a cookie named `lang`, so the server renders the page in the right language from the start.

## Project Structure

```text
docs/                 specification, lab catalog and screenshots
public/               logo
src/
  app/                routes: the home page and /labs/[slug]
  components/
    lab/              lab page: explanation, form, results, charts, comparisons
    ui/               shadcn/ui components
  i18n/               dictionaries and language handling
  labs/               one definition per lab: fields, examples, comparisons
  lib/
    expressions/      parsing and checking of typed expressions
    methods/          the numerical methods, one folder per lab
  test/               shared test helpers
```

The numerical methods in `src/lib/methods` are plain TypeScript functions with no React or UI code, so each one can be tested on its own. The definitions in `src/labs` connect them to the shared lab page.

## Development

You need [Bun](https://bun.sh/) and [Node.js](https://nodejs.org/) 20.9 or newer.

Install the dependencies:

```bash
bun install
```

Start the development server:

```bash
bun run dev
```

Then open [http://localhost:3000](http://localhost:3000).

To run the production version locally:

```bash
bun run build
bun run start
```

Other commands:

| Command                | What it does                      |
| ---------------------- | --------------------------------- |
| `bun run test`         | Runs the unit tests               |
| `bun run typecheck`    | Checks the types                  |
| `bun run format`       | Formats the project with Prettier |
| `bun run format:check` | Checks the formatting             |

## Testing

The tests run the worked examples of every lab and check the results, the iteration counts and the errors against the exact solutions. They also cover expression parsing, input validation, the translations and the rendered pages.

Use `bun run test`, not `bun test`: the second one starts Bun's own test runner, which this project doesn't use.

## Troubleshooting

### Running the project

- **Port 3000 is already in use (`EADDRINUSE`).** Stop the other server or choose another port: `bun run dev -p 3001` or `bun run start -p 3001`.
- **`bun run start` can't find a production build.** Run `bun run build` first, and again after every code change.
- **The build fails while loading the fonts.** The Geist fonts are downloaded from Google Fonts when the app is built, so check the internet connection and build again.
- **Commits don't run Prettier.** Reinstall the Git hook with `bunx simple-git-hooks`.

### Using the labs

- **"Cannot read this expression."** Use a point for decimals (`0.5`, not `0,5`) and check that every parenthesis is closed.
- **"sin is not allowed."** Put the argument in parentheses: `sin(x)`, not `sin x`.
- **"Unknown symbol."** Only the variables listed under the field are accepted, together with `pi` and `e`.
- **A logarithm gives an unexpected value.** `ln` and `log` are the natural logarithm. For base 10, use `lg` or `log10`.
- **A worked example ends with an error.** Some examples are meant to show where a method fails. In Lab 1, for `x⁵ − 5x + 1 = 0` on [−1, 1], the starting rule picks a point where the derivative is zero.
- **The page freezes for a few seconds.** A run with very large limits, such as 1000 steps and 10 000 iterations in Labs 10–12, can take about 5 seconds. Lower the number of steps or the maximum number of iterations.

## License

This project is licensed under the [MIT License](LICENSE).
