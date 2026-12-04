"use client";

import { useEffect } from "react";

const SPOTLIGHT_SELECTOR =
  ".card, .badge, .btn, [class*='skillCard'], [class*='Navbar_link'], [class*='Navbar_themeToggle'], [class*='Navbar_hamburger'], [class*='Navbar_cta'], [class*='Navbar_mobileLink']";

export default function SpotlightEffect() {
  useEffect(() => {
    // Skip on coarse-pointer (touch) devices where hover doesn't apply
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const canParallax = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bgStage = document.getElementById("bg-stage");

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTarget: HTMLElement | null = null;
    let cachedCard: HTMLElement | null = null;
    let cachedRect: DOMRect | null = null;

    const flush = () => {
      rafId = 0;

      // Update isolated background layer directly (zero :root style recalc!)
      if (canParallax && bgStage) {
        const nx = lastX / window.innerWidth - 0.5;
        const ny = lastY / window.innerHeight - 0.5;
        bgStage.style.transform = `translate3d(${(-nx * 18).toFixed(1)}px, ${(-ny * 12).toFixed(1)}px, 0) scale(1.03)`;
      }

      if (!lastTarget || !lastTarget.closest) return;
      const card = lastTarget.closest(SPOTLIGHT_SELECTOR) as HTMLElement | null;
      if (!card) {
        cachedCard = null;
        cachedRect = null;
        return;
      }

      if (card !== cachedCard || !cachedRect) {
        cachedCard = card;
        cachedRect = card.getBoundingClientRect();
      }

      card.style.setProperty("--mouse-x", `${(lastX - cachedRect.left).toFixed(1)}px`);
      card.style.setProperty("--mouse-y", `${(lastY - cachedRect.top).toFixed(1)}px`);
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      lastTarget = e.target as HTMLElement | null;
      if (!rafId) {
        rafId = requestAnimationFrame(flush);
      }
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    const handleMouseLeave = () => {
      cachedCard = null;
      cachedRect = null;
      if (canParallax && bgStage) {
        bgStage.style.transform = "translate3d(0, 0, 0) scale(1.03)";
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", invalidateRect, { passive: true });
    window.addEventListener("resize", invalidateRect, { passive: true });
    document.body.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", invalidateRect);
      window.removeEventListener("resize", invalidateRect);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return null;
}
