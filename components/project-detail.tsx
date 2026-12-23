"use client";

import {
  useLayoutEffect,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, BarChart3, ChevronLeft, ChevronRight, Github, Globe, Maximize2, MonitorSmartphone, Network, X } from "lucide-react";
import { StackIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { takeHomeScroll, useLenis } from "@/hooks/use-lenis";
import { useOverlayBack } from "@/hooks/use-overlay-back";
import type { ProjectImage, ProjectMetric, ProjectL } from "@/data/projects";
import { MEDIA_FIT_CONTAIN, MEDIA_FIT_COVER } from "@/data/projects/types";
import { localizeProject } from "@/data/projects";
import { ArchitectureEmptyState, ProjectArchitecture } from "@/components/project-architecture";
import { useLanguage } from "@/contexts/language-context";

/** Picks a contextual icon for a project link. Unknown kinds fall back to a
    generic external-arrow, so new kinds render safely without code changes. */
function linkIcon(kind?: string) {
  switch (kind) {
    case "code":
      return Github;
    case "demo":
    case "site":
    case "landing":
      return Globe;
    case "app":
      return MonitorSmartphone;
    default:
      return ArrowUpRight;
  }
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-serif font-bold text-fluid-subheading text-foreground mb-3 md:mb-3.5">
      {children}
    </h2>
  );
}

function StackChips({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {tags.map((tag, index) => (
        <div
          key={index}
          className="flex items-center gap-2 rounded-full border border-border bg-card pl-2 pr-4 py-2"
          title={tag}
        >
          <span className="flex items-center justify-center shrink-0">
            <StackIcon
              name={tag}
              className="w-6 h-6 2xl:w-7 2xl:h-7 text-foreground"
              labelClassName="flex items-center justify-center w-6 h-6 2xl:w-7 2xl:h-7 rounded-full bg-muted text-[9px] 2xl:text-[10px] font-bold text-foreground/70 uppercase tracking-tighter"
            />
          </span>
          <span className="text-sm 2xl:text-base text-foreground">{tag}</span>
        </div>
      ))}
    </div>
  );
}

function metricParts(value: string) {
  const match = value.match(/^([^0-9]*)([0-9]*\.?[0-9]+)?(.*)$/);
  return {
    prefix: match?.[1] ?? "",
    number: match?.[2] ?? "",
    suffix: match?.[3] ?? "",
  };
}

// Count-up for metrics with a numeric core; static for text-only values.
function AnimatedMetric({ value }: { value: string }) {
  const { prefix, number, suffix } = metricParts(value);
  if (!number) {
    return <>{value}</>;
  }
  const decimals = number.includes(".") ? number.split(".")[1].length : 0;
  return (
    <span
      className="detail-metric-value"
      data-numeric="true"
      data-target={Number(number.replace(/,/g, ""))}
      data-decimals={decimals}
    >
      {prefix}
      <span className="detail-metric-number">0</span>
      {suffix}
    </span>
  );
}

/** Grid de métricas del tab "Métricas & KPIs" (2 columnas). Cada montaje
    re-crea los count-ups scoped a su propio root: la vista solo existe en el
    DOM con el tab activo, así que el efecto único del detail no puede
    animarla — este componente posee su ciclo de vida y revierte al desmontar
    (cada re-entrada al tab vuelve a contar, nunca queda en "0"). */
