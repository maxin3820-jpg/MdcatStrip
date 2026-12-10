"use client";
import { useEffect } from "react";

/**
 * Viewport Height Fix for iOS Safari
 * 
 * iOS Safari's address bar causes viewport height issues.
 * This component sets CSS custom properties for accurate viewport height.
 * 
 * Usage in CSS:
 * - Use `var(--vh)` instead of `vh` unit
 * - Example: `height: calc(var(--vh, 1vh) * 100);`
 */
export function ViewportHeightFix() {
  useEffect(() => {
    function setVH() {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty("--vh", `${vh}px`);
    }

    // Set on mount
    setVH();

    // Update on resize and orientation change
    window.addEventListener("resize", setVH);
    window.addEventListener("orientationchange", setVH);

    // iOS Safari fires resize after a small delay
    const timer = setTimeout(setVH, 100);

    return () => {
      window.removeEventListener("resize", setVH);
      window.removeEventListener("orientationchange", setVH);
      clearTimeout(timer);
    };
  }, []);

  return null;
}
