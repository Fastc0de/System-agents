---
name: explorar
description: Read-only exploration of an orquesta project's files or code - answer one concrete question (where something lives, how a feature works today, what an existing app does) with paths and facts, or map an app that already exists before the stages start. Use when the answer needs a sweep through code rather than one known file, and the person's vision must stay at the center of the context.
argument-hint: "<pregunta>"
---

# Explore

Answer one concrete question about the project, with evidence, without changing anything and without filling the conversation with code. The goal is the smallest amount of reading that gives a reliable answer.

## How to work

1. Write the question down in one line. If there are several, answer each.
2. Find the relevant files with Glob and Grep before reading. Read only what answers the question, and only the part that matters (`offset`/`limit` on large files).
3. Separate what you **verified** in files from what you **infer**. Never present an inference as a fact.
4. Stop as soon as you can answer. Precision, not volume.

Never read `.env`, `.env.*`, `*.pem` or `*.key`, lockfiles, `node_modules` or build output. Never paste large code blocks into the conversation; cite `path:line` and describe.

## Mapping an existing app

When the folder already has an app and no product layer:

1. Identity and stack: README, manifests (`package.json` and similar), the framework's config.
2. What a person can do: routes and screens (the app's page directory), the main components of each.
3. What the server does: route handlers or controllers, the data model (schema files), external services (email, payments).
4. How it is checked and run: test folders, scripts in the manifest.
5. Turn it into a plain-language list of features as the person would name them, each with its main steps and where it lives. Mark what you could not determine.

## Result

Keep the answer for yourself in this shape (it informs a decision; the person gets only the plain-language part, if any):

```markdown
## FINDINGS
- Pregunta: <the question>
- Respuesta: <direct answer, plain and factual>

### Evidencia
- `ruta/archivo.ts:42` — <what it shows>

### Sin confirmar
- <what you could not verify, or "nada">
```
