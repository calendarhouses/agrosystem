"use client";

import { useEffect } from "react";

const EDITABLE =
  "input:not([type='button']):not([type='submit']):not([type='reset']):not([type='checkbox']):not([type='radio']):not([type='file']):not([type='hidden']), textarea, select, [contenteditable]:not([contenteditable='false'])";

const MOBILE_MQ = "(max-width: 767px)";
const KB_OPEN_PX = 120;

function isEditableElement(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && el.matches(EDITABLE);
}

function isMobileViewport(): boolean {
  return window.matchMedia(MOBILE_MQ).matches;
}

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = el.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const oy = style.overflowY;
    const canScroll =
      (oy === "auto" || oy === "scroll" || oy === "overlay") &&
      node.scrollHeight > node.clientHeight + 4;
    if (canScroll) return node;
    if (node.dataset.sheetScroll === "true" || node.dataset.allowScroll === "true") {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

function fieldNeedsScrollIntoView(el: HTMLElement): boolean {
  const vv = window.visualViewport;
  const rect = el.getBoundingClientRect();
  if (!vv) {
    return rect.top < 8 || rect.bottom > window.innerHeight - 8;
  }
  const top = vv.offsetTop + 12;
  const bottom = vv.offsetTop + vv.height - 12;
  return rect.top < top || rect.bottom > bottom;
}

/**
 * MobileKeyboardGuard: visualViewport → --vvh / --kb-height + data-keyboard-open.
 * При resizes-content Android зменшує і innerHeight, і vv.height — тому kb
 * рахуємо від baseline (висота без клавіатури), не лише classic inset.
 */
export function KeyboardInsets() {
  useEffect(() => {
    const root = document.documentElement;
    let baseline = 0;
    let focusTimer: number | null = null;
    let resizeTimer: number | null = null;

    const setVars = (vvh: number, kb: number, open: boolean) => {
      const vvhPx = `${Math.max(0, Math.round(vvh))}px`;
      const kbPx = `${Math.max(0, Math.round(kb))}px`;
      root.style.setProperty("--vvh", vvhPx);
      root.style.setProperty("--vv-height", vvhPx);
      root.style.setProperty("--kb-height", kbPx);
      root.style.setProperty("--keyboard-inset", kbPx);
      root.dataset.keyboardOpen = open ? "true" : "false";
    };

    const refreshBaseline = (vvh: number) => {
      if (isEditableElement(document.activeElement)) return;
      baseline = Math.max(baseline || vvh, vvh);
    };

    const sync = () => {
      const vv = window.visualViewport;
      const vvh = vv?.height ?? window.innerHeight;
      const offsetTop = vv?.offsetTop ?? 0;
      const mobile = isMobileViewport();
      const focused = isEditableElement(document.activeElement);

      if (!focused) {
        refreshBaseline(vvh);
      } else if (!baseline) {
        baseline = Math.max(window.innerHeight, vvh);
      }

      // classic ≈ 0 при resizes-content (layout уже стиснутий).
      // fromBaseline — для детекції KB; у bottom-offset кладемо лише classic,
      // інакше шторка злітає вгору подвійним зсувом.
      const classic = Math.max(0, window.innerHeight - vvh - offsetTop);
      const fromBaseline = Math.max(0, baseline - vvh - offsetTop);
      const shrinkRatio =
        vvh <
        Math.min(baseline || window.screen.height, window.screen.height) * 0.72;

      const open =
        mobile &&
        focused &&
        (fromBaseline >= KB_OPEN_PX || classic >= KB_OPEN_PX || shrinkRatio);

      root.style.setProperty("--app-vv-offset-top", `${Math.round(offsetTop)}px`);
      setVars(vvh, classic, open);

      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    };

    const scrollFocusedIfNeeded = () => {
      const el = document.activeElement;
      if (!isEditableElement(el)) return;
      if (!fieldNeedsScrollIntoView(el)) return;
      const scroller = findScrollParent(el);
      el.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: "smooth",
      });
      // Додатково підштовхнути внутрішній скрол шторки, якщо є.
      if (scroller) {
        const rect = el.getBoundingClientRect();
        const sRect = scroller.getBoundingClientRect();
        const delta =
          rect.top + rect.height / 2 - (sRect.top + sRect.height / 2);
        if (Math.abs(delta) > 8) {
          scroller.scrollBy({ top: delta, behavior: "smooth" });
        }
      }
    };

    const scheduleScrollAfterKeyboard = () => {
      if (focusTimer != null) window.clearTimeout(focusTimer);
      focusTimer = window.setTimeout(() => {
        sync();
        scrollFocusedIfNeeded();
      }, 280);
    };

    const onViewport = () => {
      sync();
      if (resizeTimer != null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        sync();
        if (isEditableElement(document.activeElement)) {
          scrollFocusedIfNeeded();
        }
      }, 280);
    };

    const onFocusIn = (event: FocusEvent) => {
      if (!isEditableElement(event.target as Element)) return;
      sync();
      window.requestAnimationFrame(() => {
        scrollFocusedIfNeeded();
        scheduleScrollAfterKeyboard();
      });
    };

    const onFocusOut = () => {
      window.setTimeout(() => {
        sync();
        refreshBaseline(window.visualViewport?.height ?? window.innerHeight);
      }, 100);
    };

    const onOrientation = () => {
      baseline = 0;
      window.setTimeout(() => {
        baseline = window.visualViewport?.height ?? window.innerHeight;
        sync();
      }, 350);
    };

    baseline = window.visualViewport?.height ?? window.innerHeight;
    sync();

    const vv = window.visualViewport;
    vv?.addEventListener("resize", onViewport);
    vv?.addEventListener("scroll", onViewport);
    window.addEventListener("resize", onViewport);
    window.addEventListener("orientationchange", onOrientation);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      if (focusTimer != null) window.clearTimeout(focusTimer);
      if (resizeTimer != null) window.clearTimeout(resizeTimer);
      vv?.removeEventListener("resize", onViewport);
      vv?.removeEventListener("scroll", onViewport);
      window.removeEventListener("resize", onViewport);
      window.removeEventListener("orientationchange", onOrientation);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--kb-height");
      root.style.removeProperty("--keyboard-inset");
      root.dataset.keyboardOpen = "false";
    };
  }, []);

  return null;
}

/** Alias для документації / імпортів */
export { KeyboardInsets as MobileKeyboardGuard };
