"use client";

import { motion } from "motion/react";
import { ArrowDown, MessageCircle } from "lucide-react";
import type { FilterCategory, VoiceTrackKey, WorldId } from "@/data/portfolioData";
import { LiquidGlass } from "./LiquidGlass";

const DOCK_WORLDS: { id: WorldId; label: string }[] = [
  { id: "spawn", label: "Spawn" },
  { id: "world-1", label: "W1 · 24" },
  { id: "world-2", label: "W2 · 25" },
  { id: "world-3", label: "W3 · Boss" },
  { id: "final-gate", label: "Gate" },
];

const DOCK_FILTERS: { id: FilterCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "bosses", label: "Bosses" },
  { id: "relics", label: "Relics" },
  { id: "guilds", label: "Guilds" },
];

interface BottomVoiceDockProps {
  activeWorld: WorldId;
  activeFilter: FilterCategory;
  onSelectFilter: (filter: FilterCategory) => void;
  onJumpNext: () => void;
  narratorText: string;
  voiceStatusLabel: string;
  isSpeaking: boolean;
  activeChapterKey: VoiceTrackKey;
  playingTrackKey: VoiceTrackKey | null;
  onToggleVoice: (key: VoiceTrackKey) => void;
}

export function BottomVoiceDock({
  activeWorld,
  activeFilter,
  onSelectFilter,
  onJumpNext,
  narratorText,
  voiceStatusLabel,
  isSpeaking,
  activeChapterKey,
  onToggleVoice,
}: BottomVoiceDockProps) {
  return (
    <aside
      aria-label="Voice Narrator and Liquid Glass Navigation Dock"
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex flex-col items-center gap-2 px-3"
    >
      {/* Story Voice Bar */}
      <LiquidGlass
        variant="refract"
        className="pointer-events-auto flex w-full max-w-3xl items-center gap-2.5 rounded-full py-1.5 pr-1.5 pl-2.5"
      >
        <button
          type="button"
          id="narrator-voice-btn"
          onClick={() => onToggleVoice(activeChapterKey)}
          aria-label="Play or pause chapter voice narration"
          className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all ${
            isSpeaking
              ? "border-[var(--world-accent)] bg-[var(--world-accent)] text-white shadow-[0_0_16px_rgba(var(--world-accent-rgb),0.55)]"
              : "border-[rgba(var(--world-accent-rgb),0.35)] bg-[rgba(var(--world-accent-rgb),0.15)] text-[var(--world-accent)]"
          }`}
        >
          {isSpeaking ? (
            <span className="flex h-3.5 items-center gap-0.5" aria-hidden="true">
              <span className="voice-eq-bar h-2" style={{ animationDelay: "0s" }} />
              <span className="voice-eq-bar h-3.5" style={{ animationDelay: "0.14s" }} />
              <span className="voice-eq-bar h-3" style={{ animationDelay: "0.28s" }} />
              <span className="voice-eq-bar h-2.5" style={{ animationDelay: "0.42s" }} />
            </span>
          ) : (
            <MessageCircle className="h-4 w-4" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p
            id="voice-track-label"
            className="font-mono-tech truncate text-[10px] font-extrabold tracking-wider text-[var(--world-accent)] uppercase"
          >
            {voiceStatusLabel}
          </p>
          <p id="narrator-text" className="truncate text-xs font-semibold text-[var(--text-main)]">
            {narratorText}
          </p>
        </div>

        <button
          type="button"
          onClick={onJumpNext}
          className="font-mono-tech inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[var(--world-accent)] px-3.5 text-[11px] font-extrabold text-white shadow transition-transform hover:scale-105"
        >
          <span>Next</span>
          <ArrowDown className="h-3 w-3" />
        </button>
      </LiquidGlass>

      {/* World Warp & Filter Glass Dock */}
      <LiquidGlass
        variant="refract"
        className="pointer-events-auto flex max-w-full flex-col items-center gap-1 rounded-3xl px-2.5 py-1.5 sm:flex-row sm:gap-2 sm:rounded-full"
      >
        <nav className="flex items-center gap-0.5" aria-label="Chapter Jump">
          {DOCK_WORLDS.map((w) => {
            const active = activeWorld === w.id;
            return (
              <a
                key={w.id}
                href={`#${w.id}`}
                className={`font-mono-tech relative rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                  active ? "text-[var(--text-main)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeWorldPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full border border-[rgba(var(--world-accent-rgb),0.45)] bg-[rgba(var(--world-accent-rgb),0.2)]"
                  />
                )}
                {w.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden h-5 w-px bg-black/15 sm:block dark:bg-white/15" aria-hidden="true" />

        <div className="flex items-center gap-0.5" role="group" aria-label="Filter Quest Type">
          {DOCK_FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectFilter(f.id)}
                className={`font-mono-tech relative cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? "text-white dark:text-slate-950"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeFilterChip"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full bg-slate-900 dark:bg-white"
                  />
                )}
                {f.label}
              </button>
            );
          })}
        </div>
      </LiquidGlass>
    </aside>
  );
}
