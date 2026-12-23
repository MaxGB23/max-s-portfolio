/**
 * scripts/overlay-back.mjs
 *
 * Manual driver (WebKit, phone viewport) for issue #79: the browser/system back
 * gesture closes an open overlay and stays on the page instead of navigating
 * away, and closing the overlay through its own UI consumes the sentinel
 * history entry so the next back leaves the page.
 *
 * Covers the two overlays that live today:
 *   - navbar mobile menu (components/navbar.tsx, id="mobile-menu")
 *   - project-detail lightbox (components/project-detail.tsx, role="dialog")
 *
 * Manual on purpose, like scripts/mobile-anchor-jump.mjs: it needs a production
 * build (pnpm build && pnpm start) and a real browser engine; CI does not run
 * these scripts. WebKit is the engine that trusts touch history/navigation
 * quirks in this repo (see docs/design/iteration-guide.md 12).
 *
 * Usage: pnpm build && pnpm start  (in another shell)
 *        node scripts/overlay-back.mjs [--url http://localhost:<port>]
 */
import { webkit } from "playwright";
import { resolveBase } from "./audit-base.mjs";

const BASE = await resolveBase("overlay-back");
const failures = [];

function check(ok, label, detail = "") {
  console.log(`  ${ok ? "PASS" : "FAIL"} ${label}${detail ? ` - ${detail}` : ""}`);
  if (!ok) failures.push(label);
}

const pathIs = (p, expected) =>
  p.waitForURL((url) => url.pathname === expected, { timeout: 8000 }).catch(() => {});

async function openMenu(p) {
  await p.locator('button[aria-controls="mobile-menu"]').tap();
  await p.waitForFunction(() => !!document.getElementById("mobile-menu"), null, {
    timeout: 4000,
  });
  await p.waitForTimeout(400); // height animation (0.28s)
}

async function waitNoMenu(p) {
  await p.waitForFunction(() => !document.getElementById("mobile-menu"), null, {
    timeout: 4000,
  });
}

async function dialogCount(p) {
  return p.evaluate(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length
  );
}

async function enterDetailAndOpenLightbox(p) {
  await p.goto(BASE + "/proyectos", { waitUntil: "load" });
  await p.waitForTimeout(800);
  const card = p.locator('a[href="/proyectos/caf"]').first();
  await card.scrollIntoViewIfNeeded();
  await p.waitForTimeout(250);
  const beforeY = await p.evaluate(() => Math.round(window.scrollY));
  await p.evaluate(() => {
    window.__captureY = null;
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (target instanceof Element && target.closest('a[href="/proyectos/caf"]')) {
          window.__captureY = Math.round(window.scrollY);
        }
      },
      { capture: true }
    );
  });
  await card.click();
  await pathIs(p, "/proyectos/caf");
  const clickY = await p.evaluate(() => window.__captureY ?? null);
  const capturedY = clickY ?? beforeY;
  if (clickY !== null && clickY !== beforeY) {
    console.log(
      `  note: Playwright scrolled before click (${beforeY} -> ${clickY}); using click-time position`
    );
  }
  await p.waitForSelector(".detail-gallery figure button", { timeout: 8000 });
  await p.waitForTimeout(400);
  await p.locator(".detail-gallery figure button").first().click();
  await p.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 1,
    null,
    { timeout: 4000 }
  );
  return capturedY;
}

const browser = await webkit.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
});
const page = await context.newPage();

// --- M1: back closes the mobile menu, a second back navigates --------------
console.log("\n==== menu / back ====");
{
  await page.goto(BASE + "/proyectos", { waitUntil: "load" });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.__docMark = 1;
  });
  await openMenu(page);
  await page.evaluate(() => window.history.back());
  await waitNoMenu(page);
  const state = await page.evaluate(() => ({
    path: location.pathname,
    doc: window.__docMark,
    expanded:
      document
        .querySelector('button[aria-controls="mobile-menu"]')
        ?.getAttribute("aria-expanded") ?? null,
  }));
  check(
    state.path === "/" && state.doc === 1 && state.expanded === "false",
    "M1 back closes the open menu and stays on the page",
    JSON.stringify(state)
  );
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  check(
    (await page.evaluate(() => location.pathname)) === "/proyectos",
    "M1 second back navigates as usual"
  );
}

