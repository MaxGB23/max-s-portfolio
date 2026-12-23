/**
 * scripts/lightbox-zoom.mjs
 *
 * Manual driver (WebKit, phone viewport) for issue #83: touch zoom inside the
 * project-detail lightbox — pinch (1x–3x, anchored at the finger midpoint),
 * double-tap on the painted image (1x <-> 2.5x at the tap point), clamped pan
 * while zoomed, and horizontal edge-push navigation that resets zoom.
 *
 * Manual on purpose, like scripts/overlay-back.mjs: it needs a production build
 * (pnpm build && pnpm start) and a browser engine; CI does not run these
 * scripts. Pinch is driven with synthetic PointerEvents (WebKit has no
 * multi-touch Playwright API); double-tap uses real touches where possible.
 *
 * Usage: pnpm build && pnpm start  (in another shell)
 *        node scripts/lightbox-zoom.mjs [--url http://localhost:<port>]
 */
import { webkit } from "playwright";
import { resolveBase } from "./audit-base.mjs";

const BASE = await resolveBase("lightbox-zoom");
const failures = [];

function check(ok, label, detail = "") {
  console.log(`  ${ok ? "PASS" : "FAIL"} ${label}${detail ? ` - ${detail}` : ""}`);
  if (!ok) failures.push(label);
}

async function openLightbox(p) {
  await p.goto(BASE + "/proyectos/caf", { waitUntil: "load" });
  await p.waitForSelector(".detail-gallery figure button", { timeout: 8000 });
  await p.waitForTimeout(400);
  await p.locator(".detail-gallery figure button").first().click();
  await p.waitForFunction(
    () =>
      document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 1 &&
      (() => {
        const img = document.querySelector('[role="dialog"] figure img');
        return !!img && img.complete && img.naturalWidth > 0;
      })(),
    null,
    { timeout: 8000 }
  );
  await p.waitForTimeout(250);
}

async function readState(p) {
  return p.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
    const stage = dialog?.querySelector("figure > div") ?? null;
    if (!dialog || !stage) return null;
    const cs = getComputedStyle(stage);
    const m = cs.transform === "none" ? null : new DOMMatrixReadOnly(cs.transform);
    const fig = stage.parentElement;
    const fr = fig.getBoundingClientRect();
    const base = {
      left: fr.left + stage.offsetLeft,
      top: fr.top + stage.offsetTop,
      width: stage.offsetWidth,
      height: stage.offsetHeight,
    };
    const img = stage.querySelector("img");
    const counter = dialog.querySelector('[aria-live="polite"]');
    return {
      scale: m ? m.a : 1,
      tx: m ? m.e : 0,
      ty: m ? m.f : 0,
      touchAction: cs.touchAction,
      dialogTouchAction: getComputedStyle(dialog).touchAction,
      willChange: cs.willChange,
      transition: stage.style.transition,
      base,
      historyLength: history.length,
      counter: counter ? counter.textContent.trim() : null,
      img: img ? { nw: img.naturalWidth, nh: img.naturalHeight } : null,
    };
  });
}

/** Painted (object-contain) rect in viewport coordinates at zoom 1. */
function paintedRect(state) {
  const { base, img } = state;
  const ratio = img.nw / img.nh;
  let w = base.width;
  let h = w / ratio;
  if (h > base.height) {
    h = base.height;
    w = h * ratio;
  }
  return {
    left: base.left + (base.width - w) / 2,
    top: base.top + (base.height - h) / 2,
    width: w,
    height: h,
  };
}

async function sendPointer(p, phase, id, x, y) {
  await p.evaluate(
    ({ phase, id, x, y }) => {
      const stage = document.querySelector('[role="dialog"] figure > div');
      if (!stage) throw new Error("no lightbox stage");
      stage.dispatchEvent(
        new PointerEvent(phase, {
          pointerId: id,
          pointerType: "touch",
          isPrimary: id === 1,
          clientX: x,
          clientY: y,
          bubbles: true,
          cancelable: true,
          buttons: 1,
        })
      );
    },
    { phase, id, x, y }
  );
}

const near = (a, b, tolerance = 0.06) => Math.abs(a - b) <= tolerance;

const browser = await webkit.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
});
const page = await context.newPage();