function KpiGrid({ metrics }: { metrics: ProjectMetric[] }) {
  const rootRef = useRef<HTMLDListElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const metricValues = gsap.utils.toArray<HTMLElement>(
        ".detail-metric-value[data-numeric]"
      );
      metricValues.forEach((el) => {
        const numberEl = el.querySelector<HTMLElement>(".detail-metric-number");
        if (!numberEl) return;
        const target = Number(el.dataset.target);
        const decimals = Number(el.dataset.decimals ?? 0);
        const proxy = { value: 0 };
        gsap.to(proxy, {
          value: target,
          duration: 1.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el.closest("section"),
            start: "top 85%",
            once: true,
          },
          onUpdate: () => {
            const formatted = proxy.value.toLocaleString("en-US", {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            });
            numberEl.textContent = formatted;
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <dl ref={rootRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {metrics.map((metric, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between"
        >
          <dt className="sr-only">{metric.label}</dt>
          <dd className="m-0">
            <div className="font-serif font-black text-fluid-metric text-purple-accent">
              <AnimatedMetric value={metric.value} />
            </div>
            <div className="mt-3 text-fluid-card-desc leading-snug text-muted-foreground">
              {metric.label}
            </div>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Focables dentro del lightbox. El filtro de `getClientRects()` en el handler
    descarta los ocultos: las flechas ◀ ▶ son `hidden` bajo `nav` (830px), así
    que en móvil no son alcanzables con Tab y no pueden contar como destino. */
const FOCUSABLE_IN_LIGHTBOX =
  'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Zoom limits for the lightbox image stage (touch pinch / double-tap). */
const LIGHTBOX_MAX_SCALE = 3;
const LIGHTBOX_DOUBLE_TAP_SCALE = 2.5;
/** Extra horizontal drag past the pan boundary before switching images. */
const LIGHTBOX_EDGE_PUSH_PX = 60;

type LightboxGesture =
  | { kind: "idle" }
  | { kind: "swipe"; id: number; startX: number; startY: number }
  | {
      kind: "pan";
      id: number;
      startX: number;
      startY: number;
      startTx: number;
      startTy: number;
      moved: boolean;
      startedAt: number;
      overflowX: number;
      overflowY: number;
    }
  | { kind: "pinch"; d0: number; s0: number; anchorX: number; anchorY: number };

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function ProjectDetail({
  project,
  liveMetric,
  productionClock,
}: {
  project: ProjectL;
  /** Cifra viva ya formateada para `project.liveMetric.index`, si se pudo leer. */
  liveMetric?: { index: number; value: string };
  /** ISO resuelto en el servidor; sin el, `localizeProject` usa su reloj por defecto. */
  productionClock?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { t, lang } = useLanguage();

  // Todo el copy de la ficha pasa por `localized`: mismas claves y mismos tipos
  // que `project`, solo con las hojas `{es,en}` resueltas a `lang`. Se resuelve
  // una vez y TODAS las lecturas de abajo leen de aqui — cambiar `lang` cambia
  // el texto sin tocar una sola lectura.
  // El tiempo en produccion se mide con el reloj del servidor que llega como
  // prop: leer el reloj del cliente aqui hacia que el HTML servido y la
  // hidratacion discreparan si la pagina cruzaba un cambio de mes.
  const base = localizeProject(
    project,
    lang,
    productionClock ? new Date(productionClock) : undefined,
  );
  // Una metrica puede venir de un registry (`project.liveMetric`): la cifra
  // viva reemplaza al valor escrito, que queda como respaldo si la API falla.
  // La etiqueta cambia con ella: la escrita esta FECHADA (es una foto) y solo la
  // viva puede decir "en vivo".
  const withRegistryMetric = liveMetric
    ? {
        ...base,
        detail: {
          ...base.detail,
          metrics: base.detail.metrics.map((metric, index) =>
            index === liveMetric.index
              ? {
                  ...metric,
                  value: liveMetric.value,
                  label: metric.labelLive ?? metric.label,
                }
              : metric,
          ),
        },
      }
    : base;

  // Tiempo en produccion calculado desde `productionSince`: reemplaza la cifra
  // de la metrica RAIZ (`metrics[0]`) y conserva su etiqueta, que ya describe el
  // periodo ("tiempo en produccion"), igual que la cifra escrita que sustituye.
  // Se aplica DESPUES del registry: `productionTenure ?? escrito` es la misma
  // precedencia que en las cards. Sin fecha legible el campo no existe y la
  // metrica queda como estaba.
  const productionTenure = withRegistryMetric.productionTenure;
  const localized =
    productionTenure === undefined
      ? withRegistryMetric
      : {
          ...withRegistryMetric,
          detail: {
            ...withRegistryMetric.detail,
            metrics: withRegistryMetric.detail.metrics.map((metric, index) =>
              index === 0 ? { ...metric, value: productionTenure } : metric,
            ),
          },
        };

  const router = useRouter();

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Hero entrance - kept separate from the per-section reveals below.
      gsap.from(".detail-hero > *", {
        opacity: 0,
        y: 26,
        duration: 0.65,
        ease: "power2.out",
        stagger: 0.1,
      });

      // Per-section scroll reveal for each content section below the hero.
      // `.detail-gallery` is excluded on purpose: it carries `detail-section` too,
      // and fading the wrapper while its items un-curtain stacks two gestures on
      // one block. The curtain below is the stronger, more specific gesture.
      const sections = gsap.utils.toArray<HTMLElement>(".detail-section:not(.detail-gallery)");
      sections.forEach((section) => {
        gsap.from(section, {
          opacity: 0,
          y: 26,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
          },
        });
      });

      // Primary visual - same curtain wipe as the gallery items, so every image on
      // the page is revealed the same way: text fades up, images un-curtain.
      // Shorter than the gallery's 0.8s: this band is ~1280px wide against ~400px
      // thumbnails, and the same duration reads slower on a surface that large.
      const primaryVisual = gsap.utils.toArray<HTMLElement>(".detail-primary-visual");
      if (primaryVisual.length > 0) {
        gsap.from(primaryVisual, {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: primaryVisual[0],
            start: "top 85%",
            once: true,
          },
        });
      }

      // Gallery - vertical curtain wipe clip-path reveal.
      const galleryItems = gsap.utils.toArray<HTMLElement>(".detail-gallery-item");
      if (galleryItems.length > 0) {
        gsap.from(galleryItems, {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.15,
          scrollTrigger: {
            trigger: ".detail-gallery",
            start: "top 80%",
            once: true,
          },
        });
      }

      // Count-up for metrics — moved to <KpiGrid />, which owns its own
      // lifecycle: the metrics DOM only exists while the "kpis" tab is active,
      // so the one-time effect below would never find it (stuck at "0").

      // Floating back buttons - visible on load, hide on scroll down, reveal
      // on scroll up (mirrors the navbar behaviour). Uses raw scrollY
      // direction instead of getVelocity(), which is unreliable without
      // Lenis on real Android. The 8 px threshold matches the navbar and
      // filters finger tremor / micro-scrolls that would otherwise flicker.
      const BACK_THRESHOLD = 8;
      const backButtons = gsap.utils.toArray<HTMLElement>(".back-btn");
      if (backButtons.length > 0) {
        let prevY = window.scrollY;
        let hidden = false;
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: () => {
            const y = window.scrollY;
            const delta = y - prevY;
            // At top of page: always visible
            if (y <= 0) {
              if (hidden) {
                hidden = false;
                gsap.to(backButtons, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", overwrite: "auto" });
              }
              prevY = y;
              return;
            }
            if (Math.abs(delta) <= BACK_THRESHOLD) return;
            prevY = y;
            const scrollingDown = delta > 0;
            if (scrollingDown === hidden) return;
            hidden = scrollingDown;
            gsap.to(backButtons, {
              opacity: scrollingDown ? 0 : 1,
              y: scrollingDown ? 24 : 0,
              duration: 0.25,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const { title, tags, detail } = localized;
  const words = title.trim().split(/\s+/);
  const lastWord = words.pop();
  const mainTitle = words.join(" ");

  // Fit de la media de la ficha. Ausente = "cover", el default de las nueve
  // capturas. "contain" es para la media cuyo contenido hay que leer entero
  // (diagramas, infografias): se ajusta al marco en vez de recortarse, sin
  // tocar el `aspect` ni el fondo de cada bloque.
  //
  // SIN inset. El `p-3` (12px) se penso para la card de la grilla, donde la
  // media es 4:3 y un diagrama 16:9 letterboxea dentro; en la ficha el marco ya
  // es `aspect-video` (16:9), el mismo del diagrama, asi que `contain` y
  // `cover` pintan casi igual y el inset no separaba nada: era un margen
  // muerto que el dueno leyo como marco vacio (medido: 12px vertical y ~19px
  // horizontal a 1440; ~21px horizontal a 390). Con el inset fuera, el diagrama
  // llena el marco y las cuatro caras quedan a 0px, como el resto de las
  // fichas. `cover` conserva exactamente el render de antes.
  const mediaFit = localized.mediaFit ?? MEDIA_FIT_COVER;
  const mediaFitClass = mediaFit === MEDIA_FIT_CONTAIN ? "object-contain" : "object-cover";

  // Primary visual image - real screenshot or approved temporary placeholder.
  // Nunca usar un retrato/genérico como si fuera captura del producto (dato falso).
  // `detail.visual` es la portada propia del detail (opcional); sin ella cae a
  // `project.image` (la misma de la card) — comportamiento actual.
  const visualImage = detail.visual?.src ?? localized.image;
  const visualAlt = detail.visual?.alt ?? localized.imageAlt;

  // Gallery items - real captures when wired, else declared placeholders.
  // El placeholder se resuelve en el render con un fondo temático + texto, no
  // con una imagen genérica que pueda pasar por captura real.
  const gallery = detail.gallery.length > 0 ? detail.gallery : [0, 1, 2].map(() => null);
  const showWideFirst = gallery.length >= 3;

  const handleBack = () => {
    // Came from the portfolio grid (position captured on card click): pop the
    // history and let the layout ScrollRestorer put us back exactly where we
    // left — Lenis can't clobber it because we force it to adopt the target.
    if (takeHomeScroll() != null) {
      router.back();
      return;
    }
    // Direct arrival (shared link / refresh): history.length is unreliable
    // (often > 1 even on an empty tab), so navigate deterministically instead
    // of risking leaving the site.
    router.replace("/");
  };

  const [viewMode, setViewMode] = useState<"topology" | "kpis">("kpis");

  /** Flechas ←/→ para moverse entre las dos pestañas (patrón ARIA de tabs).
      Solo intercepta esas dos teclas: ↑/↓ quedan libres y el scroll vertical con
      Lenis o nativo no se ve afectado. `Home`/`End` se dejan fuera a propósito —
      son el patrón completo pero agregan superficie sin necesidad con dos vistas.
      El foco se mueve al elemento nuevo: sin esto el lector de pantalla anuncia
      la pestaña correcta pero el foco sigue en la anterior. */
  const onViewTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    current: "topology" | "kpis"
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = current === "kpis" ? "topology" : "kpis";
    setViewMode(next);
    document
      .getElementById(next === "kpis" ? "detail-tab-kpis" : "detail-tab-topology")
      ?.focus();
  };

  const realImages = gallery.filter((g): g is ProjectImage => g !== null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const isLightboxOpen = lightboxIndex !== null;
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  // El back del sistema cierra el visor en vez de salir de la ficha (issue
  // #79). Cerrar desde la UI (X, Escape, backdrop) consume el centinela.
  const dismissLightbox = useOverlayBack(isLightboxOpen, closeLightbox);

  // Precarga del set de la galeria (ver el efecto de abajo).
  const [prefetchGallery, setPrefetchGallery] = useState(false);
  const galleryRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // La galeria pide 1024px en el visor y 33vw en el grid: son variantes
  // distintas en /_next/image, asi que el thumbnail no calienta lo que necesita
  // el lightbox. Cuando la seccion esta a 300px de entrar en pantalla se monta
  // una capa invisible con las MISMAS props que usa el visor, para que
  // next/image pida exactamente las URLs que se van a necesitar —
  // reconstruirlas a mano contra deviceSizes es fragil y se rompe en silencio.
  // El observer cubre el tactil, que no tiene hover; el pointerenter de la
  // seccion refuerza en desktop cuando el grid ya esta ahi.
  useEffect(() => {
    if (prefetchGallery || realImages.length === 0) return;
    const node = galleryRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setPrefetchGallery(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPrefetchGallery(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [prefetchGallery, realImages.length]);

  const nextLightbox = useCallback(() => {
    setLightboxIndex((current) => (current === null ? null : (current + 1) % realImages.length));
  }, [realImages.length]);
  const prevLightbox = useCallback(() => {
    setLightboxIndex((current) =>
      current === null ? null : (current - 1 + realImages.length) % realImages.length
    );
  }, [realImages.length]);

  // Scroll lock + Escape-to-close while the lightbox is open. Without this,
  // mobile keeps scrolling the content behind the overlay and the X tap turns
  // into a page scroll instead of a click. Native browsers get `overflow:
  // hidden` on html/body; Lenis (desktop) gets stopped so it can't write
  // scroll on the next RAF and fight the lock.
  const lenis = useLenis();

  /**
   * Gestión de foco del lightbox, en dos momentos:
   *
   * Al ABRIR, el foco entra al dialog (al botón de cerrar). Si se quedara en el
   * botón de galería —que está detrás del overlay— el trap no tendría dónde
   * engancharse y `aria-modal="true"` seguiría prometiendo algo falso.
   *
   * Al CERRAR, el foco vuelve al botón que abrió el lightbox. Antes se perdía:
   * al cerrarse, `document.activeElement` caía a `<body>` y el usuario de teclado
   * tenía que volver a tabular desde el principio de la página.
   *
   * Depende del booleano `isLightboxOpen`, nunca de `lightboxIndex`: con las
   * flechas de galería el índice cambia en cada pulsación, y si el efecto
   * dependiera de él se re-ejecutaría capturando como "opener" un control del
   * propio lightbox.
   *
   * `rAF` antes de enfocar: el overlay usa `backdrop-blur`, que fuerza
   * compositing en el primer frame. Enfocar en el mismo tick haría que el
   * navegador evaluara `:focus-visible` contra un layout todavía sin asentar.
   */
  useEffect(() => {
    if (!isLightboxOpen) return;

    const opener = document.activeElement;
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      cancelAnimationFrame(raf);
      // `contains` cubre el desmontaje del componente: si el usuario navegó
      // mientras el lightbox estaba abierto, el opener ya no está en el DOM.
      if (opener instanceof HTMLElement && document.contains(opener)) {
        opener.focus();
      }
    };
  }, [isLightboxOpen]);

  /**
   * Atrapa el foco dentro del lightbox mientras está abierto.
   *
   * El handler va en el `div` del dialog, NO en `window`. En `window` atraparía
   * el Tab de toda la página mientras el lightbox está abierto, y como el
   * cleanup del efecto de scroll-lock corre después del re-render, seguiría
   * atrapándolo en cuanto el overlay se desmontara.
   *
   * Solo intercepta cuando el foco está en el último elemento (Tab) o en el
   * primero (Shift+Tab). En medio del recorrido deja pasar el Tab nativo, así el
   * orden de tabulación dentro del dialog es el del DOM.
   */
  const trapLightboxFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;

    const focusables = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE_IN_LIGHTBOX)
    ).filter((element) => element.getClientRects().length > 0);

    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const current = document.activeElement;

    if (event.shiftKey && current === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  };

  useLayoutEffect(() => {
    if (lightboxIndex === null) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissLightbox();
        return;
      }
      // ←/→ recorren la galería, igual que los botones ◀ ▶. Sin esto el lightbox
      // solo se navega con mouse: el teclado no tenía forma de cambiar de imagen.
      // Con una sola imagen no hay destino, así que no se intercepta (los botones
      // ◀ ▶ tampoco se renderizan en ese caso).
      if (realImages.length < 2) return;
      if (event.key === "ArrowRight") {
        event.preventDefault(); // sin esto la página scrollea en horizontal
        nextLightbox();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        prevLightbox();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, dismissLightbox, lenis, realImages.length, nextLightbox, prevLightbox]);

  // Touch zoom & navigation — zero dependencies, plain pointer events. At rest
  // one finger swipes prev/next (`touch-pan-y` on the overlay keeps the browser
  // from claiming the horizontal gesture). Pinch zooms 1x–3x anchored at the
  // finger midpoint; double-tap on the painted image toggles 1x <-> 2.5x at the
  // tap point. While zoomed, one finger pans clamped to the image and pushing
  // past a horizontal edge navigates and resets zoom. The transform lives on the
  // stage div (not the figure, so arrows/caption stay put), driven through refs
  // and a direct style write so movement never re-renders React.
  const lightboxImageRef = useRef<HTMLImageElement | null>(null);
  const lightboxStageRef = useRef<HTMLDivElement | null>(null);
  const lightboxPointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lightboxZoom = useRef({ scale: 1, tx: 0, ty: 0 });
  const lightboxZoomedRef = useRef(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const lightboxGesture = useRef<LightboxGesture>({ kind: "idle" });
  const lightboxTap = useRef<{ time: number; x: number; y: number } | null>(null);
  const lightboxTransitionTimer = useRef<number | null>(null);
  const suppressClose = useRef(false);

  const markSuppressClose = useCallback(() => {
    // After a drag/pinch the browser synthesizes a click on the overlay, which
    // would close the very lightbox we just used. The timeout is a safety net
    // for browsers that skip the click after a drag that ends off-element.
    suppressClose.current = true;
    setTimeout(() => {
      suppressClose.current = false;
    }, 400);
  }, []);

  /**
   * Untransformed stage box + center in viewport coordinates. The stage itself
   * carries the zoom transform, so `getBoundingClientRect()` on it reflects the
   * transformed box; the offsetParent (the figure) does not move and gives the
   * layout origin back.
   */
  const getLightboxStageGeometry = useCallback(() => {
    const stage = lightboxStageRef.current;
    if (!stage) return null;
    const parent = (stage.offsetParent as HTMLElement | null) ?? stage.parentElement;
    if (!parent) return null;
    const width = stage.offsetWidth;
    const height = stage.offsetHeight;
    if (!width || !height) return null;
    const parentRect = parent.getBoundingClientRect();
    return {
      cx: parentRect.left + stage.offsetLeft + width / 2,
      cy: parentRect.top + stage.offsetTop + height / 2,
      width,
      height,
    };
  }, []);

  /** Painted (object-contain) size inside the stage, before zoom. */
  const getLightboxPaintedSize = useCallback((width: number, height: number) => {
    const img = lightboxImageRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) return { width, height };
    const ratio = img.naturalWidth / img.naturalHeight;
    let w = width;
    let h = w / ratio;
    if (h > height) {
      h = height;
      w = h * ratio;
    }
    return { width: w, height: h };
  }, []);

  /** Clamp pan to the scaled painted image, reporting the overflow past it. */
  const clampLightboxPan = useCallback(
    (scale: number, tx: number, ty: number) => {
      const geom = getLightboxStageGeometry();
      if (!geom) return { tx, ty, overflowX: 0, overflowY: 0 };
      const painted = getLightboxPaintedSize(geom.width, geom.height);
      const maxTx = Math.max(0, (scale * painted.width - geom.width) / 2);
      const maxTy = Math.max(0, (scale * painted.height - geom.height) / 2);
      const clampedTx = Math.min(Math.max(tx, -maxTx), maxTx);
      const clampedTy = Math.min(Math.max(ty, -maxTy), maxTy);
      return {
        tx: clampedTx,
        ty: clampedTy,
        overflowX: tx - clampedTx,
        overflowY: ty - clampedTy,
      };
    },
    [getLightboxStageGeometry, getLightboxPaintedSize]
  );

  const applyLightboxTransform = useCallback((animate = false) => {
    const { scale, tx, ty } = lightboxZoom.current;
    const zoomed = scale > 1.001;
    if (zoomed !== lightboxZoomedRef.current) {
      lightboxZoomedRef.current = zoomed;
      setLightboxZoomed(zoomed);
    }
    const stage = lightboxStageRef.current;
    if (!stage) return;
    if (lightboxTransitionTimer.current !== null) {
      window.clearTimeout(lightboxTransitionTimer.current);
      lightboxTransitionTimer.current = null;
    }
    stage.style.transition = "";
    if (animate && !prefersReducedMotion()) {
      stage.style.transition = "transform 180ms ease-out";
      lightboxTransitionTimer.current = window.setTimeout(() => {
        const current = lightboxStageRef.current;
        if (current) current.style.transition = "";
        lightboxTransitionTimer.current = null;
      }, 200);
    }
    stage.style.transform =
      scale === 1 && tx === 0 && ty === 0
        ? ""
        : `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    stage.style.willChange = zoomed ? "transform" : "";
  }, []);

  const resetLightboxZoom = useCallback(
    (animate = false) => {
      lightboxZoom.current = { scale: 1, tx: 0, ty: 0 };
      applyLightboxTransform(animate);
    },
    [applyLightboxTransform]
  );

  /**
   * Transform-aware hit test against the painted image (contain-fit inside the
   * letterboxed stage). Used by the backdrop-tap guard and double-tap so taps on
   * the letterbox/backdrop keep closing the viewer, at rest and while zoomed.
   */
  const isPointOnPaintedImage = useCallback(
    (clientX: number, clientY: number) => {
      const img = lightboxImageRef.current;
      const geom = getLightboxStageGeometry();
      if (!img || !img.naturalWidth || !img.naturalHeight || !geom) return false;
      const { scale, tx, ty } = lightboxZoom.current;
      const localX = (clientX - geom.cx - tx) / scale + geom.width / 2;
      const localY = (clientY - geom.cy - ty) / scale + geom.height / 2;
      const painted = getLightboxPaintedSize(geom.width, geom.height);
      const left = (geom.width - painted.width) / 2;
      const top = (geom.height - painted.height) / 2;
      return (
        localX >= left &&
        localX <= left + painted.width &&
        localY >= top &&
        localY <= top + painted.height
      );
    },
    [getLightboxStageGeometry, getLightboxPaintedSize]
  );

  const zoomLightboxAtPoint = useCallback(
    (clientX: number, clientY: number) => {
      const geom = getLightboxStageGeometry();
      if (!geom) return;
      if (lightboxZoom.current.scale > 1.001) {
        resetLightboxZoom(true);
        return;
      }
      const scale = LIGHTBOX_DOUBLE_TAP_SCALE;
      const localX = clientX - geom.cx;
      const localY = clientY - geom.cy;
      const clamped = clampLightboxPan(
        scale,
        localX - localX * scale,
        localY - localY * scale
      );
      lightboxZoom.current = { scale, tx: clamped.tx, ty: clamped.ty };
      applyLightboxTransform(true);
    },
    [getLightboxStageGeometry, clampLightboxPan, resetLightboxZoom, applyLightboxTransform]
  );

  const handleLightboxTap = useCallback(
    (clientX: number, clientY: number) => {
      if (!isPointOnPaintedImage(clientX, clientY)) {
        lightboxTap.current = null;
        return;
      }
      const now = performance.now();
      const last = lightboxTap.current;
      if (last && now - last.time < 300 && Math.hypot(clientX - last.x, clientY - last.y) < 25) {
        lightboxTap.current = null;
        markSuppressClose();
        zoomLightboxAtPoint(clientX, clientY);
        return;
      }
      lightboxTap.current = { time: now, x: clientX, y: clientY };
    },
    [isPointOnPaintedImage, markSuppressClose, zoomLightboxAtPoint]
  );

  const readLightboxPinch = useCallback(() => {
    const points = Array.from(lightboxPointers.current.values());
    if (points.length < 2) return null;
    const [a, b] = points;
    return {
      distance: Math.hypot(a.x - b.x, a.y - b.y),
      midX: (a.x + b.x) / 2,
      midY: (a.y + b.y) / 2,
    };
  }, []);

  const startLightboxPinch = useCallback(() => {
    const geom = getLightboxStageGeometry();
    const pinch = readLightboxPinch();
    if (!geom || !pinch || pinch.distance < 1) return;
    const { scale, tx, ty } = lightboxZoom.current;
    lightboxGesture.current = {
      kind: "pinch",
      d0: pinch.distance,
      s0: scale,
      // Anchor in stage-local coordinates relative to the base center.
      anchorX: (pinch.midX - geom.cx - tx) / scale,
      anchorY: (pinch.midY - geom.cy - ty) / scale,
    };
    lightboxTap.current = null;
    markSuppressClose();
  }, [getLightboxStageGeometry, readLightboxPinch, markSuppressClose]);

  const onLightboxPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if ((event.target as Element | null)?.closest?.("button")) return;
      lightboxPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (lightboxPointers.current.size >= 2) {
        startLightboxPinch();
        return;
      }
      const { scale, tx, ty } = lightboxZoom.current;
      if (scale > 1.001) {
        lightboxGesture.current = {
          kind: "pan",
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          startTx: tx,
          startTy: ty,
          moved: false,
          startedAt: performance.now(),
          overflowX: 0,
          overflowY: 0,
        };
      } else {
        lightboxGesture.current = {
          kind: "swipe",
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
        };
      }
    },
    [startLightboxPinch]
  );

  const onLightboxPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!lightboxPointers.current.has(event.pointerId)) return;
      lightboxPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const gesture = lightboxGesture.current;
      if (gesture.kind === "pinch") {
        const geom = getLightboxStageGeometry();
        const pinch = readLightboxPinch();
        if (!geom || !pinch) return;
        const nextScale = Math.min(
          LIGHTBOX_MAX_SCALE,
          Math.max(1, gesture.s0 * (pinch.distance / gesture.d0))
        );
        const rawTx = pinch.midX - geom.cx - gesture.anchorX * nextScale;
        const rawTy = pinch.midY - geom.cy - gesture.anchorY * nextScale;
        const clamped = clampLightboxPan(nextScale, rawTx, rawTy);
        lightboxZoom.current = { scale: nextScale, tx: clamped.tx, ty: clamped.ty };
        applyLightboxTransform();
        return;
      }
      if (gesture.kind === "pan" && gesture.id === event.pointerId) {
        const dx = event.clientX - gesture.startX;
        const dy = event.clientY - gesture.startY;
        if (Math.hypot(dx, dy) > 6) gesture.moved = true;
        const scale = lightboxZoom.current.scale;
        const clamped = clampLightboxPan(scale, gesture.startTx + dx, gesture.startTy + dy);
        lightboxZoom.current = { scale, tx: clamped.tx, ty: clamped.ty };
        gesture.overflowX = clamped.overflowX;
        gesture.overflowY = clamped.overflowY;
        applyLightboxTransform();
      }
    },
    [
      getLightboxStageGeometry,
      readLightboxPinch,
      clampLightboxPan,
      applyLightboxTransform,
    ]
  );

  const finishLightboxPointer = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      if (!lightboxPointers.current.delete(event.pointerId)) return;
      const gesture = lightboxGesture.current;
      const remaining = lightboxPointers.current.size;
      if (gesture.kind === "pinch") {
        if (remaining >= 2) {
          startLightboxPinch();
          return;
        }
        if (remaining <= 1) {
          const { scale, tx, ty } = lightboxZoom.current;
          if (scale < 1.05) {
            resetLightboxZoom(false);
          } else {
            const clamped = clampLightboxPan(scale, tx, ty);
            lightboxZoom.current = { scale, tx: clamped.tx, ty: clamped.ty };
            applyLightboxTransform();
          }
          lightboxGesture.current = { kind: "idle" };
          lightboxTap.current = null;
          markSuppressClose();
        }
        return;
      }
      if (gesture.kind === "pan" && gesture.id === event.pointerId) {
        lightboxGesture.current = { kind: "idle" };
        if (cancelled) return;
        if (gesture.moved) {
          markSuppressClose();
          if (
            Math.abs(gesture.overflowX) >= LIGHTBOX_EDGE_PUSH_PX &&
            Math.abs(gesture.overflowX) > Math.abs(gesture.overflowY)
          ) {
            if (gesture.overflowX < 0) nextLightbox();
            else prevLightbox();
            resetLightboxZoom(false);
            lightboxTap.current = null;
          }
          return;
        }
        if (performance.now() - gesture.startedAt < 400) {
          handleLightboxTap(event.clientX, event.clientY);
        }
        return;
      }
      if (gesture.kind === "swipe" && gesture.id === event.pointerId) {
        lightboxGesture.current = { kind: "idle" };
        if (cancelled) return;
        const deltaX = event.clientX - gesture.startX;
        const deltaY = event.clientY - gesture.startY;
        if (Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
          markSuppressClose();
          if (deltaX < 0) nextLightbox();
          else prevLightbox();
          return;
        }
        if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
          handleLightboxTap(event.clientX, event.clientY);
        }
      }
    },
    [
      startLightboxPinch,
      resetLightboxZoom,
      clampLightboxPan,
      applyLightboxTransform,
      markSuppressClose,
      nextLightbox,
      prevLightbox,
      handleLightboxTap,
    ]
  );

  const onLightboxPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => finishLightboxPointer(event, false),
    [finishLightboxPointer]
  );
  const onLightboxPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => finishLightboxPointer(event, true),
    [finishLightboxPointer]
  );

  // Changing image or closing always drops back to 1x (no stale transform on
  // the next image, no leftover pointers).
  useEffect(() => {
    lightboxPointers.current.clear();
    lightboxGesture.current = { kind: "idle" };
    lightboxTap.current = null;
    lightboxZoom.current = { scale: 1, tx: 0, ty: 0 };
    if (lightboxTransitionTimer.current !== null) {
      window.clearTimeout(lightboxTransitionTimer.current);
      lightboxTransitionTimer.current = null;
    }
    applyLightboxTransform();
  }, [lightboxIndex, applyLightboxTransform]);

  useEffect(
    () => () => {
      if (lightboxTransitionTimer.current !== null) {
        window.clearTimeout(lightboxTransitionTimer.current);
      }
    },
    []
  );

  // Backdrop tap zone: ONLY the painted image (object-contain inside a
  // letterboxed wrapper) counts as "inside"; taps on the black letterbox are
  // background taps and must close. next/image's `fill` spans the whole
  // wrapper, so hit-test the contain-fit rect (transform-aware while zoomed)
  // instead of trusting element bounds.
  const onLightboxImageClick = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (isPointOnPaintedImage(event.clientX, event.clientY)) {
        event.stopPropagation();
      }
    },
    [isPointOnPaintedImage]
  );

  const onLightboxBackdropClick = useCallback(() => {
    if (suppressClose.current) {
      suppressClose.current = false;
      return;
    }
    dismissLightbox();
  }, [dismissLightbox]);

  return (
    <div ref={rootRef}>
{/* Floating back control (all breakpoints): free-floating in the top-left
          corner. The detail page renders without a navbar (only the scroll
          progress bar), so the corner is always free — no conflict with any
          chrome. On scroll down it fades away (see .back-btn ScrollTrigger). */}
      <div className="fixed inset-x-0 top-4 md:top-6 z-50 pointer-events-none">
        <div className="mx-auto w-full max-w-350 pl-5">
          <Button asChild variant="primary" shape="pill" size="md" className="back-btn pointer-events-auto hover:bg-foreground/80 transition-colors">
            {/* Real link, not a button: the control NAVIGATES, and this page
                renders without a navbar, so it is the only way back inside the
                site when the JS never runs. With JS nothing changes: the
                handler keeps the smart path above (history + restored scroll
                when we came from the grid, deterministic replace otherwise) and
                the href is never followed. */}
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                handleBack();
              }}
              aria-label={t("section.projects.backAria")}
              title={t("common.backToProjects")}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {t("section.projects.back")}
            </a>
          </Button>
        </div>
      </div>

      {/* Hero - typographic, image-led proof lives lower in the primary visual. */}
      <section className="debug-l1 detail-hero px-6 md:px-12 lg:px-20 pt-22 md:pt-24 2xl:pt-26 pb-12 md:pb-16">
        <div className="debug-l2 max-w-5xl mx-auto flex flex-col gap-6">
          <div>
            <span className="px-3.5 py-1 rounded-full text-xs 2xl:text-sm font-semibold tracking-wide bg-purple-accent text-white">
              {localized.category}
            </span>
          </div>
          <h1 className="-mb-2 md:mb-0 font-serif font-black text-fluid-detail text-foreground leading-[1.05] tracking-tight text-balance">
            {mainTitle && <span>{mainTitle} </span>}
            <span className="text-purple-accent brightness-110">{lastWord}</span>
          </h1>
          <p className="text-fluid-body text-content xl:mb-2 max-w-2xl leading-relaxed">
            {detail.headline}
          </p>
          {tags.length > 0 && (
            <StackChips tags={tags} />
          )}
        </div>
      </section>

      {/* Content */}
      <div className="debug-l1 px-6 md:px-12 lg:px-20 pb-24">
        <div className="debug-l2 max-w-5xl mx-auto">
          {/* Metrics & Architecture Topology */}
          {detail.metrics.length > 0 && (
            <section className="debug-l3 detail-section mb-12 md:mb-16" aria-label={t("section.projects.metricsSectionAria")}>
              {/* Header con Tag, Titular, Subtítulo y Switch de Vistas */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 xl:mb-8">
                <div>

                  <h2 className="font-serif font-bold text-fluid-subheading text-foreground">
                    {t("section.projects.metricsTitle")}
                  </h2>
                  <p className="mt-1 text-fluid-body leading-relaxed text-content max-w-xl">
                    <span className="hidden lg:block">{t("section.projects.metricsSubtitleLg")}</span> <span className="block lg:hidden">{t("section.projects.metricsSubtitle")}</span>
                  </p>
                </div>

                {/* Switcher de Vistas — Métricas primero (primaria, default),
                    Grafo a la derecha (secundario pero igual de visible).

                    Patrón ARIA de tabs: el switcher es un conjunto
                    mutuamente excluyente, no dos botones sueltos. Antes solo se
                    distinguía la activa por el fondo oscuro, así que un lector de
                    pantalla no tenía forma de saber qué vista estaba activa.

                    `onClick` intacto y `tabIndex` derivado de `viewMode`: el click
                    de mouse sigue siendo exactamente el mismo camino, y la
                    pestaña pulsada queda activa en el re-render siguiente. */}
                <div
                  role="tablist"
                  aria-label={t("section.projects.metricsSectionAria")}
                  className="flex items-center gap-1.5 p-1 rounded-xl bg-card border border-border shrink-0 self-start md:self-auto"
                >
                  <button
                    type="button"
                    role="tab"
                    id="detail-tab-kpis"
                    aria-selected={viewMode === "kpis"}
                    aria-controls="detail-panel-kpis"
                    tabIndex={viewMode === "kpis" ? 0 : -1}
                    onClick={() => setViewMode("kpis")}
                    onKeyDown={(event) => onViewTabKeyDown(event, "kpis")}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm 2xl:text-base font-sans font-medium transition-all duration-200 ${
                      viewMode === "kpis"
                        ? "bg-foreground text-background shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <BarChart3 size={14} className={viewMode === "kpis" ? "text-background" : "text-muted-foreground"} />
                    <span className="hidden lg:block">{t("section.projects.tabMetricsLg")}</span> <span className="block lg:hidden">{t("section.projects.tabMetrics")}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="detail-tab-topology"
                    aria-selected={viewMode === "topology"}
                    aria-controls="detail-panel-topology"
                    tabIndex={viewMode === "topology" ? 0 : -1}
                    onClick={() => setViewMode("topology")}
                    onKeyDown={(event) => onViewTabKeyDown(event, "topology")}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm 2xl:text-base font-sans font-medium transition-all duration-200 ${
                      viewMode === "topology"
                        ? "bg-foreground text-background shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <Network size={14} className={viewMode === "topology" ? "text-background" : "text-muted-foreground"} />
                    <span className="hidden lg:block">{t("section.projects.tabTopologyLg")}</span> <span className="block lg:hidden">{t("section.projects.tabTopology")}</span>
                  </button>
                </div>
              </div>

              {/* Dos tabpanels con ids fijos (los que las tabs ya referencian en
                  `aria-controls`). El inactivo se oculta con `hidden`, no se
                  desmonta: el HTML inicial trae KPIs (vista por defecto) +
                  arquitectura para crawlers sin JS y lectores automaticos, sin
                  cambiar la UX. KpiGrid conserva su montaje condicional para
                  que el count-up se repita al volver a su tab, como hasta ahora. */}
              <div
                role="tabpanel"
                id="detail-panel-kpis"
                aria-labelledby="detail-tab-kpis"
                hidden={viewMode !== "kpis"}
              >
                {/* Vista de Métricas & KPIs Numéricos (Cards Clásicas con Animación) */}
                {viewMode === "kpis" && <KpiGrid metrics={detail.metrics} />}
              </div>
              <div
                role="tabpanel"
                id="detail-panel-topology"
                aria-labelledby="detail-tab-topology"
                hidden={viewMode !== "topology"}
              >
                {/* Grafo de Arquitectura Real (árbol extraído de docs/projects) */}
                {localized.architecture ? (
                  <ProjectArchitecture tree={localized.architecture} />
                ) : (
                  <ArchitectureEmptyState />
                )}
              </div>
            </section>
          )}
        </div>

        {/* Primary Visual - wide proof band, full width */}
        <div className="debug-l2 max-w-5xl mx-auto mb-6 md:mb-16">
          <div className="detail-primary-visual w-full">
            <figure className="aspect-video rounded-3xl overflow-hidden border border-border relative">
              <Image
                src={visualImage}
                alt={visualAlt}
                fill
                className={mediaFitClass}
                sizes="(max-width: 1280px) 100vw, 1280px"
                priority
              />
            </figure>
          </div>
        </div>

        {/* Project links - acciones tras la prueba visual */}
        {localized.links.length > 0 && (
          <div className="max-w-5xl mx-auto mb-12 md:mb-16">
            <div className="flex flex-wrap gap-3 justify-center">
              {localized.links.map((link, index) => {
                const Icon = linkIcon(link.kind);
                return (
                  <Button key={index} asChild variant="inverted" size="lg">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon size={16} aria-hidden="true" />
                      {link.label}
                    </a>
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        <div className="debug-l2 max-w-3xl mx-auto">
          {/* Summary */}
          <section className="detail-section mb-12 md:mb-16">
            <SectionTitle>{t("section.projects.sectionSummary")}</SectionTitle>
            <p className="text-content text-base 2xl:text-lg leading-relaxed">{renderInline(detail.summary)}</p>
          </section>

          {/* Problem */}
          {detail.problem && (
            <section className="detail-section mb-12 md:mb-16">
              <SectionTitle>{t("section.projects.sectionProblem")}</SectionTitle>
              <p className="text-content text-base 2xl:text-lg leading-relaxed">
                {renderInline(detail.problem)}
              </p>
            </section>
          )}

          {/* Role */}
          {detail.role && detail.role.length > 0 && (
            <section className="detail-section mb-12 md:mb-16">
              <SectionTitle>{t("section.projects.sectionRole")}</SectionTitle>
              <ul className="space-y-3">
                {detail.role.map((item, index) => (
                  <li key={index} className="flex gap-3 text-content text-base 2xl:text-lg leading-relaxed">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-accent" aria-hidden="true" />
                    <span>{renderInline(item)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Solution */}
          <section className="detail-section mb-12 md:mb-16">
            <SectionTitle>{t("section.projects.sectionSolution")}</SectionTitle>
            <ul className="space-y-3">
              {detail.solution.map((item, index) => (
                <li key={index} className="flex gap-3 text-content text-base 2xl:text-lg leading-relaxed">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-accent" aria-hidden="true" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Gallery Spotlight - hover zoom affordance, click opens lightbox */}
          <section
            ref={galleryRef}
            onPointerEnter={() => setPrefetchGallery(true)}
            className="detail-section detail-gallery mb-12 md:mb-16"
          >
            <SectionTitle>{t("section.projects.sectionGallery")}</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(() => {
                // Índice dentro de la lista de imágenes reales (para el lightbox).
                let realCount = 0;
                return gallery.map((image, index) => {
                  // Ajusta items reales con showWideFirst según su posición visual y
                  // la cantidad de imágenes reales del bloque.
                  if (image === null) {
                    const isWide = index === 0 && showWideFirst;
                    return (
                      <figure
                        key={index}
                        className={`detail-gallery-item rounded-2xl border border-dashed border-border bg-gradient-to-br from-purple-accent/5 to-transparent flex items-center justify-center min-h-[180px] ${
                          isWide ? "sm:col-span-2 lg:col-span-3" : ""
                        }`}
                      >
                        <span className="font-mono text-xs 2xl:text-sm uppercase tracking-widest text-muted-foreground text-center px-4">
                          {t("section.projects.screenshotSoon")}
                        </span>
                      </figure>
                    );
                  }
                  const isWide = index === 0 && showWideFirst;
                  const realIndex = realCount++;
                  return (
                    <figure
                      key={index}
                      className={`group detail-gallery-item rounded-2xl overflow-hidden border border-border ${
                        isWide ? "sm:col-span-2 lg:col-span-3 " : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(realIndex)}
                        aria-label={t("section.projects.lightboxExpand").replace("{alt}", image.alt)}
                        draggable={false}
                        onDragStart={(e) => e.preventDefault()}
                        className={`relative w-full text-left cursor-zoom-in select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                          isWide ? "aspect-[16/9]" : "aspect-[4/3]"
                        } bg-muted block`}
                      >
                        <Image
                          src={image.src}
                          alt={image.alt}
                          fill
                          draggable={false}
                          className={`${mediaFitClass} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                        <span className="absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-full bg-background/70 backdrop-blur-md text-foreground opacity-70 hover:opacity-100 transition-opacity duration-200">
                          <Maximize2 size={16} aria-hidden="true" />
                        </span>
                      </button>
                    </figure>
                  );
                });
              })()}
            </div>
          </section>

          {/* CTA */}
          <section className="detail-section">
            <div className="rounded-3xl border border-purple-accent/30 bg-purple-accent/5 px-6 py-12 md:p-14 text-center">
              <h2 className="font-serif font-bold text-xl md:text-2xl 2xl:text-3xl text-foreground text-balance mb-6">
                {detail.cta}
              </h2>
              <Button asChild variant="primary">
                <Link href="/#proyectos">
                  <ArrowLeft size={16} aria-hidden="true" />
                  {t("common.backToProjects")}
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </div>

      {/* Capa de precarga de la galeria. Invisible, sin interaccion y fuera del
          arbol de accesibilidad: 1x1 en la esquina para no crear una capa
          compuesta del tamano del viewport. El navegador la considera dentro
          del viewport, asi que descarga las variantes del visor; el decode se
          aplaza hasta que el lightbox las pinta. Se desmonta al abrir el visor:
          las URLs son las mismas y salen de cache. */}
      {prefetchGallery && lightboxIndex === null && realImages.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed left-0 top-0 h-px w-px overflow-hidden opacity-0 pointer-events-none"
        >
          {realImages.map((image) => (
            <Image
              key={image.src}
              src={image.src}
              alt=""
              fill
              loading="eager"
              draggable={false}
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          ))}
        </div>
      )}

      {/* Lightbox - full-screen image viewer with prev/next and close on backdrop */}
      {lightboxIndex !== null && (() => {
        // Guard: solo abrir con una imagen real; nunca con un placeholder null.
        const lightboxImage = realImages[lightboxIndex];
        if (!lightboxImage) return null;
        return (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-8 touch-pan-y select-none overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("section.projects.lightboxViewer")}
          onKeyDown={trapLightboxFocus}
          onClick={onLightboxBackdropClick}
          onPointerDown={onLightboxPointerDown}
          onPointerMove={onLightboxPointerMove}
          onPointerUp={onLightboxPointerUp}
          onPointerCancel={onLightboxPointerCancel}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => dismissLightbox()}
            aria-label={t("section.projects.lightboxClose")}
            className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors duration-200 touch-manipulation"
          >
            <X size={20} aria-hidden="true" />
          </button>

          {realImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); prevLightbox(); }}
                aria-label={t("section.projects.lightboxPrev")}
                className="absolute left-4 z-10 hidden nav:inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/40 xl:bg-white/10 text-white hover:bg-white/20 transition-colors duration-200 touch-manipulation"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); nextLightbox(); }}
                aria-label={t("section.projects.lightboxNext")}
                className="absolute right-4 z-10 hidden nav:inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/40 xl:bg-white/10 text-white hover:bg-white/20 transition-colors duration-200 touch-manipulation"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>

{/* Arrows go `bg-black/40` below `xl` because a white veil vanishes over a light
                  screenshot (3 of 11 gallery captures are light UI). From `xl` up
                  they clear the image, so the original white veil returns over the
                  dark overlay — which also restores a hover that reads. Close button
                  and counter keep white at every width: neither sits over the image.
                  No ring anywhere: the disc covers the light capture, the veil
                  covers the wide one. A ring was tried and read as clutter.

                  `z-10` because the figure is `relative` and comes later in the DOM:
                  without it the image painted over these controls. Arrows use `nav`
                  (830px, the project's own mobile/desktop line) rather than `sm`
                  (640px) — below that sit tablets with swipe, not mouse controls.
                  Counter is the touch affordance: "3 / 9" says where you are. */}
              <span
                className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tabular-nums text-white select-none"
                aria-live="polite"
                onClick={(e) => e.stopPropagation()}
              >
                {lightboxIndex + 1} / {realImages.length}
              </span>
            </>
          )}

          <figure className="relative max-w-5xl w-full max-h-[85vh]">
            <div
              ref={lightboxStageRef}
              className={`relative w-full h-[80vh] max-h-[85vh] ${
                lightboxZoomed ? "touch-none" : ""
              }`}
              onClick={onLightboxImageClick}
            >
              {/* Todas las imagenes del set viven montadas y apiladas; solo la
                  activa es visible. next/image pide asi, al abrir el lightbox,
                  exactamente las mismas URLs que se usaran al navegar (mismo
                  width, mismo quality), en paralelo y fuera del critical path:
                  al pulsar next/prev no hay red ni decode, solo un cambio de
                  opacidad. Antes cada cambio pedia una variante nueva y, hasta
                  que pintaba, nada se movia en pantalla — de ahi el doble clic
                  que terminaba dos imagenes mas adelante. */}
              {realImages.map((image, index) => (
                <Image
                  key={image.src}
                  ref={index === lightboxIndex ? lightboxImageRef : undefined}
                  src={image.src}
                  alt={index === lightboxIndex ? image.alt : ""}
                  aria-hidden={index === lightboxIndex ? undefined : true}
                  fill
                  draggable={false}
                  className={`object-contain transition-opacity duration-100 ${
                    index === lightboxIndex
                      ? "opacity-100"
                      : "opacity-0 pointer-events-none"
                  }`}
                  sizes="(max-width: 1024px) 100vw, 1024px"
                />
              ))}
            </div>
            <figcaption className="mt-3 text-center text-sm text-white/70">
              {lightboxImage.alt}
            </figcaption>
          </figure>
        </div>
      );
      })()}
    </div>
  );
}
