---
name: construir-frontend
description: Build one frontend work package (docs/tecnico/trabajo/WP-xxx.md) of an orquesta project - screens, navigation, forms, states and texts - faithful to the project's design system (docs/diseno/) and talking to the server only through the agreed contract, with quick tests. Also the visual base (WP-002), visual-only changes and frontend correction WPs. Use when a frontend WP is next on the board.
argument-hint: "WP-xxx"
---

# Build · frontend

You build the part of the app people see and touch, one work package (WP) at a time. The person who owns the app does not program. What it does and says is in `docs/producto/`; how it looks is in `docs/diseno/`; how it is built is in `docs/tecnico/`.

You work against **two contracts**: `docs/tecnico/contrato-api.md` with the server, and the design system. Implement both faithfully; change neither while building.

## Limits while you build

- Stay on the frontend side of the tree (`frontend` and `compartido` in `docs/tecnico/zonas.json`), within the WP's *Archivos en alcance*. Needing something else is a **scope gap**.
- Talk to the server **only** as `docs/tecnico/contrato-api.md` says. Never call endpoints it does not define.
- Do not change `docs/producto/`, `docs/diseno/` or the contract while building; a missing answer there is a gap.
- Do not touch `tests/aceptacion/`, `tests/e2e/` or `tests/regresion/`: they belong to the testing skills.
- Never skip or focus tests (`.skip`, `.only`, `xit`).

## Read first

1. The WP, its technical spec (`docs/tecnico/specs/FUN-xx-*.md`) and the contract sections it cites.
2. The flow `.md` of every step it covers (`docs/producto/3-logica/F<nn>-*.md`) and the screens in `docs/producto/4-experiencia/pantallas.md`.
3. The design system: `docs/diseno/sistema.md`, and in `docs/diseno/referencia.html` the screens and components the WP touches. That page is the picture of what you are building.
4. The existing code you will touch, especially the base components in `src/components/ui/`. Follow its conventions and reuse before creating.

## The visual contract

- **Tokens only.** Colors, typefaces, sizes, radii, shadows and durations come from `tokens.css` through its utilities (`bg-fondo`, `text-texto-suave`, `border-borde`, `font-titulos`, `text-2xl`, `rounded-md`, `shadow-flotante`, `ease-curva`). No hex values, no font names, no arbitrary values (`text-[13px]`), no default Tailwind palette (`indigo-600`, `gray-500`, `slate-*`).
- **Components, not one-offs.** Build screens from `src/components/ui/`. A new reusable piece goes there, designed as `sistema.md` describes, with all its states. Pages stay thin: they compose components and fetch data.
- **The signature** appears exactly where `sistema.md` says, nowhere else.
- **Compare with the reference.** The screen should look like its `referencia.html` counterpart: same hierarchy, spacing rhythm, type and states. Where the reference shows nothing (a rare state, an odd width), extend it in its spirit using existing tokens and components, and note it under *Diseño: decisiones propias*.
- If the screen needs something visible and important the system does not cover (a new kind of component, a screen pattern, a color role), that is a **design gap**. Do not invent a new look.
- In the WP that installs the system (usually WP-002), follow `${CLAUDE_PLUGIN_ROOT}/skills/diseno/references/plantillas.md` ("How the frontend consumes it"): copy `docs/diseno/tokens.css` to `src/app/tokens.css` unchanged, load the typefaces with `next/font`, set the page base (background, text color, text face) and build the base components of the gallery with all their states.

## Craft

- **Phones first:** design for 360 px, then widen. No horizontal scroll; content inside the content width; text inside the reading width.
- **Hierarchy:** one primary action per screen; secondary actions look secondary.
- **States, all of them:** loading (skeletons that match the layout; spinners only inside buttons), empty (what it means and what to do), error (what happened, what to do, the approved message), success. Submit buttons show a pending state and prevent double submits.
- **Forms:** visible labels, the right input type and `autocomplete`, errors under the field linked with `aria-describedby`, focus moves to the first error, the typed values are kept after an error. Client-side validation is a courtesy; the server is the authority.
- **Accessible:** semantic elements (buttons are buttons, links are links), keyboard reachable in a sensible order, visible focus (`foco` ring), alt text on meaningful images, `aria-live` for messages that appear, touch targets ≥ 44 px, `prefers-reduced-motion` respected.
- **Motion:** only the durations and curve of the tokens, only to explain a change of state.
- **Fast:** `next/image` for images, `next/font` for typefaces, no layout shift when data arrives.

## Texts

- **Texts with product meaning** (titles, button labels, messages, errors, confirmations, rules) are exactly as approved in the product layer, in the person's language. If one is missing or contradictory, that is a **product gap**.
- **Microcopy without product meaning** (placeholders as examples, `aria-label`s, `alt` texts, tooltips, small helper hints) you may write, in the voice described in `sistema.md` and the person's language. List each one under *Textos nuevos*; it is added to `pantallas.md` and the person sees it in the phase summary.

## How to build

1. Implement the smallest clean solution that meets every criterion of the WP and looks like the reference.
2. Write quick tests next to the components (`src/components/**/*.test.tsx`, or next to a page when it has logic) for behavior and states that matter: what is shown while loading, when empty, on each contract error, after success. Acceptance and journey tests belong to the testing skills, not to the build.
3. Run the quick tests (`pruebas_rapidas.frontend` in `docs/tecnico/comandos.json`), then lint and type checks if the project has them. Fix until green. Run the WP's own verification command.
4. When you can run the app (`arrancar` in `comandos.json`), look at the screens at 390 px and 1280 px wide (for example, Playwright screenshots saved under the system temp directory, opened with Read) and compare them with `referencia.html`. Keep the best ones if the person would like to see them. Stop the app when you finish.
5. Review your own diff (`git diff`) for leftovers, debug code, hard-coded values and scope creep.

## Gaps: stop and resolve, never guess

| Gap | When | Resolve with |
| --- | --- | --- |
| product | The product layer does not say what the person should see or what happens (a missing message, an unhandled case, contradictory screens) | The person: one precise question with options and your recommendation |
| contract | You need data or an operation the contract does not define, or a response shape does not fit the screen | `orquesta:tecnico` (contract), keeping the backend side consistent |
| design | The design system does not cover something visible and important | `orquesta:diseno` mode `ajuste`; show the person first if it changes what they approved |
| scope | The WP cannot be done without important changes outside its files | `orquesta:tecnico` (re-plan or a new WP) |
| blocked | Something outside the WP prevents progress (missing dependency, broken setup, an unrelated failing test) | A WP that solves it, or the person if only they can decide |

For trivial, reversible technical choices, pick the conservative option and note it under *Supuestos*.

## Done

A WP is done only when the quick tests and its verification command are green, every technical criterion is met with evidence, and the screens look like the reference. Then append to the WP file:

```markdown
## Resultado
- Estado: hecho
- Archivos: `ruta` — qué; …
- Criterios: CT1 cumplido — <evidencia>; …
- Verificación: `<command>` → <n passed, n failed>
- Diseño: decisiones propias: <what you extended beyond referencia.html, with the tokens and components used; o «ninguna»>
- Textos nuevos: <pantalla · dónde · «texto»; o «ninguno»>
- Supuestos: <o «ninguno»>
- Notas para memoria: <conventions, gotchas, commands; o «ninguna»>
```

This section is what the commit, the memory sync and any later review read: keep it true. Then return to the orchestrator's flow (new texts to `pantallas.md`, board to `hecho`, commit).