// --- Z1: pinch zooms 1x -> 2x anchored at the midpoint, midpoint pans ------
console.log("\n==== zoom / pinch ====");
{
  await openLightbox(page);
  const initial = await readState(page);
  check(
    near(initial.scale, 1) &&
      near(initial.tx, 0, 0.5) &&
      initial.touchAction !== "none" &&
      initial.dialogTouchAction === "pan-y",
    "Z1 initial state is 1x with pan-y on the overlay and no touch-none on stage",
    JSON.stringify({
      scale: initial.scale,
      touchAction: initial.touchAction,
      dialogTouchAction: initial.dialogTouchAction,
    })
  );
  const len0 = initial.historyLength;
  const cx = initial.base.left + initial.base.width / 2;
  const cy = initial.base.top + initial.base.height / 2;
  await sendPointer(page, "pointerdown", 1, cx - 50, cy);
  await sendPointer(page, "pointerdown", 2, cx + 50, cy);
  await sendPointer(page, "pointermove", 1, cx - 100, cy);
  await sendPointer(page, "pointermove", 2, cx + 100, cy);
  await page.waitForTimeout(60); // React commits the zoomed className (touch-none)
  const pinched = await readState(page);
  check(
    near(pinched.scale, 2, 0.08) && near(pinched.tx, 0, 2) && near(pinched.ty, 0, 2),
    "Z1 pinch doubles scale anchored at the midpoint",
    JSON.stringify({ scale: pinched.scale, tx: pinched.tx, ty: pinched.ty })
  );
  check(
    pinched.touchAction === "none" && pinched.willChange.includes("transform"),
    "Z1 zoomed stage uses touch-none and will-change: transform",
    JSON.stringify({ touchAction: pinched.touchAction, willChange: pinched.willChange })
  );
  // Move both fingers +20px: the midpoint (and therefore the image) follows.
  await sendPointer(page, "pointermove", 1, cx - 80, cy);
  await sendPointer(page, "pointermove", 2, cx + 120, cy);
  await sendPointer(page, "pointerup", 1, cx - 80, cy);
  await sendPointer(page, "pointerup", 2, cx + 120, cy);
  const afterPan = await readState(page);
  check(
    near(afterPan.scale, 2, 0.08) && near(afterPan.tx, 20, 3),
    "Z1 two-finger midpoint move pans while zoomed and persists after release",
    JSON.stringify({ scale: afterPan.scale, tx: afterPan.tx, ty: afterPan.ty })
  );
  check(
    afterPan.historyLength === len0 && afterPan.counter === initial.counter,
    "Z1 pinch adds no history entry and does not change image",
    JSON.stringify({ len0, len: afterPan.historyLength, counter: afterPan.counter })
  );
}

// --- Z2: double-tap toggles 1x <-> 2.5x at the tap point -------------------
console.log("\n==== zoom / double-tap ====");
{
  await openLightbox(page);
  const initial = await readState(page);
  const painted = paintedRect(initial);
  const tapX = painted.left + painted.width * 0.25;
  const tapY = painted.top + painted.height * 0.5;
  const localX0 = tapX - (initial.base.left + initial.base.width / 2);
  const len0 = initial.historyLength;
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(90);
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(260); // toggle transition (180ms)
  const zoomed = await readState(page);
  const localX1 =
    (tapX - (zoomed.base.left + zoomed.base.width / 2) - zoomed.tx) / zoomed.scale;
  check(
    near(zoomed.scale, 2.5, 0.08),
    "Z2 double-tap zooms to 2.5x",
    JSON.stringify({ scale: zoomed.scale, tx: zoomed.tx, ty: zoomed.ty })
  );
  check(
    near(localX1, localX0, 3),
    "Z2 zoom is anchored at the tap point (local point stays under the finger)",
    JSON.stringify({ localX0, localX1 })
  );
  check(
    zoomed.historyLength === len0,
    "Z2 double-tap adds no history entry"
  );

  // Second double-tap toggles back to 1x; the lightbox stays open.
  await page.waitForTimeout(350);
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(90);
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(300);
  const back = await readState(page);
  check(
    back && near(back.scale, 1) && near(back.tx, 0, 0.5) && near(back.ty, 0, 0.5),
    "Z2 second double-tap returns to 1x and keeps the lightbox open",
    JSON.stringify(back && { scale: back.scale, tx: back.tx, dialogs: back.counter })
  );
  check(
    back &&
      back.touchAction !== "none" &&
      back.dialogTouchAction === "pan-y" &&
      !back.willChange.includes("transform"),
    "Z2 reset restores pan-y and drops will-change",
    JSON.stringify(
      back &&
        {
          touchAction: back.touchAction,
          dialogTouchAction: back.dialogTouchAction,
          willChange: back.willChange,
        }
    )
  );
}

