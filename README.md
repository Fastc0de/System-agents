# System-agents

**Orquesta**: un sistema único de vibe coding para Claude Code, pensado para personas que no programan. Conversas con **un solo agente**, el **orquestador**, en lenguaje natural. Él te guía por cinco etapas para que veas tu app antes de construirla: visión, funcionalidades, lógica, experiencia e implementación. En la etapa de experiencia te propone tres estilos con tus pantallas reales, partiendo de un estilo de la casa cálido y editorial, y tú eliges. Después la diseña, la planifica y la construye él mismo, por fases, cargando en cada momento la **skill** que necesita (diseño, técnica, frontend, backend, memoria). La **revisión y las pruebas** son una serie de skills aparte: te las sugiere, pero solo corren cuando tú las pides.

> **Estado:** v2.0 implementada en [`plugins/orquesta`](plugins/orquesta/): un agente + skills; revisión aparte del flujo.

## Instalación

En Claude Code, dentro de la carpeta de tu proyecto:

```text
/plugin marketplace add fastc0de/system-agents
/plugin install orquesta@system-agents --scope project
```

Después escribe lo que quieres construir, por ejemplo: «Quiero una app para que mi barbería reciba reservas online». Necesitas `node` instalado.

## Documentación

- **[README del plugin](plugins/orquesta/README.md):** uso, skills, revisión aparte y reglas.
- **[Visión del sistema](docs/concepto/VISION-DEL-SISTEMA.md):** el diseño completo y por qué es así (la sección 19 resume el cambio a un agente con skills).
- **[Conversación por etapas](docs/concepto/ETAPAS-DE-CONVERSACION.md):** cómo te habla el orquestador, qué ves y qué decides en cada etapa, y los modos de construcción.
- **[Sistema de pruebas](docs/concepto/SISTEMA-DE-PRUEBAS.md):** cuatro niveles, cuatro especialidades de prueba y registro de fallos; desde la v2, a pedido y fuera del flujo.
- **[Estilo de la casa](plugins/orquesta/skills/diseno/references/estetica-de-la-casa.md):** la estética por defecto, cómo se hace original en cada proyecto y las tres direcciones.
- **[Ejemplo: Barbería Navaja](ejemplos/barberia/):** la capa de producto que produce el orquestador, con sus diagramas, y las tres direcciones visuales.

![Tres direcciones visuales para la barbería](ejemplos/barberia/vistas-previas/diseno-direcciones.png)

## Diagramas del sistema

Cada uno es un `.excalidraw` editable, con su vista previa `.png`. Los diagramas 1, 2, 3 y 6 dibujan el equipo de subagentes de la v1; en la v2 esos papeles son skills del orquestador y la revisión corre aparte (ver la sección 19 de la visión):

1. [Arquitectura](docs/concepto/diagramas/01-arquitectura.png)
2. [Ciclo de vida](docs/concepto/diagramas/02-ciclo-de-vida.png)
3. [Memoria integrada y contexto](docs/concepto/diagramas/03-memoria-y-contexto.png)
4. [Anatomía de una funcionalidad](docs/concepto/diagramas/04-anatomia-de-una-funcionalidad.png)
5. [Conversación por etapas](docs/concepto/diagramas/05-etapas-de-conversacion.png)
6. [Sistema de pruebas](docs/concepto/diagramas/06-sistema-de-pruebas.png)

Para editar un diagrama, abre el `.excalidraw` en [excalidraw.com](https://excalidraw.com) (menú *Open*) o con la extensión de Excalidraw de VS Code.

## Desarrollo

```text
cd plugins/orquesta && node --test tests/*.test.js
claude plugin validate plugins/orquesta
```
