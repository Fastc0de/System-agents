---
name: probar-servidor
description: Server testing for an orquesta project - verify business rules, data, permissions and calculations directly through the API defined in the contract, without going through the screens, and write automated acceptance tests for them (Playwright request). One of the four testing specialties of the separate review series; orquesta:pruebas runs it inside an evaluation. Use only when the person asks for testing.
argument-hint: "[FUN-xx …]"
---

# Testing · server and rules

Check that the rules the person agreed are enforced where it matters: on the server. Inside an evaluation, `orquesta:pruebas` gives you the brief. Run on its own, the scope is the features the person named (or all of version 1).

## Limits

- Write tests only in `tests/aceptacion/**` (new regression tests in `tests/regresion/**` for confirmed failures), and evidence in `docs/pruebas/evidencias/**`.
- Never modify app code or existing regression tests, and add no dependencies. If something blocks you, report it.
- Never skip or focus tests.

## How to test

1. Read the flows and criteria of the features in scope, the business rules (`R-xx`), `docs/tecnico/contrato-api.md` and `docs/tecnico/datos.md`.
2. Write Playwright API tests (`request` fixture) against the running app, one or more per rule and branch:
   - every documented response of each operation: success and every error code, with the exact body shape;
   - every business rule and limit (counts, dates, amounts, time windows);
   - **permissions:** each operation with no session, with another person's session, with a role that must not be allowed;
   - data effects: after an operation, what was stored (through the API) and that nothing else changed.
   Name tests after what they verify (`FUN-02 R-01 · …`, `FUN-03 F01:limite→sí · …`).
3. Run them with `pruebas_aceptacion` from `docs/tecnico/comandos.json`; prepare data with `preparar_datos` when needed.
4. For every failure, confirm it reproduces and leave the test failing. Describe it plainly.

## Report

```markdown
## TESTER REPORT
- Especialidad: servidor
- Alcance: FUN-…

### Resultados
| Caso | Regla, criterio o rama | Prueba | Resultado |
| --- | --- | --- | --- |

### Fallos
- <título> — esperado: … — pasó: … — cómo reproducir: … — prueba: `ruta › nombre` (falla ahora) — severidad sugerida: …

### Evidencias
- <o "ninguna">

### Bloqueos
- <o "ninguno">
```

Inside an evaluation, hand this report to `orquesta:pruebas` (step 5, consolidation). On its own: register each confirmed failure in the ledger as `orquesta:pruebas` describes (step 6), then tell the person in plain words what works, what failed and what it means, and offer to fix it.
