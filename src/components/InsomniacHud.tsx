"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  BookOpen,
  Briefcase,
  ChevronDown,
  Compass,
  Crosshair,
  Download,
  ExternalLink,
  Map as MapIcon,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  Plane,
  Radio,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { BACKPACK_LINKS, type VoiceTrackKey, type WorldId } from "@/data/portfolioData";
import { SCIFI_MISSIONS } from "@/data/scifiCampaign";

export type GameModeTab = "world" | "map" | "chronicle" | "skills" | "abilities" | "missions" | "inbound";

const MENU_TABS: { id: GameModeTab; label: string; count?: number }[] = [
  { id: "world", label: "WORLD" },
  { id: "map", label: "MAP", count: 5 },
  { id: "chronicle", label: "CHRONICLE", count: 8 },
  { id: "skills", label: "SKILLS", count: 4 },
  { id: "abilities", label: "ABILITIES", count: 4 },
  { id: "missions", label: "MISSIONS" },
  { id: "inbound", label: "CO-OP" },
];

const DISTRICT_META: Record<
  WorldId,
  { name: string; progress: number; trackKey: VoiceTrackKey; relicCount: string; bossCount: string }
> = {
  spawn: {
    name: "HSR LAUNCHPAD",
    progress: 12,
    trackKey: "01-spawn-intro",
    relicCount: "0/4",
    bossCount: "0/2",
  },
  "world-1": {
    name: "2024 TRAINING DOCKS",
    progress: 34,
    trackKey: "02-world1-2024",
    relicCount: "4/4",
    bossCount: "0/2",
  },
  "world-2": {
    name: "2025 GUILD CORRIDOR",
    progress: 68,
    trackKey: "03-world2-internships",
    relicCount: "8/8",
    bossCount: "0/2",
  },
  "world-3": {
    name: "KORAMANGALA · ZNOW & LK",
    progress: 92,
    trackKey: "05-world3-znow",
    relicCount: "9/9",
    bossCount: "2/2",
  },
  "final-gate": {
    name: "CO-OP HELIPAD",
    progress: 100,
    trackKey: "06-world3-localkart-gate",
    relicCount: "9/9",
    bossCount: "2/2",
  },
};

interface InsomniacHudProps {
  activeTab: GameModeTab;
  onSelectTab: (tab: GameModeTab) => void;
  freeRoam: boolean;
  onToggleFreeRoam: () => void;
  campaignActive: boolean;
  onToggleCampaign: () => void;
  activeMissionIdx: number;
  stageCleared: number;
  stageTotal: number;
  bossHpPct: number;
  comboCount: number;
  focusPct: number;
  heroHpPct: number;
  parryWindowActive: boolean;
  swinging: boolean;
  symbioteMode: boolean;
  completedMissionsCount: number;
  campaignFinished: boolean;
  typewriterFeed: { title: string; text: string; eraBadge: string } | null;
  onFirePulse: () => void;
  onParry: () => void;
  onFinisher: () => void;
  onToggleSymbiote: () => void;
  onOpenChronicle: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  activeWorld: WorldId;
  earnedXP: number;
  totalXP: number;
  compassYaw: number;
  speedKmh: number;
  altitudeM: number;
  celebrationTitle: string | null;
  autoNarrate: boolean;
  isSpeaking: boolean;
  activeChapterKey: VoiceTrackKey;
  voiceStatusLabel: string;
  narratorText: string;
  onToggleAutoNarrate: () => void;
  onToggleTrack: (key: VoiceTrackKey) => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onJumpNext: () => void;
}

