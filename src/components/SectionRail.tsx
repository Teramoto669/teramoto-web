"use client";

import { useEffect, useState } from "react";
import styles from "./SectionRail.module.css";

const WAYPOINTS = [
  { id: "hero", num: "01", label: "Home" },
  { id: "about", num: "02", label: "About" },
  { id: "craft", num: "03", label: "Craft" },
  { id: "projects", num: "04", label: "Projects" },
  { id: "stats", num: "05", label: "Stats" },
  { id: "contact", num: "06", label: "Contact" },
];

export default function SectionRail() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const y = window.scrollY;
      if (y < 80) {
        setActive("hero");
        return;
      }
      if (
        window.innerHeight + Math.round(y) >=
        document.documentElement.scrollHeight - 40
      ) {
        setActive(WAYPOINTS[WAYPOINTS.length - 1].id);
        return;
      }

      const triggerOffset = Math.min(160, window.innerHeight * 0.25);
      let current = "hero";
      for (const wp of WAYPOINTS) {
        const el = document.getElementById(wp.id);
        if (el && el.getBoundingClientRect().top <= triggerOffset) {
          current = wp.id;
        }
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActive);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateActive();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <aside className={styles.rail} aria-label="Section waypoints">
      <div className={styles.track} aria-hidden="true" />
      <ul className={styles.list} role="list">
        {WAYPOINTS.map((wp) => {
          const isActive = active === wp.id;
          return (
            <li key={wp.id}>
              <button
                type="button"
                className={`${styles.btn} ${isActive ? styles.btnActive : ""}`}
                onClick={() => jumpTo(wp.id)}
                aria-label={`Jump to ${wp.label}`}
                aria-current={isActive ? "location" : undefined}
              >
                <span className={styles.label}>{wp.label}</span>
                <span className={styles.num}>{wp.num}</span>
                <span className={styles.tick} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
