"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GitHubRepo } from "@/lib/github";
import { useTheme } from "./ThemeProvider";
import styles from "./CommandPalette.module.css";

interface CommandPaletteProps {
  repos: GitHubRepo[];
}

interface CommandItem {
  id: string;
  group: "Navigation" | "Actions" | "Projects";
  label: string;
  hint: string;
  action: () => void;
}

const EMAIL = "rezhashahidzindarb@gmail.com";

export default function CommandPalette({ repos }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { theme, toggleTheme } = useTheme();

  // Open via Ctrl+K / Cmd+K or custom event from Navbar/Hero
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("cmdk:open", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("cmdk:open", onOpenEvent);
    };
  }, []);

  // Focus input & lock body scroll when open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const scrollToSection = (id: string) => {
    setOpen(false);
    setQuery("");
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const items: CommandItem[] = useMemo(() => {
    const navItems: CommandItem[] = [
      { id: "nav-hero", group: "Navigation", label: "Home", hint: "01 // Hero", action: () => scrollToSection("#hero") },
      { id: "nav-about", group: "Navigation", label: "About & Console", hint: "02 // About", action: () => scrollToSection("#about") },
      { id: "nav-craft", group: "Navigation", label: "Craft & Disciplines", hint: "03 // Craft", action: () => scrollToSection("#craft") },
      { id: "nav-projects", group: "Navigation", label: "Featured Projects", hint: "04 // Projects", action: () => scrollToSection("#projects") },
      { id: "nav-stats", group: "Navigation", label: "GitHub Stats", hint: "05 // Telemetry", action: () => scrollToSection("#stats") },
      { id: "nav-contact", group: "Navigation", label: "Contact", hint: "06 // Connect", action: () => scrollToSection("#contact") },
    ];

    const actionItems: CommandItem[] = [
      {
        id: "act-theme",
        group: "Actions",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Theme`,
        hint: "Theme",
        action: () => {
          toggleTheme();
          setOpen(false);
          setQuery("");
        },
      },
      {
        id: "act-email",
        group: "Actions",
        label: "Copy Email Address",
        hint: EMAIL,
        action: () => {
          navigator.clipboard?.writeText(EMAIL).catch(() => {});
          setOpen(false);
          setQuery("");
          triggerToast("Email copied to clipboard");
        },
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub Profile",
        hint: "@Teramoto669",
        action: () => {
          window.open("https://github.com/Teramoto669", "_blank", "noopener,noreferrer");
          setOpen(false);
          setQuery("");
        },
      },
    ];

    const repoItems: CommandItem[] = repos.map((repo) => ({
      id: `repo-${repo.id}`,
      group: "Projects",
      label: repo.name,
      hint: repo.language || "Repository",
      action: () => {
        window.open(repo.html_url, "_blank", "noopener,noreferrer");
        setOpen(false);
        setQuery("");
      },
    }));

    return [...navItems, ...actionItems, ...repoItems];
  }, [repos, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const safeIdx = filtered.length > 0 ? Math.min(activeIdx, filtered.length - 1) : 0;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter" && filtered[safeIdx]) {
      e.preventDefault();
      filtered[safeIdx].action();
    }
  };

  return (
    <>
      {toast && (
        <div className={styles.toast} role="status" aria-live="polite">
          <span className={styles.toastDot} aria-hidden="true" />
          {toast}
        </div>
      )}

      {open && (
        <div
          className={styles.backdrop}
          onClick={() => {
            setOpen(false);
            setQuery("");
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
            {/* Corner brackets */}
            <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

            <div className={styles.inputRow}>
              <span className={styles.prompt} aria-hidden="true">&gt;_</span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                placeholder="Jump to section, open project, or run action..."
                className={styles.input}
                aria-label="Search commands"
              />
              <kbd className={styles.escBadge}>ESC</kbd>
            </div>

            <div className={styles.list} role="listbox">
              {filtered.length === 0 ? (
                <div className={styles.empty}>No matching commands for &ldquo;{query}&rdquo;</div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === safeIdx}
                    className={`${styles.item} ${idx === safeIdx ? styles.itemActive : ""}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={item.action}
                  >
                    <div className={styles.itemLeft}>
                      <span className={styles.groupTag}>{item.group}</span>
                      <span className={styles.itemLabel}>{item.label}</span>
                    </div>
                    <span className={styles.itemHint}>{item.hint}</span>
                  </button>
                ))
              )}
            </div>

            <div className={styles.footer}>
              <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
              <span><kbd>↵</kbd> select</span>
              <span><kbd>ESC</kbd> close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
