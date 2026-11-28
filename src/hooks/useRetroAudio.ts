"use client";

import { useCallback, useRef, useState } from "react";

export function useRetroAudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [enabled, setEnabled] = useState(true);

  const getContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) ctxRef.current = new Ctx();
    }
    if (ctxRef.current?.state === "suspended") {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (freq: number, duration = 0.08, type: OscillatorType = "triangle", gainPeak = 0.03) => {
      if (!enabled) return;
      const ctx = getContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration + 0.02);
      } catch {
        // Ignore browser autoplay constraints before user gesture
      }
    },
    [enabled, getContext]
  );

  const playChime = useCallback(() => {
    playTone(587.33, 0.08, "sine", 0.025);
    setTimeout(() => playTone(880, 0.14, "triangle", 0.025), 55);
  }, [playTone]);

  const playPulse = useCallback(() => {
    if (!enabled) return;
    const ctx = getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(760, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.13);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch {
      // Ignore audio errors
    }
  }, [enabled, getContext]);

  const playShatter = useCallback(() => {
    playTone(220, 0.12, "square", 0.04);
    setTimeout(() => playTone(987.77, 0.16, "triangle", 0.035), 40);
  }, [playTone]);

  const playMissionClear = useCallback(() => {
    playTone(523.25, 0.1, "triangle", 0.035);
    setTimeout(() => playTone(659.25, 0.1, "triangle", 0.035), 85);
    setTimeout(() => playTone(783.99, 0.12, "triangle", 0.035), 170);
    setTimeout(() => playTone(1046.5, 0.25, "sine", 0.04), 260);
  }, [playTone]);

  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  return { enabled, toggle, playChime, playPulse, playShatter, playMissionClear };
}
