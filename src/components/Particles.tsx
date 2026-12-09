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
  color: string; // pre-baked rgb(...) — no per-frame string allocation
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
          "rgb(26, 95, 122)",
          "rgb(53, 133, 142)",
          "rgb(80, 160, 110)",
          "rgb(94, 129, 133)",
        ]
      : [
          "rgb(36, 177, 177)",
          "rgb(100, 210, 210)",
          "rgb(0, 200, 180)",
          "rgb(255, 240, 228)",
        ];

    const lineColor = isLight ? "rgb(26, 95, 122)" : "rgb(36, 177, 177)";
    const depths = [0.45, 0.72, 1.0];
    const shapes: NodeShape[] = ["square", "square", "diamond", "cross"];

    let width = 0;
    let height = 0;
    let nodes: HudNode[] = [];
    let rafId = 0;
    let resizeTimer = 0;
    let started = Boolean((window as unknown as Record<string, unknown>).__loadingDone);

    // Mouse & scroll parallax state
    const mouse = { x: -9999, y: -9999, radius: 85, radiusSq: 85 * 85 };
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

    // Reusable line bucket coordinate arrays (zero GC churn per frame)
    const bucketLow: number[] = [];
    const bucketMid: number[] = [];
    const bucketHigh: number[] = [];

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
      const density = isMobile ? 24000 : 18500;
      const maxCount = isMobile ? 28 : 74;
      const count = Math.min(maxCount, Math.max(20, Math.floor((width * height) / density)));
      nodes = Array.from({ length: count }, createNode);
    };

    const drawNode = (n: HudNode, beatBoost: number) => {
      const s = n.size + beatBoost * 1.1 * n.depth;
      const alpha = n.opacity + beatBoost * 0.22;
      ctx.globalAlpha = alpha > 1 ? 1 : alpha;

      if (n.shape === "square") {
        ctx.fillStyle = n.color;
        ctx.fillRect(n.x - s, n.y - s, s * 2, s * 2);
      } else if (n.shape === "diamond") {
        const d = s * 1.35;
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y - d);
        ctx.lineTo(n.x + d, n.y);
        ctx.lineTo(n.x, n.y + d);
        ctx.lineTo(n.x - d, n.y);
        ctx.closePath();
        ctx.stroke();
      } else {
        const arm = s * 1.5;
        ctx.strokeStyle = n.color;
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

    const strokeBucket = (coords: number[], alpha: number) => {
      if (coords.length === 0) return;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < coords.length; i += 4) {
        ctx.moveTo(coords[i], coords[i + 1]);
        ctx.lineTo(coords[i + 2], coords[i + 3]);
      }
      ctx.stroke();
    };

    const connectNodes = () => {
      const maxDist = 126;
      const maxDistSq = maxDist * maxDist;
      const baseLineOpacity = (isLight ? 0.2 : 0.18) + bassSmooth * 0.1;

      bucketLow.length = 0;
      bucketMid.length = 0;
      bucketHigh.length = 0;

      for (let a = 0; a < nodes.length; a++) {
        const pA = nodes[a];
        for (let b = a + 1; b < nodes.length; b++) {
          const pB = nodes[b];

          const dx = pA.x - pB.x;
          const dy = pA.y - pB.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxDistSq) {
            const maxPush = pA.pushRatio > pB.pushRatio ? pA.pushRatio : pB.pushRatio;
            if (maxPush >= 0.42) continue;

            // Classify into 3 opacity tiers without Math.sqrt
            const ratio = distSq / maxDistSq; // 0 (close) .. 1 (far)
            if (ratio < 0.28) {
              bucketHigh.push(pA.x, pA.y, pB.x, pB.y);
            } else if (ratio < 0.62) {
              bucketMid.push(pA.x, pA.y, pB.x, pB.y);
            } else {
              bucketLow.push(pA.x, pA.y, pB.x, pB.y);
            }
          }
        }
      }

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = isLight ? 0.75 : 0.65;
      // Only 3 draw calls total per frame instead of hundreds
      strokeBucket(bucketLow, baseLineOpacity * 0.32);
      strokeBucket(bucketMid, baseLineOpacity * 0.64);
      strokeBucket(bucketHigh, baseLineOpacity * 0.95);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        drawNode(nodes[i], 0);
      }
      connectNodes();
      ctx.globalAlpha = 1;
    };

    const animate = () => {
      if (document.hidden || !started) {
        rafId = 0;
        return;
      }

      sampleBass();
      ctx.clearRect(0, 0, width, height);

      const parallaxShift = scrollVelocity;
      scrollVelocity *= 0.86;
      if (Math.abs(scrollVelocity) < 0.05) scrollVelocity = 0;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        n.x += n.speedX;
        n.y += n.speedY - parallaxShift * n.depth * 0.22;

        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < mouse.radiusSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = (mouse.radius - dist) / mouse.radius;
          const invDist = 1 / dist;
          n.vx += dx * invDist * force * 3.4;
          n.vy += dy * invDist * force * 3.4;

          const targetSize = n.baseSize + force * 2.4;
          const targetOpacity = Math.min(1, n.baseOpacity + force * 0.45);
          n.size += (targetSize - n.size) * 0.25;
          n.opacity += (targetOpacity - n.opacity) * 0.25;
          if (force > n.pushRatio) n.pushRatio = force;
        } else {
          n.size += (n.baseSize - n.size) * 0.1;
          n.opacity += (n.baseOpacity - n.opacity) * 0.1;
          n.pushRatio *= 0.88;
        }

        n.x += n.vx;
        n.y += n.vy;
        n.vx *= 0.9;
        n.vy *= 0.9;

        if (n.y < -14) n.y = height + 14;
        else if (n.y > height + 14) n.y = -14;
        if (n.x > width + 14) n.x = -14;
        else if (n.x < -14) n.x = width + 14;

        drawNode(n, bassSmooth);
      }

      connectNodes();
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(animate);
    };

    const startIfReady = () => {
      if (!started) return;
      if (nodes.length === 0) init();
      if (reducedMotion) {
        drawStatic();
      } else if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const onLoadingDone = () => {
      started = true;
      startIfReady();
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
      scrollVelocity = Math.max(-45, Math.min(45, scrollVelocity + delta * 0.35));
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        init();
        if (reducedMotion && started) drawStatic();
      }, 150);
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
      } else {
        startIfReady();
      }
    };

    // Start immediately if loading screen already finished, otherwise wait for loading:done
    const startTimeout = window.setTimeout(startIfReady, 40);

    window.addEventListener("loading:done", onLoadingDone);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("bgm:analyser", onAnalyser);
    window.addEventListener("bgm:mute", onMute);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(startTimeout);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("loading:done", onLoadingDone);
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
        height: "100lvh",
        pointerEvents: "none",
        zIndex: 0,
      }}
      aria-hidden="true"
    />
  );
}
