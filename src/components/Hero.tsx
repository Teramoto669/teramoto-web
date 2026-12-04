"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { GitHubUser } from "@/lib/github";
import styles from "./Hero.module.css";
import ScrollReveal from "./ScrollReveal";

const SKILLS_PREVIEW = [
  "Python", "Next.js", "TypeScript", "C#", "Kotlin", "Flutter", "Vite",
];

const ROLES = [
  "Computer Science Student",
  "Full-Stack Web Builder",
  "Game Modder & Reverse Engineer",
];

interface HeroProps {
  user: GitHubUser;
}

export default function Hero({ user }: HeroProps) {
  const [wibTime, setWibTime] = useState<string>("--:--");
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(ROLES[0].length);
  const [deleting, setDeleting] = useState(false);

  // Live WIB (Asia/Jakarta) clock
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setWibTime(formatted);
      } catch {
        setWibTime("WIB");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  // Rotating role typewriter
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const currentRole = ROLES[roleIdx];
    let delay = deleting ? 35 : 65;

    if (!deleting && charCount === currentRole.length) {
      delay = 2200;
    } else if (deleting && charCount === 0) {
      delay = 350;
    }

    const timer = setTimeout(() => {
      if (!deleting) {
        if (charCount < currentRole.length) {
          setCharCount((c) => c + 1);
        } else {
          setDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % ROLES.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charCount, deleting, roleIdx]);

  const joinYear = new Date(user.created_at).getFullYear();

  return (
    <section id="hero" className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        {/* Left: Editorial Intro */}
        <div className={styles.content}>
          <ScrollReveal animation="up">
            <div className={styles.statusBar}>
              <span className={styles.statusDot} aria-hidden="true" />
              <span>AVAILABLE</span>
              <span className={styles.statusSep} aria-hidden="true">{"//"}</span>
              <span>INDONESIA</span>
              <span className={styles.statusSep} aria-hidden="true">{"//"}</span>
              <span className={styles.clock}>{wibTime} WIB</span>
            </div>
          </ScrollReveal>

          <ScrollReveal animation="up" delay={100}>
            <h1 className={styles.name}>
              Rezha <span className="gradient-text">Shahidzinda</span>
            </h1>
            <p className={styles.tagline} aria-live="polite">
              <span className={styles.promptPrefix} aria-hidden="true">&gt; </span>
              <span>{ROLES[roleIdx].slice(0, charCount)}</span>
              <span className={styles.cursor} aria-hidden="true" />
            </p>
          </ScrollReveal>

          <ScrollReveal animation="up" delay={180}>
            <p className={styles.bio}>
              Building clean, performant software and customizing digital
              experiences — from full-stack web apps and mobile tools to
              reverse-engineered game mods.
            </p>
          </ScrollReveal>

          {/* Tech pills */}
          <div className={styles.pills} role="list" aria-label="Technologies">
            {SKILLS_PREVIEW.map((s, i) => (
              <ScrollReveal key={s} animation="scale" delay={240 + i * 40}>
                <span className={`badge ${styles.pill}`} role="listitem">
                  {s}
                </span>
              </ScrollReveal>
            ))}
          </div>

          {/* CTAs */}
          <ScrollReveal animation="up" delay={420}>
            <div className={styles.actions}>
              <a href="#projects" className="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="3" width="20" height="14" rx="0" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                Explore Projects
              </a>
              <a href="#contact" className="btn btn-ghost">
                Let&apos;s Connect
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <button
                type="button"
                className={`btn btn-ghost ${styles.cmdTrigger}`}
                onClick={() => window.dispatchEvent(new CustomEvent("cmdk:open"))}
                aria-label="Open command palette"
              >
                <span className={styles.kbd}>⌘K</span>
                Quick Jump
              </button>
            </div>
          </ScrollReveal>
        </div>

        {/* Right: Tactical HUD Identity Card */}
        <ScrollReveal animation="scale" delay={150} className={styles.cardWrap}>
          <aside className={`card ${styles.identityCard}`} aria-label="Developer dossier">
            <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

            <div className={styles.cardTop}>
              <span className={styles.cardId}>ID // {user.login.toUpperCase()}</span>
              <span className={styles.cardSince}>EST. {joinYear}</span>
            </div>

            <div className={styles.avatarStage}>
              <div className={styles.avatarWrap}>
                <div className={styles.avatarRing} aria-hidden="true" />
                <div className={styles.avatarGlow} aria-hidden="true" />
                <Image
                  src={user.avatar_url}
                  alt={`${user.name ?? user.login} avatar`}
                  width={148}
                  height={148}
                  className={styles.avatar}
                  priority
                />
                <span className={styles.onlineDot} aria-label="Online" />
              </div>
            </div>

            <div className={styles.cardMeta}>
              <p className={styles.cardHandle}>@{user.login}</p>
              <p className={styles.cardRole}>CS Student · Modder</p>
            </div>

            <div className={styles.statsStrip} role="list" aria-label="GitHub statistics">
              {[
                { idx: "01", label: "Repos", value: user.public_repos },
                { idx: "02", label: "Followers", value: user.followers },
                { idx: "03", label: "Following", value: user.following },
              ].map(({ idx, label, value }) => (
                <div key={label} className={styles.stat} role="listitem">
                  <span className={styles.statIdx}>{idx}</span>
                  <span className={styles.statVal}>{value}</span>
                  <span className={styles.statLbl}>{label}</span>
                </div>
              ))}
            </div>
          </aside>
        </ScrollReveal>
      </div>

      {/* Scroll Cue */}
      <a href="#about" className={styles.scrollCue} aria-label="Scroll to About section">
        <span>Scroll</span>
        <span className={styles.scrollLine} aria-hidden="true" />
      </a>
    </section>
  );
}
