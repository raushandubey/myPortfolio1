"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase,
  ChevronDown,
  Download,
  ExternalLink,
  Gamepad2,
  Mic,
  MicOff,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BACKPACK_LINKS, type WorldId } from "@/data/portfolioData";
import { LiquidGlass } from "./LiquidGlass";

const WORLD_LABELS: Record<WorldId, string> = {
  spawn: "SPAWN ZONE",
  "world-1": "W1 · 2024 TRAINING",
  "world-2": "W2 · 2025 GUILDS",
  "world-3": "W3 · BOSS ARENA",
  "final-gate": "CO-OP GATE",
};

interface TopGlassHudProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  activeWorld: WorldId;
  earnedXP: number;
  totalXP: number;
  autoNarrate: boolean;
  isSpeaking: boolean;
  onToggleVoice: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
}

export function TopGlassHud({
  theme,
  onToggleTheme,
  activeWorld,
  earnedXP,
  totalXP,
  autoNarrate,
  isSpeaking,
  onToggleVoice,
  sfxEnabled,
  onToggleSfx,
}: TopGlassHudProps) {
  const [backpackOpen, setBackpackOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBackpackOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const pct = Math.min(Math.round((earnedXP / Math.max(totalXP, 1)) * 100), 100);
  const level = Math.max(1, Math.min(26, Math.round(1 + (pct / 100) * 25)));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5">
        {/* Left Dynamic XP & Biome Glass Pill */}
        <LiquidGlass
          variant="refract"
          className="pointer-events-auto flex min-h-12 flex-1 max-w-xl items-center gap-3 rounded-full px-3 py-1.5 sm:px-4"
        >
          <a
            href="#spawn"
            className="flex shrink-0 items-center gap-2 font-display text-sm font-extrabold tracking-tight text-[var(--text-main)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-sm">
              <Gamepad2 className="h-3.5 w-3.5" />
            </span>
            <span className="hidden sm:inline">
              Raushan<span className="text-[var(--world-accent)]">.glass</span>
            </span>
          </a>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="font-mono-tech flex items-center justify-between gap-2 text-[10px] font-bold sm:text-[11px]">
              <span className="rounded-full bg-[rgba(var(--world-accent-rgb),0.14)] px-2 py-0.5 text-[var(--world-accent)]">
                LVL {String(level).padStart(2, "0")}
              </span>
              <span className="hidden truncate text-[var(--text-main)] md:inline">
                {WORLD_LABELS[activeWorld]}
              </span>
              <span className="text-[var(--text-muted)]">
                {earnedXP} / {totalXP} XP
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-500"
                animate={{ width: `${Math.max(5, pct)}%` }}
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
              />
            </div>
          </div>
        </LiquidGlass>

        {/* Right Utility Controls + Resumes Pill */}
        <LiquidGlass
          variant="refract"
          className="pointer-events-auto flex min-h-12 shrink-0 items-center gap-1.5 rounded-full p-1.5"
        >
          <button
            type="button"
            id="voice-toggle"
            onClick={onToggleVoice}
            aria-pressed={autoNarrate}
            title="Auto-Narrate Chapters While Scrolling"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all ${
              autoNarrate || isSpeaking
                ? "border-[var(--world-accent)] bg-[rgba(var(--world-accent-rgb),0.22)] text-[var(--world-accent)] shadow-[0_0_16px_rgba(var(--world-accent-rgb),0.32)]"
                : "border-transparent bg-white/40 text-[var(--text-secondary)] hover:bg-white/70 dark:bg-white/10 dark:hover:bg-white/20"
            }`}
          >
            {autoNarrate ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </button>

          <button
            type="button"
            id="sfx-toggle"
            onClick={onToggleSfx}
            aria-pressed={sfxEnabled}
            title="Toggle Micro Synth Sound Effects"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all ${
              sfxEnabled
                ? "border-[var(--world-accent)] bg-[rgba(var(--world-accent-rgb),0.2)] text-[var(--world-accent)]"
                : "border-transparent bg-white/40 text-[var(--text-secondary)] hover:bg-white/70 dark:bg-white/10 dark:hover:bg-white/20"
            }`}
          >
            {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            id="theme-toggle"
            onClick={onToggleTheme}
            title={theme === "light" ? "Switch to Midnight Aurora Glass" : "Switch to Crystal Day Glass"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/40 text-[var(--text-secondary)] transition-all hover:bg-white/75 dark:bg-white/10 dark:hover:bg-white/20"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-amber-400" />}
          </button>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setBackpackOpen((v) => !v)}
              aria-expanded={backpackOpen}
              className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 text-xs font-extrabold text-white shadow-sm transition-transform hover:scale-[1.03]"
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Backpack</span>
              <ChevronDown className={`h-3 w-3 transition-transform ${backpackOpen ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {backpackOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 320, damping: 26 }}
                  className="apple-glass-sheet absolute right-0 top-12 w-72 rounded-2xl p-2 shadow-2xl"
                >
                  <p className="font-mono-tech px-2.5 py-1.5 text-[10px] font-bold tracking-wider text-[var(--world-accent)] uppercase">
                    Venture Decks &amp; Resumes
                  </p>
                  <div className="flex flex-col gap-1">
                    {BACKPACK_LINKS.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target={item.download ? undefined : "_blank"}
                        rel={item.download ? undefined : "noopener noreferrer"}
                        download={item.download || undefined}
                        onClick={() => setBackpackOpen(false)}
                        className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:bg-white/60 dark:hover:bg-white/10"
                      >
                        <span className="flex items-center gap-2 truncate">
                          {item.download ? (
                            <Download className="h-3.5 w-3.5 shrink-0 text-[var(--world-accent)]" />
                          ) : (
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          )}
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="font-mono-tech ml-2 rounded-md bg-black/5 px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-muted)] dark:bg-white/10">
                          {item.badge}
                        </span>
                      </a>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </LiquidGlass>
      </div>
    </header>
  );
}
