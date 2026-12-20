# RFC: Catálogo — títulos, grafos, métricas y limpieza de diseño

> **STATUS: IMPLEMENTED 2026-12-19. Decisión congelada.**
> Resuelve `docs/backlog.md` §2 (títulos), §3 (grafos) y §5 (Orca Status),
> documenta el ritmo del encabezado y retira los boards de diseño ya
> implementados.

## Contexto

El detalle de proyecto pinta el título como dos spans y parte el texto por
espacios para pintar la última palabra con acento (`components/project-detail.tsx`
376-379). Un título de un solo token queda entero en morado; uno con guion no
se puede partir. Los títulos de las fichas siguen Title Case (`Gestión de
Apoyos Sociales`, `Funky AI`), y el nodo raíz del grafo de arquitectura debe
decir el mismo título.

Además, el grafo de arquitectura de las fichas nuevas se veía pobre frente a
`funky-ai`: Forge y Secure eran cuatro tarjetas planas (Secure sin
descripciones), y Orca Status tenía grupos sin descripción y una cadena de
salida sin detalle. La información actualizada de estos proyectos está en el
worktree `M:/worktrees/maxgb23-portfolio/projects-catalog`, en
`docs/projects/candidatos/` (modificados/untracked: `portfolio-funky-forge.md`,
`portfolio-funky-secure.md`, `gentle-pi-orca-status-portfolio.md` y los dos
`portfolio-npm-launch-*`); esa es la fuente, no se copian esos docs a esta rama.
La data de ese worktree se queda untracked por ahora.

Los boards `design/projects-catalog/` (06–10) fueron el registro de fase 0 del
catálogo; todos sus patrones ya están implementados en main y sus comentarios
están resueltos. Sus 5 HTML con fuentes embebidas (~1.4 MB) son los únicos
`.html` rastreados y hacen que GitHub cuente HTML como lenguaje dominante.

## Decisiones

### D1. Títulos en Title Case, sin guion y de dos o más palabras

- `funky-forge` → **`Funky Forge`**
- `funky-secure` → **`Funky Secure`**
- `gentle-pi-orca-status` → **`Orca Status for Gentle Shell`**
- Todos en Title Case, sin guion y con dos o más palabras; el detalle pinta la
  última palabra en acento (`Forge`, `Secure`, `Shell`). No se acepta el guion
  como sustituto de palabras separadas.
- El `name` raíz de `architecture` usa el mismo título Title Case de la ficha.
  Se alinean también `Funky AI` y `Funky Theme`, que tenían el slug en
  minúsculas en el grafo. La regla queda cubierta por test.

### D2. Orca Status nombra gentle-shell en el título

El título de la ficha es `Orca Status for Gentle Shell`. El `hook` y la
`category` no cambian; `gentle-shell` ya está en tags, stack, summary y alts, y
el título es el lugar elegido para que la ficha lo diga de entrada.

### D3. Datos de arquitectura más ricos dentro de `NodeL`

Se mantiene el renderer de árbol (`components/project-architecture.tsx`) y el
tipo `NodeL { name, description?, children? }`. No se agregan campos de flujo,
conectores ni SVG: la mejora es de **datos** (más grupos con descripción y
bullets hijos en cada capa), como el grafo de `funky-ai` que sirve de
referencia.

- `Funky Forge`: cuatro capas (Pack del método, CLI, Artefactos del proyecto,
  Informes de compuerta), cada una con descripción y tres o cuatro hijos que
  salen de las tablas del doc: fases, comandos y códigos, artefactos por fase
  y contrato del informe de compuerta.
- `Funky Secure`: cuatro capas (`targets`, `collectors`, `reglas puras`,
  `reporte/render`) con descripción y bullets de sus hechos, contrato JSON y
  códigos de salida.
- `Orca Status for Gentle Shell`: raíz con gentle-shell; grupos de canales,
  cuatro módulos, procedencia del revert (las cuatro guardas) y cadena de
  salida; se agregan descripciones a los grupos y a los nodos de la cadena de
  salida.

### D4. Espaciado del encabezado del catálogo: se mantiene igual

El encabezado de `/proyectos` conserva `pt-28 md:pt-32` (112/128px totales):
64px de navbar + 48/64px de aire, exactamente el mismo `SECTION_GAP_Y` que
separa el título del primer grupo. Aunque el aire de arriba parece mayor, es
efecto óptico: el navbar fijo está transparente y sin borde en el top (mismo
default que el hero), así que su altura de 64px se funde con el fondo oscuro y
el ojo lee un solo bloque. Las medidas reales dan 48/48px en mobile y 64/64px
en md/desktop.

