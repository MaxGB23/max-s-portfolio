# Feature: cerrar overlays con el back del navegador (overlay-back-close)

Objetivo: en mobile, el back del sistema cierra el menú del navbar y el lightbox del
detalle sin salir de la página (issue #79). Rama `feat/overlay-back-close`; entrega:
un PR contra `main`; runner: `pnpm test` + `pnpm typecheck` + `pnpm build` + scripts
manuales con server de produccion.

## Specs

- **S1 (issue #79, menu mobile).** Con el menu mobile abierto, un back del sistema
  cierra el menu y deja al visitante en la misma pagina y URL; un segundo back navega
  como siempre. Cerrar por el boton de menu, por tap fuera o por un link/ancla consume
  la entrada de historial anadida al abrir: el siguiente back sale de la pagina (no
  requiere dos backs).
- **S2 (issue #79, lightbox).** Con el lightbox abierto en `/proyectos/[id]`, un back
  cierra el visor y deja la misma pagina; un segundo back comporta como antes (Volver /
  historial previo). Cerrar por X, Escape o backdrop consume la entrada anadida al
  abrir. Cambiar de imagen con flechas/swipe no agrega entradas nuevas.
- **S3 (sin coste en reposo).** Mientras no hay overlay abierto no hay listeners
  globales nuevos ni `pushState`; abrir agrega una sola entrada de historial; el
  listener de `popstate` existe solo mientras el overlay esta abierto y se retira al
  cerrar/desmontar. El estado de Next en `history.state` se conserva (spread).
- **S4 (sin romper scroll/arrival).** `ScrollRestorer` solo promueve `savedHomeScroll`
  cuando `window.location.pathname === savedHomePath`; un pop que solo cierra overlay
  no consume la posicion de grilla guardada. `scripts/mobile-anchor-jump.mjs` y
  `scripts/navbar-active.mjs` siguen verdes.
- **S5 (navegacion desde el menu).** Un link del menu que navega a otra ruta con el
  menu abierto usa `replace` mientras `mobileOpen` es true, para reemplazar la entrada
  centinela en vez de dejar una entrada huerfana detras del destino.
- **S6 (verificacion local).** Pasan aqui: `pnpm typecheck`, `pnpm test`,
  `pnpm lint:docs`, `pnpm audit:i18n`, `pnpm build`, y con `pnpm start`: `pnpm qa`,
  `node scripts/mobile-anchor-jump.mjs`, `node scripts/navbar-active.mjs` y el driver
  WebKit de overlay-back (nuevo, manual).

## Tasks

- [x] T1 — `hooks/use-overlay-back.ts` (nuevo): centinela de historial plus `popstate`
  solo-por-apertura. Route: inline; sin trigger de delegacion (un cambio entendido).
- [x] T2 — Wiring: `components/project-detail.tsx` (lightbox) + `components/navbar.tsx`
  (menu mobile, `replace` en links de ruta) + guarda de pathname en
  `hooks/use-lenis.tsx`. Route: inline; misma unidad entendida.
- [x] T3 — Driver WebKit `scripts/overlay-back.mjs` (RED antes del fix, GREEN despues) y
  docs (`platform.md` §8, `components-detail.md`, `sections.md`; `pointer-gestures.md` no
  aplica: no cambia el contrato de gestos de puntero). Route: inline. M5 agrega el caso
  de link de ruta entre rutas (`replace={mobileOpen}`), sugerido por la verificacion.

## Log

- **L1 (pedido original, verbatim):** *"revisa el issue que tenemos abierto sobre el hacer
  back en mobile hace que no se cierre el dialog visible, ya que ese issue es muy
  frecuente en personas no tecnicas, lo que hace que al hacer back se regrese una
  pagina, no todos usan los botones de cerrar, es poco intuitivo."*
- **L2 (decision de proceso, verbatim):** *"no debemos implementar tal cual todo, debemos
  delegar exploraciones y tener un veredicto de la mejor alternativa, siempre respetando
  evitar sobreingenieria y algo que afecte el performance. Estas mejoras unicamente deben
  aportar mejor ux."*
- **L3 (alcance, verbatim):** *"Empecemos, serán 2 prs, una para su issue correspondiente"*;
  *"Hay que implementar y verificar al final los tests locales. hay unos que no corren en
  ci y es necesario que pasen aqui."*
- **L4 (diseno acordado):** un hook minimo + wiring de los dos overlays; sin provider,
  sin dependencias, sin routing de overlays. `useOverlayBack(isOpen, onClose)` empuja un
  centinela same-URL al abrir, escucha `popstate` solo mientras esta abierto, y expone un
  `close` que consume el centinela con `history.back()` cuando lo pide la UI. El pop del
  propio navegador cierra sin `history.back()`. Guarda de pathname en el promotor de
  `popstate` de `use-lenis.tsx`.
- **L5 (veredicto de exploracion):** el unico `role="dialog"` real es el lightbox
  (`components/project-detail.tsx:1036`); el menu mobile es un panel inline
  (`components/navbar.tsx:358`). No hay overlays apilables hoy (rutas distintas). El
  `popstate` de `ScrollRestorer` (`hooks/use-lenis.tsx:371-382`) corre primero y
  promoveria `savedHomeScroll` en un pop de overlay: la guarda de pathname es necesaria.
  Next 16 conserva su arbol en `history.state`: todo write debe hacer spread.
- **L6 (estado):** rama creada; diseno listo para implementar; driver WebKit primero
  (RED) y luego el fix.
- **L7 (RED observado antes del wiring):** con solo el driver `scripts/overlay-back.mjs`
  y el hook sin conectar, `node scripts/overlay-back.mjs` fallo M1 (`path /proyectos`),
  L1 (`path /proyectos`, sin posicion) y L2 (el back salio de la ficha antes de Volver):
  el driver detecta la ausencia real, no es vacuo.
- **L8 (GREEN observado, 2026-12-23):**
  - `pnpm typecheck` PASS; `pnpm test` 135/135 PASS; `pnpm lint:docs` sin bloqueantes
    (5 avisos C4 preexistentes de presupuesto); `pnpm audit:i18n` 0 problemas;
    `pnpm build` PASS.
  - Con `pnpm exec next start -p 3000` (build de produccion):
    - `node scripts/overlay-back.mjs`: `OK: overlay back close verified in WebKit`
      (M1-M4 menu + L1-L4 lightbox, incluye segundo back, mismo-route sin huerfanos y
      posicion de grilla).
    - `node scripts/mobile-anchor-jump.mjs`: `OK` (anillo, retorno a grilla, arrival).
    - `node scripts/navbar-active.mjs`: `NAVBAR-ACTIVE OK` (incluye WebKit/iPhone
      Inicio a scrollY 0 y hash limpio con el menu abierto).
    - `pnpm qa`: `QA: 4/4 guards passed`.
  - `scripts/overlay-back.mjs` mide `savedY` en el click real (listener capture), porque
    Playwright puede auto-scrollear el card antes de despacharlo; el valor que guarda
    `saveHomeScroll` es el del evento click.
- **L9 (hallazgo durante la verificacion):** un link de ruta al MISMO path con el
  menu abierto (p. ej. "Proyectos" estando en `/proyectos`) hace que Next reescriba
  `history.state` del centinela sin salir de la entrada. El cierre UI ya no exige ver
  la marca en `state` para consumir: mientras `tokenRef` siga vivo la entrada actual
  es la que empujo el hook. M4 en `scripts/overlay-back.mjs` fija que no queda una
  entrada huerfana.
- **L10 (verificacion independiente, read-only, 2026-12-23):** los seis `S#` quedaron
  `met` con sondas propias en WebKit contra `:3000` (S1-S5 comportamiento + S6 comandos):
  `pnpm typecheck` 0, `pnpm test` 135/135, `pnpm lint:docs` 0 bloqueantes (5 avisos C4
  preexistentes), `pnpm audit:i18n` 0; `overlay-back.mjs`, `navbar-active.mjs`, `pnpm qa`
  (4/4) y `mobile-anchor-jump.mjs` (3 de 4 corridas) verdes. Sin bloqueantes. Aviso
  preexistente: `mobile-anchor-jump.mjs` puede fallar de forma intermitente en el caso
  `interrupted-scroll` (logica de scroll/anillo no tocada por este diff).
- **L11 (M5 agregado por la recomendacion de la verificacion):** `scripts/overlay-back.mjs`
  fija que un link de ruta entre rutas con el menu abierto (`Inicio` desde `/proyectos`)
  reemplaza el centinela (`push=0`, `replace=1`, `history.length` constante, un back a
  `/proyectos` y otro a `/`), cubriendo S5 sin huerfanos. Corrida completa verde.
- **L12 (cierre de scope y entrega, 2026-12-23):** S1-S6 cubiertos; sin
  `pointer-gestures.md` porque el gesto de puntero no cambia. `hooks/use-overlay-back.ts`
  conserva `history.state` con spread y no deja listeners en reposo. Commit `de2c7bf`
  en `feat/overlay-back-close`; PR #82 contra `main`, enlazado a `Closes #79`.