export function InsomniacHud({
  activeTab,
  onSelectTab,
  freeRoam,
  onToggleFreeRoam,
  campaignActive,
  onToggleCampaign,
  activeMissionIdx,
  stageCleared,
  stageTotal,
  bossHpPct,
  comboCount,
  focusPct,
  heroHpPct,
  parryWindowActive,
  swinging,
  symbioteMode,
  completedMissionsCount,
  campaignFinished,
  typewriterFeed,
  onFirePulse,
  onParry,
  onFinisher,
  onToggleSymbiote,
  onOpenChronicle,
  theme,
  onToggleTheme,
  activeWorld,
  earnedXP,
  totalXP,
  compassYaw,
  speedKmh,
  altitudeM,
  celebrationTitle,
  autoNarrate,
  isSpeaking,
  activeChapterKey,
  voiceStatusLabel,
  narratorText,
  onToggleAutoNarrate,
  onToggleTrack,
  sfxEnabled,
  onToggleSfx,
  onJumpNext,
}: InsomniacHudProps) {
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
  const district = DISTRICT_META[activeWorld];
  const compassShift = Math.max(-44, Math.min(44, compassYaw * 1.4));

  return (
    <>
      {/* TOP INSOMNIAC CRIMSON PS5 MENU BAR */}
      <header className="insomniac-crimson-bar fixed inset-x-0 top-0 z-50 px-2 sm:px-5">
        <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between gap-2">
          {/* Left Q Bumper + Tabs */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar sm:gap-3">
            <span className="font-mono-tech hidden h-6 w-6 shrink-0 items-center justify-center rounded border border-white/30 bg-black/35 text-[11px] font-extrabold text-white md:inline-flex">
              Q
            </span>

            <nav className="flex items-center gap-0.5 sm:gap-2" aria-label="Game Menu Tabs">
              {MENU_TABS.map((t) => {
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-menu-tab={t.id}
                    onClick={() => onSelectTab(t.id)}
                    className={`font-display relative flex h-12 shrink-0 cursor-pointer items-center gap-1.5 px-2.5 text-[11px] font-extrabold tracking-wider uppercase transition-colors sm:px-3.5 sm:text-xs ${
                      isActive ? "text-amber-300" : "text-white/80 hover:text-white"
                    }`}
                  >
                    <span>{t.label}</span>
                    {t.count && (
                      <span className="font-mono-tech inline-flex h-4 w-4 items-center justify-center rounded-full border border-amber-400/70 bg-amber-400/20 text-[9px] font-bold text-amber-200">
                        {t.count}
                      </span>
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="insomniacTabUnderline"
                        className="absolute inset-x-1 bottom-0 h-[3px] bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 shadow-[0_0_12px_#fbbf24]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <span className="font-mono-tech hidden h-6 w-6 shrink-0 items-center justify-center rounded border border-white/30 bg-black/35 text-[11px] font-extrabold text-white md:inline-flex">
              E
            </span>
          </div>

          {/* Right Quick Actions & Play Game & Free-Fly Toggle & Backpack */}
          <div data-hud-interactive="true" className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              id="campaign-toggle"
              onClick={onToggleCampaign}
              title="Play / Exit Action Sci-Fi Campaign [G]"
              className={`font-mono-tech flex h-8 cursor-pointer items-center gap-1.5 rounded border px-2.5 text-[10px] font-extrabold transition-all sm:text-[11px] ${
                campaignActive
                  ? "border-amber-300 bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.75)]"
                  : "border-amber-400/55 bg-amber-400/20 text-amber-200 hover:bg-amber-400/35"
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {campaignActive
                  ? `MISSION 0${activeMissionIdx + 1}/${SCIFI_MISSIONS.length}`
                  : `PLAY GAME [G]`}
              </span>
              <span className="sm:hidden">{campaignActive ? `M${activeMissionIdx + 1}` : "PLAY"}</span>
            </button>

            <button
              type="button"
              id="free-roam-toggle"
              onClick={onToggleFreeRoam}
              title="Toggle Real-World 3D City Free-Roam Flight [V]"
              className={`font-mono-tech flex h-8 cursor-pointer items-center gap-1.5 rounded border px-2.5 text-[10px] font-extrabold transition-all sm:text-[11px] ${
                freeRoam
                  ? "border-cyan-300 bg-cyan-400 text-slate-950 shadow-[0_0_16px_#00d8ff]"
                  : "border-cyan-300/45 bg-black/30 text-cyan-200 hover:bg-cyan-400/20"
              }`}
            >
              <Plane className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{freeRoam ? "STORY [V]" : "FREE FLY [V]"}</span>
            </button>

            <button
              type="button"
              id="voice-toggle"
              onClick={onToggleAutoNarrate}
              title="Toggle Auto AI Story Narration on Scroll"
              aria-pressed={autoNarrate}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all ${
                autoNarrate || isSpeaking
                  ? "border-cyan-300 bg-cyan-400/25 text-cyan-200 shadow-[0_0_12px_rgba(0,216,255,0.5)]"
                  : "border-white/25 bg-black/25 text-white/80 hover:text-white"
              }`}
            >
              {autoNarrate ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              id="theme-toggle"
              onClick={onToggleTheme}
              title={theme === "light" ? "Midnight City Mode" : "Crystal Twilight City"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/25 text-white/85 hover:text-white"
            >
              {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
            </button>

            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setBackpackOpen((v) => !v)}
                className="font-mono-tech flex h-8 cursor-pointer items-center gap-1.5 rounded border border-amber-300/60 bg-amber-400/20 px-2.5 text-[11px] font-extrabold text-amber-200 transition-colors hover:bg-amber-400/35"
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">DECKS &amp; CV</span>
                <ChevronDown className={`h-3 w-3 transition-transform ${backpackOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {backpackOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="insomniac-frame insomniac-chamfer absolute right-0 top-10 w-72 p-2.5"
                  >
                    <p className="font-mono-tech mb-1.5 border-b border-cyan-400/25 pb-1 text-[10px] font-bold tracking-wider text-cyan-400 uppercase">
                      Suitcase · Pitch Decks &amp; Resumes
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
                          className="flex items-center justify-between rounded px-2 py-1.5 text-xs font-semibold text-white hover:bg-cyan-400/15"
                        >
                          <span className="flex items-center gap-2 truncate">
                            {item.download ? (
                              <Download className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                            ) : (
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                            )}
                            <span className="truncate">{item.label}</span>
                          </span>
                          <span className="font-mono-tech ml-2 text-[10px] font-bold text-cyan-400">
                            {item.badge}
                          </span>
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* IN-WORLD TELEMETRY WIDGETS (Top Corners + Celebration Toast + Bottom HUD Corners) */}
      {activeTab === "world" && (
        <>
          {/* Top-Left Player Suit HP + Live Speed/Combo */}
          <div className="pointer-events-none fixed left-3 top-14 z-30 hidden w-64 md:block">
            <div className="insomniac-frame px-3.5 py-2 [clip-path:polygon(0_0,100%_0,calc(100%-12px)_100%,0_100%)]">
              <div className="mb-1 flex items-center justify-between text-[10px] font-extrabold tracking-wider">
                <span className="font-mono-tech text-cyan-400">
                  {campaignActive ? `SUIT HP ${heroHpPct}%` : district.name}
                </span>
                <span className="font-mono-tech text-white">
                  {swinging ? `SWING · ${speedKmh} KM/H` : `${speedKmh} KM/H`}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden bg-slate-950/60">
                <div
                  className={`h-full transition-all duration-300 ${
                    campaignActive && heroHpPct < 45
                      ? "bg-gradient-to-r from-rose-500 to-amber-400 shadow-[0_0_10px_#f43f5e]"
                      : "bg-gradient-to-r from-cyan-400 to-sky-300 shadow-[0_0_10px_#00d8ff]"
                  }`}
                  style={{ width: `${Math.max(8, campaignActive ? heroHpPct : pct)}%` }}
                />
              </div>
            </div>

            {campaignActive && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {comboCount > 0 && (
                  <div className="inline-flex items-center gap-2 rounded border border-amber-400/70 bg-slate-950/85 px-3 py-1 shadow-[0_0_16px_rgba(245,158,11,0.45)] backdrop-blur-md">
                    <span className="font-mono-tech text-[10px] font-bold text-cyan-300">COMBO</span>
                    <span className="font-display text-base font-black text-amber-300">x{comboCount}</span>
                  </div>
                )}
                {symbioteMode && (
                  <div className="font-mono-tech inline-flex items-center gap-1 rounded border border-purple-400 bg-purple-950/90 px-2.5 py-1 text-[10px] font-black text-purple-200 shadow-[0_0_16px_#a855f7]">
                    SYMBIOTE 2X
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Insomniac Top-Center Boss Health Bar for All Rogues Gallery Villains + VENOM */}
          {campaignActive && !campaignFinished && (() => {
            const activeMission = SCIFI_MISSIONS[activeMissionIdx] ?? SCIFI_MISSIONS[0];
            if (!activeMission.bossName) return null;
            const hpPct =
              activeMissionIdx === SCIFI_MISSIONS.length - 1
                ? bossHpPct
                : Math.max(0, Math.round(((stageTotal - stageCleared) / Math.max(stageTotal, 1)) * 100));
            const isVenom = activeMissionIdx === SCIFI_MISSIONS.length - 1;
            return (
              <div className="pointer-events-none fixed left-1/2 top-14 z-30 w-[min(92vw,460px)] -translate-x-1/2">
                <div
                  className={`insomniac-frame insomniac-chamfer px-4 py-2 ${
                    isVenom
                      ? "border-purple-500/85 shadow-[0_0_32px_rgba(168,85,247,0.55)]"
                      : "border-rose-500/75 shadow-[0_0_28px_rgba(244,63,94,0.45)]"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-tech truncate text-[10px] font-extrabold tracking-wider uppercase ${
                        isVenom ? "text-purple-300" : "text-rose-300"
                      }`}
                    >
                      {activeMission.bossName}
                    </span>
                    <span className="font-mono-tech shrink-0 text-[10px] font-black text-amber-300">
                      {hpPct}% HP
                    </span>
                  </div>
                  <div className="grid h-2.5 grid-cols-4 gap-1 bg-slate-950/80 p-0.5">
                    {[25, 50, 75, 100].map((threshold, idx) => {
                      const segStart = idx * 25;
                      const filled = hpPct > segStart;
                      return (
                        <div key={threshold} className="h-full overflow-hidden bg-white/10">
                          <div
                            className={`h-full transition-all duration-300 ${
                              filled
                                ? isVenom
                                  ? "bg-gradient-to-r from-purple-500 to-fuchsia-400 shadow-[0_0_10px_#a855f7]"
                                  : "bg-gradient-to-r from-rose-500 to-amber-400 shadow-[0_0_10px_#f43f5e]"
                                : "w-0"
                            }`}
                            style={{
                              width: filled
                                ? `${Math.min(100, ((hpPct - segStart) / 25) * 100)}%`
                                : "0%",
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Top-Center Spider-Man 2 District & Mission Celebration Banner */}
          <AnimatePresence>
            {celebrationTitle && (
              <motion.div
                initial={{ opacity: 0, y: -24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 0.96 }}
                className="pointer-events-none fixed left-1/2 top-28 z-40 w-[min(92vw,390px)] -translate-x-1/2 sm:top-24"
              >
                <div className="insomniac-frame insomniac-chamfer border-amber-400/75 px-5 py-2.5 text-center shadow-[0_0_32px_rgba(245,158,11,0.4)]">
                  <p className="font-mono-tech text-[10px] font-extrabold tracking-widest text-amber-300 uppercase">
                    {celebrationTitle}
                  </p>
                  <div className="mt-1.5 flex items-center justify-center gap-4 text-[10px] font-bold text-cyan-200">
                    <span>Chronicle {completedMissionsCount}/{SCIFI_MISSIONS.length}</span>
                    <span className="h-1.5 w-16 rounded-full bg-white/15">
                      <span
                        className="block h-full rounded-full bg-amber-400"
                        style={{
                          width: `${Math.max(10, (completedMissionsCount / SCIFI_MISSIONS.length) * 100)}%`,
                        }}
                      />
                    </span>
                    <span>Relics {district.relicCount}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top-Right Focus Finisher / Objective Meter + Active Campaign VEGA Comms */}
          <div className="pointer-events-none fixed right-3 top-14 z-30 hidden w-72 flex-col items-end gap-2 md:flex">
            <div className="insomniac-frame w-64 px-3.5 py-2 text-right [clip-path:polygon(12px_0,100%_0,100%_100%,0_100%)]">
              <div className="mb-1 flex items-center justify-between text-[10px] font-extrabold tracking-wider">
                <span className="font-mono-tech text-amber-400">
                  {campaignActive ? `FOCUS ${focusPct}%` : `ALT ${altitudeM}M`}
                </span>
                <span className="font-mono-tech text-cyan-300">
                  {campaignActive
                    ? focusPct >= 50
                      ? "FINISHER [X] READY"
                      : parryWindowActive
                        ? "PARRY WINDOW [R]"
                        : `ALT ${altitudeM}M`
                    : `${pct}% SYNC`}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const val = campaignActive ? focusPct : pct;
                  return (
                    <div
                      key={i}
                      className={`h-2 ${
                        val >= i * 16 ? "bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_8px_#f59e0b]" : "bg-slate-900/50"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {campaignActive && (() => {
              const activeMission = SCIFI_MISSIONS[activeMissionIdx] ?? SCIFI_MISSIONS[0];
              return (
                <div
                  data-hud-interactive="true"
                  className="pointer-events-auto insomniac-frame insomniac-chamfer w-72 border-cyan-400/60 p-3 shadow-[0_0_24px_rgba(0,216,255,0.22)]"
                >
                  <div className="mb-1.5 flex items-center justify-between border-b border-cyan-400/25 pb-1">
                    <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-extrabold text-emerald-300">
                      <Radio className="h-3 w-3 animate-pulse" />
                      {campaignFinished ? "CAMPAIGN 100% COMPLETE" : "CONNECTED · VEGA AI"}
                    </span>
                    <span className="font-mono-tech rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                      {completedMissionsCount}/{SCIFI_MISSIONS.length} LOGS
                    </span>
                  </div>
                  <p className="font-display text-xs font-extrabold text-white">
                    {campaignFinished
                      ? "SPIDER-VERSE ARCHIVE UNLOCKED"
                      : `0${activeMission.index + 1}/0${SCIFI_MISSIONS.length} · ${activeMission.codename}`}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-cyan-200">
                    {campaignFinished
                      ? "Venom defeated & all 8 chapters of Raushan's Icon History restored."
                      : activeMission.missionObjective}
                  </p>
                  {!campaignFinished ? (
                    <div className="mt-2 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] font-bold text-amber-300">
                          TARGETS {stageCleared}/{stageTotal}
                        </span>
                        <button
                          type="button"
                          onClick={onFirePulse}
                          className="font-mono-tech flex cursor-pointer items-center gap-1 rounded bg-gradient-to-r from-amber-400 to-rose-500 px-2.5 py-1 text-[10px] font-black text-slate-950"
                        >
                          <Zap className="h-3 w-3 fill-current" /> STRIKE [F]
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          onClick={onParry}
                          className={`font-mono-tech cursor-pointer rounded py-1 text-[9px] font-black ${
                            parryWindowActive
                              ? "animate-pulse bg-rose-500 text-white"
                              : "bg-white/10 text-slate-200 hover:bg-white/20"
                          }`}
                        >
                          [R] PARRY
                        </button>
                        <button
                          type="button"
                          onClick={onFinisher}
                          className="font-mono-tech cursor-pointer rounded bg-amber-400/25 py-1 text-[9px] font-black text-amber-300 hover:bg-amber-400/40"
                        >
                          [X] FINISH
                        </button>
                        <button
                          type="button"
                          onClick={onToggleSymbiote}
                          className={`font-mono-tech cursor-pointer rounded py-1 text-[9px] font-black ${
                            symbioteMode
                              ? "bg-purple-600 text-white shadow-[0_0_10px_#a855f7]"
                              : "bg-purple-500/20 text-purple-200 hover:bg-purple-500/35"
                          }`}
                        >
                          [B] VENOM
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenChronicle}
                      className="font-mono-tech mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-cyan-400 py-1.5 text-[10px] font-black text-slate-950"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> READ ICON HISTORY
                    </button>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Mobile Compact Campaign Strip (<768px) */}
          {campaignActive && (() => {
            const activeMission = SCIFI_MISSIONS[activeMissionIdx] ?? SCIFI_MISSIONS[0];
            return (
              <div
                data-hud-interactive="true"
                className="pointer-events-auto fixed inset-x-2 top-14 z-30 md:hidden"
              >
                <div className="insomniac-frame flex items-center justify-between gap-2 rounded-xl border-cyan-400/60 px-3 py-1.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono-tech truncate text-[9px] font-extrabold text-amber-300">
                      {campaignFinished
                        ? `CAMPAIGN COMPLETE · ${SCIFI_MISSIONS.length}/${SCIFI_MISSIONS.length}`
                        : `M0${activeMission.index + 1}/0${SCIFI_MISSIONS.length} · TARGETS ${stageCleared}/${stageTotal}`}
                    </p>
                    <p className="truncate text-[11px] font-semibold text-white">
                      {campaignFinished ? "All 8 Icon History Chapters Unlocked" : activeMission.missionObjective}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={campaignFinished ? onOpenChronicle : onFirePulse}
                    className="font-mono-tech shrink-0 cursor-pointer rounded bg-amber-400 px-2.5 py-1 text-[10px] font-black text-slate-950"
                  >
                    {campaignFinished ? "CHRONICLE" : "STRIKE [F]"}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Live Typewriter Icon History Unlock Feed */}
          <AnimatePresence>
            {typewriterFeed && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12 }}
                data-hud-interactive="true"
                className="pointer-events-auto fixed bottom-20 left-1/2 z-30 w-[min(94vw,34rem)] -translate-x-1/2 sm:bottom-24"
              >
                <div className="insomniac-frame insomniac-chamfer border-emerald-400/70 bg-[#04101f]/92 p-3.5 shadow-[0_0_32px_rgba(16,185,129,0.35)] backdrop-blur-xl">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider text-emerald-300 uppercase">
                      <BookOpen className="h-3.5 w-3.5" /> ICON HISTORY UNLOCKED · {typewriterFeed.eraBadge}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenChronicle}
                      className="font-mono-tech cursor-pointer rounded bg-cyan-400/20 px-2 py-0.5 text-[9px] font-bold text-cyan-200 ring-1 ring-cyan-400/50 hover:bg-cyan-400/35"
                    >
                      ARCHIVE →
                    </button>
                  </div>
                  <h3 className="font-display text-sm font-extrabold text-amber-300">
                    {typewriterFeed.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-100">
                    {typewriterFeed.text}
                    <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-cyan-400 align-middle" />
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Left District Briefing Window — Only on Ultra-Wide (>=1620px) */}
          {!campaignActive && (
            <div className="pointer-events-auto fixed left-3 top-32 z-30 hidden w-52 min-[1620px]:block">
              <div className="insomniac-frame insomniac-chamfer overflow-hidden">
                <div className="bg-cyan-400 px-3 py-1.5 text-[11px] font-extrabold tracking-wider text-slate-950">
                  {district.name}
                </div>
                <div className="p-3 text-xs">
                  <p className="font-mono-tech text-[10px] font-bold text-amber-400 uppercase">District Progress</p>
                  <div className="mt-2 flex items-center justify-between border-b border-cyan-400/20 pb-2 text-[11px]">
                    <span className="text-slate-300">Relics</span>
                    <span className="font-mono-tech font-bold text-white">{district.relicCount}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between border-b border-cyan-400/20 pb-2 text-[11px]">
                    <span className="text-slate-300">Bosses</span>
                    <span className="font-mono-tech font-bold text-amber-400">{district.bossCount}</span>
                  </div>
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleTrack(district.trackKey)}
                      className="font-mono-tech flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-cyan-400/20 py-1.5 text-[10px] font-bold text-cyan-300 ring-1 ring-cyan-400/40 hover:bg-cyan-400/30"
                    >
                      <Mic className="h-3 w-3" />
                      <span>{isSpeaking ? "PAUSE AI BRIEF" : "HEAR BRIEFING"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab("map")}
                      className="font-mono-tech flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-white/10 py-1 text-[10px] font-bold text-slate-200 hover:bg-white/20"
                    >
                      <MapIcon className="h-3 w-3" /> OPEN CITY MAP
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* BOTTOM INSOMNIAC DIEGETIC HUD STRIP */}
      <aside
        aria-label="In-Game HUD Overlay"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-between gap-2 px-2 pb-2 sm:px-4 sm:pb-3"
      >
        {/* Bottom-Left 4-Node Ability / Audio Diamond Cluster */}
        <div className="pointer-events-auto hidden items-center gap-3 md:flex">
          <div className="relative grid h-24 w-24 grid-cols-2 gap-1.5 rotate-45 p-2">
            {/* Top: AI Voice */}
            <button
              type="button"
              onClick={() => onToggleTrack(activeChapterKey)}
              title="Play / Pause AI Story Voice"
              className={`flex cursor-pointer items-center justify-center rounded-full border-2 transition-all -rotate-45 ${
                isSpeaking
                  ? "border-amber-300 bg-amber-500 text-slate-950 shadow-[0_0_18px_#f59e0b]"
                  : "insomniac-frame border-cyan-400/70 text-cyan-300 hover:scale-105"
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>

            {/* Right: SFX Synth */}
            <button
              type="button"
              id="sfx-toggle"
              onClick={onToggleSfx}
              title="Toggle Synth SFX"
              className={`flex cursor-pointer items-center justify-center rounded-full border-2 transition-all -rotate-45 ${
                sfxEnabled
                  ? "border-cyan-300 bg-cyan-500/35 text-white shadow-[0_0_14px_#00d8ff]"
                  : "insomniac-frame border-white/25 text-white/70 hover:text-white"
              }`}
            >
              {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            {/* Left: Fast-Travel Map */}
            <button
              type="button"
              onClick={() => onSelectTab(activeTab === "map" ? "world" : "map")}
              title="Open 3D City Map"
              className="insomniac-frame flex cursor-pointer items-center justify-center rounded-full border-2 border-indigo-400/60 text-indigo-300 transition-transform hover:scale-105 -rotate-45"
            >
              <Compass className="h-3.5 w-3.5" />
            </button>

            {/* Bottom: Next Mission */}
            <button
              type="button"
              onClick={onJumpNext}
              title="Swing to Next Mission (↓)"
              className="insomniac-frame flex cursor-pointer items-center justify-center rounded-full border-2 border-amber-400/70 text-amber-300 transition-transform hover:scale-105 -rotate-45"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Center AI Narrator Subtitle & Mission Bar (All Viewports!) */}
        <div className="pointer-events-auto mx-auto flex w-full max-w-xl items-center gap-2 insomniac-frame rounded-full py-1.5 pr-1.5 pl-2.5">
          <button
            type="button"
            id="narrator-voice-btn"
            onClick={() => onToggleTrack(activeChapterKey)}
            aria-label="Play or pause AI narrator"
            className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all ${
              isSpeaking
                ? "border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_14px_#f59e0b]"
                : "border-cyan-400/50 bg-cyan-400/15 text-cyan-400"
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
              <MessageSquare className="h-4 w-4" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p
              id="voice-track-label"
              className="font-mono-tech truncate text-[10px] font-extrabold tracking-wider text-cyan-300 uppercase"
            >
              {voiceStatusLabel}
            </p>
            <p id="narrator-text" className="truncate text-xs font-semibold text-white">
              {narratorText}
            </p>
          </div>

          <button
            type="button"
            onClick={onJumpNext}
            className="font-mono-tech inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 px-3 text-[11px] font-extrabold text-slate-950 shadow transition-transform hover:scale-105"
          >
            <span>Next</span>
            <ArrowDown className="h-3 w-3" />
          </button>
        </div>

        {/* Bottom-Right Slanted LEVEL/XP Wedge + Compass Minimap */}
        <div className="pointer-events-auto hidden flex-col items-end gap-1.5 lg:flex">
          {/* Slanted Radar Minimap with E — S — W Compass */}
          <div
            onClick={() => onSelectTab("map")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onSelectTab("map");
            }}
            title="Click to open 3D District Map"
            className="insomniac-minimap-slant relative h-24 w-48 cursor-pointer overflow-hidden border border-cyan-400/50 bg-[#071127]/85 shadow-xl backdrop-blur-md transition-transform hover:scale-[1.03]"
          >
            {/* Top Horizontal Compass Strip */}
            <div className="relative flex h-5 items-center justify-center overflow-hidden border-b border-cyan-400/35 bg-black/55 text-[9px] font-extrabold tracking-[0.55em] text-white/90">
              <div
                className="font-mono-tech whitespace-nowrap transition-transform duration-150"
                style={{ transform: `translateX(${compassShift.toFixed(1)}px)` }}
              >
                W · N · E · S · W · N
              </div>
            </div>

            {/* Stylized Street Grid */}
            <svg viewBox="0 0 200 80" className="h-[calc(100%-20px)] w-full opacity-80" aria-hidden="true">
              <path
                d="M10 15 H190 M10 42 H190 M10 66 H190 M40 0 V80 M98 0 V80 M155 0 V80"
                stroke="#38bdf8"
                strokeOpacity="0.32"
                strokeWidth="2"
              />
              <path
                d="M40 15 L98 42 L155 66"
                stroke="#f59e0b"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="4 3"
              />
              {/* Player Chevron */}
              <polygon points="98,32 104,47 98,43 92,47" fill="#facc15" />
            </svg>
          </div>

          {/* Bottom-Right Diagonal Crimson/Cyan Level Wedge */}
          <div className="flex items-stretch overflow-hidden border border-cyan-400/40 bg-[#0a1329]/90 shadow-lg backdrop-blur-md">
            <div className="insomniac-wedge-left flex items-center gap-2 bg-gradient-to-r from-[#7f1d3a] to-[#9f1239] py-1 pr-3 pl-5 text-white">
              <span className="font-mono-tech text-[10px] font-bold tracking-wider opacity-85">LEVEL</span>
              <span className="font-display text-sm font-extrabold text-amber-300">{level}</span>
            </div>
            <div className="flex flex-col justify-center bg-[#08152b] px-3 py-1">
              <div className="font-mono-tech flex items-center gap-2 text-[10px] font-bold text-cyan-300">
                <Sparkles className="h-3 w-3 text-amber-400" />
                <span>
                  {earnedXP} / {totalXP} XP
                </span>
              </div>
              <div className="mt-0.5 h-1 w-28 bg-white/10">
                <div
                  className="h-full bg-cyan-400 shadow-[0_0_8px_#00d8ff]"
                  style={{ width: `${Math.max(8, pct)}%` }}
                />
              </div>
            </div>
            <div className="font-mono-tech hidden items-center gap-2 border-l border-cyan-400/25 px-2.5 text-[10px] font-bold text-amber-300 xl:flex">
              <Zap className="h-3 w-3" /> 2 BOSSES
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
