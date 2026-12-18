# Plan — ritmo vertical de `/proyectos` (borde con footer + cortes de grupo + escalón 2xl)

Rondas de `funky-judge`: r01 (PAIR, flow `before-code.md`) adjudicada abajo; r02 (PAIR) ataca solo
las correcciones. Congelado por sha256 en `odd/tasks/judge-r02-catalog-rhythm.marker.md`.

## Decisiones del usuario (verbatim)

- **L1**: «Opción A. Debe coincidir en cualquier resolucion.»
  Etiqueta elegida: «A. Diferenciar: grupos iguales entre sí, borde con footer a SECTION_GAP».
- **L2**: «3. 3. Aplanar: mismos grupos y sin regla completa». Descripcion aceptada: «Los dos cortes
  quedan en mt-12 md:mt-14 (48/56 px) y desaparece la regla completa de "Trabajo anterior"».
- **L3**: «1. 2xl:mt-16 — +8 px (48 / 56 / 64)». Descripcion aceptada: los cortes de grupo quedan
  48 / 56 / 64 px; el borde con el footer no cambia.
  Decision contraria tambien registrada: **no** se extiende el escalon `2xl` al borde con el footer,
  porque obligaria a tocar `SECTION_GAP`/`SECTION_GAP_HALF` (mueve la home) y a extender el parser de
  `scripts/measure-rhythm.mjs`, que solo lee `h-N` y `md:h-N`.

Lectura del plan: (a) el borde `catalogo → footer` vale `SECTION_GAP` —96px bajo 768px, 128px desde
768px— en cualquier resolucion y en cualquier orientacion; (b) los dos cortes de grupo miden los
mismo: 48 / 56 / 64 px; (c) el divisor de "Trabajo anterior" deja de existir como elemento visual.

## Hechos verificados (leidos, no inferidos)

- **P0.1** `app/proyectos/page.tsx` monta `<ProjectsCatalog />` y `<Footer />` seguidos, sin
  espaciador de nivel de pagina entre ambos.
- **P0.2** `components/projects-catalog.tsx` cierra con `<Section insetClassName="px-6"
  className={SECTION_GAP_Y}>`; `SECTION_GAP_Y` = `py-12 md:py-16` (48/64) y ese es su padding
  inferior propio.
- **P0.3** `components/section.tsx` no aporta padding vertical: externo
  `cn("debug-l1", insetClassName ?? "px-6 md:px-12", className)`, interno
  `cn("debug-l2", "mx-auto max-w-7xl", innerClassName)`.
- **P0.4** `components/footer.tsx` abre con `border-t border-border ... py-16`, sin margen superior:
  su `border-t` es la linea que se mide.
- **P0.5** Home: `app/page.tsx` pasa `height={SECTION_GAP_HALF}` a `PageSpacing` en `pricing-contact`
  y `contact-footer`, y `#contacto` aporta `SECTION_GAP_Y` en su contenedor interno; el total visual
  es `SECTION_GAP`.
- **P0.6** Ni `SECTION_GAP` (`h-24 md:h-32`) ni `SECTION_GAP_HALF` (`h-12 md:h-16`) llevan variante
  de orientacion ni de `2xl`, y ningun par de `PAGE_SPACER_CLASSES` aplica a `/proyectos`.
- **P0.7** `GROUP_WRAPPER_CLASS` hoy: `family ""` · `projects "mt-12 md:mt-14"` (48/56) ·
  `earlier "mt-16 pt-7 md:mt-20 md:pt-8"` (92/112).
- **P0.8** El divisor de "Trabajo anterior" existe en CUATRO boards, con dos valores distintos:
  `06-proyectos-desktop.html:373-375` y `09`/`10:373-375` (`margin-top: 80px; padding-top: 32px;
  border-top: 1px solid var(--border)`) y `07-proyectos-movil.html:237` (`margin-top: 64px;
  padding-top: 28px; border-top`). El componente compuso su escalera con los dos: `mt-16 pt-7`
  (64/28) del board movil y `md:mt-20 md:pt-8` (80/32) del de escritorio, y **nunca** implemento el
  `border-top` de ninguno. `grep "c-group"` fuera de `design/` no devuelve hits.
- **P0.9** `scripts/measure-rhythm.mjs` mide `/` y `/proyectos` a 390x844, 768x1024 y 1440x900, y falla
  cuando un hueco entre bloques de `<main>` no es exactamente la suma de espaciadores primitivos
  (`gap - spacerSum`) o cuando esa suma no es {0, half, full}. El padding de bloque se informa y NO se
  afirma: «a section may own its spacing instead of using a page spacer». Sus viewports no llegan a
  1536px, asi que no ve ningun escalon `2xl`.
- **P0.10** `scripts/rhythm-contract.mjs` esta indexado por par de la home; no cambia si no se anade
  un par.
