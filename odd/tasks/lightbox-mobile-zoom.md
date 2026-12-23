# Feature: zoom tactil en el lightbox de proyectos (lightbox-mobile-zoom)

Objetivo: pinch y doble-tap para ampliar la imagen del lightbox en mobile, pan acotado y
salida por borde para cambiar de imagen (issue #83). Rama `feat/lightbox-mobile-zoom`;
entrega: un PR contra `main`; runner: `pnpm test` + `pnpm typecheck` + `pnpm build` +
driver WebKit manual con server de produccion.

## Specs

- **S1 (pinch).** Dos dedos sobre el visor escalan la imagen de forma continua entre 1x y
  3x, anclados al punto medio entre los dedos; mientras el gesto dura, mover el punto
  medio tambien desplaza la imagen. La escala nunca baja de 1x.
- **S2 (doble-tap).** Un doble-tap (< 300ms entre taps, < 25px de distancia) sobre la
  imagen pintada alterna 1x <-> 2.5x anclado al punto del tap. El letterbox y el backdrop
  conservan su comportamiento actual (tap cierra el visor).
- **S3 (pan y borde).** Con zoom activo, arrastrar con un dedo desplaza la imagen acotada
  a sus bordes; empujar mas alla del borde horizontal acumula recorrido y a ~60px navega
  a la imagen siguiente/anterior y reinicia el zoom. El swipe horizontal de navegacion
  solo aplica en reposo (1x).
- **S4 (reinicio y cierre).** El zoom se reinicia al cambiar de imagen y al cerrar. Back
  del sistema, Escape, X y backdrop siguen cerrando el visor en un paso; el zoom no agrega
  entradas de historial ni rompe el contrato de overlay-back.
- **S5 (coste y entrada).** Implementacion sin dependencias y transform-only sobre el
  stage de la imagen (refs por frame, sin estado React por movimiento, sin reflow).
  `touch-action` pasa de `pan-y` en reposo a `touch-none` con zoom; `will-change: transform`
  solo con zoom; la transicion programatica del toggles respeta `prefers-reduced-motion`.
- **S6 (verificacion local).** Pasan aqui: `pnpm typecheck`, `pnpm test`,
  `pnpm lint:docs`, `pnpm audit:i18n`, `pnpm build`; con `pnpm start`:
  `node scripts/lightbox-zoom.mjs` (nuevo driver WebKit manual),
  `node scripts/mobile-anchor-jump.mjs`, `node scripts/navbar-active.mjs` y
  `pnpm qa` (4 guards en esta rama; `overlay-back.mjs` vive en el PR #82 de #79).

## Tasks

- [x] T1 — Zoom core en `components/project-detail.tsx`: refs de punteros/zoom/gesto,
  apply/clamp/hit-test transform-aware, pinch/doble-tap/pan/borde y reset por cambio/cierre.
- [x] T2 — Driver WebKit manual `scripts/lightbox-zoom.mjs` (RED antes de la logica, GREEN
  despues) cubriendo S1-S4.
- [x] T3 — Docs duenos: `docs/design/pointer-gestures.md` (regla 12 y caso canonico del
  zoom), `docs/design/components-detail.md` (lightbox: gestos, touch-action, reset) y
  estado del ledger.

## Log

- **L1 (alcance de sesion, resumen):** el usuario pidio un zoom natural de lightbox en
  mobile (pinch, doble-tap, pan) como feature separada, con su issue propio y su PR
  propio. Acepto la opcion 2 para el borde: mientras hay zoom, arrastrar hace pan
  acotado; al llegar al borde, seguir arrastrando acumula y navega a la imagen
  siguiente/anterior reiniciando el zoom, sin UI extra de reset. Umbral ~50-60px.
- **L2 (issue creado):** GitHub issue #83, con el diseno acordado y criterio de cierre
  observable. Rama `feat/lightbox-mobile-zoom` creada desde `origin/main` (`0804678`).
- **L3 (diseno):** Pointer Events multi-puntero (`Map<pointerId,{x,y}>`) con refs; el
  `transform` (`translate3d` + `scale`) se aplica al `div` stage de la imagen (no al
  `<figure>`, para mantener flechas y caption fijos). Hit-test del rect pintado
  transform-aware para que el tap en letterbox/backdrop siga cerrando. Doble-tap con
  timing propio; el reset por borde usa overflow horizontal acumulado tras el clamp.
- **L4 (RED observado, 2026-12-23):** `node scripts/lightbox-zoom.mjs` contra el build
  anterior fallo 15 checks (Z1 pinch sin escala, Z2/Z3/Z4/Z5 sin zoom, touch-action
  sin cambio); el driver detecta la ausencia real.
- **L5 (GREEN observado):** tras implementar T1: `pnpm typecheck` PASS, `pnpm build`
  PASS; con `next start -p 3000`, `node scripts/lightbox-zoom.mjs` -> `OK: lightbox
  zoom verified in WebKit` (Z1 pinch/pan, Z2 doble-tap anclado y toggle, Z3 clamp +
  empuje de borde next/prev, Z4 flechas/cierre/reapertura/reduced-motion, Z5 back sin
  entrada extra de historial).
- **L6 (suite local + commit, 2026-12-23):** `pnpm test` 135/135, `pnpm lint:docs` 0
  bloqueantes (5 avisos C4 preexistentes), `pnpm audit:i18n` 0, `pnpm build` PASS,
  `node scripts/navbar-active.mjs` PASS, `node scripts/mobile-anchor-jump.mjs` PASS
  (un fallo intermitente preexistente en el primer intento, paso al repetir),
  `pnpm qa` 4/4 (esta rama aun no trae el guard overlay-back de #82) y
  `node scripts/lightbox-zoom.mjs` PASS contra el build de produccion. Work unit
  `94379a8` en la rama `feat/lightbox-mobile-zoom`; PR contra `main` con
  `Closes #83`.
- **L7 (integracion con #79, 2026-12-23):** merge de `origin/main` (PR #82 ya
  mergeado) en `feat/lightbox-mobile-zoom`; unico conflicto en
  `docs/design/components-detail.md` (se conservan los dos bullets: zoom y back).
  Ajuste en `scripts/lightbox-zoom.mjs` Z5: con el contrato de back de #79, el
  primer back cierra el visor y deja en `/proyectos/caf`; el segundo vuelve a
  `/proyectos` (confirma que el zoom no agrega entradas). Verificacion combinada:
  typecheck, test 135/135, lint:docs 0 bloqueantes, audit:i18n 0, build PASS; con
  server de produccion: lightbox-zoom PASS, overlay-back PASS, `pnpm qa` 5/5,
  navbar-active PASS (fallo intermitente de timing en el primer intento, paso al
  repetir), mobile-anchor-jump PASS.