// --- M2: closing by the toggle consumes the sentinel -----------------------
console.log("\n==== menu / toggle close ====");
{
  await page.goto(BASE + "/proyectos", { waitUntil: "load" });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  await openMenu(page);
  await page.locator('button[aria-controls="mobile-menu"]').tap();
  await waitNoMenu(page);
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  check(
    (await page.evaluate(() => location.pathname)) === "/proyectos",
    "M2 toggle close consumes the entry: one back leaves the page"
  );
}

// --- M3: closing from an in-page anchor consumes the sentinel --------------
console.log("\n==== menu / anchor link close ====");
{
  await page.goto(BASE + "/proyectos", { waitUntil: "load" });
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  await openMenu(page);
  await page.locator('#mobile-menu a[href="#sobre-mi"]').tap();
  await waitNoMenu(page);
  await page.waitForTimeout(900);
  const afterTap = await page.evaluate(() => ({
    path: location.pathname,
    hash: location.hash,
  }));
  check(
    afterTap.path === "/" && afterTap.hash === "#sobre-mi",
    "M3 anchor tap closes the menu and lands on #sobre-mi",
    JSON.stringify(afterTap)
  );
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  check(
    (await page.evaluate(() => location.pathname)) === "/proyectos",
    "M3 anchor close consumes the entry: one back leaves the page"
  );
}

// --- M4: same-route link (Next strips the sentinel state, entry remains) ---
console.log("\n==== menu / same-route link ====");
{
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.goto(BASE + "/proyectos", { waitUntil: "load" });
  await page.waitForTimeout(500);
  await openMenu(page);
  // "Proyectos" on /proyectos resolves to the same route: Next rewrites the
  // entry state (dropping our marker) without leaving the sentinel entry.
  await page.locator('#mobile-menu a[href="/proyectos"]').tap();
  await page.waitForTimeout(500);
  if (await page.locator("#mobile-menu").count()) {
    await page.locator('button[aria-controls="mobile-menu"]').tap();
    await waitNoMenu(page);
  }
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/");
  check(
    (await page.evaluate(() => location.pathname)) === "/",
    "M4 same-route link leaves no orphan entry: one back leaves the page"
  );
}

// --- M5: cross-route menu link (Inicio from /proyectos) uses replace ---
console.log("\n==== menu / cross-route link replace ====");
{
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.goto(BASE + "/proyectos", { waitUntil: "load" });
  await page.waitForTimeout(500);
  await openMenu(page);
  const lenOpen = await page.evaluate(() => history.length);
  await page.evaluate(() => {
    window.__overlayPush = 0;
    window.__overlayReplace = 0;
    const push = history.pushState.bind(history);
    const replace = history.replaceState.bind(history);
    history.pushState = (...a) => {
      window.__overlayPush++;
      return push(...a);
    };
    history.replaceState = (...a) => {
      window.__overlayReplace++;
      return replace(...a);
    };
  });
  // On /proyectos "Inicio" is a route link (`/`) and "Proyectos" an anchor that
  // resolves to `/proyectos`; the route links use `replace={mobileOpen}` so the
  // sentinel entry is replaced instead of leaving an orphan above it.
  await page.locator('#mobile-menu a[href="/"]').first().tap();
  await pathIs(page, "/");
  await page.waitForTimeout(500);
  const afterTap = await page.evaluate(() => ({
    path: location.pathname,
    push: window.__overlayPush,
    replace: window.__overlayReplace,
    len: history.length,
  }));
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  const afterBack1 = await page.evaluate(() => location.pathname);
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/");
  const afterBack2 = await page.evaluate(() => location.pathname);
  check(
    afterTap.path === "/" &&
      afterTap.push === 0 &&
      afterTap.len === lenOpen &&
      afterBack1 === "/proyectos" &&
      afterBack2 === "/",
    "M5 cross-route menu link replaces the sentinel: no orphan entry",
    JSON.stringify({ afterTap, lenOpen, afterBack1, afterBack2 })
  );
}