// --- Z3: pan clamp while zoomed; edge push navigates and resets zoom -------
console.log("\n==== zoom / pan + edge push ====");
{
  await openLightbox(page);
  const initial = await readState(page);
  const painted = paintedRect(initial);
  const cx = initial.base.left + initial.base.width / 2;
  const cy = initial.base.top + initial.base.height / 2;
  const tapX = painted.left + painted.width / 2;
  const tapY = painted.top + painted.height / 2;
  // Double-tap at the image center → 2.5x, tx = ty = 0.
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(90);
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(260);
  const zoomed = await readState(page);
  const ratio = zoomed.img.nw / zoomed.img.nh;
  let pw = zoomed.base.width;
  let ph = pw / ratio;
  if (ph > zoomed.base.height) {
    ph = zoomed.base.height;
    pw = ph * ratio;
  }
  const maxTx = Math.max(0, (zoomed.scale * pw - zoomed.base.width) / 2);
  check(
    near(zoomed.scale, 2.5, 0.08) && maxTx > 60,
    "Z3 setup: zoomed at center with horizontal pan range",
    JSON.stringify({ scale: zoomed.scale, maxTx })
  );

  // Drag within bounds: tx moves, counter unchanged.
  await sendPointer(page, "pointerdown", 1, cx, cy);
  await sendPointer(page, "pointermove", 1, cx - 60, cy);
  const panned = await readState(page);
  await sendPointer(page, "pointerup", 1, cx - 60, cy);
  check(
    panned.tx < -59 && panned.tx > -maxTx - 1 && panned.counter === initial.counter,
    "Z3 drag inside bounds pans and does not navigate",
    JSON.stringify({ tx: panned.tx, counter: panned.counter })
  );

  // Drag far past the left edge: clamped while moving, then next image + reset.
  await sendPointer(page, "pointerdown", 2, cx + 120, cy);
  await sendPointer(page, "pointermove", 2, cx + 120 - 500, cy);
  const clamped = await readState(page);
  await sendPointer(page, "pointerup", 2, cx + 120 - 500, cy);
  await page.waitForTimeout(700);
  const afterEdge = await readState(page);
  check(
    near(clamped.tx, -maxTx, 1),
    "Z3 pan clamps at the painted image edge while dragging",
    JSON.stringify({ tx: clamped.tx, maxTx })
  );
  check(
    afterEdge &&
      near(afterEdge.scale, 1, 0.02) &&
      near(afterEdge.tx, 0, 0.5) &&
      afterEdge.counter === "2 / " + zoomed.counter.split(" / ")[1],
    "Z3 pushing past the edge navigates to next image and resets zoom",
    JSON.stringify(afterEdge && { scale: afterEdge.scale, tx: afterEdge.tx, counter: afterEdge.counter })
  );

  // Previous direction: zoom and push past the right edge → prev image + reset.
  const beforePrev = await readState(page);
  const prevCounter = beforePrev.counter;
  const cx2 = beforePrev.base.left + beforePrev.base.width / 2;
  const cy2 = beforePrev.base.top + beforePrev.base.height / 2;
  await page.touchscreen.tap(cx2, cy2);
  await page.waitForTimeout(90);
  await page.touchscreen.tap(cx2, cy2);
  await page.waitForTimeout(260);
  const zoomedPrev = await readState(page);
  check(near(zoomedPrev.scale, 2.5, 0.08), "Z3 zoomed again for prev edge push");
  await sendPointer(page, "pointerdown", 3, cx2 - 120, cy2);
  await sendPointer(page, "pointermove", 3, cx2 - 120 + 500, cy2);
  await sendPointer(page, "pointerup", 3, cx2 - 120 + 500, cy2);
  await page.waitForTimeout(700);
  const afterPrev = await readState(page);
  check(
    afterPrev &&
      near(afterPrev.scale, 1, 0.02) &&
      afterPrev.counter === "1 / " + zoomedPrev.counter.split(" / ")[1],
    "Z3 pushing past the opposite edge navigates to prev image and resets zoom",
    JSON.stringify(afterPrev && { scale: afterPrev.scale, counter: afterPrev.counter, prevCounter })
  );
}

