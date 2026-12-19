# Orquesta

Sistema único de vibe coding para Claude Code, pensado para personas que no programan. Conversas con **un solo agente**, el **orquestador**, en lenguaje natural. Él te guía por cinco etapas para que veas tu app antes de construirla, incluido su aspecto: te propone tres estilos con tus pantallas reales y tú eliges. Después la diseña, la planifica y la construye él mismo, por fases. No hay equipo de subagentes: cada especialidad (diseño, arquitectura, frontend, backend, memoria…) es una **skill** que el orquestador carga cuando la necesita.

La **revisión y las pruebas** no forman parte del flujo: son una serie de skills aparte. El orquestador te las sugiere al cerrar cada fase, pero solo se ejecutan cuando tú las pides.

## Instalación

```text
/plugin marketplace add fastc0de/system-agents
/plugin install orquesta@system-agents --scope project
```

Instálalo **por proyecto** (`--scope project`). El plugin convierte al orquestador en el agente de la sesión, así que no conviene activarlo en todas tus carpetas. Después abre Claude Code en la carpeta de tu proyecto y empieza a hablar:

```text
Quiero una app para que mi barbería reciba reservas online.
```

Requisitos: Claude Code y `node` en el PATH (lo usan los hooks y los scripts).

## Cómo trabajas con él

| Etapa | Qué ves | Qué decides |
| --- | --- | --- |
| 1 · Visión | La ficha de la idea y un mapa de personas | Si la idea quedó bien contada |
| 2 · Funcionalidades | El catálogo con prioridades y su mapa | Qué entra en la primera versión |
| 3 · Lógica | Un diagrama de flujo por funcionalidad (Mermaid y Excalidraw) | Aprobar cada flujo |
| 4 · Experiencia | Bocetos de las pantallas; tres estilos visuales con tus pantallas reales (`direcciones.html`) y, tras elegir, tu app navegable antes de construirla (`referencia.html`) | Qué estilo (o qué mezcla) y si se siente como la imaginas |
| 5 · Implementación | La línea de fases: «Fase 1: ya podrás…» | Luz verde y el modo |

Modos de construcción: **por fases** (se detiene al final de cada fase), **de un tiro** (todo seguido; solo te interrumpe por decisiones tuyas) o **hasta la fase N**. Puedes cambiar cuando quieras: «para aquí», «sigue de un tiro», «¿cómo vamos?».

En cada fase, el orquestador construye los paquetes de trabajo uno por uno (cada uno con sus pruebas rápidas en verde), guarda cada paquete en git y, al terminar la fase, te cuenta qué ya puedes hacer y cómo probarlo.

Los **cambios solo visuales** («otros colores», «más aire en la agenda») van por una vía aparte que no toca la parte que guarda los datos: ajuste del diseño → paquetes solo de frontend.

## Revisión y pruebas: aparte, cuando tú quieras

Nada de esto corre solo. Al cerrar una fase, el orquestador te lo sugiere en una línea; tú decides si lo haces y cuándo, en palabras («revisa la fase 1», «prueba la app como un usuario», «busca fallos en las reservas») o con el comando:

| Comando | Qué hace |
| --- | --- |
| `/orquesta:revisar [WP-xxx \| fase N]` | Revisión independiente: ejecuta todas las comprobaciones y contrasta lo construido con tus specs, el contrato y el diseño. PASS o FAIL con hallazgos numerados |
| `/orquesta:pruebas fase N \| app \| re-prueba FALLO-xxx \| auditoria \| resumen` | Evaluación desde tus specs con las cuatro especialidades, registro de fallos e informe para ti con capturas y video. `auditoria` revisa una app que ya existe |
| `/orquesta:probar-recorridos` · `probar-servidor` · `probar-limites` · `probar-experiencia` | Una sola especialidad: recorridos en navegador real · reglas y permisos · casos límite y seguridad básica · móvil, accesibilidad, textos y diseño |

Mientras revisa, el orquestador no arregla nada: anota. Después te cuenta el resultado en simple y te ofrece corregir lo que falló; si dices que sí, planifica paquetes de corrección, los construye y te ofrece volver a probar.

## El estilo de la casa

Por defecto, cada app parte de una estética **cálida, editorial y serena**, inspirada en el lenguaje visual de Anthropic: fondos de papel, letras de libro en los títulos, un solo color de acento terroso, mucho aire y movimiento sobrio. No es un uniforme: en cada proyecto se proponen tres direcciones (A · fiel a la casa, B · la casa con el mundo de tu producto, C · un salto más atrevido), cada una con una **firma** propia, y si ya tienes marca, tu marca manda. La guía completa está en [`skills/diseno/references/estetica-de-la-casa.md`](skills/diseno/references/estetica-de-la-casa.md); un ejemplo real, en [`ejemplos/barberia`](../../ejemplos/barberia/).

