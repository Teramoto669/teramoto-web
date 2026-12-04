"use client";

import { useEffect } from "react";

export default function SpotlightEffect() {
  useEffect(() => {
    const canParallax =
      !window.matchMedia("(pointer: coarse)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleMouseMove = (e: MouseEvent) => {
      // Subtle GPU parallax on the fixed Morgana background
      if (canParallax) {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        document.documentElement.style.setProperty("--bg-x", `${(-nx * 18).toFixed(1)}px`);
        document.documentElement.style.setProperty("--bg-y", `${(-ny * 12).toFixed(1)}px`);
      }

      const target = e.target as HTMLElement;
      if (!target || !target.closest) return;

      const card = target.closest(".card, .badge, .btn, [class*='skillCard'], [class*='Navbar_link'], [class*='Navbar_themeToggle'], [class*='Navbar_hamburger'], [class*='Navbar_cta'], [class*='Navbar_mobileLink']") as HTMLElement;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    };

    const handleMouseLeave = () => {
      if (canParallax) {
        document.documentElement.style.setProperty("--bg-x", "0px");
        document.documentElement.style.setProperty("--bg-y", "0px");
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.body.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return null;
}
