# Deferred work

- source_spec: `docs/spec-foundation-lab-1.md`
  summary: Unit-test the language cookie round trip (the string `setLang` writes, with `path=/`, is one the server's `isLang` accepts) and add "reload after switching language" to the manual checks.
  evidence: No test covers the cookie the client writes against the one the server reads. Dropping `path=/` would break persistence across pages unnoticed. Not verified by a test (medium if it regresses); the browser check during implementation passed.
  status: resolved 2026-11-13. `languageCookie()` in `src/i18n/config.ts` builds the cookie and is unit-tested (path=/, one-year max-age, value accepted by `isLang`). `getRequestLang` is tested with a mocked request cookie. The manual checks now include a reload after switching language.

- source_spec: `docs/spec-foundation-lab-1.md`
  summary: Write the full README (CAP-10: project description, the 13 labs, a screenshot, the stack and the Bun commands) at the end of the project.
  evidence: The user asked on 2026-11-13 for the README to hold only the title until the project is finished. CAP-10 stays open until then. Screenshots get taken then too, into `docs/screenshots/` (the early one was removed as outdated).
  status: resolved 2026-12-27. `README.md` describes the project and its 13 labs, with screenshots in `docs/screenshots/`, the stack and the Bun commands (CAP-10).

- source_spec: `docs/spec-lab-3-halley-chebyshev.md`
  summary: Cover the lab page's wiring of a method's own error messages (`errorKeys`) to the results panel with a test, and consider building the run-error message in one shared helper.
  evidence: Removing `errorKeys={method.errorKeys}` in `src/components/lab/lab-page.tsx` passes every test, because lab page tests render only the first state and never reach a finished run. A Halley zero-denominator run would then show the secant wording. Needs DOM or interaction testing, which the project doesn't have yet.
  status: resolved 2026-12-26. `lab-page.test.tsx` opens the Lab 3 page with a finished Halley run and checks its message in EN and RO, so removing the prop fails a test. The results panel and the comparison tiles build the message with one helper, `runErrorMessage` in `status.tsx`.

- source_spec: `docs/spec-lab-5-newton-systems.md`
  summary: Give every "Derive from …" button an accessible name that says which field it fills (for example via `aria-describedby` to the field's label), so two buttons in one form don't read the same.
  evidence: Lab 5's ∂F/∂x and ∂F/∂y buttons are both "Derive from F" (and both G buttons "Derive from G"). Lab 1 already has the same pattern (f′ and dda both read "Derive from f"), so it predates this lab and needs a label id in `MethodForm`.
  status: resolved 2026-12-26. Each button is named by its own text and its field's label (`aria-labelledby`), so the names differ within a form. The visible text is unchanged.

- source_spec: `docs/spec-lab-6-successive-approximations-gauss-seidel.md`
  summary: Accept or explain implicit multiplication before a parenthesis after a variable (`x(y+5)`), which math.js reads as a call to a function named `x`.
  evidence: Lab 6 ex. 1's lab form is F = √((x(y+5) − 1)/2); typing it literally gives "unknown function" next to the field. The preset uses `x * (y + 5)`. The behavior comes from the shared compile layer (`src/lib/expressions/compile.ts`), so every lab has it.
  status: resolved 2026-12-26. A variable, `pi` or `e` before a parenthesis now multiplies it, in every lab. The text is rewritten to `(x)(y+5)` before parsing, so math.js applies its own precedence: `x(y+5)^2` squares only the parenthesis, and `12/x(y)` is 12/(xy), as `12/x y` already was. Any other name before a parenthesis is still an unknown function.
