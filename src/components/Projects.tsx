"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import type { GitHubRepo } from "@/lib/github";
import { getLanguageColor } from "@/lib/github";
import styles from "./Projects.module.css";
import ScrollReveal from "./ScrollReveal";

interface ProjectsProps {
  repos: GitHubRepo[];
}

const OWNER = "Teramoto669";

const PINNED_REPOS = ["Web-Aonime", "anikoto-API", "teramoto-web"];

const CUSTOM_DESCRIPTIONS: Record<string, string> = {
  "Web-Aonime": "A modern web application for streaming and discovering anime, built with TypeScript.",
  "anikoto-API": "An API for scraping and organizing anime data from anikoto.",
  "anikoto-scrap-api": "An API for scraping and organizing anime data from anikoto.",
  "teramoto-web": "My Own Portfolio, where this website you're currently visiting, built with TypeScript and Next.js.",
};

function normalizeUrl(url: string): string {
  return url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
}

function formatUpdatedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getPreviewUrl(repo: GitHubRepo): string {
  if (repo.homepage) {
    return `https://s0.wordpress.com/mshots/v1/${encodeURIComponent(normalizeUrl(repo.homepage))}?w=800&h=450`;
  }
  return `https://opengraph.githubassets.com/1/${repo.full_name}`;
}

function StarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function ForkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
    </svg>
  );
}

