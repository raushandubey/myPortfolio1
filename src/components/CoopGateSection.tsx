"use client";

import { useState } from "react";
import { Check, Flag, Mail, MapPin, Phone, Send, Trophy } from "lucide-react";
import type { VoiceTrackKey } from "@/data/portfolioData";
import { FluidChapterStage } from "./FluidChapterStage";
import { LiquidGlass } from "./LiquidGlass";
import { VoicePillButton } from "./VoicePillButton";

interface CoopGateSectionProps {
  playingTrackKey: VoiceTrackKey | null;
  isSpeaking: boolean;
  onToggleVoice: (key: VoiceTrackKey) => void;
  unlocked: boolean;
}

export function CoopGateSection({
  playingTrackKey,
  isSpeaking,
  onToggleVoice,
  unlocked,
}: CoopGateSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
    setTimeout(() => setSent(false), 3200);
  };

  return (
    <FluidChapterStage id="final-gate" dataWorld="final-gate" className="mx-auto mt-16 max-w-6xl px-4 pb-16 sm:px-6">
      <div
        id="gate-final"
        data-checkpoint="true"
        data-xp="100"
        data-quest-title="100% Quest Complete · Co-Op Portal Open!"
        className="mb-8"
      >
        <LiquidGlass className="mx-auto max-w-3xl rounded-[28px] !border-emerald-400/55 p-6 text-center sm:p-8">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
            <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <Trophy className="h-3.5 w-3.5" /> QUEST COMPLETE · CO-OP PORTAL
            </span>
            <VoicePillButton
              trackKey="06-world3-localkart-gate"
              label="Hear Finale Note"
              playingTrackKey={playingTrackKey}
              isSpeaking={isSpeaking}
              onToggle={onToggleVoice}
            />
            <span className="font-mono-tech rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {unlocked ? "GATE OPEN ✓" : "+100 XP"}
            </span>
          </div>

          <h2 className="font-display mb-2 text-3xl font-extrabold text-[var(--text-main)] sm:text-4xl">
            Start a Co-Op Quest: Founder Inbound
          </h2>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
            Reached the end of the 2024–2026 map. Connect directly for Znow / LocalKart pre-seed partnerships, technical
            advisory, or Founding / Systems Engineering roles.
          </p>
        </LiquidGlass>
      </div>

      <LiquidGlass className="grid gap-8 rounded-[30px] p-6 sm:p-9 lg:grid-cols-2">
        <div>
          <h3 className="font-display mb-1.5 text-2xl font-extrabold text-[var(--text-main)]">
            Direct Summon Channels
          </h3>
          <p className="mb-5 text-sm text-[var(--text-muted)]">
            Fastest route for live product demos, pitch decks, or architecture discussions.
          </p>

          <div className="flex flex-col gap-3">
            <a
              href="mailto:raushandubey2005@gmail.com"
              className="apple-glass-inset flex items-center gap-3.5 rounded-2xl p-3.5 transition-transform hover:-translate-y-0.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <Mail className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono-tech text-[10px] font-bold text-[var(--text-subtle)] uppercase">Email</p>
                <p className="text-sm font-bold text-[var(--text-main)]">raushandubey2005@gmail.com</p>
              </div>
            </a>

            <a
              href="tel:+919934898643"
              className="apple-glass-inset flex items-center gap-3.5 rounded-2xl p-3.5 transition-transform hover:-translate-y-0.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono-tech text-[10px] font-bold text-[var(--text-subtle)] uppercase">
                  Direct / WhatsApp
                </p>
                <p className="text-sm font-bold text-[var(--text-main)]">+91 9934898643</p>
              </div>
            </a>

            <div className="apple-glass-inset flex items-center gap-3.5 rounded-2xl p-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="font-mono-tech text-[10px] font-bold text-[var(--text-subtle)] uppercase">
                  Base Coordinates
                </p>
                <p className="text-sm font-bold text-[var(--text-main)]">Bengaluru, Karnataka, India (HQ)</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { label: "LinkedIn", url: "https://www.linkedin.com/in/raushan-dubey01/" },
              { label: "X", url: "https://x.com/raushandubey" },
              { label: "GitHub", url: "https://github.com/raushandubey" },
              { label: "LeetCode", url: "https://leetcode.com/u/Raushandubey01/" },
            ].map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="apple-glass-pill inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[var(--text-main)] transition-transform hover:-translate-y-0.5"
              >
                <Flag className="h-3 w-3 text-emerald-500" />
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div>
            <label htmlFor="coop-name" className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              Player / Partner Name
            </label>
            <input
              id="coop-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Founder, Investor, or Engineering Lead"
              className="apple-glass-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--world-accent)]"
            />
          </div>

          <div>
            <label htmlFor="coop-email" className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              Email Address
            </label>
            <input
              id="coop-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="apple-glass-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--world-accent)]"
            />
          </div>

          <div>
            <label htmlFor="coop-message" className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              Co-Op Quest Brief
            </label>
            <textarea
              id="coop-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Let's connect regarding Znow, LocalKart pre-seed, partnerships, or systems engineering..."
              className="apple-glass-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--world-accent)]"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 px-5 text-sm font-extrabold text-white shadow-lg transition-transform hover:-translate-y-0.5"
          >
            {sent ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            <span>{sent ? "Co-Op Signal Queued!" : "Send Co-Op Signal"}</span>
          </button>
        </form>
      </LiquidGlass>
    </FluidChapterStage>
  );
}
