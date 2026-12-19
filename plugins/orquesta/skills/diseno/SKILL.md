---
name: diseno
description: The design layer of an orquesta project (docs/diseno/) and how to make it - the house aesthetic (warm, editorial, calm, inspired by Anthropic's visual language), the three visual directions offered in stage 4, the design system (tokens.json → tokens.css, sistema.md, referencia.html) the frontend is built against, and visual-only adjustments. Use in stage 4 to propose directions and write the chosen system, for a visual change or a design gap found while building, to validate design tokens, or when someone asks what the house style is.
argument-hint: "[direcciones | sistema | ajuste | validar | generar]"
---

# Design layer

How the app looks and feels, decided with the person before anything is built, and kept as a contract while it is built. The person agreed **what** the app does and says (`docs/producto/`); here you decide **how it looks**, with them choosing between real options, and you leave a system precise enough that every frontend work package looks like the same app.

## References

- `references/estetica-de-la-casa.md`: the house aesthetic: principles, baseline tokens, typefaces, components, the never-list, the signature, the three directions and the experience options.
- `references/plantillas.md`: `direcciones.html`, `tokens.json`, `sistema.md`, `referencia.html`, adjustments, and how the house stack consumes the tokens.

## Rules

- Design work writes only in `docs/diseno/**`. Never change the product layer from here: if a screen, a text or a state is missing or contradictory, ask the person first.
- Never write `docs/diseno/tokens.css`: a hook generates it from `tokens.json` and tells you about any error (fix `tokens.json` until it is valid).
- Use WebFetch/WebSearch only to look at references the person mentioned, or to confirm a typeface exists on Google Fonts.
- Never use Anthropic's or Claude's name, logo, mark, illustrations or commercial typefaces; the house is *inspired by* that look.

## Before you start

1. Read both references. They are the foundation of every brief.
2. Read `docs/producto/1-idea.md` (who uses the app, where, on what device), `docs/producto/4-experiencia/pantallas.md` (every screen, its content, states and exact texts, and the **Estilo** section: how it should feel, references, existing brand, device priority, chosen direction and options), the wireframes `docs/producto/4-experiencia/*.visual.json` and the `ve` fields of the flows.
3. If `docs/diseno/` already exists, read it: you are adjusting, not starting over.

## Modes

### `direcciones` (stage 4)

Write `docs/diseno/direcciones.html` with three directions: **A · Casa**, **B · Casa + mundo**, **C · Salto** (house guide, section 6).

- Think first about the product's world: the trade, the place, the materials, the people, the moment of use. B and C come from there; the signature of each direction too.
- Each direction differs from the others on at least three axes. Put them side by side in your head before writing: if two could be mistaken for each other, change one.
- Use the two most representative screens of the main journey, with the **approved texts** and realistic sample data (names, prices, times that fit the app). Never lorem ipsum, never invented copy.
- If the person has a brand, it leads all three directions; vary layout, type pairing and signature around it.
- Choose the experience options that fit this app (house guide, section 7) and recommend one choice for each.

### `sistema` (after the person chooses)

Start from the chosen direction, any mix, and the answers on the experience options (all in the **Estilo** section).

1. `tokens.json` first (template in `plantillas.md`). Save it and fix every error the hook returns; resolve its warnings or justify them in `sistema.md`.
2. `sistema.md`: every component the screens need, with every state; the signature and where it appears; motion; imagery; voice.
3. `referencia.html`: links `tokens.css`, shows the gallery and **every screen of `pantallas.md`** with its states, navigable like the app.

A mix that does not hold together is resolved into the closest coherent system; tell the person what you changed and why.

### `ajuste` (a visual change, or a design gap found while building)

Change only what the change needs: `tokens.json` (raise `version`), `sistema.md` (a *Historial* row with affected screens and components) and `referencia.html`. For a design gap, design the missing piece in the spirit of the system and answer exactly what the screen needs. List every affected screen and component: if code exists, they become frontend-only work packages (`orquesta:tecnico`).

## Quality bar

Before showing anything, go through section 8 of the house guide. Also:

- Look at your HTML as the person will: does each direction have a clear idea, or is it a template with new colors?
- Hierarchy: one primary action per screen, headings that read first, nothing competing with it.
- Phones first: at 360 px nothing is cut, nothing scrolls sideways, every tap target is ≥ 44 px.
- States are designed, not forgotten: empty, loading, error, success, disabled, pending.
- The signature is present in two or three places and absent everywhere else.

## What the person hears

No jargon, no hex codes.

- **Directions:** the file to open with a double click, then each one in two lines: «A «<nombre>»: cómo se siente. Qué la hace distinta.» and your recommendation in terms of their app. Then the experience options, each with its choices and your recommendation.
- **System:** `referencia.html` («puedes tocar los botones para pasar de pantalla») and «¿Se siente como la imaginas?».
- **Adjustment:** what changed, which screens it touches, and the updated reference.

Keep, for memory, the durable visual decisions: chosen direction, typefaces, signature.

## Tools

A hook validates `docs/diseno/tokens.json` on every save and regenerates `tokens.css`. To run it by hand:

```text
node "${CLAUDE_PLUGIN_ROOT}/skills/diseno/scripts/tokens.js" validar <tokens.json|project-root>
node "${CLAUDE_PLUGIN_ROOT}/skills/diseno/scripts/tokens.js" generar <tokens.json|project-root>
```

The script prints a JSON report; exit code 1 means at least one error. When invoked as a command with `validar` or `generar`, run the matching line and summarize the result in plain language.
