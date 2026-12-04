import styles from "./Craft.module.css";
import ScrollReveal from "./ScrollReveal";

const DISCIPLINES = [
  {
    id: "web",
    index: "01",
    span: "wide",
    title: "Full-Stack Web Engineering",
    subtitle: "Interfaces, APIs & Modern Architectures",
    description:
      "Designing and shipping responsive web applications, server-rendered platforms, and high-throughput APIs with crisp visual detail and measurable speed.",
    tags: ["Next.js", "TypeScript", "Vite", "Laravel", "REST / GraphQL"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" />
        <path d="M8 21h8M12 17v4M7 8l3 2.5L7 13M13 13h4" />
      </svg>
    ),
  },
  {
    id: "modding",
    index: "02",
    span: "narrow",
    title: "Game Modding & RE",
    subtitle: "Reverse-Engineering & Patches",
    description:
      "Inspecting internals, crafting custom patches, and building plugins or tools that extend games beyond vanilla boundaries.",
    tags: ["C#", "Java", "C++", "Plugins"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    id: "mobile",
    index: "03",
    span: "narrow",
    title: "Cross-Platform Mobile",
    subtitle: "Fluid Native-Feel Apps",
    description:
      "Building clean mobile experiences with structured state management, offline-friendly patterns, and responsive layouts.",
    tags: ["Flutter", "Dart", "Kotlin", "Firebase"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
        <rect x="6" y="2" width="12" height="20" />
        <line x1="10" y1="18" x2="14" y2="18" />
      </svg>
    ),
  },
  {
    id: "automation",
    index: "04",
    span: "wide",
    title: "Automation & Tooling",
    subtitle: "Scrapers, CLIs & Developer Workflows",
    description:
      "Writing Python automation scripts, structured data scrapers, and lightweight developer utilities that turn repetitive manual work into fast, reliable pipelines.",
    tags: ["Python", "Docker", "Linux", "CLI", "Scrapers"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
        <polyline points="4 17 10 11 4 5" />
        <line x1="12" y1="19" x2="20" y2="19" />
      </svg>
    ),
  },
] as const;

export default function Craft() {
  return (
    <section id="craft" className="section">
      <div className="container">
        <div className={styles.head}>
          <ScrollReveal animation="up">
            <p className="section-label">02 // Core Disciplines</p>
            <h2 className="section-title">
              What I <span className="gradient-text">Build &amp; Modify</span>
            </h2>
            <p className="section-subtitle">
              Where software engineering meets the modder mindset — spanning web
              platforms, game internals, mobile apps, and automation.
            </p>
          </ScrollReveal>
        </div>

        <div className={styles.bento} role="list" aria-label="Core disciplines">
          {DISCIPLINES.map((item, i) => (
            <ScrollReveal
              key={item.id}
              animation="up"
              delay={i * 90}
              className={item.span === "wide" ? styles.spanWide : styles.spanNarrow}
            >
              <article className={`card ${styles.bentoCard}`} role="listitem">
                <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
                <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

                <div className={styles.cardTop}>
                  <div className={styles.iconBox}>{item.icon}</div>
                  <span className={styles.indexTag}>[{item.index}]</span>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.cardSub}>{item.subtitle}</p>
                  <p className={styles.cardDesc}>{item.description}</p>
                </div>

                <div className={styles.tagRow}>
                  {item.tags.map((tag) => (
                    <span key={tag} className={`badge ${styles.tag}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
