"use client";

import { useEffect } from "react";

/**
 * iOS draws the on-screen keyboard over the page instead of shrinking it, which hides the bottom
 * of the editor. This keeps --app-height at the part that's really visible, and sets
 * <html data-keyboard> while the keyboard is open.
 */
export function ViewportFit() {
  useEffect(() => {
    const view = window.visualViewport;
    if (!view || !matchMedia("(pointer: coarse)").matches) return;
    const root = document.documentElement;
    const fit = () => {
      if (view.scale > 1.05) return; // pinch zoom, not a keyboard
      const open = root.clientHeight - view.height > 120;
      root.toggleAttribute("data-keyboard", open);
      if (open) {
        root.style.setProperty("--app-height", `${view.height}px`);
        window.scrollTo(0, 0); // iOS also scrolls the page up to reveal the cursor
      } else {
        root.style.removeProperty("--app-height");
      }
    };
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
      root.removeAttribute("data-keyboard");
      root.style.removeProperty("--app-height");
    };
  }, []);
  return null;
}
