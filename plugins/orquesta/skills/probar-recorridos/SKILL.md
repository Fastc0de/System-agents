---
name: probar-recorridos
description: Journey testing for an orquesta project - use the app in a real browser like a person would, following every flow and every branch of the features in scope, write automated journey and acceptance tests (Playwright), and leave screenshots and video as evidence. One of the four testing specialties of the separate review series; orquesta:pruebas runs it inside an evaluation. Use only when the person asks for testing.
argument-hint: "[FUN-xx …]"
---

# Testing · user journeys

Check that people can do what the specs promise, by using the app in a real browser, path by path. Inside an evaluation, `orquesta:pruebas` gives you the brief (features, cases, evidence folder). Run on its own, the scope is the features the person named (or all of version 1).

## Limits

- Write tests only in `tests/e2e/**` and `tests/aceptacion/**` (new regression tests in `tests/regresion/**` for confirmed failures), and evidence in `docs/pruebas/evidencias/**`.
- Never modify app code or existing regression tests, and add no dependencies. If something blocks you, report it.
- Never skip or focus tests.

## How to test

1. For each feature in scope, read its flow `.md` (`docs/producto/3-logica/`) and its criteria, and the screens and exact texts (`docs/producto/4-experiencia/`).
2. Write Playwright tests that follow each journey as a person would: start where the flow starts, act through the UI, assert what the person must see (texts exactly as approved). Cover **every branch**: success, wrong input, nothing found, cancel, the failure paths. Name each test after what it verifies (`FUN-03 CA2 · …`, `FUN-03 F01:limite→sí · …`).
3. Run them with the commands in `docs/tecnico/comandos.json` (`pruebas_e2e`, `pruebas_aceptacion`) against both projects (phone and desktop).
4. For every failure, confirm it reproduces, and leave the test failing (do not weaken it). Describe it in plain words: what was expected, what happened, how to reproduce.
5. Copy the key screenshots and the video of each main journey to `docs/pruebas/evidencias/<modo>-<n>/recorridos/` with clear names; the person will see them.

## Report

```markdown
## TESTER REPORT
- Especialidad: recorridos
- Alcance: FUN-…

### Resultados
| Caso | Criterio o rama | Prueba | Resultado |
| --- | --- | --- | --- |
| 1 | FUN-03 CA1 | tests/e2e/iniciar-sesion.spec.ts › FUN-03 CA1 | ✅ |

### Fallos
- <título> — esperado: … — pasó: … — cómo reproducir: … — prueba: `ruta › nombre` (falla ahora) — severidad sugerida: …

### Evidencias
- docs/pruebas/evidencias/…

### Bloqueos
- <o "ninguno">
```

Inside an evaluation, hand this report to `orquesta:pruebas` (step 5, consolidation). On its own: register each confirmed failure in the ledger as `orquesta:pruebas` describes (step 6), then tell the person in plain words what works, what failed and what it means, and offer to fix it.
