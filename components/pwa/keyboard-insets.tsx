"use client";

import { useEffect } from "react";

const EDITABLE =
  "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

function isEditableTarget(target: EventTarget | null): target is HTMLElement {
  if (!(target instanceof HTMLElement)) return false;
  if (target.matches(EDITABLE)) return true;
  return Boolean(target.closest(EDITABLE));
}

function syncVisualViewportInsets() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  if (!vv) {
    root.style.setProperty("--vv-height", `${window.innerHeight}px`);
    root.style.setProperty("--app-vv-offset-top", "0px");
    root.style.setProperty("--keyboard-inset", "0px");
    return;
  }

  const height = Math.max(0, Math.round(vv.height));
  const offsetTop = Math.max(0, Math.round(vv.offsetTop));
  // overlays-content: layout не стискається → inset > 0.
  // resizes-content: innerHeight вже стиснутий → inset ≈ 0 (без подвійного зсуву).
  const inset = Math.max(
    0,
    Math.round(window.innerHeight - vv.height - vv.offsetTop)
  );

  root.style.setProperty("--vv-height", `${height}px`);
  root.style.setProperty("--app-vv-offset-top", `${offsetTop}px`);
  root.style.setProperty("--keyboard-inset", `${inset}px`);
  root.dataset.keyboardOpen = inset > 24 || offsetTop > 0 ? "1" : "0";

  if (window.scrollY !== 0 || window.scrollX !== 0) {
    window.scrollTo(0, 0);
  }
}

function scrollFocusedIntoView() {
  const el = document.activeElement;
  if (!(el instanceof HTMLElement) || !isEditableTarget(el)) return;
  // Після анімації клавіатури Android — ще раз у зону visualViewport.
  el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
}

/**
 * Глобально тримає поля вводу над Android-клавіатурою:
 * CSS vars --vv-height / --keyboard-inset + scrollIntoView на focus.
 */
export function KeyboardInsets() {
  useEffect(() => {
    syncVisualViewportInsets();

    const vv = window.visualViewport;
    const onViewport = () => syncVisualViewportInsets();
    const onFocusIn = (event: FocusEvent) => {
      if (!isEditableTarget(event.target)) return;
      syncVisualViewportInsets();
      window.requestAnimationFrame(() => {
        scrollFocusedIntoView();
        window.setTimeout(() => {
          syncVisualViewportInsets();
          scrollFocusedIntoView();
        }, 120);
        window.setTimeout(() => {
          syncVisualViewportInsets();
          scrollFocusedIntoView();
        }, 320);
      });
    };
    const onFocusOut = () => {
      window.setTimeout(syncVisualViewportInsets, 80);
    };

    vv?.addEventListener("resize", onViewport);
    vv?.addEventListener("scroll", onViewport);
    window.addEventListener("resize", onViewport);
    window.addEventListener("orientationchange", onViewport);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      vv?.removeEventListener("resize", onViewport);
      vv?.removeEventListener("scroll", onViewport);
      window.removeEventListener("resize", onViewport);
      window.removeEventListener("orientationchange", onViewport);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.documentElement.style.removeProperty("--keyboard-inset");
      document.documentElement.dataset.keyboardOpen = "0";
    };
  }, []);

  return null;
}