- **Descartado** bajar más el título (`pt-24 md:pt-28`): dejaba 32/48px arriba
  contra 48/64px abajo, rompiendo la consistencia.
- **Descartado** tocar el navbar (borde o fondo al top): su comportamiento
  transparente/sin borde es el default de páginas como el hero y no se cambia.
- La decisión vive en el canon vivo (`docs/design/components-detail.md` 4.5b y
  `docs/design/sections.md`).

### D5. Métricas de tarjeta más cortas y `Cero` para Orca Status

Las métricas de tarjeta de las tres fichas nuevas eran demasiado largas y
partían el pill en dos líneas frente a `10 commands · 443 tests · 27 rules` de
`Funky AI`. Quedan así:

- `Funky Forge`: `Precio defendible · 4 compuertas` / `Defensible price · 4 gates`
- `Funky Secure`: `13 reglas · veredicto · plan ejecutable` /
  `13 rules · verdict · executable plan`
- `Orca Status for Gentle Shell`: `La fila de estado dice la verdad` /
  `The status row tells the truth`

En la pestaña de métricas de Orca Status, el valor `0` de
"dependencias de runtime" pasa a **`Cero`** / **`Zero`**, para que el hecho
venda mejor a simple vista que un cero suelto.

### D6. Retirar los boards `design/projects-catalog/`

Se eliminan del árbol rastreado los 7 archivos de `design/projects-catalog/`
(los 5 HTML 06–10, `comments.json` y `design.json`) y se conserva
`design/system.md`. Todos los boards están implementados en main; sus fuentes
de canon quedan en `docs/design/components-detail.md` 4.5b/4.6 y en la
historia de git.

- **Descartado** conservarlos con `.gitattributes` (`design/** linguist-documentation`):
  evita el conteo de lenguaje en GitHub, pero mantiene 1.4 MB y 4.223 líneas
  de boards que ya no son canon ni fuente de nada vivo.
- **Descartado** conservar uno o dos: un registro parcial no tiene valor de
  canon y mantiene el mismo tipo de archivo dominante.

## Alternativas descartadas (resumen)

- Aceptar guion y adaptar el split: obliga a una excepción en el componente y
  el título no cumple dos palabras. Descartada.
- Poner gentle-shell solo en hook o categoría: el dueño pidió que esté en el
  título. Descartada.
- Agregar campos `flow`, `order` o `edge` a `NodeL`: el renderer es un árbol de
  tarjetas y la riqueza visible se consigue con grupos y bullets; un modelo de
  flujo sería un rediseño de componente fuera de este pedido. Descartada por
  ahora.
- Copiar los docs candidatos del worktree a main: mezcla docs de trabajo con
  datos de ficha; solo se usa su información para los `data/projects/*.ts`.
  Descartada; se quedan untracked en su worktree.

## Alcance

- `data/projects/funky-forge.ts`, `data/projects/funky-secure.ts`,
  `data/projects/gentle-pi-orca-status.ts`, `data/projects/funky-ai.ts`,
  `data/projects/funky-theme.ts`: títulos, métricas y datos de arquitectura.
- `scripts/audit-i18n-content.mjs`: allowlist de tokens propios que cambian.
- `data/projects.titles.test.ts`: contrato de títulos (Title Case, dos o más
  palabras, sin guion) y paridad título ↔ raíz del grafo.
- `docs/backlog.md`: retirar los ítems resueltos.
- `design/projects-catalog/`: eliminado del árbol; `design/system.md` se queda.
- `docs/design/components-detail.md` y `docs/design/sections.md`: decisión de
  ritmo del encabezado.

## Verificación

- `pnpm typecheck`, `pnpm test`, `pnpm lint:docs`, `pnpm audit:i18n`,
  `pnpm build`.
- Medición en navegador de `/proyectos` y de las fichas: títulos Title Case con
  acento en la última palabra, raíz del grafo igual al título, grafos con
  grupos y bullets nuevos, pills de métrica en una línea y métrica `Cero`/`Zero`
  en Orca Status.
- `git ls-files design/projects-catalog` vacío; el resto de `design/` intacto.