// --- Z4: arrows, close/reopen and back reset zoom; reduced motion ----------
console.log("\n==== zoom / reset + a11y ====");
{
  await openLightbox(page);
  const initial = await readState(page);
  const painted = paintedRect(initial);
  const tapX = painted.left + painted.width * 0.6;
  const tapY = painted.top + painted.height * 0.5;
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(90);
  await page.touchscreen.tap(tapX, tapY);
  await page.waitForTimeout(260);
  const zoomed = await readState(page);
  check(near(zoomed.scale, 2.5, 0.08), "Z4 setup zoomed before arrow change");

  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(500);
  const afterArrow = await readState(page);
  check(
    afterArrow &&
      near(afterArrow.scale, 1, 0.02) &&
      near(afterArrow.tx, 0, 0.5) &&
      afterArrow.counter === "2 / " + initial.counter.split(" / ")[1],
    "Z4 keyboard arrow changes image and resets zoom",
    JSON.stringify(afterArrow && { scale: afterArrow.scale, counter: afterArrow.counter })
  );

  // Reduced motion: programmatic toggle leaves no transition.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const s0 = await readState(page);
  const p0 = paintedRect(s0);
  const rx = p0.left + p0.width * 0.5;
  const ry = p0.top + p0.height * 0.5;
  await sendPointer(page, "pointerdown", 1, rx, ry);
  await sendPointer(page, "pointerup", 1, rx, ry);
  await sendPointer(page, "pointerdown", 2, rx, ry);
  await sendPointer(page, "pointerup", 2, rx, ry);
  const reduced = await readState(page);
  check(
    near(reduced.scale, 2.5, 0.08) && reduced.transition === "",
    "Z4 reduced motion: double-tap zoom applies without transition",
    JSON.stringify({ scale: reduced.scale, transition: reduced.transition })
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // Close with X while zoomed, reopen → zoom reset.
  await page.locator('[role="dialog"] button[aria-label]').first().click();
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 0,
    null,
    { timeout: 4000 }
  );
  await page.locator(".detail-gallery figure button").first().click();
  await page.waitForFunction(
    () => document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 1,
    null,
    { timeout: 4000 }
  );
  await page.waitForTimeout(300);
  const reopened = await readState(page);
  check(
    reopened && near(reopened.scale, 1, 0.02) && near(reopened.tx, 0, 0.5),
    "Z4 closing and reopening resets zoom",
    JSON.stringify(reopened && { scale: reopened.scale, tx: reopened.tx })
  );
}

// --- Z5: zoomed lightbox still closes on system back in one step -----------
console.log("\n==== zoom / back contract ====");
{
  await page.goto(BASE + "/proyectos", { waitUntil: "load" });
  await page.goto(BASE + "/proyectos/caf", { waitUntil: "load" });
  await page.waitForSelector(".detail-gallery figure button", { timeout: 8000 });
  await page.waitForTimeout(400);
  await page.locator(".detail-gallery figure button").first().click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 1 &&
      (() => {
        const img = document.querySelector('[role="dialog"] figure img');
        return !!img && img.complete && img.naturalWidth > 0;
      })(),
    null,
    { timeout: 8000 }
  );
  await page.waitForTimeout(250);
  const s0 = await readState(page);
  const p0 = paintedRect(s0);
  const tx = p0.left + p0.width * 0.5;
  const ty = p0.top + p0.height * 0.5;
  await sendPointer(page, "pointerdown", 1, tx, ty);
  await sendPointer(page, "pointerup", 1, tx, ty);
  await sendPointer(page, "pointerdown", 2, tx, ty);
  await sendPointer(page, "pointerup", 2, tx, ty);
  await page.waitForTimeout(260); // toggle transition (180ms)
  const zoomed = await readState(page);
  await page.evaluate(() => window.history.back());
  await page.waitForTimeout(800);
  const afterBack = await page.evaluate(() => ({
    path: location.pathname,
    dialogs: document.querySelectorAll('[role="dialog"][aria-modal="true"]').length,
  }));
  check(
    near(zoomed.scale, 2.5, 0.08) && afterBack.dialogs === 0,
    "Z5 back leaves the lightbox in one step while zoomed",
    JSON.stringify({ scale: zoomed.scale, afterBack })
  );
  check(
    afterBack.path === "/proyectos/caf",
    "Z5 first back closes the zoomed lightbox and stays on the detail page (issue #79)"
  );
  await page.evaluate(() => window.history.back());
  await page
    .waitForURL((url) => url.pathname === "/proyectos", { timeout: 8000 })
    .catch(() => {});
  await page.waitForTimeout(400);
  const backToCatalogue = await page.evaluate(() => location.pathname);
  check(
    backToCatalogue === "/proyectos",
    "Z5 zoom added no history entry (a second back reaches the catalogue)"
  );
}

await browser.close();

if (failures.length > 0) {
  console.error(`\nFAIL: lightbox zoom left ${failures.length} failure(s): ${failures.join("; ")}`);
  process.exit(1);
}
console.log("\nOK: lightbox zoom verified in WebKit");
