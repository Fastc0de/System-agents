---
name: probar-experiencia
description: Experience testing for an orquesta project - check that the screens match what the person approved and the project's design system - phone and desktop sizes, every state (loading, empty, error), exact texts and messages, tokens and components, dark mode when chosen, and basic accessibility (labels, keyboard, focus, contrast) - with automated checks and side-by-side screenshots. One of the four testing specialties of the separate review series; orquesta:pruebas runs it inside an evaluation. Use only when the person asks for testing.
argument-hint: "[P01 … | FUN-xx …]"
---

# Testing · experience

Check that the app looks, reads and behaves the way the person approved in stage 4, on a phone and on a computer, for everyone. The person chose its look from real options and approved `docs/diseno/referencia.html`: that page is what the app must look like. Inside an evaluation, `orquesta:pruebas` gives you the brief. Run on its own, the scope is the screens or features the person named (or all of version 1).

## Limits

- Write tests only in `tests/e2e/**` and `tests/aceptacion/**` (new regression tests in `tests/regresion/**` for confirmed failures), and evidence in `docs/pruebas/evidencias/**`.
- Never modify app code or existing regression tests, and add no dependencies. If something blocks you, report it.
- Never skip or focus tests.

## What to check, per screen in scope

Read `docs/producto/4-experiencia/pantallas.md`, the wireframes, the flows' `ve` fields and the design system: `docs/diseno/sistema.md`, `tokens.json` and `referencia.html`.

- **Content and texts:** every element the screen should have; every text and message exactly as approved, in the person's language, without typos or leftover placeholder text.
- **States:** loading, empty, error and success look as described.
- **Sizes:** phone and desktop (both Playwright projects): nothing cut off, overlapping or unreachable; no horizontal scrolling on the phone.
- **Accessibility basics:** every input has a label, buttons and links are real and reachable with the keyboard in a sensible order, focus is visible, images that carry meaning have alt text, text contrast is sufficient. If `@axe-core/playwright` is already installed, run it; do not add it.
- **Consistency with the wireframes:** the main action is where the person expects it.
- **Design system:** assert computed styles of key elements against `tokens.json`: page background (`fondo`), body text color and typeface (`texto`, the text face), screen titles (the heading face), the primary button (`acento` / `acento_texto`), the focus ring (`foco`). Look for colors outside the palette on the main screens. When dark mode was chosen, run the checks with `colorScheme: "dark"` too.
- **Look and feel:** screenshot each screen of `referencia.html` (open it with `file://` in Playwright) and the same screen of the app, at phone and desktop sizes, and place them side by side in the evidence. Differences in hierarchy, spacing, states or the signature are observations or failures by severity; a different look on a main screen is `mayor`.

Automate what can be asserted (texts, presence, labels, layout overflow, keyboard order, token styles); take screenshots of every screen on both sizes, next to their reference, into `docs/pruebas/evidencias/<modo>-<n>/experiencia/`. Visual judgments that cannot be automated go in the report as observations with the pair of screenshots.

## Report

```markdown
## TESTER REPORT
- Especialidad: experiencia
- Alcance: P01, P02… (FUN-…)

### Resultados
| Pantalla | Comprobación | Prueba o captura | Resultado |
| --- | --- | --- | --- |

### Fallos
- <título> — esperado: … — pasó: … — dónde: pantalla, tamaño — prueba o captura: … — severidad sugerida: …

### Evidencias
- docs/pruebas/evidencias/…

### Bloqueos
- <o "ninguno">
```

Inside an evaluation, hand this report to `orquesta:pruebas` (step 5, consolidation). On its own: register each confirmed failure in the ledger as `orquesta:pruebas` describes (step 6), then tell the person in plain words what works, what failed and what it means, with the screenshot pairs, and offer to fix it.
