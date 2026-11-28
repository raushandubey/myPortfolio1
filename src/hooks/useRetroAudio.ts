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

  const playSweep = useCallback(
    (startFreq: number, endFreq: number, duration = 0.12, type: OscillatorType = "triangle", gainPeak = 0.03) => {
      if (!enabled) return;
      const ctx = getContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
        if (endFreq !== startFreq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), ctx.currentTime + duration);
        }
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
    playSweep(587.33, 587.33, 0.08, "sine", 0.025);
    setTimeout(() => playSweep(880, 880, 0.14, "triangle", 0.025), 55);
  }, [playSweep]);

  const playWebShoot = useCallback(() => {
    playSweep(980, 340, 0.1, "sine", 0.032);
    setTimeout(() => playSweep(1400, 520, 0.07, "triangle", 0.02), 30);
  }, [playSweep]);

  const playPulse = useCallback(() => {
    playSweep(760, 210, 0.14, "sawtooth", 0.036);
  }, [playSweep]);

  const playParry = useCallback(() => {
    playSweep(1174.66, 1760, 0.09, "triangle", 0.048);
    setTimeout(() => playSweep(1567.98, 880, 0.18, "sine", 0.042), 55);
  }, [playSweep]);

  const playFinisher = useCallback(() => {
    playSweep(180, 45, 0.28, "sawtooth", 0.055);
    setTimeout(() => playSweep(880, 220, 0.24, "square", 0.04), 60);
    setTimeout(() => playSweep(1318.5, 659.25, 0.3, "triangle", 0.04), 140);
  }, [playSweep]);

  const playShatter = useCallback(() => {
    playSweep(220, 160, 0.12, "square", 0.038);
    setTimeout(() => playSweep(987.77, 880, 0.16, "triangle", 0.032), 40);
  }, [playSweep]);

  const playMissionClear = useCallback(() => {
    playSweep(523.25, 523.25, 0.1, "triangle", 0.036);
    setTimeout(() => playSweep(659.25, 659.25, 0.1, "triangle", 0.036), 85);
    setTimeout(() => playSweep(783.99, 783.99, 0.12, "triangle", 0.036), 170);
    setTimeout(() => playSweep(1046.5, 1046.5, 0.26, "sine", 0.042), 260);
  }, [playSweep]);

  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  return {
    enabled,
    toggle,
    playChime,
    playWebShoot,
    playPulse,
    playParry,
    playFinisher,
    playShatter,
    playMissionClear,
  };
}