## Un agente y sus skills

| | Nombre | Para qué |
| --- | --- | --- |
| Agente | `orquestador` (opus) | Conversa contigo, escribe tu capa de producto y los flujos, y construye la app cargando las skills; te reporta en simple |
| Skill de flujo | `orquesta:producto` | Las cinco etapas, plantillas, formatos de flujos y visuales, reglas de lenguaje. `validar`, `generar`, `todo` |
| Skill de flujo | `orquesta:diseno` | Estilo de la casa, tres direcciones visuales, sistema de diseño y ajustes; validador de tokens. `direcciones`, `sistema`, `ajuste`, `validar`, `generar` |
| Skill de flujo | `orquesta:tecnico` | Capa técnica: stack de la casa, datos, contrato frontend↔backend, paquetes de trabajo, re-planes y paquetes de corrección |
| Skill de flujo | `orquesta:construir-backend` | Construir un paquete de servidor, datos y reglas (también el esqueleto) |
| Skill de flujo | `orquesta:construir-frontend` | Construir un paquete de pantallas, fiel al sistema de diseño (solo tokens y componentes base) |
| Skill de flujo | `orquesta:explorar` | Responder una pregunta concreta sobre el código o mapear una app que ya existe |
| Skill de flujo | `orquesta:memoria` | La memoria del proyecto: `init`, `load`, `sync`, `archive`, `status` |
| Skill de revisión | `orquesta:revisar` | Revisión independiente de un paquete, una fase o los cambios pendientes |
| Skill de revisión | `orquesta:pruebas` | Evaluaciones (fase, re-prueba, app, auditoría) y registro de fallos |
| Skill de revisión | `orquesta:probar-recorridos` · `orquesta:probar-servidor` · `orquesta:probar-limites` · `orquesta:probar-experiencia` | Las cuatro especialidades de prueba |

## Lo que crea en tu proyecto

```text
docs/
  producto/        tu capa, en lenguaje natural
  diseno/          el aspecto de tu app: direcciones, tokens, sistema y referencia navegable
  tecnico/         la capa técnica: contrato, datos, tablero y paquetes de trabajo
  pruebas/         solo si pides revisión o pruebas: revisiones, planes, registro de fallos, informes
  project-memory/  la memoria del proyecto
tests/
  aceptacion/ · e2e/ · regresion/   pruebas de la serie de revisión (solo si las pides)
```

## Reglas que se cumplen solas (hooks)

| Hook | Evento | Qué garantiza |
| --- | --- | --- |
| `guardia.js` | PreToolUse | Un solo agente: no se lanzan subagentes (cada especialidad es una skill). Nadie escribe a mano `tokens.css`; nadie salta ni aísla pruebas; nada de git destructivo (push forzado, `reset --hard`, `clean -f`, descartar archivos, borrar ramas a la fuerza, `rebase`, `--amend`); no se leen secretos (`.env`, claves); se lee con propósito (nada de archivos generados o enormes de una vez) |
| `diagramas.js` | PostToolUse | Al guardar un flujo o un visual: valida, genera el `.md` y el `.excalidraw` y devuelve los errores |
| `diseno.js` | PostToolUse | Al guardar `docs/diseno/tokens.json`: valida roles, contraste AA y tipografías, y genera `tokens.css` |
| `inicio.js` | SessionStart | Retoma donde quedaste: memoria, etapa, tablero y fallos pendientes |

## Scripts

```text
node skills/producto/scripts/diagramas.js validar|generar <ruta>... | todo [raíz]
node skills/diseno/scripts/tokens.js validar|generar <tokens.json|raíz>
node skills/pruebas/scripts/registro.js resumen|siguiente|validar [raíz]
node skills/memoria/scripts/archive.js <raíz> [--dry-run]
```

## Pruebas del plugin

```text
node --test tests/*.test.js
```

## Límites conocidos

- La guardia reconoce al orquestador por el `agent_type` que Claude Code pasa a los hooks. Si un entorno no lo enviara, las reglas quedan solo como instrucciones.
- Con un solo agente, el orquestador lleva la conversación y la construcción en el mismo contexto: por eso lee con propósito y guarda lo importante en los documentos y en la memoria del proyecto.
- Sin revisión automática, nada verifica de forma independiente lo construido hasta que la pidas: las pruebas rápidas de cada paquete son la única red dentro del flujo. Pide `/orquesta:revisar` o `/orquesta:pruebas` antes de publicar o de mostrar la app a otros.
- Las pruebas de seguridad son básicas, no una auditoría profesional.
- Las direcciones y la referencia son HTML que abres en tu navegador; las tipografías vienen de Google Fonts, así que se ven completas con internet.
- Publicar la app en internet requiere tu cuenta de alojamiento y tu OK sobre el costo.
- Los hooks necesitan `node`; si falta, fallan abiertos (no bloquean).
