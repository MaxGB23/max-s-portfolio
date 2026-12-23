"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useScrollToAnchor, useScrollToTop } from "@/hooks/use-lenis";
import { useActiveSection } from "@/hooks/use-active-section";
import { useOverlayBack } from "@/hooks/use-overlay-back";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/language-toggle";
import { useLanguage } from "@/contexts/language-context";
// import { DarkModeToggle } from "@/components/dark-mode-toggle";

const navLinks = [
  { key: "nav.home", href: "/" },
  { key: "nav.about", href: "#sobre-mi" },
  { key: "nav.projects", href: "#proyectos" },
  { key: "nav.pricing", href: "#precios" },
] as const;

// El catalogo es la unica seccion que es una RUTA, no un ancla de la home. En
// cualquier otra ruta `#proyectos` lleva ahi; en la home sigue siendo el ancla.
const CATALOGUE_PATH = "/proyectos";
const CATALOGUE_ANCHOR = "#proyectos";

// Secciones del scroll-spy en orden documental (D2): se observan TODAS las
// secciones de la home, incluida la hero. `#inicio` limpia el estado (arriba
// no hay link activo). `all-projects` enciende "Proyectos" vía SECTION_ALIAS
// (decisión del usuario: es la misma sección conceptualmente); los ids sin
// link ni alias (contacto, footer) no encienden ningún link.
// Referencia estable (módulo): si cambia, el hook re-observa.
const spySections = [
  "inicio",
  "sobre-mi",
  "proyectos",
  "all-projects",
  "precios",
  "contacto",
  "footer",
] as const;

// Sección activa → link que debe encenderse (alias del scroll-spy).
const SECTION_ALIAS: Record<string, string> = { "all-projects": "proyectos" };

// Delta acumulado (en una sola dirección) necesario para cambiar la
// visibilidad. El delta se acumula SOLO mientras la dirección no cambie:
// cualquier evento en sentido contrario reinicia la cuenta, así que una
// oscilación de ±3px nunca suma 14px. Antes el umbral era 8 y `lastY` solo se
// actualizaba al cruzar el umbral, de modo que los temblores se sumaban
// (3+3+3 > 8) y escondían el navbar sin que el usuario hubiera scrolleado.
const SCROLL_THRESHOLD = 14; // px acumulados en la misma dirección

