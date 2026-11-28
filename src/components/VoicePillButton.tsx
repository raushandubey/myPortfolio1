"use client";

import { Mic, Pause } from "lucide-react";
import type { VoiceTrackKey } from "@/data/portfolioData";

interface VoicePillButtonProps {
  trackKey: VoiceTrackKey;
  label: string;
  playingTrackKey: VoiceTrackKey | null;
  isSpeaking: boolean;
  onToggle: (key: VoiceTrackKey) => void;
  size?: "md" | "lg";
}

export function VoicePillButton({
  trackKey,
  label,
  playingTrackKey,
  isSpeaking,
  onToggle,
  size = "md",
}: VoicePillButtonProps) {
  const active = isSpeaking && playingTrackKey === trackKey;

  return (
    <button
      type="button"
      data-voice-track={trackKey}
      onClick={() => onToggle(trackKey)}
      className={`apple-glass-pill font-mono-tech inline-flex cursor-pointer items-center gap-2 rounded-full font-bold transition-all duration-300 hover:-translate-y-0.5 ${
        size === "lg" ? "min-h-11 px-4 text-xs" : "min-h-9 px-3.5 text-[11px]"
      } ${
        active
          ? "!border-[var(--world-accent)] !bg-[rgba(var(--world-accent-rgb),0.22)] text-[var(--text-main)] shadow-[0_0_24px_rgba(var(--world-accent-rgb),0.38)]"
          : "text-[var(--text-main)] hover:border-[var(--world-accent)]"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "animate-ping bg-emerald-500" : "bg-rose-500 shadow-[0_0_8px_#f43f5e]"
        }`}
        aria-hidden="true"
      />
      {active ? (
        <Pause className="h-3.5 w-3.5 text-[var(--world-accent)]" />
      ) : (
        <Mic className="h-3.5 w-3.5 text-[var(--world-accent)]" />
      )}
      <span>{active ? "Pause Voice" : label}</span>
    </button>
  );
}
