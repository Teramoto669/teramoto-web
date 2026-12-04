"use client";

import { useState } from "react";
import styles from "./About.module.css";
import ScrollReveal from "./ScrollReveal";
import {
  SiPython,
  SiTypescript,
  SiSharp,
  SiKotlin,
  SiDart,
  SiNextdotjs,
  SiVite,
  SiFlutter,
  SiJavascript,
  SiLaravel,
  SiPhp,
  SiCplusplus,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";

const SKILLS = [
  { name: "JavaScript", icon: <SiJavascript size={20} aria-hidden="true" />, category: "Language" },
  { name: "TypeScript", icon: <SiTypescript size={20} aria-hidden="true" />, category: "Language" },
  { name: "Python", icon: <SiPython size={20} aria-hidden="true" />, category: "Language" },
  { name: "C++", icon: <SiCplusplus size={20} aria-hidden="true" />, category: "Language" },
  { name: "C#", icon: <SiSharp size={20} aria-hidden="true" />, category: "Language" },
  { name: "Java", icon: <FaJava size={20} aria-hidden="true" />, category: "Language" },
  { name: "Kotlin", icon: <SiKotlin size={20} aria-hidden="true" />, category: "Language" },
  { name: "PHP", icon: <SiPhp size={20} aria-hidden="true" />, category: "Language" },
  { name: "Dart", icon: <SiDart size={20} aria-hidden="true" />, category: "Language" },
  { name: "Laravel", icon: <SiLaravel size={20} aria-hidden="true" />, category: "Framework" },
  { name: "Next.js", icon: <SiNextdotjs size={20} aria-hidden="true" />, category: "Framework" },
  { name: "Vite", icon: <SiVite size={20} aria-hidden="true" />, category: "Framework" },
  { name: "Flutter", icon: <SiFlutter size={20} aria-hidden="true" />, category: "Framework" },
];

const ROW1 = SKILLS.slice(0, 7);
const ROW2 = SKILLS.slice(7);

const renderSkill = (skill: (typeof SKILLS)[0], index: number) => (
  <div key={`${skill.name}-${index}`} className={styles.skillCard} title={`${skill.name} - ${skill.category}`}>
    <div className={styles.skillIcon} aria-hidden="true">
      {skill.icon}
    </div>
    <div className={styles.skillInfo}>
      <span className={styles.skillName}>{skill.name}</span>
      <span className={styles.skillCategory}>{skill.category}</span>
    </div>
  </div>
);

const TOOLS = [
  "Git", "VS Code", "Figma", "Docker", "Linux", "Postman", "Firebase", "Vercel",
];

type CmdKey = "whoami" | "stack" | "modding" | "goals";

const COMMAND_OUTPUTS: Record<CmdKey, Array<{ key: string; val: string }>> = {
  whoami: [
    { key: "name", val: "Rezha Shahidzinda (@Teramoto669)" },
    { key: "role", val: "Computer Science Student & Modder" },
    { key: "origin", val: "Indonesia (UTC+7 / WIB)" },
    { key: "status", val: "Open to interesting collaborations" },
  ],
  stack: [
    { key: "web", val: "Next.js, TypeScript, Vite, Laravel" },
    { key: "mobile", val: "Flutter, Dart, Kotlin" },
    { key: "systems", val: "Python, C#, C++, Java" },
    { key: "infra", val: "Docker, Linux, Git, Vercel, Firebase" },
  ],
  modding: [
    { key: "focus", val: "Reverse-engineering, patches & custom tooling" },
    { key: "mindset", val: "Break things apart to build them better" },
    { key: "craft", val: "Enhancing UX & mechanics beyond vanilla limits" },
  ],
  goals: [
    { key: "priority", val: "Clean architecture & measurable performance" },
    { key: "building", val: "Scalable web platforms & open-source utilities" },
    { key: "learning", val: "Deep systems internals & modern web tooling" },
  ],
};

const PRESET_COMMANDS: CmdKey[] = ["whoami", "stack", "modding", "goals"];

export default function About() {
  const [activeCmd, setActiveCmd] = useState<CmdKey>("whoami");
  const [customInput, setCustomInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleRunCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = customInput.trim().toLowerCase();
    setCustomInput("");
    if (!cmd) return;

    if (cmd in COMMAND_OUTPUTS) {
      setActiveCmd(cmd as CmdKey);
      setNotice(null);
    } else if (cmd === "help") {
      setNotice("Available commands: whoami, stack, modding, goals, contact");
    } else if (cmd === "contact") {
      setNotice("Jumping to #contact...");
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    } else {
      setNotice(`Unknown command "${cmd}". Try: whoami, stack, modding, goals, help`);
    }
  };

  return (
    <section id="about" className="section">
      <div className="container">
        {/* Top Two-Column Grid */}
        <div className={styles.aboutGrid}>
          {/* Intro Prose */}
          <div className={styles.aboutBlock}>
            <ScrollReveal animation="up">
              <p className="section-label">01 // About Me</p>
              <h2 className="section-title">
                Crafting <span className="gradient-text">Experiences</span>
              </h2>
            </ScrollReveal>

            <div className={styles.prose}>
              <ScrollReveal animation="up" delay={100}>
                <p>
                  Hello! I am <strong>Rezha</strong>, a Computer Science student
                  with an insatiable curiosity for how things work under the hood. My coding journey
                  began with tweaking games and building small automation scripts, which eventually
                  blossomed into a deep passion for full-stack software development.
                </p>
              </ScrollReveal>
              <ScrollReveal animation="up" delay={180}>
                <p>
                  Beyond standard development, I am heavily involved in the <strong>modding community</strong>.
                  I enjoy reverse-engineering, building custom patches, and writing tools that enhance
                  user experiences in unique ways. This modder mindset—breaking things apart to build
                  them better—is exactly how I approach software architecture today.
                </p>
              </ScrollReveal>
              <ScrollReveal animation="up" delay={260}>
                <p>
                  Whether it is building scalable web services, optimizing mobile apps, or creating
                  custom game tools, my goal is always to deliver clean code and highly performant solutions.
                </p>
              </ScrollReveal>
            </div>
          </div>

          {/* Interactive Dossier Terminal */}
          <ScrollReveal animation="left" delay={200} className={styles.terminalWrap}>
            <aside className={`card ${styles.terminalCard}`} aria-label="Interactive developer terminal">
              <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
              <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
              <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
              <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

              <div className={styles.termHeader}>
                <div className={styles.termTitle}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  <span>rezha@teramoto:~</span>
                </div>
                <span className={styles.termTag}>INTERACTIVE</span>
              </div>

              {/* Preset command tabs */}
              <div className={styles.termTabs} role="tablist" aria-label="Terminal commands">
                {PRESET_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    role="tab"
                    aria-selected={activeCmd === cmd}
                    className={`${styles.termTab} ${activeCmd === cmd ? styles.termTabActive : ""}`}
                    onClick={() => {
                      setActiveCmd(cmd);
                      setNotice(null);
                    }}
                  >
                    $ {cmd}
                  </button>
                ))}
              </div>

              {/* Output area */}
              <div className={styles.termBody}>
                <div className={styles.termCmdLine}>
                  <span className={styles.termPrompt}>&gt;</span> {activeCmd}
                </div>
                <dl className={styles.termList}>
                  {COMMAND_OUTPUTS[activeCmd].map(({ key, val }) => (
                    <div key={key} className={styles.termRow}>
                      <dt className={styles.termKey}>{key}</dt>
                      <dd className={styles.termVal}>{val}</dd>
                    </div>
                  ))}
                </dl>
                {notice && <p className={styles.termNotice}>{notice}</p>}
              </div>

              {/* Live command input */}
              <form className={styles.termForm} onSubmit={handleRunCommand}>
                <span className={styles.termPrompt} aria-hidden="true">$</span>
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Type a command (try: help)"
                  className={styles.termInput}
                  aria-label="Run terminal command"
                />
                <button type="submit" className={styles.termRunBtn}>
                  RUN
                </button>
              </form>
            </aside>
          </ScrollReveal>
        </div>

        {/* Full-Width Toolkit */}
        <div className={styles.toolsWrap}>
          <ScrollReveal animation="up" delay={300}>
            <p className={styles.toolsLabel}>Core Toolkit</p>
          </ScrollReveal>
          <ScrollReveal animation="up" delay={360}>
            <div className={styles.marqueeContainer}>
              <div className={styles.marqueeRow}>
                <div className={styles.marqueeTrack}>
                  <div className={styles.marqueeGroup}>{ROW1.map(renderSkill)}</div>
                  <div className={styles.marqueeGroup} aria-hidden="true">{ROW1.map(renderSkill)}</div>
                </div>
              </div>
              <div className={styles.marqueeRow}>
                <div className={`${styles.marqueeTrack} ${styles.marqueeTrackSlow}`}>
                  <div className={styles.marqueeGroup}>{ROW2.map(renderSkill)}</div>
                  <div className={styles.marqueeGroup} aria-hidden="true">{ROW2.map(renderSkill)}</div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        <div className={styles.toolsWrap}>
          <ScrollReveal animation="up" delay={420}>
            <p className={styles.toolsLabel}>Tools &amp; Ecosystem</p>
          </ScrollReveal>
          <div className={styles.tools}>
            {TOOLS.map((t, index) => (
              <ScrollReveal key={t} animation="scale" delay={460 + index * 35}>
                <span className="badge">{t}</span>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
