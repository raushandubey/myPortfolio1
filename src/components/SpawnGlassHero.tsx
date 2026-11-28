"use client";

import { motion } from "motion/react";
import { Play, Shield, Map as MapIcon, Plane, Code2, Database, Smartphone, Sparkles, Crosshair } from "lucide-react";
import { HERO_STATS, SKILL_TREE_GROUPS, type VoiceTrackKey } from "@/data/portfolioData";
import { LiquidGlass } from "./LiquidGlass";
import { VoicePillButton } from "./VoicePillButton";

const ICON_MAP: Record<string, React.ReactNode> = {
  code: <Code2 className="h-4 w-4 text-[var(--world-accent)]" />,
  database: <Database className="h-4 w-4 text-[var(--world-accent)]" />,
  smartphone: <Smartphone className="h-4 w-4 text-[var(--world-accent)]" />,
  sparkles: <Sparkles className="h-4 w-4 text-[var(--world-accent)]" />,
};

interface SpawnGlassHeroProps {
  playingTrackKey: VoiceTrackKey | null;
  isSpeaking: boolean;
  onToggleVoice: (key: VoiceTrackKey) => void;
  onStartQuest: () => void;
  onPlayCampaign: () => void;
  onOpenMap: () => void;
  onEnterFreeRoam: () => void;
}

export function SpawnGlassHero({
  playingTrackKey,
  isSpeaking,
  onToggleVoice,
  onStartQuest,
  onPlayCampaign,
  onOpenMap,
  onEnterFreeRoam,
}: SpawnGlassHeroProps) {
  return (
    <section id="spawn" data-world="spawn" className="px-4 pt-20 pb-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <LiquidGlass tilt3D className="rounded-[32px] p-5 sm:p-7">
            {/* OS Window Top Strip */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full bg-rose-400/90" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/90" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/90" />
                </div>
                <span className="apple-glass-inset font-mono-tech inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold text-[var(--text-main)]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" />
                  3D / 4D LIQUID GLASS · AI STORY MODE
                </span>
              </div>
              <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                Scroll or <kbd className="rounded border border-black/15 px-1.5 py-0.5 text-[10px] dark:border-white/20">↓</kbd>{" "}
                <kbd className="rounded border border-black/15 px-1.5 py-0.5 text-[10px] dark:border-white/20">↑</kbd> to pilot avatar
              </span>
            </div>

            {/* Two-Column Glass Screen Hero */}
            <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.9fr]">
              <div>
                <div className="font-mono-tech mb-2.5 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--world-accent)] uppercase">
                  <Shield className="h-4 w-4" />
                  Class: Technical Founder &amp; Systems Architect
                </div>

                <h1 className="font-display mb-4 text-4xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-6xl">
                  Raushan Dubey
                </h1>

                <p className="mb-7 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
                  Welcome to an <strong className="text-[var(--text-main)]">Open-World 3D Spider-Verse Portfolio</strong>.
                  Swing across Bengaluru, unlock the <strong className="text-purple-400">Black Symbiote Suit</strong>, battle{" "}
                  <strong className="text-rose-400">Venom &amp; 6 Rogue Villains</strong>, and live all 8 chapters — from{" "}
                  <strong className="text-[var(--text-main)]">2024 Origin Kernels</strong> and{" "}
                  <strong className="text-[var(--text-main)]">-30% Trapigo Latency</strong> to{" "}
                  <strong className="text-amber-600 dark:text-amber-400">Znow</strong> (&lt;10m coffee) and{" "}
                  <strong className="text-emerald-600 dark:text-emerald-400">LocalKart</strong> (15M+ kirana grid).
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    id="play-campaign-btn"
                    onClick={onPlayCampaign}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-5 text-sm font-extrabold text-slate-950 shadow-[0_12px_28px_rgba(245,158,11,0.4)] transition-transform hover:-translate-y-0.5"
                  >
                    <Crosshair className="h-4 w-4" />
                    <span>Play Spider-Man vs Venom [G]</span>
                  </button>

                  <button
                    type="button"
                    id="start-quest-btn"
                    onClick={onStartQuest}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 px-5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(14,165,233,0.35)] transition-transform hover:-translate-y-0.5"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Start 3D Story + AI Voice</span>
                  </button>

                  <VoicePillButton
                    trackKey="01-spawn-intro"
                    label="Hear AI Intro"
                    playingTrackKey={playingTrackKey}
                    isSpeaking={isSpeaking}
                    onToggle={onToggleVoice}
                    size="lg"
                  />

                  <button
                    type="button"
                    onClick={onOpenMap}
                    className="apple-glass-pill inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-bold text-[var(--text-main)] transition-transform hover:-translate-y-0.5"
                  >
                    <MapIcon className="h-4 w-4 text-cyan-400" />
                    <span>3D City Map</span>
                  </button>

                  <button
                    type="button"
                    onClick={onEnterFreeRoam}
                    className="apple-glass-pill inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full !border-cyan-400/50 px-4 text-xs font-extrabold text-cyan-300 transition-transform hover:-translate-y-0.5"
                  >
                    <Plane className="h-4 w-4" />
                    <span>Free-Roam Fly [V]</span>
                  </button>
                </div>
              </div>

              {/* Right Character Glass Plate */}
              <LiquidGlass variant="inset" className="rounded-3xl p-4">
                <div className="relative overflow-hidden rounded-2xl border border-white/50 shadow-inner dark:border-white/15">
                  <img
                    src="/assets/Raushan Dubey.jpg"
                    alt="Raushan Dubey portrait"
                    className="h-60 w-full object-cover object-center sm:h-68"
                  />
                  <div className="apple-glass-pill absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl px-3.5 py-2.5">
                    <div>
                      <p className="font-mono-tech text-xs font-extrabold text-[var(--text-main)]">
                        HERO: RAUSHAN
                      </p>
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        &lt;150ms Sync · Zero-Capex Build
                      </p>
                    </div>
                    <span className="font-mono-tech rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-extrabold text-amber-600 dark:text-amber-300">
                      LVL 26
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2.5">
                  {HERO_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="font-mono-tech grid grid-cols-[125px_1fr_30px] items-center gap-2 text-[10px] font-bold"
                    >
                      <span className="truncate text-[var(--text-muted)]">{stat.label}</span>
                      <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.value}%` }}
                          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-500"
                        />
                      </div>
                      <span className="text-right text-[var(--text-main)]">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </LiquidGlass>
            </div>

            {/* 4 Bento Glass Skill Tree Tiles */}
            <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {SKILL_TREE_GROUPS.map((group) => (
                <div key={group.id} className="apple-glass-inset rounded-2xl p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-xs font-bold text-[var(--text-main)]">
                    {ICON_MAP[group.icon]}
                    <span>{group.title}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-tech rounded-lg border border-white/60 bg-white/55 px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] dark:border-white/10 dark:bg-white/5"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </LiquidGlass>
        </motion.div>
      </div>
    </section>
  );
}
