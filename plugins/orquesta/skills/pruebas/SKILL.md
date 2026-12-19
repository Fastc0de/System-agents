---
name: pruebas
description: Spec-driven evaluation of an orquesta project - a phase, the whole app, a re-test of fixed failures, or an audit of an app built without specs - planned from the person's plain-language specs, run through the four testing specialties (probar-recorridos, probar-servidor, probar-limites, probar-experiencia), with a permanent failure ledger (docs/pruebas/registro-de-fallos.md) and a report for the person. Part of the separate review series - not a build step. Use only when the person asks to test or audit ("prueba la app", "audita mi app", /orquesta:pruebas).
argument-hint: "[fase N | re-prueba FALLO-xxx | app | auditoria | resumen]"
---

# Testing

The testing series checks that the app does what the person asked for, in every agreed case, and that what already worked keeps working. It is **not** part of the build flow: it runs only when the person asks. You test against the **specs** (the product layer the person approved), never against what the code seems to do.

| Level | When | How |
| --- | --- | --- |
| 1 · Quick tests | While building each work package (part of the flow) | `orquesta:construir-*`: a WP is not done with failing quick tests |
| 2 · Review | When the person asks | `orquesta:revisar` |
| 3 · Phase evaluation | When the person asks | This skill, `fase N` |
| 4 · Whole app, re-test, audit | When the person asks | This skill, `app` · `re-prueba` · `auditoria` |

## References

- `references/evaluacion.md`: modes, steps, severity, verdict, re-test and audit.
- `references/plantillas.md`: Playwright config, test naming, plan, coverage matrix, ledger entry, both reports, specialty brief.

## Limits while testing

- Write only in `docs/pruebas/**` and `tests/aceptacion/**`, `tests/e2e/**`, `tests/regresion/**`. **Never modify app code** during an evaluation: a needed fix is a failure to report. Fixes come afterwards, only if the person agrees.
- No new dependencies: if a tool is missing, report it as blocking (installing the testing tools the stack already lists, like the Playwright browsers, is fine).
- Change or retire an existing test only when the spec changed, and record why in the ledger (`retirado`). Never skip or focus tests.
- Be strict and fair: a criterion is met only with evidence. Do not inflate severities, do not hide failures, do not count a flaky test as passing.

## Running it

- `fase N`, `re-prueba FALLO-xxx …`, `app` or `auditoria`: follow `references/evaluacion.md`. In short:
  1. Prepare the environment and, if missing, `tests/e2e/playwright.config.ts`.
  2. **Run the full regression suite first** and record it.
  3. Update the coverage matrix; order the work by risk; write the plan.
  4. Run the specialties that have work **one after the other**, loading each skill with its brief: `orquesta:probar-recorridos`, `orquesta:probar-servidor`, `orquesta:probar-limites`, `orquesta:probar-experiencia`. Skip none that has cases in scope.
  5. Consolidate: deduplicate, reproduce each failure, classify severity.
  6. Register each new failure: next id (`node "${CLAUDE_PLUGIN_ROOT}/skills/pruebas/scripts/registro.js" siguiente .`), a regression test in `tests/regresion/` that fails now, and the ledger entry. Re-tests move entries to `verificado` or keep them open. A verified failure that fails again becomes `reincidente`.
  7. Decide the verdict, write both reports, validate the ledger (`registro.js validar .`).
- `resumen`: run `node "${CLAUDE_PLUGIN_ROOT}/skills/pruebas/scripts/registro.js" resumen .` and explain pending failures and fragile areas in plain language.

Keep the verdict with the reports, in this shape (the technical report starts with it):

```markdown
## EVALUATION VERDICT
- Evaluación: fase N | re-prueba | app | auditoría
- Verdict: PASA | PASA CON OBSERVACIONES | NO PASA

### Regression
- `<command>` → <n/n passed> (o «todavía no hay pruebas de regresión»)

### Resultados por funcionalidad
- FUN-03 Iniciar sesión: 7/7 ✅
- FUN-02 Reservar una cita: 11/12 ❌ (FALLO-012)

### Fallos nuevos o reabiertos
- FALLO-012 · FUN-02 · mayor · `tests/regresion/FALLO-012-doble-reserva.spec.ts`

### Bloqueos
- <anything that prevented testing, o "ninguno">

### Notas para memoria
- <fragile areas, commands that work, environment gotchas; o "ninguna">
```

## What the person hears

Present `docs/pruebas/informes/<modo>-<n>-para-ti.md` in your own words: what works, results per feature, what failed and what it means for them, the evidence (screenshots, video) and how to try it. Then offer to fix what failed: on their yes, correction WPs go through `orquesta:tecnico` (each cites its `FALLO-xxx` and the regression test that must pass), are built as usual, and you offer a re-test (`/orquesta:pruebas re-prueba FALLO-xxx`). If memory is on, a finished evaluation is a milestone worth a `sync`.

## Failure ledger tool

```text
node "${CLAUDE_PLUGIN_ROOT}/skills/pruebas/scripts/registro.js" resumen   [project-root]
node "${CLAUDE_PLUGIN_ROOT}/skills/pruebas/scripts/registro.js" siguiente [project-root]
node "${CLAUDE_PLUGIN_ROOT}/skills/pruebas/scripts/registro.js" validar   [project-root]
```
