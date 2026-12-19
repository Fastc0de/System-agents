---
name: tecnico
description: The technical layer of an orquesta project (docs/tecnico/) and how to write it - house stack, architecture, data, the frontend↔backend contract, file zones, commands, technical specs per feature, the work board and work packages (WPs). Use after the person's green light to prepare the technical plan, to re-plan after a product change, to resolve a contract or scope gap found while building, to turn a design adjustment into frontend WPs, or to write correction WPs after a review.
argument-hint: "[preparar | replanificar | hueco | correccion | visual]"
---

# Technical layer

The technical layer translates the approved, plain-language product layer (`docs/producto/`) into a plan precise enough to build one package at a time and to check later. Write it in the same language as the product layer. Every technical piece cites the product ids it serves (`FUN-03`, `F01:crear_sesion`, `CA2`).

## References

- `references/stack-de-la-casa.md`: the default stack, default `zonas.json` and `comandos.json`, and the walking-skeleton WPs.
- `references/plantillas.md`: templates for every file in `docs/tecnico/`, plus sizing and splitting rules.

## Rules

1. **Never change a product decision.** If the product layer is ambiguous or contradictory, ask the person; do not guess.
2. **House stack** unless the product truly needs otherwise; record any deviation and why in `arquitectura.md` (and in memory as a decision).
3. **Contract first.** Every interaction between screens and server is in `contrato-api.md` before either side is built, with every error mapped to the exact message the person approved.
4. **Full coverage.** Every acceptance criterion and every step of every approved flow maps to a WP (coverage table in `trabajo/PLAN.md`).
5. **Small packages.** One specialty per WP; size S or M (split anything bigger); explicit files in scope; a verification command.
6. **Security and privacy by default:** validate every input on the server, check permissions on the server, never trust the client, keep secrets in environment variables, store only the personal data the product needs.
7. Keep `zonas.json` and `comandos.json` valid JSON and true to the real tree: the build skills follow them.

## Preparing the plan (after the green light)

1. Read both references. Check current versions and setup of the stack in official docs with WebFetch when it matters; do not rely on memory.
2. Read the approved product layer: `docs/producto/1-idea.md`, `2-funcionalidades.md`, every feature card and flow in `3-logica/` (the generated `.md` of each flow lists every step and branch), `4-experiencia/pantallas.md`, `5-plan-de-fases.md`.
3. Read the design system in `docs/diseno/` (`sistema.md`, `tokens.json`; skim `referencia.html` for the components and screens). It is the visual contract for every frontend WP, as `contrato-api.md` is for the data.
4. If code already exists, read its structure (Glob, then the key files, or `orquesta:explorar`). Respect what is there unless it blocks the product.
5. Write every file in `plantillas.md`: `arquitectura.md`, `datos.md`, `contrato-api.md`, `zonas.json`, `comandos.json`, `specs/FUN-xx-*.md` for every version-1 feature, `trabajo/PLAN.md` and one `trabajo/WP-xxx.md` per work package.
6. Work packages: WP-001 (backend skeleton and tooling) and WP-002 (visual base: tokens, typefaces, page base and the base components of the design system's gallery, with all their states; split into two WPs if it would be larger than M) first. Then, per feature in phase order, usually one backend WP followed by one frontend WP. Technical criteria cite the product criteria (`CT1 (CA2)`) and flow steps (`F01:limite → sí`), including every error branch. Frontend WPs name the screens (`P03`) and components they build, and the matching part of `referencia.html`.
7. Check coverage yourself before building: every v1 feature and each of its criteria has a WP; every step of every approved flow is covered. Fix gaps in the plan now.
8. List the **decisions that belong to the person**: anything with consequences for them (monthly cost, a paid service, hosting, what personal data is kept, a limit of the platform). Do not decide them: prepare plain-language options, consequences and a recommendation, ask, and record the answers.
9. Write down, for memory, the durable technical decisions (stack, deviations, conventions).

## Other tasks

- **Re-plan after a product change:** update specs, contract and WPs; affected WPs already `hecho` that need rework become new WPs.
- **Contract or scope gap** (found while building): change the contract, data, zones or WP as needed, keep frontend and backend consistent, and note in the WP what changed and why.
- **Visual-only change** (after a design `ajuste`): frontend WPs only, one per group of affected screens or components, citing the design version; one of them copies the new `tokens.css` if it changed. Never touch the contract or the backend for a visual change.
- **Correction WPs** (after a review the person asked for, and only with their OK to fix): one WP per failure or per tightly related group, citing the finding or `FALLO-xxx`, the test that must pass (a regression test already in `tests/regresion/` when there is one) and the fix scope. The fix never changes the test.

## What the person hears

After preparing the plan, a five-line summary in plain words: what kind of app it is, where the data lives, how many phases and work packages, the approximate monthly cost if any, and how they will see results. Never paste the technical files at them.
