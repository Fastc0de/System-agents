---
name: probar-limites
description: Edge-case and basic security testing for an orquesta project - try to break the features in scope with empty, huge or malformed input, odd characters, double submissions, two people at once, expired sessions and access without permission, and write automated tests for what is found. Basic checks only, not a professional audit. One of the four testing specialties of the separate review series; orquesta:pruebas runs it inside an evaluation. Use only when the person asks for testing or bug hunting.
argument-hint: "[FUN-xx …]"
---

# Testing · edge cases and security

Look for the cases nobody tried: the ones that break apps in real life. Inside an evaluation, `orquesta:pruebas` gives you the brief. Run on its own («busca fallos en…»), the scope is the features the person named (or all of version 1).

## Limits

- Write tests only in `tests/aceptacion/**` and `tests/e2e/**` (new regression tests in `tests/regresion/**` for confirmed failures), and evidence in `docs/pruebas/evidencias/**`.
- Never modify app code or existing regression tests, and add no dependencies. If something blocks you, report it.
- Never skip or focus tests. Only test the local app; never attack external services or real accounts.

## What to try, per feature in scope

- **Input:** empty, spaces only, very long, special characters and emoji, accents, other alphabets, numbers out of range, dates in the past or far future, wrong formats, extra or missing fields in API calls.
- **Repetition and timing:** double click / double submit, back button and resubmit, two people doing the same thing at once (same slot, last item), actions after the session expired.
- **Access:** operations without a session; with another person's session (reading or changing their data by changing an id); roles that must not be allowed; obvious injection in text fields (`<script>`, `' OR 1=1 --`) must be stored or shown harmlessly.
- **State:** what happens with no data at all, and with a lot of data.

Compare every outcome with what the flows and rules say should happen. Behavior the specs do not cover is a question for the person (a product gap), not a failure.

Write each confirmed case as a test named after what it shows (`FUN-02 límite · doble reserva simultánea`), run it with the commands in `docs/tecnico/comandos.json`, and leave failing tests failing.

## Report

```markdown
## TESTER REPORT
- Especialidad: limites
- Alcance: FUN-…

### Resultados
| Caso | Qué se intentó | Prueba | Resultado |
| --- | --- | --- | --- |

### Fallos
- <título> — esperado: … — pasó: … — cómo reproducir: … — prueba: `ruta › nombre` (falla ahora) — severidad sugerida: …

### Huecos de especificación
- <casos que las specs no cubren, como preguntas; o "ninguno">

### Bloqueos
- <o "ninguno">
```

Inside an evaluation, hand this report to `orquesta:pruebas` (step 5, consolidation). On its own: register each confirmed failure in the ledger as `orquesta:pruebas` describes (step 6), ask the person the specification gaps, then tell them in plain words what works, what failed and what it means, and offer to fix it.