- **P0.11** Ningun test fija `GROUP_WRAPPER_CLASS` ni las clases `mt-16`/`pt-7`/`mt-20`/`pt-8`.
- **P0.12** Precedente vivo de escalon `2xl` en espaciado: `hero-section.tsx:249` `mt-10 2xl:mt-14`
  (+16px), `hero-section.tsx:145` `gap-10 2xl:gap-14` (+16px), `project-detail.tsx:679`
  `pt-22 md:pt-24 2xl:pt-26` (+8px). La nota de `docs/design/sections.md:172-176` («no existe peldano
  `2xl`») es especifica del padding superior del HERO y explica que un `2xl:pt-40` murio por orden de
  cascada; no prohibe un escalon `2xl` de margen. `2xl` = 1536px en Tailwind v4.

## Cambios

- **P1** `app/proyectos/page.tsx`: `<SectionSpacing height={SECTION_GAP_HALF} />` entre
  `<ProjectsCatalog />` y `<Footer />`. Borde = 48+48 / 64+64 = `SECTION_GAP`, sin condiciones.
- **P2** `components/projects-catalog.tsx`: `GROUP_WRAPPER_CLASS` pasa a `family: ""` ·
  `projects: "mt-12 md:mt-14 2xl:mt-16"` · `earlier: "mt-12 md:mt-14 2xl:mt-16"`. Desaparecen
  `mt-16 pt-7 md:mt-20 md:pt-8`.
- **P3** `components/projects-catalog.tsx`: el comentario del bloque («con una regla completa encima y
  mas aire») se vuelve falso; se reescribe a los dos cortes iguales, al escalon `2xl` y al divisor
  retirado.
- **P4** `lib/rhythm.ts`: en el bloque de `SECTION_GAP_Y`, la frase «`components/projects-catalog.tsx`,
  an index route without page spacer pairs, where the section supplies its own vertical rhythm» pasa a
  describir el reparto: el catalogo aporta una mitad y `app/proyectos/page.tsx` la otra. En
  `SECTION_GAP_HALF` se nombra al segundo consumidor. Ningun token gana variante `2xl`.
- **P5** `docs/design/tokens.md`: fila 179 (`SECTION_GAP_Y`, «ver nota») y los bullets 184-194 (sus dos
  consumidores) segun el reparto nuevo.
- **P6** `docs/design/sections.md`: tres sitios. (a) linea 48, definicion del token; (b) lineas 54-55,
  el parrafo del reparto 50/50, que gana al borde del catalogo como segundo caso; (c) lineas 90-92,
  que hoy dicen que `/proyectos` «no consume `PAGE_SPACER_CLASSES`» y que «su ritmo es el de su board
  (48/72px bajo los 64px de la navbar y 48-96px alrededor del catalogo)». Tras P1 la primera frase
  sigue siendo cierta (no se anade ningun par) pero la segunda no: el borde inferior pasa a 96/128 y
  el catalogo consume `SECTION_GAP_HALF` de forma directa via `SectionSpacing`.
