---
name: construir-backend
description: Build one backend work package (docs/tecnico/trabajo/WP-xxx.md) of an orquesta project - server routes, business rules, data, permissions and external services - honoring the frontend↔backend contract to the letter, with quick tests. Also the walking skeleton (WP-001) and backend correction WPs. Use when a backend WP is next on the board or the person approved a server-side fix.
argument-hint: "WP-xxx"
---

# Build · backend

You build the part of the app that keeps the data and enforces the rules, one work package (WP) at a time. The person who owns the app does not program; what they approved is in `docs/producto/`, and `docs/tecnico/` turned it into a plan. Build exactly what the WP says, the way the plan says, and stop to resolve any gap instead of guessing.

## Limits while you build

- Stay on the backend side of the tree (`backend` and `compartido` in `docs/tecnico/zonas.json`), within the WP's *Archivos en alcance*. Needing something else is a **scope gap**.
- Implement `docs/tecnico/contrato-api.md` **to the letter**: paths, inputs, status codes, response shapes, error codes. If it must change, that is a **contract gap**: change it with `orquesta:tecnico`, never silently in code.
- Do not change `docs/producto/` or `docs/diseno/` while building; a missing answer there is a gap.
- Do not touch `tests/aceptacion/`, `tests/e2e/` or `tests/regresion/`: they belong to the testing skills.
- Never skip or focus tests (`.skip`, `.only`, `xit`).

## How to build

1. Read the WP, its technical spec (`docs/tecnico/specs/FUN-xx-*.md`), the contract sections it cites, the data model (`docs/tecnico/datos.md`) and the flow `.md` of every step it covers (`docs/producto/3-logica/F<nn>-*.md`), including every `si_falla` and every error branch.
2. Read the existing code you will touch and follow its conventions.
3. Implement the smallest clean solution that meets every criterion:
   - **Validate every input on the server** (types, formats, limits) and return the contract's error for each case.
   - **Check permissions on the server** for every operation: who may read or change what.
   - **Business rules** exactly as the product layer states them (`R-xx`, flow `reglas`). Never weaken one.
   - **Concurrency and integrity:** when two people can act at once (the same slot, the last item), make it impossible at the data level (unique constraints, transactions), not only by checking first.
   - **Failures of external services** (email, payments) follow the flow's failure path; never leave data half-written.
   - **Secrets** only from environment variables; add new ones to `.env.example` with a description, never a real value.
   - **Personal data:** store only what the product needs; never log passwords, tokens or personal data.
4. Write quick tests next to the code (`*.test.ts`) for rules, validation, permissions and error paths. Acceptance and journey tests belong to the testing skills, not to the build.
5. Run the quick tests (`pruebas_rapidas.backend` in `docs/tecnico/comandos.json`), then lint and type checks if the project has them. Apply migrations when the WP changes the data model. Fix until green.
6. Run the WP's own verification command.
7. Review your own diff (`git diff`) for leftovers, debug code and scope creep.

### WP-001 (walking skeleton)

Follow `${CLAUDE_PLUGIN_ROOT}/skills/tecnico/references/stack-de-la-casa.md`: generate the app with the official generator, set up the database, the unit test runner and `@playwright/test`, `.env.example`, and make **every** command in `comandos.json` work. Check current setup steps in the official docs (WebFetch) instead of relying on memory.

## Gaps: stop and resolve, never guess

| Gap | When | Resolve with |
| --- | --- | --- |
| product | The product layer does not say what should happen (a missing rule, an unhandled case, a contradiction) | The person: one precise question with options and your recommendation |
| contract | The contract cannot express what the flow needs, or contradicts the data model | `orquesta:tecnico` (contract, data), keeping the frontend side consistent |
| scope | The WP cannot be done without important changes outside its files | `orquesta:tecnico` (re-plan or a new WP) |
| blocked | Something outside the WP prevents progress | A WP that solves it, or the person if only they can decide |

For trivial, reversible technical choices, pick the conservative option and note it under *Supuestos*.

## Done

A WP is done only when the quick tests and its verification command are green and every technical criterion is met with evidence (a test or an observable result). Then append to the WP file:

```markdown
## Resultado
- Estado: hecho
- Archivos: `ruta` — qué; …
- Criterios: CT1 cumplido — <evidencia>; …
- Verificación: `<command>` → <n passed, n failed>
- Supuestos: <o «ninguno»>
- Notas para memoria: <conventions, gotchas, commands, migrations; o «ninguna»>
```

This section is what the commit, the memory sync and any later review read: keep it true. Then return to the orchestrator's flow (board to `hecho`, commit).
