"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Marks the history entry this hook pushes while an overlay is open. The value
 * is unique per open so a leftover marker from another instance (or from a
 * previous open) cannot be mistaken for the current owner.
 */
const OVERLAY_KEY = "__overlayBack";

type HistoryState = Record<string, unknown> | null;

function readHistoryState(): HistoryState {
  const state = window.history.state;
  return state && typeof state === "object" ? (state as Record<string, unknown>) : null;
}

let overlayToken = 0;

/**
 * Closes `isOpen`'s overlay on the browser/system back gesture or its own UI
 * instead of navigating away (issue #79).
 *
 * How: opening pushes one same-URL history sentinel on top of the current
 * entry. That entry is what the back gesture pops first (`popstate`), so the
 * hook closes the overlay without touching history again. Closing from the
 * overlay's own UI consumes the sentinel with `history.back()`; the optional
 * `afterPop` callback runs once the traversal restored the previous entry,
 * which is the only moment a `replaceState` lands on the real entry instead of
 * the sentinel being discarded.
 *
 * Cost while closed: zero — no listener, no history write, no render work.
 * The listener exists only while `isOpen` is true and is removed on close or
 * unmount.
 */
export function useOverlayBack(
  isOpen: boolean,
  onClose: () => void
): (afterPop?: () => void) => void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const token = `overlay-${++overlayToken}`;
    tokenRef.current = token;

    // Spread preserves Next's router state stored in `history.state`; writing
    // a bare state would break an in-flight transition (a5a45dc).
    window.history.pushState(
      { ...(readHistoryState() ?? {}), [OVERLAY_KEY]: token },
      "",
      window.location.href
    );

    const onPop = () => {
      // `null` means the hook itself is consuming the sentinel (or the overlay
      // already closed): the pop belongs to that close, not to a second one.
      if (tokenRef.current === null) return;
      tokenRef.current = null;
      onCloseRef.current();
    };
    window.addEventListener("popstate", onPop);

    return () => {
      window.removeEventListener("popstate", onPop);
      tokenRef.current = null;
    };
  }, [isOpen]);

  return useCallback((afterPop?: () => void) => {
    // `tokenRef` non-null means the entry we pushed is still the current one.
    // Do not also require the marker in `history.state`: a same-route `replace`
    // link (e.g. "Proyectos" while already on `/proyectos`) can rewrite the
    // state tree without leaving the sentinel entry, and that duplicate URL is
    // still the one this close must pop.
    if (tokenRef.current !== null) {
      tokenRef.current = null;
      if (afterPop) {
        // Registered here, not on the open effect: the effect cleanup may run
        // before the traversal fires `popstate` once the overlay state closes.
        window.addEventListener("popstate", afterPop, { once: true });
      }
      window.history.back();
    } else {
      afterPop?.();
    }
    onCloseRef.current();
  }, []);
}
