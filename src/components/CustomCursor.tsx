"use client";

import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import styles from "./CustomCursor.module.css";

function subscribeDesktopCursor(callback: () => void) {
  const coarse = window.matchMedia("(pointer: coarse)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  coarse.addEventListener?.("change", callback);
  reduced.addEventListener?.("change", callback);
  return () => {
    coarse.removeEventListener?.("change", callback);
    reduced.removeEventListener?.("change", callback);
  };
}

function getDesktopCursorSnapshot(): boolean {
  return (
    !window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const isDesktop = useSyncExternalStore(
    subscribeDesktopCursor,
    getDesktopCursorSnapshot,
    () => false
  );

  const mouse = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (!isDesktop) return;

    document.body.classList.add("custom-cursor-active");

    let animationFrameId = 0;
    let visible = false;

    const render = () => {
      const dx = mouse.current.x - ring.current.x;
      const dy = mouse.current.y - ring.current.y;

      ring.current.x += dx * 0.16;
      ring.current.y += dy * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0)`;
      }

      // Sleep when ring has caught up to cursor (0% idle CPU)
      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
        ring.current.x = mouse.current.x;
        ring.current.y = mouse.current.y;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0)`;
        }
        animationFrameId = 0;
        return;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const wakeLoop = () => {
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      if (!visible) {
        visible = true;
        ring.current.x = e.clientX;
        ring.current.y = e.clientY;
        setIsVisible(true);
      }
      wakeLoop();
    };

    const onMouseLeave = () => {
      visible = false;
      setIsVisible(false);
    };
    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.body.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });

    // Hover effect for interactive elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.closest('a, button, input, select, textarea, [role="button"]');
      setIsHovering(!!isInteractive);
    };

    window.addEventListener("mouseover", handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.body.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mouseover", handleMouseOver);
      cancelAnimationFrame(animationFrameId);
      document.body.classList.remove("custom-cursor-active");
    };
  }, [isDesktop]);

  if (!isDesktop) return null;

  return (
    <>
      <div
        ref={dotRef}
        className={`${styles.cursorDot} ${isVisible ? styles.visible : ""} ${isHovering ? styles.hovering : ""} ${isClicking ? styles.clicking : ""}`}
      />
      <div
        ref={ringRef}
        className={`${styles.cursorRing} ${isVisible ? styles.visible : ""} ${isHovering ? styles.hovering : ""} ${isClicking ? styles.clicking : ""}`}
      />
    </>
  );
}