export function Navbar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  // Link bajo el puntero (D10): el underline es de canal único — al hacer
  // hover en OTRO link el activo se colapsa y el hover toma el canal.
  const [hovered, setHovered] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const scrollToAnchor = useScrollToAnchor(64); // compensa la altura del navbar
  const scrollToTop = useScrollToTop();
  // Estado compartido desktop + mobile: mismo spy, mismo underline (D3).
  const activeSection = useActiveSection(spySections);

  // El back del sistema cierra el menu abierto en vez de navegar (issue #79).
  // El cierre desde la propia UI (toggle, fuera, link) consume la entrada de
  // historial que abrio el hook.
  const closeMobileMenu = useOverlayBack(mobileOpen, () =>
    setMobileOpen(false)
  );

  // Fuera de la home ninguna ancla existe en el documento: si se dejaran como
  // `#precios`, el click quedaria en la ruta actual apuntando a un id que no
  // esta. Se vuelven absolutas para volver a la home, y `#proyectos` se
  // convierte en el catalogo, que si es una ruta.
  const resolveHref = (href: string) => {
    if (!href.startsWith("#")) return href;
    if (isHome) return href;
    return href === CATALOGUE_ANCHOR ? CATALOGUE_PATH : `/${href}`;
  };

  // El CTA de contacto acompaña a los links: mismo destino absoluto fuera de la
  // home, para no quedar apuntando a un id que esa ruta no tiene.
  const contactHref = resolveHref("#contacto");

  // Un link esta activo si su ancla coincide con la seccion activa (directa o
  // via SECTION_ALIAS). En otra ruta manda el pathname: el catalogo se marca
  // por ruta, no por scroll. El link "Inicio" ("/") nunca se marca por ruta:
  // en la home la hero limpia el estado (D2).
  const isActiveLink = (resolved: string) => {
    if (!resolved.startsWith("#")) return pathname !== "/" && resolved === pathname;
    const id = resolved.slice(1);
    if (activeSection === id) return true;
    return activeSection != null && SECTION_ALIAS[activeSection] === id;
  };

  // Underline de CANAL ÚNICO (D10, revisión 2026-10-01) — desktop y mobile
  // comparten la misma línea: activa = «estás aquí», hover = «puedes ir
  // aquí», nunca ambas a la vez. Al hacer hover en OTRO link el activo se
  // colapsa (w-0, 200ms) y el hover toma el canal al 100%. Handoff
  // SECUENCIAL al retirar el puntero: el activo espera (delay 200ms, a la
  // par de que la línea hover termina de colapsar) y crece LENTO (400ms) —
  // nunca hay dos líneas ni el rebote rápido que se percibía. Hover sobre
  // el propio activo no cambia nada (hovered === own → w-full, sin flicker
  // — D1). Grosor único h-px y bg-purple-accent al 100% en ambas ramas:
  // se retiran el /60 y el 1.5px del activo (D7 queda superseded).
  const underlineClass = (active: boolean, own: string) => {
    const hoveredOther = hovered !== null && hovered !== own;
    return cn(
      "absolute -bottom-0.5 left-0 h-px bg-purple-accent transition-[width] duration-200",
      active
        ? hoveredOther
          ? "w-0"
          : "w-full delay-[200ms] duration-[400ms]"
        : "w-0 group-hover:w-full"
    );
  };

  // El menú mobile se desmonta al cerrarse: el mouseleave del link no llega,
  // así que se limpia `hovered` al cerrar para no dejar el underline activo
  // colapsado por un hover fantasma (D10).
  useEffect(() => {
    if (!mobileOpen) setHovered(null);
  }, [mobileOpen]);

  // Cerrar el menú al hacer clic o tocar fuera del Navbar
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (mobileOpen && navRef.current && !navRef.current.contains(e.target as Node)) {
        closeMobileMenu();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [mobileOpen, closeMobileMenu]);

  // Scroll: fondo (desktop) + auto-hide/show (mobile)
  useEffect(() => {
    let lastY = window.scrollY;
    let accumulated = 0;

    // El fondo NO se puede derivar solo de eventos: al recargar dentro de una
    // seccion el navegador restaura el scroll antes de hidratar y despues no se
    // mueve nada, asi que ningun evento `scroll` llega y el navbar se quedaba
    // transparente sobre el contenido (medido: y=3000 con `bg-transparent` tras
    // F5). Se sincroniza una vez al montar, aqui y no en `useState`, porque el
    // HTML del servidor no puede conocer la posicion del cliente y el primer
    // render divergiria (mismatch de hidratacion).
    setScrolled(window.scrollY > 20);

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;

      // Fondo en desktop
      setScrolled(currentY > 20);

      // Siempre visible en el top de la página
      if (currentY === 0) {
        accumulated = 0;
        setVisible(true);
        return;
      }

      // Misma dirección: acumula. Cambio de sentido: la cuenta arranca de cero.
      accumulated =
        Math.sign(delta) === Math.sign(accumulated) ? accumulated + delta : delta;

      if (Math.abs(accumulated) > SCROLL_THRESHOLD) {
        setVisible(accumulated < 0); // subir → visible, bajar → oculto
        accumulated = 0;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Si el menú mobile está abierto, el navbar nunca se oculta
  const effectivelyVisible = mobileOpen ? true : visible;

  // Fondo desktop: condicional por scroll o menú abierto
  const isBgActive = scrolled || mobileOpen;

  // Contrato único de navegación del navbar: el scroll programático NUNCA
  // arranca en la misma tarea que cierra el menú móvil. En mobile el scroll es
  // nativo (`window.scrollTo({ top, behavior: "smooth" })`, sin Lenis) y el
  // navegador lo cancela si el exit del menú (height: auto -> 0) empieza en el
  // mismo frame: el link parece muerto. Cerrando primero y esperando el cierre
  // commiteado (doble rAF) el scroll arranca contra layout estable. Una sola
  // implementación a propósito: los dos caminos (ancla e Inicio) se separaron
  // una vez y el que quedó fuera volvió a romperse en teléfono real.
  // Ver docs/issues/mobile-menu-scroll-cancelled.md.
  const closeMenuThenScroll = (scroll: () => void, afterPop?: () => void) => {
    // Sin menú abierto no hay animación que esperar (desktop): el scroll sale
    // en el acto, como antes del doble rAF.
    if (!mobileOpen) {
      scroll();
      return;
    }
    // `afterPop` corre cuando la entrada centinela ya se consumio: es el unico
    // momento en que un `replaceState` (p. ej. limpiar el hash en Inicio) cae
    // sobre la entrada real y no sobre el centinela que se esta descartando.
    closeMobileMenu(afterPop);
    requestAnimationFrame(() => {
      requestAnimationFrame(scroll);
    });
  };

  // Intercepta clicks en anchors para scrollear con Lenis (desktop).
  // Devuelve false si el link no es un anchor manejable (navegación normal de Next).
  const handleAnchorClick = (e: React.MouseEvent, href: string) => {
    if (!href.startsWith("#") || !document.getElementById(href.slice(1))) return;
    e.preventDefault();
    closeMenuThenScroll(() => scrollToAnchor(href));
  };

  // Híbrido para "Inicio" (/): si ya estamos en la home, hace scroll al top
  // (sin recargar); si estamos en otra página, deja la navegación normal de Next.
  const handleHomeClick = (e: React.MouseEvent, href: string) => {
    const isHome = window.location.pathname === "/";
    if (href === "/" && isHome) {
      e.preventDefault();
      // Cancelar la navegacion cancela tambien el unico mecanismo que limpiaba
      // el hash: sin esto la URL sigue en el ancla anterior con el hero en
      // pantalla, y copiar ese enlace manda a una seccion que ya no estas
      // viendo. Se limpia al pulsar, no al terminar el scroll: no se depende de
      // un callback que puede no dispararse si el visitante interrumpe.
      // Con el menu mobile abierto la URL se limpia DESPUES de consumir el
      // centinela de historial (`afterPop`): escribir antes solo cambiaria la
      // entrada que `history.back()` descarta.
      if (mobileOpen) {
        closeMenuThenScroll(scrollToTop, () =>
          window.history.replaceState(window.history.state, "", "/")
        );
        return;
      }
      window.history.replaceState(window.history.state, "", "/");
      closeMenuThenScroll(scrollToTop);
    }
  };

  return (
    <motion.header
      ref={navRef}
      // La entrada es un keyframe CSS (`.nav-arrive`, opacidad 0 -> 1 en 0.45s).
      // El `initial` de framer horneaba `opacity:0` en el markup del servidor:
      // sin JS el navbar no aparecía nunca, y ya no hay entrada que animar aquí.
      //
      // El transform se queda en framer porque es lo único que mueve el
      // hide-on-scroll: dos escritores sobre `transform` se pisan (con la
      // entrada CSS tocando solo `opacity`, no hay carrera).
      initial={false}
      animate={{
        // En mobile: ocultar/mostrar según scroll
        // En desktop: siempre visible (y: 0)
        // Framer Motion no tiene media queries, así que manejamos
        // la visibilidad vía translateY en TODOS los breakpoints,
        // pero solo tiene efecto visual en mobile (el desktop no scrollea en esa dirección relevante)
        y: effectivelyVisible ? 0 : "-110%",
      }}
      transition={{
        y: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
      }}
      className={cn(
        "debug-l1 nav-arrive nav-surface fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
        // Mobile y desktop: fondo condicional — transparente al top, activo al scrollear
        isBgActive
          ? "bg-nav backdrop-blur-none md:backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent backdrop-blur-none border-transparent shadow-none"
      )}
    >
      <nav
        className="debug-l2 max-w-7xl mx-auto px-6 h-16 flex items-center justify-between"
        aria-label={t("nav.aria.main")}
      >
        {/* Logo */}
        <Link
          href="/"
          replace={mobileOpen}
          onClick={(e) => handleHomeClick(e, "/")}
          className="flex items-center gap-3 group"
          aria-label={t("nav.home")}
        >
          <div className="relative flex lg:size-2.5 size-2 items-center justify-center">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full lg:size-2 size-1.5 bg-emerald-500"></span>
          </div>
          <span className="hidden lg:block font-sans font-medium text-sm lg:text-base tracking-wider text-foreground">
            {t("nav.available")}
          </span>
          <span className="lg:hidden font-sans font-medium text-sm md:text-base tracking-wider text-foreground">
            {t("nav.available.short")}
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden nav:flex items-center gap-8" aria-label={t("nav.aria.sections")}>
          {navLinks.map((link) => {
            const href = resolveHref(link.href);
            const active = isActiveLink(href);
            return (
              <Link
                key={link.key}
                href={href}
                replace={mobileOpen}
                aria-current={active ? "page" : undefined}
                onClick={(e) => {
                  handleAnchorClick(e, href);
                  handleHomeClick(e, href);
                }}
                onMouseEnter={() => setHovered(link.href)}
                onMouseLeave={() => setHovered((h) => (h === link.href ? null : h))}
                className="text-base font-medium transition-colors duration-100 relative group"
              >
                {t(link.key)}
                <span className={underlineClass(active, link.href)} />
              </Link>
            );
          })}
        </nav>

        {/* Right side: dark mode (hidden) + language + contact */}
        <div className="hidden nav:flex items-center gap-3">
          {/* <DarkModeToggle /> */}
          <LanguageToggle />
          <Button asChild variant="primary" shape="pill" size="sm">
            <Link
              href={contactHref}
              replace={mobileOpen}
              onClick={(e) => handleAnchorClick(e, contactHref)}
            >
              {t("nav.contact")}
            </Link>
          </Button>
        </div>

        {/* Mobile menu button */}
        <div className="flex nav:hidden items-center gap-2">
          {/* <DarkModeToggle /> */}
          <LanguageToggle />
          <button
            onClick={() => (mobileOpen ? closeMobileMenu() : setMobileOpen(true))}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? t("nav.aria.closeMenu") : t("nav.aria.openMenu")}
            className="p-2 rounded-lg text-foreground transition-colors active:bg-secondary aria-expanded:bg-secondary [-webkit-tap-highlight-color:transparent]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "open"}
                initial={{ rotate: -45, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 45, opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Mobile menu - Framer AnimatePresence para height/opacity */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            className="nav:hidden overflow-hidden border-t border-border/50 bg-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="debug-l2 max-w-6xl mx-auto px-6 pt-4 pb-6">
              {/* Los links viven en su propio grupo: el `gap-3` es el ritmo del
                  listado y nada más, así la separación del CTA no se compone
                  con él (un token, `mt-6`, en vez de sumar gap + margen). */}
              <div className="flex flex-col gap-3">
                {navLinks.map((link) => {
                  const href = resolveHref(link.href);
                  const active = isActiveLink(href);
                  return (
                    <Link
                      key={link.key}
                      href={href}
                      replace={mobileOpen}
                      aria-current={active ? "page" : undefined}
                      onClick={(e) => {
                        handleAnchorClick(e, href);
                        handleHomeClick(e, href);
                      }}
                      onMouseEnter={() => setHovered(link.href)}
                      onMouseLeave={() => setHovered((h) => (h === link.href ? null : h))}
                      className="group text-base pl-5 py-2.5 text-foreground font-medium hover:text-foreground transition-colors"
                    >
                      {/* Wrapper que abraza SOLO el label: es el contexto de
                          posicionamiento del underline, así el marker cae en el
                          eje 44px (px-6 + pl-5) con el ancho del texto — mismo
                          lenguaje visual que desktop (D3). `py-2.5` amplía el
                          target táctil a 44px (Apple HIG); con `gap-3` el ritmo
                          texto-a-texto queda en 56px = el `gap-8` histórico. */}
                      <span className="relative inline-block">
                        {t(link.key)}
                        <span className={underlineClass(active, link.href)} />
                      </span>
                    </Link>
                  );
                })}
              </div>
              <Button
                asChild
                variant="primary"
                shape="pill"
                size="sm"
                fullWidth
                className="text-base py-2.5 mt-6"
              >
                <Link
                  href={contactHref}
                  replace={mobileOpen}
                  onClick={(e) => handleAnchorClick(e, contactHref)}
                >
                  {t("nav.contact")}
                </Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
