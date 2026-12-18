# Backlog

Ideas y direcciones que todavía no son canon ni RFC. Cuando una se elige, se
escribe su RFC en `docs/rfcs/` (con las alternativas descartadas) y recién
entonces se implementa. Este doc no afirma cómo funciona el sitio hoy; para eso
está el mapa de `docs/README.md`.

## 1. Taxonomía del catálogo (`/proyectos`)

**Origen**: conversación del 2026-12-18, después de sumar `gentle-pi-orca-status`,
`funky-forge` y `funky-secure` al catálogo.

**Observación del dueño**: el catálogo ya reúne proyectos de naturalezas
distintas y el agrupamiento actual no las refleja. Quedó pedido evaluar separar:
CLIs y paquetes npm para la comunidad (la familia funky, donde el agente es el
intermediario), aplicaciones web (varias en producción con usuarios activos),
extensiones o plugins para herramientas, y videojuegos. Por ahora **no se
implementa**; esto es el registro de la idea.

**Cómo agrupa hoy** (`lib/projects-catalog.ts`, `groupCatalog`): un grupo de
familia por linaje (`funky-ai` + `funky-forge` + `funky-secure`), un grupo de
activos sin familia (`caf`, `presidencia`, `one-click-ti`, `autoshop`,
`color-highlight-v2`, `funky-theme`, `gentle-pi-orca-status`) y "Trabajo
anterior" con todo `status: "finished"` (`cumyxel`, `grinchmas-kart`, que son
justamente los videojuegos). El eje actual mezcla linaje y estado.

**Eje propuesto (a decidir)**: tipo de producto como grupo primario.

| Grupo candidato | Fichas de hoy |
|---|---|
| CLIs y paquetes npm para la comunidad | `funky-ai`, `funky-forge`, `funky-secure` |
| Extensiones y plugins para herramientas | `color-highlight-v2`, `funky-theme`, `gentle-pi-orca-status` |
| Aplicaciones web | `caf`, `presidencia`, `one-click-ti`, `autoshop` |
| Videojuegos | `cumyxel`, `grinchmas-kart` |

**Preguntas abiertas**

- ¿Tipo como grupo primario con el linaje como agrupación interna, o linaje
  primario y tipo como etiqueta?
- ¿Qué pasa con "Trabajo anterior"? Si el tipo es primario, los juegos
  `finished` quedan en su grupo; ¿se conserva una sección final para archivados
  o desaparece?
- ¿Cada ficha vive en un solo grupo? (regla propuesta: sí, uno solo.)
- ¿Los nombres de grupo van bilingües vía `data/translations.ts`? (sí, por la
  regla de i18n; la redacción exacta queda por definir.)
- ¿El sello de estado sigue igual dentro de cada grupo (`pre-release`,
  `finished`)?
- ¿Qué toca esto? `lib/projects-catalog.ts` y sus tests,
  `docs/design/components-detail.md` (agrupación del catálogo) y
  `data/translations.ts`. La home no se toca: los 3 featured y la grilla de 6
  siguen igual.

**Criterio de cierre de este ítem**: se elige una dirección, se escribe el RFC
en `docs/rfcs/` y se implementa con ese RFC aprobado. Hasta entonces, el
agrupamiento no se toca.

## 2. Títulos de las fichas nuevas: mínimo dos palabras

En el detalle, el título se pinta con la última palabra en acento (estilo de
`Funky AI`), porque el componente parte el texto por espacios. `funky-forge`
(un solo token con guion) y `funky secure` no cumplen el mínimo de dos palabras:
`funky-forge` pinta todo el título en morado y `funky secure` queda en
minúsculas. Candidatos: `Funky Forge`, `Funky Secure`. Revisar que ningún otro
título quede en un solo token. Decidir si el título admite guion o se normaliza
a palabras separadas.

## 3. Grafos de arquitectura: calidad visual

Los grafos de la pestaña "Grafo Arquitectura" (tarjetas planas en árbol: raíz y
hijos numerados 01–04) se ven pobres. El dueño pidió mejorarlos. Ideas:
representar flujos o capas para Forge y Secure (son pipelines, no árboles),
conectores con dirección, mejor jerarquía tipográfica y evaluar traer SVGs para
el grafo. Pregunta abierta: si `NodeL` (`name` / `description` / `children`)
alcanza o necesita una forma de flujo/orden.

## 4. Iconos de stack (brands) faltantes

`StackIcon` cae a las dos primeras letras del tag cuando no está en
`brandSlug` (`components/icons/stack-icon.tsx`): hoy se ve "PI", "OR", "GE" en
`gentle-pi-orca-status` y faltan JSDoc y Markdown en `funky-forge`. Para sumar
uno: SVG fuente en `public/brands/`, `pnpm icons:build` (rasteriza a WebP y
actualiza el ledger `scripts/brand-icons.manifest.json`) y entrada en
`brandSlug`. Falta decidir el origen y la licencia de los logos de pi, Orca y
gentle-shell (no están en Simple Icons).

## 5. `Orca Status`: mencionar que es para gentle-shell

La ficha debe decir que es para gentle-shell; hoy el hook habla de "extensión
de pi" y gentle-shell solo aparece como tag. Decidir si va en el hook, en
`category` o en el título.
