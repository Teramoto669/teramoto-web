"use client";

import { useEffect, useRef } from "react";
import styles from "./AudioEdgePulse.module.css";

export default function AudioEdgePulse() {
  const glowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let analyser: AnalyserNode | null =
      ((window as unknown as Record<string, unknown>).__bgmAnalyser as AnalyserNode | undefined) ??
      null;
    let muted = false;
    let rafId = 0;
    let smoothed = 0;
    let dataArray: Uint8Array<ArrayBuffer> | null = analyser
      ? new Uint8Array(analyser.frequencyBinCount)
      : null;

    const setLevel = (val: number) => {
      const glowOpacity = (val * 0.85).toFixed(3);
      const sideOpacity = (val * 0.65).toFixed(3);
      const sideTransform = `scaleY(${(0.45 + val * 0.55).toFixed(3)})`;

      if (glowRef.current) {
        glowRef.current.style.opacity = glowOpacity;
      }
      if (leftRef.current) {
        leftRef.current.style.opacity = sideOpacity;
        leftRef.current.style.transform = sideTransform;
      }
      if (rightRef.current) {
        rightRef.current.style.opacity = sideOpacity;
        rightRef.current.style.transform = sideTransform;
      }
    };

    const tick = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      let target = 0;
      if (analyser && dataArray && !muted) {
        analyser.getByteFrequencyData(dataArray);
        // Focus on sub-bass & bass bins (0..5) for a calm, rhythmic breath
        const binCount = Math.min(6, dataArray.length);
        let sum = 0;
        for (let i = 0; i < binCount; i++) {
          sum += dataArray[i];
        }
        const avg = sum / (binCount * 255); // 0..1
        // Gentle threshold + curve so quiet passages stay calm and beats bloom smoothly
        target = Math.max(0, Math.min(1, (avg - 0.12) * 1.45));
      }

      // Smooth attack & slightly slower release for organic breathing
      const lerp = target > smoothed ? 0.18 : 0.08;
      smoothed += (target - smoothed) * lerp;
      if (smoothed < 0.002) smoothed = 0;

      setLevel(smoothed);

      // Stop RAF loop if muted and fully faded out
      if (muted && smoothed === 0) {
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onAnalyser = (e: Event) => {
      const detail = (e as CustomEvent<{ analyser?: AnalyserNode }>).detail;
      const node =
        detail?.analyser ??
        ((window as unknown as Record<string, unknown>).__bgmAnalyser as AnalyserNode | undefined);
      if (!node) return;
      analyser = node;
      dataArray = new Uint8Array(node.frequencyBinCount);
      muted = false;
      startLoop();
    };

    const onMute = (e: Event) => {
      const detail = (e as CustomEvent<{ muted?: boolean }>).detail;
      muted = Boolean(detail?.muted);
      if (!muted) {
        startLoop();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (analyser && !muted) {
        startLoop();
      }
    };

    if (analyser) startLoop();

    window.addEventListener("bgm:analyser", onAnalyser);
    window.addEventListener("bgm:mute", onMute);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("bgm:analyser", onAnalyser);
      window.removeEventListener("bgm:mute", onMute);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className={styles.edgeLayer} aria-hidden="true">
      <div ref={glowRef} className={styles.edgeGlow} />
      <div ref={leftRef} className={styles.sideLeft} />
      <div ref={rightRef} className={styles.sideRight} />
    </div>
  );
}