// --- L1: back closes the lightbox, a second back returns to the catalogue --
console.log("\n==== lightbox / back ====");
{
  const savedY = await enterDetailAndOpenLightbox(page);
  await page.evaluate(() => {
    window.__docMark = 1;
  });
  await page.evaluate(() => window.history.back());
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 0,
    null,
    { timeout: 4000 }
  );
  const afterFirst = await page.evaluate(() => ({
    path: location.pathname,
    doc: window.__docMark,
  }));
  check(
    afterFirst.path === "/proyectos/caf" && afterFirst.doc === 1,
    "L1 back closes the lightbox and stays on the detail page",
    JSON.stringify(afterFirst)
  );
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  await page.waitForTimeout(800);
  const afterBack = await page.evaluate(() => ({
    path: location.pathname,
    y: Math.round(window.scrollY),
  }));
  check(
    afterBack.path === "/proyectos" && Math.abs(afterBack.y - savedY) <= 40,
    "L1 second back returns to the catalogue at the captured position",
    JSON.stringify({ savedY, afterBack })
  );
}

// --- L2: the "Volver" pill still returns to the catalogue after an overlay pop
console.log("\n==== lightbox / back then Volver ====");
{
  const savedY = await enterDetailAndOpenLightbox(page);
  await page.evaluate(() => window.history.back());
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 0,
    null,
    { timeout: 4000 }
  );
  check(
    (await page.evaluate(() => location.pathname)) === "/proyectos/caf",
    "L2 lightbox closed before Volver",
  );
  await page.locator("a.back-btn").click();
  await pathIs(page, "/proyectos");
  await page.waitForTimeout(800);
  const state = await page.evaluate(() => ({
    path: location.pathname,
    y: Math.round(window.scrollY),
  }));
  check(
    state.path === "/proyectos" && Math.abs(state.y - savedY) <= 40,
    "L2 Volver still returns to the catalogue (saved scroll was not consumed by the overlay pop)",
    JSON.stringify({ savedY, state })
  );
}

// --- L3: closing with the X button consumes the sentinel -------------------
console.log("\n==== lightbox / X close ====");
{
  await enterDetailAndOpenLightbox(page);
  await page.locator('[role="dialog"][aria-modal="true"] button').first().click();
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 0,
    null,
    { timeout: 4000 }
  );
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  check(
    (await page.evaluate(() => location.pathname)) === "/proyectos",
    "L3 X close consumes the entry: one back leaves the detail page"
  );
}

// --- L4: two open/close cycles do not accumulate history entries -----------
console.log("\n==== lightbox / repeated open-close ====");
{
  await enterDetailAndOpenLightbox(page);
  await page.locator('[role="dialog"][aria-modal="true"] button').first().click();
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 0,
    null,
    { timeout: 4000 }
  );
  await page.waitForTimeout(250);
  await page.locator(".detail-gallery figure button").first().click();
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 1,
    null,
    { timeout: 4000 }
  );
  await page.evaluate(() => window.history.back());
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 0,
    null,
    { timeout: 4000 }
  );
  await page.evaluate(() => window.history.back());
  await pathIs(page, "/proyectos");
  check(
    (await page.evaluate(() => location.pathname)) === "/proyectos",
    "L4 two cycles leave no orphan entries: two backs leave the detail page"
  );
}

check((await dialogCount(page)) === 0, "final state: no dialog mounted");
await browser.close();

if (failures.length > 0) {
  console.log(`\nFAILED (${failures.length}): ${failures.join(" | ")}`);
  process.exitCode = 1;
} else {
  console.log("\nOK: overlay back close verified in WebKit");
}
