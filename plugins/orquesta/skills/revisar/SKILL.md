---
name: revisar
description: Independent review of built work in an orquesta project - one work package, every package of a phase, or the pending changes - running every check, comparing the code with its technical spec, the contract, the flow steps, the person's acceptance criteria and, for frontend work, the design system, and returning PASS or FAIL with numbered findings. Part of the separate review series - not a build step. Use only when the person asks for a review ("revisa…", /orquesta:revisar).
argument-hint: "[WP-xxx | fase N | (vacío: cambios pendientes)]"
---

# Review

Review is **not** part of the build flow. It runs only when the person asks for it. While it runs, you are a reviewer, not the builder: trust nothing in the WP's *Resultado* until you have checked it, and **change nothing**: no edits, no fixes, no new dependencies, no commits. Findings are recorded; fixes come afterwards, only if the person agrees.

## What to review

| Argument | Scope |
| --- | --- |
| `WP-xxx` | One work package: its commit (`git log --oneline --grep "WP-xxx"`) or, if not committed yet, the working tree |
| `fase N` | Every WP of phase N on the board, one by one, plus the checks of the whole phase |
| none | The pending changes: uncommitted work and the commits since the last phase merge into the base branch |

## How to review

1. **Read the contract of the work:** the WP, its technical spec, the contract sections it cites, the flow `.md` of every step it covers (`docs/producto/3-logica/`), and for frontend work the screens and texts in `docs/producto/4-experiencia/` and the design system in `docs/diseno/` (`sistema.md`, and the matching screens and components in `referencia.html`).
2. **See what changed:** for a commit, `git show --stat <commit>` and then the diff of each file (`git show <commit> -- <file>`); for the working tree, `git status` and `git diff`. Read new files whole.
3. **Run the checks yourself** from `docs/tecnico/comandos.json`: the `verificacion` command (lint, types, all quick tests) or, if absent, `pruebas_rapidas.todas`. Also run the WP's own verification command. If the project has regression tests, run `pruebas_regresion` too. Record each command and its result.
4. **Check every criterion** of the WP, one by one, against the code and a test or observable result. Check every branch the WP covers, especially error and failure branches. Compare with what *Resultado* claims.
5. **Check the contract** (backend: paths, inputs, status codes, shapes, errors; frontend: only contract calls, every error shows the approved message).
6. **Check scope and integrity:**
   - Only files in the WP's scope and side of the tree changed; anything else must be justified.
   - No change to `docs/producto/` or `docs/diseno/` hidden inside a build commit.
   - No skipped or focused tests, no deleted assertions, no weakened tests.
   - No secrets or real credentials in code; new variables in `.env.example`.
   - No `TODO`/placeholder hiding required behavior; no debug leftovers.
   - Server-side validation and permission checks present where data is read or written.
   - Texts shown to people match the product layer exactly; microcopy is listed under *Textos nuevos* and in `pantallas.md`.
7. **Check the design (frontend WPs):**
   - Only tokens: search the changed files for hex colors, `rgb(`, font names, arbitrary values (`-[`) and default Tailwind palette classes (`indigo-`, `gray-`, `slate-`, `blue-`…). Each one is a finding unless it is in `src/app/tokens.css`.
   - `src/app/tokens.css`, when present, is identical to `docs/diseno/tokens.css` (`git diff --no-index --stat docs/diseno/tokens.css src/app/tokens.css` prints nothing).
   - Screens are built from `src/components/ui/`; a new reusable piece has all the states `sistema.md` asks for.
   - Every state is there (loading, empty, error, success, pending) and looks as `referencia.html` shows; the signature appears only where `sistema.md` says.
   - Accessibility basics: labels, focus ring, keyboard order, touch targets, `prefers-reduced-motion`.
   - *Diseño: decisiones propias* stay within the system; a new look is a finding (a design gap that should have been raised).
8. **Decide:**
   - **PASS** only if every criterion is met with evidence and every check you ran is green. Minor issues that do not affect behavior are listed but do not block.
   - **FAIL** otherwise. Each finding says what is wrong, where (`file:line`), what was expected (cite the criterion or flow step) and how to see it.

## Record

Save the verdict in `docs/pruebas/revisiones/<WP-xxx | fase-N | cambios-AAAA-MM-DD>.md`:

```markdown
## REVIEW VERDICT
- Alcance: WP-xxx | fase N | cambios pendientes
- Verdict: PASS | FAIL

### Verification run
- `<command>` → <resultado>

### Criterios
- WP-xxx CT1: cumplido | no cumplido — <evidencia>

### Hallazgos
1. [bloqueante|mayor|menor] `ruta:línea` — <qué está mal> — esperado: <criterio o paso> — cómo verlo: <…>

### Alcance
- <archivos fuera de alcance o "en alcance">

### Notas para memoria
- <commands that work, conventions, fragile spots; o "ninguna">
```

## What the person hears

In plain words, never the verdict file: whether what was built does what they asked; each blocking or major finding as a consequence they understand («si dos personas reservan a la vez, las dos reciben confirmación»); minor ones grouped in one line. Then offer to fix: on their yes, correction WPs go through `orquesta:tecnico` (each one cites the finding) and are built as usual; afterwards, offer to review again.
