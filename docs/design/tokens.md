# Tokens del sistema

<!-- toc:start -->
- [1. Identidad](#1-identidad)
- [2. Color](#2-color)
- [3. Tipografia](#3-tipografia)
- [4. Radio](#4-radio)
- [5. Espaciado y ritmo](#5-espaciado-y-ritmo)
- [6. Elevacion](#6-elevacion)
- [7. Responsive](#7-responsive)
- [8. Scrollbar](#8-scrollbar)
- [9. Deuda unica de tokens](#9-deuda-unica-de-tokens)
<!-- toc:end -->
<!-- docs-lint: allow-tokens FEATURED_STACK_GATE -->

> [!NOTE] Estado: CANONICO
> Fuente de verdad: `app/globals.css` (bloques `:root`, `.dark` y `@theme inline`).
> Espejo de extraccion: `docs/design/tailwind-v4-theme.css` (NO editar a mano).
> Este documento describe los tokens y sus roles; el CSS real vive en el codigo.

## 1. Identidad

- Dark-first: el sitio se ve y se diseña en dark. El tema light existe pero la
  marca ES oscura (ver `docs/design/README.md`).
- Un solo acento: morado (`--accent-purple`). Nunca un segundo color de marca.
- Tipo-led: la jerarquia se resuelve con tamano y tracking, no con color
  (`docs/design/typography-families.md`).
- Canon formal del tema: `app/globals.css`; glosario de migracion en
  `docs/design/archive/2026-09-21-pre-designmd/INDEX.md` (snapshot, no canonico).

## 2. Color

Todas las variables son `oklch()`. Se mapean a utilidades Tailwind via
`@theme inline` (`--color-*`). No hay tokens de opacidad: se usa la sintaxis
de Tailwind (`text-foreground/80`).

### 2.1 Neutros shadcn (base)

| Token | Light | Dark | Rol |
|---|---|---|---|
| `--background` | `oklch(1 0 0)` | `oklch(0.11 0.005 270)` | Lienzo de pagina |
| `--foreground` | `oklch(0.13 0 0)` | `oklch(0.96 0 0)` | Texto principal (titulos y resaltados) |
| `--content` | `oklch(0.38 0 0)` | `oklch(0.75 0 0)` | Texto de lectura (parrafos, descripciones) |
| `--card` | `oklch(0.98 0 0)` | `oklch(0.15 0.005 270)` | Superficie de cards |
| `--card-foreground` | `oklch(0.13 0 0)` | `oklch(0.96 0 0)` | Titulo sobre card |
| `--popover` | `oklch(1 0 0)` | `oklch(0.15 0.005 270)` | Superficie popover/menu |
| `--popover-foreground` | `oklch(0.13 0 0)` | `oklch(0.96 0 0)` | Texto sobre popover |
| `--primary` | `oklch(0.13 0 0)` | `oklch(0.96 0 0)` | Accion principal (boton solido) |
| `--primary-foreground` | `oklch(1 0 0)` | `oklch(0.11 0.005 270)` | Texto sobre primary |
| `--secondary` | `oklch(0.96 0 0)` | `oklch(0.2 0.005 270)` | Superficie secundaria (chips, hovers suaves) |
| `--secondary-foreground` | `oklch(0.13 0 0)` | `oklch(0.96 0 0)` | Texto sobre secondary |
| `--muted` | `oklch(0.96 0 0)` | `oklch(0.2 0.005 270)` | Superficie muted |
| `--muted-foreground` | `oklch(0.52 0 0)` | `oklch(0.62 0 0)` | Texto secundario (labels, meta, scrollbar) |
| `--accent` | `oklch(0.58 0.22 270)` | `oklch(0.62 0.22 270)` | Sin uso propio: el acento real es `--accent-purple` (ver deuda 9.3) |
| `--accent-foreground` | `oklch(1 0 0)` | `oklch(1 0 0)` | Texto sobre accent |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.396 0.141 25.723)` | Error/destructivo |
| `--destructive-foreground` | `oklch(1 0 0)` | `oklch(0.96 0 0)` | Texto sobre destructive |
| `--border` | `oklch(0.91 0 0)` | `oklch(0.25 0.005 270)` | Bordes y divisores |
| `--input` | `oklch(0.91 0 0)` | `oklch(0.25 0.005 270)` | Borde de inputs |
| `--ring` | `oklch(0.58 0.22 270)` | `oklch(0.62 0.22 270)` | Anillo de foco (morado) |

`--ring` se aplica con UNA sola regla en `app/globals.css`:
`:where(a, button, summary, input, select, textarea, [tabindex]):focus-visible
{ outline: 2px solid var(--ring); outline-offset: 2px; }`. El `outline-ring/50`
del selector `*` solo fija el COLOR (su `outline: auto` no da estilo ni grosor);
antes convivían tres fuentes —la hoja del navegador, el `*` y las utilidades
`focus-visible:outline` de cada componente— y el resultado dependía del orden de
la cascada. `:where()` deja especificidad 0, así que un
`focus-visible:outline-none` puntual (dark-mode toggle) sigue ganando.

### 2.2 Custom del portfolio

| Token | Light | Dark | Rol |
|---|---|---|---|
| `--hero-text` | `oklch(0.1 0 0)` | `oklch(0.96 0 0)` | Texto en hero (variante local) |
| `--nav-bg` | `oklch(1 0 0 / 0.85)` | `oklch(0.11 0.005 270 / 0.85)` | Fondo de navbar con blur (85% opaco) |
| `--accent-purple` | `oklch(0.58 0.22 270)` | `oklch(0.62 0.22 270)` | EL acento de marca (unico) |
| `--accent-purple-light` | `oklch(0.92 0.08 270)` | `oklch(0.22 0.08 270)` | Version clara del acento (fondos suaves) |

Mapeo a utilidades (`@theme inline`, bloque "Custom portfolio tokens"):

- `--color-nav: var(--nav-bg)` -> `bg-nav`
- `--color-purple-accent: var(--accent-purple)` -> `bg-/text-/border-purple-accent`
- `--color-purple-accent-light: var(--accent-purple-light)` -> `bg-/text-purple-accent-light`
- `--color-hero-text: var(--hero-text)` -> `text-hero-text`

> [!WARNING] Duplicacion en `.dark` (E10 - NO normalizar)
> El bloque `.dark` **redefine como valores directos** `--color-purple-accent`,
> `--color-purple-accent-light`, `--color-nav` y `--color-hero-text`. Es
> intencional: garantiza que en dark los valores ganen sin depender del mapeo
> light. No refactorizar a `var()` sin tocar el CSS con pruebas.

### 2.3 Sidebar (catalogo shadcn, heredado)

`--sidebar`, `--sidebar-foreground`, `--sidebar-primary`,
`--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`,
`--sidebar-border`, `--sidebar-ring`. Se mantienen para compatibilidad con
componentes shadcn; no hay sidebar en el sitio.

## 3. Tipografia

No hay tokens de `font-family` por rol fuera de `@theme`: las familias se
resuelven con `font-sans`, `font-serif`, `font-mono` (ver
`docs/design/typography-families.md`).

Trece tokens `text-fluid-*` (font-size, fluido por `vw`). Valores verbatim de
`app/globals.css`:

| Token | Min | Max | Uso |
|---|---|---|---|
| `text-fluid-display` | `2.5rem` (40) | `5rem` (80) | Titulo h1 del hero |
| `text-fluid-detail` | `2.25rem` (36) | `3.375rem` (54) | h1 del detalle de proyecto |
| `text-fluid-section` | `2rem` (32) | `3.25rem` (52) | h2 de secciones |
| `text-fluid-featured` | `1.75rem` (28) | `2.75rem` (44) | h2 de panel destacado (con cap de altura, ver 3.2) |
| `text-fluid-price` | `2rem` (32) | `2.625rem` (42) | Precio (dominante sobre label, debajo del titulo) |
| `text-fluid-card` | `1.125rem` (18) | `1.5rem` (24) | Titulo generico de card |
| `text-fluid-metric` | `1.125rem` (18) | `1.5rem` (24) | Cifra de metrica en detalle (token dedicado, rol display) |
| `text-fluid-subheading` | `1.5rem` (24) | `2.25rem` (36) | Subtitulos de seccion |
| `text-fluid-body` | `1rem` (16) | `1.125rem` (18) | Cuerpo editorial |
| `text-fluid-card-body` | `1rem` (16) | `1.125rem` (18) | Descripcion en cards |
| `text-fluid-card-title` | `1.125rem` (18) | `1.375rem` (22) | Titulo en grid de cards (cap por columna) |
| `text-fluid-card-desc` | `0.9375rem` (15) | `1rem` (16) | Descripcion en grid de cards (cap por columna) |
| `text-fluid-eyebrow` | `0.9375rem` (15) | `1.1875rem` (19) | Etiquetas uppercase (tracking ancho) |

Reglas del sistema (detalle y razon historica en `typography-families.md`):

- Ratio min->max <= 2.5x; el mas agresivo es `display` (2x, 40->80).
- Dos escalas: editorial fluida (`display`, `detail`, `section`, `featured`,
  `price`, `subheading`, `eyebrow`) y UI casi estatica (`body`, `card-body`,
  `card-title`, `card-desc`).
- `card-title`/`card-desc` estan cappeados por la columna fisica del grid
  (max-w-7xl, 3 cols, gap-6 -> ~395px): el vw global seguiria creciendo
  despues de que la columna deja de crecer.
- `metric` comparte escala con `card` (18->24) pero es un token aparte: es un
  numeral de rol display (font-black, accent) y no debe pedir prestado el token
  de titulo de card generico.
- Los tokens NO incluyen `line-height`: lo fija cada seccion
  (`leading-[0.9]` en titulares, `leading-relaxed` en cuerpo).
- Los tokens solo se registran en CSS; ademas hay que registrarlos en
  `lib/utils.ts` (extendTailwindMerge) o `cn()` los rompe (ver gotchas en
  `docs/design/iteration-guide.md`).

### 3.2 Cap de altura en featured

El h2 del panel destacado apila ademas `lg:[@media(max-height:800px)]:text-4xl`:
en pantallas altas pero con altura disponible pequeña, el titulo se congela en
4xl para no empujar el layout del pin.

## 4. Radio

| Token | Valor | Uso de-facto |
|---|---|---|
| `--radius` | `0.75rem` (12px) | Base |
| `--radius-sm` | `8px` (calc -4px) | Micro-elementos |
| `--radius-md` | `10px` (calc -2px) | Elementos medianos |
| `--radius-lg` | `12px` (= base) | Botones `rounded-xl` |
| `--radius-xl` | `16px` (calc +4px) | Hoveres amplios |

Mapa real en el codigo:

- `rounded-xl` (12px): botones (`shape="rounded"`).
- `rounded-2xl` (16px, escala Tailwind): cards, mockups de featured, panel de pricing.
- `rounded-3xl` (24px): banda CTA de detalle y visual principal.
- `rounded-4xl` (32px): retratos hero / sobre-mi.
- `rounded-full`: pills (botones pill, badges, chips de stack, scroll indicator).

## 5. Espaciado y ritmo

No hay tokens de spacing custom: se usa la escala numerica de Tailwind
(base 0.25rem: `h-24` = 96px, `h-32` = 128px, `gap-12` = 48px, `gap-30` = 120px,
`pt-20` = 80px, `pt-22` = 88px, `pt-26` = 104px, `pt-34` = 136px, `pt-40` = 160px).

El ritmo vertical es un contrato de codigo con fuente unica en
`lib/rhythm.ts` (espejo QA: `scripts/rhythm-contract.mjs`):

| Token | Valor | Uso |
|---|---|---|
| `SECTION_GAP` | `h-24 md:h-32` (96 / 128px) | Separacion entre secciones top-level (altura del spacer de pagina) |
| `SECTION_GAP_Y` | `py-12 md:py-16` (48 / 64px) | Padding vertical DENTRO de un contenedor: `#contact-content` y el `Section` del catalogo (ver nota) |
| `FEATURED_GAP` | `gap-12` (48px) | Gap vertical entre los bloques apilados de un panel destacado (heading opcional <-> grid texto/imagen) |
| `FEATURED_GAP_LG` | `[@media(min-width:1280px)_and_(min-height:900px)]:gap-30` (120px) | El mismo gap en pantallas altas y anchas |
| `PAGE_SPACER_CLASSES` | ver tabla | Clase del wrapper por par de secciones (6 pares) |

`SECTION_GAP_Y` tiene hoy dos consumidores:

- **`#contacto`** (`#contact-content`): lo lleva en su CONTENEDOR INTERNO, porque
  su cue de llegada (ring `box-shadow: inset`) se pinta en ese hijo directo y ahi
  es donde debe tener aire; pintarlo en el shell haria un rectangulo del ancho
  del viewport, en vez de un panel `max-w-6xl` centrado. Ahi el ritmo se reparte
  50/50: `SECTION_GAP_HALF` como spacer de pagina y este padding como mitad
  interior, y el total visual sigue siendo 96/128px.
- **El catalogo** (`components/projects-catalog.tsx`): lo lleva en el shell del
  `Section`, y es una ruta de indice que NO anade pares a `PAGE_SPACER_CLASSES`.
  El ritmo no lo aporta solo: el borde catalogo -> footer suma este padding
  (48/64) y un `SectionSpacing` con `SECTION_GAP_HALF` que monta
  `app/proyectos/page.tsx` (48/64), asi que el total es `SECTION_GAP`. Mismo
  reparto 50/50 que `#contacto`, sin pares nuevos.

La regla de 2 niveles (shell + primer hijo) es la que usan tanto
`hooks/use-lenis.tsx` (aterrizaje) como `scripts/section-spacing.mjs` (auditoria)
para recuperar el blanco visual.

`PAGE_SPACER_CLASSES` (contrato de orientacion, verbatim):

| Par | Clase |
|---|---|
| `hero-about` | `landscape:hidden [@media(orientation:landscape)_and_(max-height:800px)]:block` |
| `about-projects` | `landscape:hidden [@media(orientation:landscape)_and_(max-height:800px)]:block` |
| `projects-all-projects` | (sin wrapper condicional) |
| `all-projects-pricing` | (sin wrapper condicional) |
| `pricing-contact` | (sin wrapper condicional) |
| `contact-footer` | (sin wrapper condicional) |

Regimenes de visibilidad: en los dos primeros pares el spacer se VE en portrait
(cualquier ancho) y en landscape de hasta 800px de alto (umbral
`max-height:800px`, inclusivo); en landscape por encima de 800px el wrapper
queda `hidden` y el gap se contrae a 0 — el hero ya ocupa el viewport. Los otros
cuatro pares son incondicionales.

Las variantes arbitrarias ganan por orden CSS: el ultimo variant ordenado
resuelve el layout. NO reescribir estos valores a mano: editar `lib/rhythm.ts`
y correr `scripts/rhythm-contract.mjs`.

### 5.1 Marco de referencia del espaciado

Un espaciado vale dentro de su marco: borde de caja, caja de linea del texto o
glifo visible, separados por el `padding`, el half-leading del `line-height` y el
offset de un marker. Aplica solo si los elementos comparados no comparten padding
ni leading. Playwright mide cajas: para afirmar igualdad visual, declarar el marco.

Caso medido (menu mobile, 2026-11-05): el CTA separa 24px de caja contra 12px
entre links, el doble; desde el texto son 32px contra 34px. La distincion la lleva
la forma del boton, no el margen. El borde de caja se ve con `layout-debug`.

## 6. Elevacion

Decision del sistema: NO existen tokens `--shadow-*`. Las sombras son
patrones ad-hoc, intencionales y documentados aqui (sin inventar, tomados del
codigo real):

| Contexto | Patron real | Por que |
|---|---|---|
| Boton outline con `glow` (opt-in) | `shadow-sm shadow-purple-accent/60` | Firma morada del CTA secundario |
| Hero CTA "Ver proyectos" | `shadow-md` (neutro) | Hover del panel leading (deuda abierta, ver buttons.md) |
| Retratos hero / sobre-mi | `shadow-xl` | Foto, sombra neutra suave |
| Hero badge flotante | `shadow-2xl` | Carta flotando sobre foto |
| Navbar con scroll | `shadow-sm` + `border-b` | Ancla contextural, sutil |
| Cards (ProjectCard) hover | `hover:-translate-y-1.5 hover:shadow-lg` | Elevacion en hover (`shadow-black/8` retirado: codigo muerto en dark mode) |
| Mockup destacado (featured) | `shadow-2xl ring-1 ring-black/5` | Foto; el ring negro evita halo morado |
| Chips / tag circles | `shadow-sm` (con `shadow-gray-700` variante) | Micro-elevacion |
| Pricing destacado | `shadow-2xl` + hover GSAP `0 24px 48px -10px rgba(0,0,0,0.22)` | Tarjeta protagonista, sombra dura |
| Pricing normal | hover GSAP `0 16px 36px -10px rgba(0,0,0,0.11)` | Elevacion media |
| Lightbox | `bg-black/90` (sin sombra) | Capa de fotos, no eleva |

Reglas:

- Sombras **neutrales** (negro / bordes) para fotos y paneles.
- Glow morado SOLO en botones `outline` con prop `glow` (nunca en pricing, nunca
  en solidos).
- El hover de las cards de pricing lo hace GSAP inline (boxShadow con rgba),
  no utilidades Tailwind: al tocar ese componente, mantener la logica GSAP.

## 7. Responsive

Vocabulario del sistema (sin inventar):

- `FEATURED_STACK_GATE` ya NO es un gate vivo: se retiro con el pin del
  featured (2026-10) y sobrevive solo como stub `@deprecated` en
  `lib/breakpoints.ts`, sin consumidores. Los gates que quedan son clases
  inline (`lg:[@media(...)]`) y `FEATURED_GAP_LG` (en `lib/rhythm.ts`).
- **Token de layout (aprobado 2026-09-21, cerrado 2026-10-05)**: `--breakpoint-nav:
  830px` (token Tailwind v4 en `@theme` de `app/globals.css`, clase `nav:`)
  decide desktop vs movil por ancho de CONTENIDO, no de viewport. El navbar en
  espanol mide ~767px minimos (badge corto tracking-wider + 4 links + switch +
  Contacto sm + px-6); 830 deja ~63px de colchon real (medido en vivo
  2026-09-21). Tradeoff asumido: el iPad Air (820px) queda en modo movil; el
  iPad Pro 11" (834px) ve el navbar completo. La work unit 4 (language-switcher)
  que debia documentarlo quedo aprovada en `63aff8e`, asi que la deuda estaba
  cerrada por inercia y no por decision.
- Escalado de featured a 120px: `>=1280px` de ancho y `>=900px` de alto
  (`FEATURED_GAP_LG`).
- Hero: `lg:[@media(min-height:700px)]:pt-34` (pad superior alto en pantallas
  con altura).
- Topo tipografico: el crecimiento `vw` se agota a los 1600px de ancho
  (3.13vw del display = 50px = cap).
- Paddings horizontales por seccion: ver `docs/design/sections.md` 1
  (padding horizontal) y 2 (ritmo); unica fuente, no duplicar aqui.

## 8. Scrollbar

Scrollbar custom, delgada y silenciosa (base en `app/globals.css`):

- Estandar: `scrollbar-width: thin`; `scrollbar-color: var(--muted-foreground) transparent`.
- WebKit: 6px, track transparente, thumb `muted-foreground` con `border-radius: 10px`
  y borde de 1px del color `background`; hover -> `foreground`.
- `scroll-behavior: auto` (el scroll suave lo gestiona Lenis, no el navegador).

## 9. Deuda unica de tokens

- 9.1 `chart-1..5`: el `@theme` los mapea (`--color-chart-1: var(--chart-1)`),
  pero `:root`/`.dark` NO definen `--chart-1..5`. Las utilities `text-chart-*`
  quedan rotas en silencio. Decidir: definir los cinco o eliminar el mapeo.
- 9.2 `--accent`/`--ring` duplican el valor del acento morado: el sistema usa
  `--accent-purple`; `accent` (shadcn) queda reservado sin uso.
- 9.3 `--color-purple-accent` etc. duplicados como directos en `.dark`
  (E10): documentado en 2.2, NO normalizar.
- 9.4 `--content` no tiene entidad shadcn propia mas alla del mapeo
  `--color-content`: se usa como `text-content` en parrafos. Mantener solo si
  se usa; el contrato de contraste vive en `typography-families.md`.