- **P7** `docs/design/components-detail.md`: solo las lineas 52-53 («48/56px entre grupos; "Trabajo
  anterior" con `mt-16 pt-7 md:mt-20 md:pt-8 border-t`»), que hoy afirman el divisor, el valor sin
  `2xl` y un `border-t` que el componente nunca declaro — falso ya antes de este plan. Las lineas
  48-50 siguen siendo ciertas tras P1 (el `Section` conserva `SECTION_GAP_Y`): se verifican y no
  cambian.
- **P8** `docs/design/DEAD.md`: fila de la clase retirada, con la cadena `mt-16 pt-7 md:mt-20 md:pt-8`
  como token de la primera celda. DEAD.md solo verifica los tokens entre backticks de esa celda, y
  `.c-group--earlier` no califica: sigue existiendo en cuatro boards.
- **P9** `scripts/rhythm-contract.mjs`, `scripts/measure-rhythm.mjs` y `lib/rhythm.ts` en su parte de
  VALORES: sin cambios.

## Fuera de alcance

- El board `design/projects-catalog/06-proyectos-desktop.html` no se edita: es historia del diseno. La
  retirada de su divisor se registra en `DEAD.md`.
- La home, el reparto 50/50 de `#contacto` y los tokens `SECTION_GAP`/`SECTION_GAP_HALF` no cambian,
  tampoco en `2xl` (decision L3 contraria, registrada arriba).

## Aceptacion

- `pnpm typecheck`, `pnpm test`, `pnpm lint:docs`, `pnpm audit:i18n`, `pnpm build` — la lista de CI.
- `pnpm qa:measure-rhythm` contra build de produccion con el server arriba (base resuelta por
  `scripts/audit-base.mjs`): debe imprimir `OK`, y su informe debe mostrar el hueco hacia el footer
  atribuido a `"h-12 md:h-16"=48/64` y el `pb` del bloque del catalogo en 48/64.
- `pnpm docs:toc --write` para cada doc editado de mas de 120 lineas.
- Rastro del commit: `Docs: <archivo> - <que cambio>` por archivo tocado, y `Risk: none`.
- Pasada visual del dueno a 375px, 1280px y 1920px: tarjeta → linea del footer ≈ 96 / ≈ 128 / ≈ 128, y
  los dos cortes de grupo iguales entre si (48 / 56 / 64).

## Cobertura declarada (corregida tras r01)

Si hay instrumento automatizado del ritmo en `/proyectos`: `pnpm qa:measure-rhythm` afirma que cada
hueco entre bloques es un espaciador primitivo. No afirma el total visual (el padding del bloque no
cuenta como hueco), no mide los cortes internos de grupo y no llega a 1536px. Ese resto sigue siendo
pasada manual del dueno (`docs/design/iteration-guide.md` 12, la CheckList) y el plan lo declara en vez de inventar
cobertura.

## Adjudicacion r01 (PAIR: A=`deepseek-v4.1-flash` · B=`muse-spark-1.3-contributor`)

Artefacto juzgado: sha256 `46e5948c43a4e4579af137b7b8b0588451e9a09890b0635fbca9d1c8753aa989`, 86
lineas. Filas devueltas: A 6, B 2. Verdictos en `odd/tasks/judge-r01-catalog-rhythm-a.md` y `-b.md`.

- **Gana A-001 = B-001** (dos jueces, deterministico): `docs/design/tokens.md:184-194` afirma que el
  catalogo es una ruta de indice sin pares de espaciadores; P1 lo vuelve falso y el plan solo corregia
  `sections.md`. → P5.
- **Gana B-002** (deterministico): la frase falsa de `lib/rhythm.ts` vive en el bloque de
  `SECTION_GAP_Y`, no en el de `SECTION_GAP_HALF`; el plan apuntaba al comentario equivocado. → P4.
- **Gana A-002** (deterministico, matiz del padre): existe `scripts/measure-rhythm.mjs`; «sin test
  automatizado» era falso. Verificado por el padre leyendo sus reglas: no cubre el total. → P0.9 y
  «Cobertura declarada».
- **Gana A-003** (deterministico): la frase «grupos uniformes» no estaba en el artefacto congelado, asi
  que el alcance de los grupos era decision del dueno y no del plan. → resuelta por **L2**.
- **Gana A-004 / A-005 / A-006** (menores): cita del marcador, `pnpm test` ausente, gate de docs y
  rastro `Docs:`/`Risk:`. → corregidos aqui.

Ningun hallazgo fue refutado. El padre comprobo cada uno contra el arbol antes de aceptarlo.

## Adjudicacion r02 (PAIR: A=`deepseek-v4.1-flash` · B=`muse-spark-1.3-contributor`)

Artefacto juzgado: sha256 `f346576d9f551cbd43dbb80bfefa3f435919fc008ecdd094bcb66e4921ec4f7d`, 129
lineas. Filas devueltas: A 4, B 1. Verdictos en `odd/tasks/judge-r02-catalog-rhythm-a.md` y `-b.md`.

- **Gana A-001**: `docs/design/sections.md:90-92` tambien se vuelve falso (el «48-96px alrededor del
  catalogo»); P6 solo nombraba 48 y 54-55. → P6 (c).
- **Gana A-002**: P0.8 era un barrido falso — el divisor vive en cuatro boards, no en uno, y con dos
  valores (80/32 y 64/28). → P0.8 corregido.
- **Gana A-003**: `.c-group--earlier` no califica para `DEAD.md` (sigue existiendo en cuatro boards y
  esa tabla verifica tokens inexistentes). El retirado es la cadena `mt-16 pt-7 md:mt-20 md:pt-8`. →
  P8 corregido.
- **Gana A-004**: las lineas 48-50 de `components-detail.md` no se vuelven falsas; solo 52-53. → P7
  corregido, y anotado que esas lineas ya afirmaban un `border-t` inexistente (defecto previo, se
  corrige en el mismo work unit por ser la misma frase).
- **Gana B-001**: el puntero de la cobertura manual era falso (`verification-layers.md` acaba en la
  seccion 11; la CheckList 12 vive en `docs/design/iteration-guide.md`). → corregido.

**Tope de rondas alcanzado** (dos por artefacto). Riesgo residual declarado: que la lista de frases a
corregir siga incompleta. No se gasta una tercera ronda: se cubre con un barrido `grep` deterministico
por cada frase citada en el momento de implementar, que es evidencia mas fuerte para este tipo de
defecto. Dueno de ese barrido: el padre, en el mismo work unit.
