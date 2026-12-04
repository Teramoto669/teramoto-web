"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";

type NodeShape = "square" | "diamond" | "cross";

interface HudNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speedX: number;
  speedY: number;
  depth: number; // 0.45 (far) | 0.72 (mid) | 1.0 (near)
  baseSize: number;
  size: number;
  baseOpacity: number;
  opacity: number;
  color: string;
  shape: NodeShape;
  pushRatio: number;
}

export default function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLight = theme === "light";

    const colors = isLight
      ? [
          "rgba(26, 95, 122, OPACITY)",
          "rgba(53, 133, 142, OPACITY)",
          "rgba(80, 160, 110, OPACITY)",
          "rgba(94, 129, 133, OPACITY)",
        ]
      : [
          "rgba(36, 177, 177, OPACITY)",
          "rgba(100, 210, 210, OPACITY)",
          "rgba(0, 200, 180, OPACITY)",
          "rgba(255, 240, 228, OPACITY)",
        ];

    const lineRGB = isLight ? "26, 95, 122" : "36, 177, 177";
    const depths = [0.45, 0.72, 1.0];
    const shapes: NodeShape[] = ["square", "square", "diamond", "cross"];

    let width = 0;
    let height = 0;
    let nodes: HudNode[] = [];
    let rafId = 0;

    // Mouse & scroll parallax state
    const mouse = { x: -9999, y: -9999, radius: 85 };
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    // Shared BGM analyser
    let analyser: AnalyserNode | null =
      ((window as unknown as Record<string, unknown>).__bgmAnalyser as AnalyserNode | undefined) ??
      null;
    let audioMuted = false;
    let audioData: Uint8Array<ArrayBuffer> | null = analyser
      ? new Uint8Array(analyser.frequencyBinCount)
      : null;
    let bassSmooth = 0;

    const createNode = (): HudNode => {
      const depth = depths[Math.floor(Math.random() * depths.length)];
      const baseSize = (isLight ? 2.1 : 1.9) * depth + Math.random() * 1.4;
      const baseOpacity =
        ((isLight ? 0.32 : 0.28) + Math.random() * 0.42) * (0.55 + depth * 0.45);

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        speedX: (Math.random() * 0.34 - 0.17) * depth,
        speedY: (Math.random() * -0.34 - 0.08) * depth,
        depth,
        baseSize,
        size: baseSize,
        baseOpacity,
        opacity: baseOpacity,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        pushRatio: 0,
      };
    };

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width <= 768;
      const density = isMobile ? 20000 : isLight ? 10500 : 11500;
      const count = Math.min(130, Math.max(24, Math.floor((width * height) / density)));
      nodes = Array.from({ length: count }, createNode);
    };

    const drawNode = (n: HudNode, beatBoost: number) => {
      const s = n.size + beatBoost * 1.1 * n.depth;
      const alpha = Math.min(1, n.opacity + beatBoost * 0.22);
      const col = n.color.replace("OPACITY", alpha.toFixed(3));

      if (n.shape === "square") {
        ctx.fillStyle = col;
        ctx.fillRect(n.x - s, n.y - s, s * 2, s * 2);
      } else if (n.shape === "diamond") {
        const d = s * 1.35;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y - d);
        ctx.lineTo(n.x + d, n.y);
        ctx.lineTo(n.x, n.y + d);
        ctx.lineTo(n.x - d, n.y);
        ctx.closePath();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        // Sharp HUD crosshair '+'
        const arm = s * 1.5;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(n.x - arm, n.y);
        ctx.lineTo(n.x + arm, n.y);
        ctx.moveTo(n.x, n.y - arm);
        ctx.lineTo(n.x, n.y + arm);
        ctx.stroke();
      }
    };

    const sampleBass = () => {
      let target = 0;
      if (analyser && audioData && !audioMuted) {
        analyser.getByteFrequencyData(audioData);
        const bins = Math.min(6, audioData.length);
        let sum = 0;
        for (let i = 0; i < bins; i++) sum += audioData[i];
        const avg = sum / (bins * 255);
        target = Math.max(0, Math.min(1, (avg - 0.14) * 1.45));
      }
      const lerp = target > bassSmooth ? 0.18 : 0.08;
      bassSmooth += (target - bassSmooth) * lerp;
      if (bassSmooth < 0.002) bassSmooth = 0;
    };

    const connectNodes = () => {
      const maxDist = 122;
      const maxDistSq = maxDist * maxDist;
      const baseLineOpacity = (isLight ? 0.2 : 0.18) + bassSmooth * 0.1;

      ctx.lineWidth = isLight ? 0.75 : 0.65;

      for (let a = 0; a < nodes.length; a++) {
        const pA = nodes[a];
        for (let b = a + 1; b < nodes.length; b++) {
          const pB = nodes[b];

          const dx = pA.x - pB.x;
          const dy = pA.y - pB.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxDistSq) {
            const maxPush = Math.max(pA.pushRatio, pB.pushRatio);
            const breakFactor = Math.max(0, 1 - maxPush * 2.4);
            if (breakFactor <= 0) continue;

            const dist = Math.sqrt(distSq);
            const depthFactor = (pA.depth + pB.depth) * 0.5;
            const lineOpacity =
              (1 - dist / maxDist) * baseLineOpacity * breakFactor * depthFactor;

            ctx.beginPath();
            ctx.strokeStyle = `rgba(${lineRGB}, ${lineOpacity.toFixed(3)})`;
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();
          }
        }
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        drawNode(nodes[i], 0);
      }
      connectNodes();
    };

    const animate = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      sampleBass();
      ctx.clearRect(0, 0, width, height);

      // Decay scroll velocity smoothly for parallax inertia
      const parallaxShift = scrollVelocity;
      scrollVelocity *= 0.86;
      if (Math.abs(scrollVelocity) < 0.05) scrollVelocity = 0;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        // Drift + scroll parallax
        n.x += n.speedX;
        n.y += n.speedY - parallaxShift * n.depth * 0.22;

        // Mouse repulsion
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouse.radius && dist > 0.01) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          n.vx += Math.cos(angle) * force * 3.4;
          n.vy += Math.sin(angle) * force * 3.4;

          const targetSize = n.baseSize + force * 2.4;
          const targetOpacity = Math.min(1, n.baseOpacity + force * 0.45);
          n.size += (targetSize - n.size) * 0.25;
          n.opacity += (targetOpacity - n.opacity) * 0.25;
          n.pushRatio = Math.max(n.pushRatio, force);
        } else {
          // Smooth recovery (no harsh snap)
          n.size += (n.baseSize - n.size) * 0.1;
          n.opacity += (n.baseOpacity - n.opacity) * 0.1;
          n.pushRatio *= 0.88;
        }

        n.x += n.vx;
        n.y += n.vy;
        n.vx *= 0.9;
        n.vy *= 0.9;

        // Wrap cleanly around viewport edges
        if (n.y < -14) n.y = height + 14;
        else if (n.y > height + 14) n.y = -14;
        if (n.x > width + 14) n.x = -14;
        else if (n.x < -14) n.x = width + 14;

        drawNode(n, bassSmooth);
      }

      connectNodes();
      rafId = requestAnimationFrame(animate);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      // Clamp sudden jumps so parallax always feels smooth
      scrollVelocity = Math.max(-45, Math.min(45, scrollVelocity + delta * 0.35));
    };

    const onResize = () => {
      init();
      if (reducedMotion) drawStatic();
    };

    const onAnalyser = (e: Event) => {
      const detail = (e as CustomEvent<{ analyser?: AnalyserNode }>).detail;
      const node =
        detail?.analyser ??
        ((window as unknown as Record<string, unknown>).__bgmAnalyser as AnalyserNode | undefined);
      if (!node) return;
      analyser = node;
      audioData = new Uint8Array(node.frequencyBinCount);
      audioMuted = false;
    };

    const onMute = (e: Event) => {
      const detail = (e as CustomEvent<{ muted?: boolean }>).detail;
      audioMuted = Boolean(detail?.muted);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!reducedMotion && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const startTimeout = setTimeout(() => {
      init();
      if (reducedMotion) {
        drawStatic();
      } else {
        rafId = requestAnimationFrame(animate);
      }
    }, 40);

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("bgm:analyser", onAnalyser);
    window.addEventListener("bgm:mute", onMute);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearTimeout(startTimeout);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("bgm:analyser", onAnalyser);
      window.removeEventListener("bgm:mute", onMute);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
      aria-hidden="true"
    />
  );
}
