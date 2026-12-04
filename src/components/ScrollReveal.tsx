"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  animation?: "up" | "left" | "right" | "scale";
  delay?: number;
  className?: string;
  once?: boolean;
}

export default function ScrollReveal({
  children,
  animation = "up",
  delay = 0,
  className = "",
  once = true,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reduced motion is handled in CSS (globals.css forces .reveal-* visible)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(entry.target);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        root: null,
        rootMargin: "0px 0px -40px 0px",
        threshold: 0.1,
      }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      observer.disconnect();
    };
  }, [once]);

  const animationClass = 
    animation === "up" ? "reveal-up" : 
    animation === "left" ? "reveal-left" : 
    animation === "right" ? "reveal-right" : 
    "reveal-scale";

  return (
    <div
      ref={ref}
      className={`${animationClass} ${isVisible ? "reveal-active" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