export default function Projects({ repos }: ProjectsProps) {
  const [selectedLang, setSelectedLang] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRepo, setActiveRepo] = useState<GitHubRepo | null>(null);

  const languages = useMemo(() => {
    const langs = Array.from(
      new Set(repos.map((r) => r.language).filter((l): l is string => Boolean(l)))
    );
    return ["All", ...langs];
  }, [repos]);

  const sortedRepos = useMemo(() => {
    const sorted = [...repos].sort((a, b) => {
      const aPinned = PINNED_REPOS.includes(a.name);
      const bPinned = PINNED_REPOS.includes(b.name);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      return 0;
    });

    const q = searchQuery.trim().toLowerCase();
    return sorted.filter((r) => {
      const langOk = selectedLang === "All" || r.language === selectedLang;
      if (!langOk) return false;
      if (!q) return true;
      const desc = (r.description || CUSTOM_DESCRIPTIONS[r.name] || "").toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        desc.includes(q) ||
        (r.language?.toLowerCase().includes(q) ?? false) ||
        r.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [repos, selectedLang, searchQuery]);

  // Close modal on Escape & lock scroll
  useEffect(() => {
    if (!activeRepo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveRepo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeRepo]);

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className={styles.header}>
          <ScrollReveal animation="up">
            <p className="section-label">03 // Selected Works</p>
            <h2 className="section-title">
              Featured <span className="gradient-text">Projects</span>
            </h2>
            <p className="section-subtitle">
              A curated archive of open-source tools, APIs, and web applications. Click any project to inspect details.
            </p>
          </ScrollReveal>

          <ScrollReveal animation="left" delay={100}>
            <a
              href={`https://github.com/${OWNER}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
              aria-label="View all repositories on GitHub"
            >
              All Repos
              <ExternalIcon />
            </a>
          </ScrollReveal>
        </div>

        {/* Filter + Search Controls */}
        <ScrollReveal animation="up" delay={140}>
          <div className={styles.controlsBar}>
            <div className={styles.filterBar} role="tablist" aria-label="Filter projects by language">
              {languages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  role="tab"
                  aria-selected={selectedLang === lang}
                  className={`${styles.filterBtn} ${selectedLang === lang ? styles.filterBtnActive : ""}`}
                  onClick={() => setSelectedLang(lang)}
                >
                  {lang !== "All" && (
                    <span
                      className={styles.langDot}
                      style={{ background: getLanguageColor(lang) }}
                      aria-hidden="true"
                    />
                  )}
                  {lang}
                </button>
              ))}
            </div>

            <div className={styles.searchWrap}>
              <span className={styles.searchPrefix} aria-hidden="true">/</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter repos..."
                className={styles.searchInput}
                aria-label="Search repositories"
              />
              <span className={styles.countTag}>
                {sortedRepos.length}/{repos.length}
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Grid */}
        {sortedRepos.length === 0 ? (
          <div className={styles.empty}>
            <p>No repositories match your current filter.</p>
            {(selectedLang !== "All" || searchQuery) && (
              <button
                type="button"
                className={`btn btn-ghost ${styles.resetBtn}`}
                onClick={() => {
                  setSelectedLang("All");
                  setSearchQuery("");
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className={styles.grid} role="list">
            {sortedRepos.map((repo, index) => {
              const isPinned = PINNED_REPOS.includes(repo.name);
              const description = repo.description || CUSTOM_DESCRIPTIONS[repo.name] || "No description provided.";

              return (
                <ScrollReveal key={repo.id} animation="up" delay={Math.min(index * 60, 300)}>
                  <article
                    className={`card ${styles.repoCard} ${isPinned ? styles.pinnedCard : ""}`}
                    role="listitem"
                  >
                    {isPinned && (
                      <>
                        <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
                        <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />
                      </>
                    )}

                    {/* Preview Image — opens detail modal */}
                    <button
                      type="button"
                      className={styles.previewBtn}
                      onClick={() => setActiveRepo(repo)}
                      aria-label={`Inspect ${repo.name} details`}
                    >
                      <div className={styles.previewWrap}>
                        {isPinned && (
                          <div className={styles.pinnedBadge}>
                            <PinIcon /> PINNED
                          </div>
                        )}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getPreviewUrl(repo)}
                          alt={`Preview of ${repo.name}`}
                          className={styles.previewImg}
                          loading={index < 3 ? "eager" : "lazy"}
                          onError={(e) => {
                            const fallback = `https://opengraph.githubassets.com/1/${repo.full_name}`;
                            if (e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                        />
                        <div className={styles.previewOverlay} aria-hidden="true">
                          <span className={styles.previewViewBtn}>
                            Inspect Project
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Body */}
                    <div className={styles.body}>
                      <div className={styles.repoHeader}>
                        <button
                          type="button"
                          onClick={() => setActiveRepo(repo)}
                          className={styles.repoNameBtn}
                        >
                          {repo.name}
                        </button>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.extLink}
                          aria-label={`Open ${repo.name} on GitHub`}
                          title="Open on GitHub"
                        >
                          <ExternalIcon />
                        </a>
                      </div>

                      <p className={styles.repoDesc}>{description}</p>

                      {repo.topics && repo.topics.length > 0 && (
                        <div className={styles.topics} aria-label="Topics">
                          {repo.topics.slice(0, 3).map((t) => (
                            <span key={t} className={`badge ${styles.topic}`}>{t}</span>
                          ))}
                        </div>
                      )}

                      <div className={styles.repoFooter}>
                        <div className={styles.repoStats}>
                          {repo.language && (
                            <span className={styles.lang}>
                              <span
                                className={styles.langDot}
                                style={{ background: getLanguageColor(repo.language) }}
                                aria-hidden="true"
                              />
                              {repo.language}
                            </span>
                          )}
                          <span className={styles.statItem} aria-label={`${repo.stargazers_count} stars`}>
                            <StarIcon /> {repo.stargazers_count}
                          </span>
                          <span className={styles.statItem} aria-label={`${repo.forks_count} forks`}>
                            <ForkIcon /> {repo.forks_count}
                          </span>
                        </div>

                        <div className={styles.cardActions}>
                          {repo.homepage && (
                            <a
                              href={normalizeUrl(repo.homepage)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.liveLink}
                              aria-label={`Live demo of ${repo.name}`}
                            >
                              Live ↗
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal — portaled to body so position:fixed is always viewport-centered */}
      {activeRepo &&
        createPortal(
          <div
            className={styles.modalBackdrop}
            onClick={() => setActiveRepo(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeRepo.name} details`}
          >
            <div className={styles.modalShell} onClick={(e) => e.stopPropagation()}>
              <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
              <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
              <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
              <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

              <div className={styles.modalTop}>
                <span className={styles.modalPath}>{activeRepo.full_name}</span>
                <button
                  type="button"
                  className={styles.modalClose}
                  onClick={() => setActiveRepo(null)}
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <div className={styles.modalScroll}>
                <div className={styles.modalPreview}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getPreviewUrl(activeRepo)}
                    alt={`Preview of ${activeRepo.name}`}
                    className={styles.modalImg}
                    onError={(e) => {
                      const fallback = `https://opengraph.githubassets.com/1/${activeRepo.full_name}`;
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />
                </div>

                <div className={styles.modalBody}>
                  <h3 className={styles.modalTitle}>{activeRepo.name}</h3>
                  <p className={styles.modalDesc}>
                    {activeRepo.description || CUSTOM_DESCRIPTIONS[activeRepo.name] || "No description provided."}
                  </p>

                  <div className={styles.modalMeta}>
                    {activeRepo.language && (
                      <span className={styles.metaChip}>
                        <span
                          className={styles.langDot}
                          style={{ background: getLanguageColor(activeRepo.language) }}
                          aria-hidden="true"
                        />
                        {activeRepo.language}
                      </span>
                    )}
                    <span className={styles.metaChip}>
                      <StarIcon /> {activeRepo.stargazers_count} stars
                    </span>
                    <span className={styles.metaChip}>
                      <ForkIcon /> {activeRepo.forks_count} forks
                    </span>
                    {activeRepo.updated_at && (
                      <span className={styles.metaChip}>
                        Updated {formatUpdatedDate(activeRepo.updated_at)}
                      </span>
                    )}
                  </div>

                  {activeRepo.topics && activeRepo.topics.length > 0 && (
                    <div className={styles.modalTopics}>
                      {activeRepo.topics.map((t) => (
                        <span key={t} className="badge">{t}</span>
                      ))}
                    </div>
                  )}

                  <div className={styles.modalActions}>
                    <a
                      href={activeRepo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      Open Repository
                      <ExternalIcon />
                    </a>
                    {activeRepo.homepage && (
                      <a
                        href={normalizeUrl(activeRepo.homepage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost"
                      >
                        Live Demo ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
