"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Coffee,
  Cpu,
  Crosshair,
  Crown,
  ExternalLink,
  Lock,
  MapPin,
  Mic,
  Navigation,
  ShieldCheck,
  Store,
  Unlock,
  Zap,
} from "lucide-react";
import type { VoiceTrackKey, WorldId } from "@/data/portfolioData";
import { ACT0_PROLOGUE, SCIFI_MISSIONS } from "@/data/scifiCampaign";
import type { GameModeTab } from "./InsomniacHud";

interface SpiderGameOverlaysProps {
  activeTab: GameModeTab;
  completedMissions: Set<number>;
  activeMissionIdx: number;
  onFastTravel: (sectionId: string, trackKey: VoiceTrackKey) => void;
  onPlayVoice: (trackKey: VoiceTrackKey) => void;
  onUnlockAllHistory: () => void;
  onLaunchMission: (missionIdx: number) => void;
  onCloseOverlay: () => void;
}

const DISTRICTS: {
  id: string;
  world: WorldId;
  name: string;
  tag: string;
  xp: string;
  x: string;
  y: string;
  color: string;
  trackKey: VoiceTrackKey;
  activities: { label: string; count: string }[];
}[] = [
  {
    id: "spawn",
    world: "spawn",
    name: "HSR Launchpad",
    tag: "ORIGIN HUB",
    xp: "LVL 26 ARCHITECT",
    x: "22%",
    y: "18%",
    color: "cyan",
    trackKey: "01-spawn-intro",
    activities: [
      { label: "FOUNDER INTRO", count: "1/1" },
      { label: "TECH ARSENAL", count: "4/4" },
    ],
  },
  {
    id: "world-1",
    world: "world-1",
    name: "2024 Docks",
    tag: "4 RELICS",
    xp: "+750 XP",
    x: "74%",
    y: "20%",
    color: "cyan",
    trackKey: "02-world1-2024",
    activities: [
      { label: "HEALTHCARE IBM", count: "1/1" },
      { label: "WEATHER SOCKET", count: "1/1" },
      { label: "AI CALC + GPT", count: "2/2" },
    ],
  },
  {
    id: "world-2",
    world: "world-2",
    name: "2025 Guilds",
    tag: "3 STARTUPS · 5 SYSTEMS",
    xp: "+1900 XP",
    x: "46%",
    y: "42%",
    color: "indigo",
    trackKey: "03-world2-internships",
    activities: [
      { label: "INTERNSHIPS", count: "3/3" },
      { label: "SIH / ADFIT AI", count: "2/2" },
      { label: "PULSE + BHAKTINAMA", count: "3/3" },
    ],
  },
  {
    id: "znow",
    world: "world-3",
    name: "Znow Boss",
    tag: "BOSS 01 · <10 MIN",
    xp: "+500 XP",
    x: "26%",
    y: "66%",
    color: "amber",
    trackKey: "05-world3-znow",
    activities: [
      { label: "DUAL-MODE ENGINE", count: "4/4" },
      { label: "6 APP SCREENS", count: "6/6" },
    ],
  },
  {
    id: "localkart",
    world: "world-3",
    name: "LocalKart Boss",
    tag: "BOSS 02 · 15M KIRANAS",
    xp: "+500 XP",
    x: "75%",
    y: "68%",
    color: "emerald",
    trackKey: "06-world3-localkart-gate",
    activities: [
      { label: "FLUTTER PORTALS", count: "4/4" },
      { label: "PITCH DECK PDF", count: "READY" },
    ],
  },
  {
    id: "final-gate",
    world: "final-gate",
    name: "Co-Op Helipad",
    tag: "INBOUND PORTAL",
    xp: "+100 XP",
    x: "50%",
    y: "86%",
    color: "emerald",
    trackKey: "06-world3-localkart-gate",
    activities: [
      { label: "PRE-SEED & ROLES", count: "OPEN" },
    ],
  },
];

const SKILL_TREES: Record<
  "frontend" | "shared" | "systems",
  {
    completion: string;
    nodes: { id: string; title: string; tier: string; desc: string; proof: string; col: number }[];
  }
> = {
  frontend: {
    completion: "MOBILE & WEB 96%",
    nodes: [
      {
        id: "rn",
        title: "REACT NATIVE 0.86 · EXPO 52",
        tier: "LVL 99 · CORE",
        desc: "0ms Android 12+ Frame-0 dynamic splash pipeline, Expo Router, native OTP & 10-sec adaptive GPS location background services.",
        proof: "Deployed across Znow Consumer, Barista POS & Rider apps.",
        col: 1,
      },
      {
        id: "flutter",
        title: "FLUTTER 3.X · DART 3.9",
        tier: "LVL 98 · CORE",
        desc: "Unified single-codebase targeting iOS, Android, Web, Windows & Linux with Riverpod 2 reactive StreamProviders and GoRouter 14 RBAC.",
        proof: "Powers LocalKart 4-app monorepo & Pulse (<100ms 5-OS chat).",
        col: 2,
      },
      {
        id: "nextjs",
        title: "NEXT.JS 16 · REACT 19",
        tier: "LVL 95 · ACTIVE",
        desc: "App Router SSR/static optimization, Tailwind v4 fluid design tokens, WebGL Three.js shaders & Vercel AI SDK structured outputs.",
        proof: "Powers AdFit AI SaaS, Ceeras releases (+25% speed), and this 3D OS.",
        col: 3,
      },
    ],
  },
  shared: {
    completion: "CLOUD & AI 94%",
    nodes: [
      {
        id: "firebase",
        title: "FIREBASE & CLOUD FUNCTIONS",
        tier: "REALTIME <150MS",
        desc: "Firestore atomic transactions, Base32 150m Geohash perimeter queries, Cloud Functions Node triggers & high-priority USAGE_ALARM sirens.",
        proof: "Zero double-dispatch across Znow & LocalKart live telemetry.",
        col: 1,
      },
      {
        id: "llm",
        title: "OPENAI GPT-4O & ANTHROPIC",
        tier: "APPLIED AI",
        desc: "Autonomous multi-step LLM resume scoring (<2s) and SSRF-hardened web crawler with strict Zod schema validation.",
        proof: "Live on Student Internship Hub & AdFit AI.",
        col: 2,
      },
      {
        id: "payments",
        title: "RAZORPAY + GOOGLE MAPS SDK",
        tier: "COMMERCE OPS",
        desc: "Instant UPI/card Razorpay checkout webhooks, geodesic polygon delivery fees & live vector rider tracking routes.",
        proof: "End-to-end production checkout on Znow Koramangala pilot.",
        col: 3,
      },
    ],
  },
  systems: {
    completion: "BACKEND & DB 94%",
    nodes: [
      {
        id: "laravel",
        title: "LARAVEL 11 · PHP 8.2 · REDIS",
        tier: "-30% LATENCY",
        desc: "15+ production REST APIs eliminating N+1 queries with eager loading, MySQL composite indexing & Redis session/query caching.",
        proof: "Trapigo backend (-30% p95 latency) & live bhaktinama.com.",
        col: 1,
      },
      {
        id: "postgres",
        title: "POSTGRESQL · PRISMA ORM",
        tier: "ACID STORAGE",
        desc: "Relational schemas, SSRF-safe request audit logs, cryptographic JWT/RBAC permissions & PHPUnit integration testing.",
        proof: "AdFit AI & Enterprise Healthcare PM.",
        col: 2,
      },
      {
        id: "hiring",
        title: "SYSTEM DESIGN EVALS (50+ ENGS)",
        tier: "ARCHITECTURE LEAD",
        desc: "Designed technical production scoring rubrics evaluating Java, .NET, Python & DevOps engineers for US enterprise pipelines.",
        proof: "Vizva Consultancy (Dec 2025 – Apr 2026).",
        col: 3,
      },
    ],
  },
};

const BOSS_ABILITIES = [
  {
    id: "znow-engine",
    name: "ZNOW DUAL-MODE ENGINE",
    hotkey: "LB + X",
    metric: "<10 MIN COFFEE Q-COMMERCE",
    desc: "Combines 150–250 sq.ft micro dark store pods with 4x4 ft zero-capex partner host cafe counters across 4 React Native apps.",
    href: "https://znow-9b00d.web.app",
    cta: "Launch Znow Live",
    track: "05-world3-znow" as VoiceTrackKey,
  },
  {
    id: "localkart-grid",
    name: "LOCALKART KIRANA MESH",
    hotkey: "LB + Y",
    metric: "0% COMMISSION · 15M TAM",
    desc: "Turns any neighborhood kirana into a 15-minute fulfillment node via 4 decoupled Flutter apps, Base32 geohash polygons & ₹299/mo SaaS.",
    href: "https://message-23b1d-a8e7b.web.app",
    cta: "Launch LocalKart Live",
    track: "06-world3-localkart-gate" as VoiceTrackKey,
  },
  {
    id: "trapigo-redis",
    name: "REDIS LATENCY OVERDRIVE",
    hotkey: "LB + B",
    metric: "-30% API LATENCY",
    desc: "Eliminated N+1 queries on 15+ high-frequency Laravel/MySQL endpoints with composite indexes and Redis caching layers at Trapigo.",
    href: "https://www.bhaktinama.com/",
    cta: "See Live Laravel Ops",
    track: "03-world2-internships" as VoiceTrackKey,
  },
  {
    id: "sih-scoring",
    name: "AUTONOMOUS AI SCORING",
    hotkey: "LB + A",
    metric: "<2S CAREER FIT MATCH",
    desc: "Multi-step OpenAI/Anthropic evaluation pipeline + 5-stage hiring state machine cutting recruiter screening latency at Student Internship Hub.",
    href: "https://student-internship-hub-system-master-bzcojt.free.laravel.cloud/",
    cta: "Launch SIH Live",
    track: "04-world2-systems" as VoiceTrackKey,
  },
];

export function SpiderGameOverlays({
  activeTab,
  completedMissions,
  activeMissionIdx,
  onFastTravel,
  onPlayVoice,
  onUnlockAllHistory,
  onLaunchMission,
  onCloseOverlay,
}: SpiderGameOverlaysProps) {
  const [selectedDistrict, setSelectedDistrict] = useState(DISTRICTS[3]); // Znow Arena default highlight
  const [selectedChronicleIdx, setSelectedChronicleIdx] = useState(activeMissionIdx);
  const [skillBranch, setSkillBranch] = useState<"frontend" | "shared" | "systems">("frontend");
  const [selectedNodeIdx, setSelectedNodeIdx] = useState(0);
  const [selectedAbility, setSelectedAbility] = useState(BOSS_ABILITIES[0]);

  if (
    activeTab !== "map" &&
    activeTab !== "chronicle" &&
    activeTab !== "skills" &&
    activeTab !== "abilities"
  ) {
    return null;
  }

  const branchData = SKILL_TREES[skillBranch];
  const activeNode = branchData.nodes[selectedNodeIdx] || branchData.nodes[0];
  const selectedMission = SCIFI_MISSIONS[selectedChronicleIdx] ?? SCIFI_MISSIONS[0];
  const selectedUnlocked = completedMissions.has(selectedMission.index);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-x-0 top-12 bottom-0 z-40 overflow-y-auto bg-[#050b1d]/82 px-3 py-5 backdrop-blur-xl sm:px-8 sm:py-7"
    >
      {/* TAB 0: ARCHITECT ZERO-1 CHRONICLE (ICON HISTORY / COLLECTIONS) */}
      {activeTab === "chronicle" && (
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
          {/* Top Archive Control Header */}
          <div className="insomniac-frame insomniac-chamfer flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <span className="font-mono-tech text-[10px] font-extrabold tracking-widest text-amber-400 uppercase">
                ARCHIVE · {ACT0_PROLOGUE.codename}
              </span>
              <h2 className="font-display text-xl font-extrabold text-white">
                {ACT0_PROLOGUE.chronicleTitle} ({completedMissions.size}/{SCIFI_MISSIONS.length} UNLOCKED)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onPlayVoice("01-spawn-intro")}
                className="font-mono-tech inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded bg-cyan-400/20 px-3 text-[11px] font-bold text-cyan-200 ring-1 ring-cyan-400/50 hover:bg-cyan-400/35"
              >
                <Mic className="h-3.5 w-3.5" /> HEAR AI PROLOGUE
              </button>
              <button
                type="button"
                id="unlock-all-history-btn"
                onClick={onUnlockAllHistory}
                className="font-mono-tech inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 text-[11px] font-black text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.45)]"
              >
                <Unlock className="h-3.5 w-3.5" /> UNLOCK ALL HISTORY (RECRUITER FAST-PASS)
              </button>
              <button
                type="button"
                onClick={onCloseOverlay}
                className="font-mono-tech min-h-9 cursor-pointer rounded border border-white/25 px-3 text-[11px] font-bold text-white/80 hover:bg-white/10"
              >
                [ESC] CLOSE
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            {/* Left 5-Chapter Decrypt Matrix */}
            <div className="flex flex-col gap-2.5">
              {SCIFI_MISSIONS.map((m) => {
                const isSelected = selectedMission.index === m.index;
                const unlocked = completedMissions.has(m.index);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedChronicleIdx(m.index)}
                    className={`insomniac-frame flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                      isSelected
                        ? "border-amber-400 bg-amber-400/15 shadow-[0_0_24px_rgba(245,158,11,0.28)]"
                        : "border-white/15 hover:border-cyan-400/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-mono-tech block text-[10px] font-bold text-cyan-300">
                        {m.eraBadge} · +{m.xpReward} XP
                      </span>
                      <span className="font-display block truncate text-sm font-extrabold text-white">
                        {unlocked ? m.chronicleTitle : `ENCRYPTED LOG 0${m.index + 1} · ${m.codename}`}
                      </span>
                    </div>
                    {unlocked ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Sci-Fi Story Log & Audio Waveform Reader */}
            <div className="insomniac-frame insomniac-chamfer flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/25 pb-3">
                  <div>
                    <span className="font-mono-tech text-[11px] font-extrabold text-amber-400 uppercase">
                      MISSION 0{selectedMission.index + 1} · {selectedMission.district}
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-white">
                      {selectedUnlocked
                        ? selectedMission.chronicleTitle
                        : `[LOCKED ARCHIVE] ${selectedMission.codename}`}
                    </h3>
                  </div>
                  <span
                    className={`font-mono-tech rounded-full px-3 py-1 text-[10px] font-extrabold ${
                      selectedUnlocked
                        ? "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/50"
                        : "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40"
                    }`}
                  >
                    {selectedUnlocked ? "HISTORY RESTORED" : "COMPLETE 3D MISSION TO DECRYPT"}
                  </span>
                </div>

                {/* Stylized Spider-Man 2 Audio Log Bar */}
                <div className="my-4 flex items-center justify-between gap-3 rounded-xl border border-cyan-400/30 bg-slate-950/70 px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-cyan-300" />
                    <div>
                      <p className="font-mono-tech text-[10px] font-bold text-cyan-300">
                        AI VOICE LOG · {selectedMission.eraBadge}
                      </p>
                      <p className="text-xs text-slate-300">{selectedMission.briefingLine}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayVoice(selectedMission.trackKey)}
                    className="font-mono-tech shrink-0 cursor-pointer rounded bg-cyan-400 px-3 py-1.5 text-[10px] font-black text-slate-950"
                  >
                    PLAY VOICE
                  </button>
                </div>

                {selectedUnlocked ? (
                  <>
                    <p className="text-sm leading-relaxed text-slate-100">{selectedMission.chronicleStory}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedMission.deliverables.map((d) => (
                        <span
                          key={d}
                          className="font-mono-tech rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold text-cyan-200"
                        >
                          ✓ {d}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                    <p className="font-bold">Encrypted Engineering Chronicle</p>
                    <p className="mt-1 text-xs text-slate-200">
                      Objective: <strong>{selectedMission.missionObjective}</strong>. Launch this mission in the
                      3D Bengaluru city or click <strong>UNLOCK ALL HISTORY</strong> above for instant review.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-cyan-400/20 pt-4">
                <button
                  type="button"
                  onClick={() => onLaunchMission(selectedMission.index)}
                  className="font-mono-tech flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded bg-gradient-to-r from-amber-400 to-rose-500 px-4 text-xs font-black text-slate-950 shadow"
                >
                  <Crosshair className="h-4 w-4" /> PLAY THIS 3D MISSION
                </button>
                <button
                  type="button"
                  onClick={() => onFastTravel(selectedMission.sectionId, selectedMission.trackKey)}
                  className="font-mono-tech flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded bg-cyan-400/20 px-4 text-xs font-bold text-cyan-200 ring-1 ring-cyan-400/50 hover:bg-cyan-400/35"
                >
                  <Navigation className="h-3.5 w-3.5" /> JUMP TO DISTRICT CARD
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: INSOMNIAC 3D BENGALURU MAP VIEW */}
      {activeTab === "map" && (
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[340px_1fr]">
          {/* Left District Progress Panel */}
          <div className="insomniac-frame insomniac-chamfer flex flex-col justify-between overflow-hidden">
            <div>
              <div className="bg-cyan-400 px-4 py-2.5 font-display text-lg font-extrabold text-slate-950">
                {selectedDistrict.name}
              </div>
              <div className="p-4">
                <p className="font-mono-tech text-xs font-bold text-amber-400 uppercase">
                  District Progress · {selectedDistrict.tag}
                </p>

                <div className="my-4 flex items-center justify-between px-2">
                  {[Crown, Zap, Camera].map((IconComp, idx) => (
                    <div
                      key={idx}
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-400/20 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                    >
                      <IconComp className="h-4 w-4" />
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2 border-t border-cyan-400/25 pt-3">
                  {selectedDistrict.activities.map((a) => (
                    <div key={a.label} className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-300">{a.label}</span>
                      <span className="font-mono-tech text-amber-400">{a.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-cyan-400/25 p-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onFastTravel(selectedDistrict.id, selectedDistrict.trackKey)}
                className="font-mono-tech flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded bg-gradient-to-r from-cyan-400 to-sky-400 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(0,216,255,0.45)]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>FAST TRAVEL + FLY CAMERA</span>
              </button>
              <button
                type="button"
                onClick={onCloseOverlay}
                className="font-mono-tech w-full cursor-pointer rounded border border-white/25 py-2 text-[11px] font-bold text-white/80 hover:bg-white/10"
              >
                [ESC] RETURN TO CITY FLIGHT
              </button>
            </div>
          </div>

          {/* Interactive Bengaluru Holographic Map */}
          <div className="insomniac-frame relative min-h-[440px] overflow-hidden rounded-xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono-tech text-xs font-bold tracking-wider text-cyan-300 uppercase">
                BENGALURU OPEN-WORLD DISTRICT GRID · CLICK ANY PIN
              </span>
              <span className="font-mono-tech rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                100% CITY EXPLORED
              </span>
            </div>

            {/* Holographic Grid Backdrop + Vector City Blocks */}
            <div className="relative h-[380px] w-full overflow-hidden rounded-lg border border-indigo-400/35 bg-[radial-gradient(circle_at_55%_45%,rgba(129,140,248,0.32),rgba(6,13,34,0.95))]">
              <svg viewBox="0 0 800 380" className="absolute inset-0 h-full w-full opacity-55" aria-hidden="true">
                <defs>
                  <pattern id="grid40" width="36" height="36" patternUnits="userSpaceOnUse">
                    <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(0,216,255,0.22)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="800" height="380" fill="url(#grid40)" />
                {/* Stylized Bay & District Polygons */}
                <path d="M120 40 L290 55 L260 190 L95 160 Z" fill="rgba(99,102,241,0.22)" stroke="#38bdf8" strokeWidth="1.5" />
                <path d="M320 65 L580 55 L560 220 L310 195 Z" fill="rgba(139,92,246,0.25)" stroke="#a855f7" strokeWidth="1.5" />
                <path d="M360 215 L670 190 L690 330 L340 315 Z" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" strokeWidth="2" />
                <path d="M150 220 L330 235 L310 340 L125 320 Z" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="1.5" />
                <path d="M140 95 L340 130 L510 92 L450 245 L625 220 L275 275" stroke="#00d8ff" strokeDasharray="6 6" strokeWidth="2" fill="none" />
              </svg>

              {/* District Interactive Hologram Pins */}
              {DISTRICTS.map((d) => {
                const isSel = selectedDistrict.id === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDistrict(d)}
                    style={{ left: d.x, top: d.y }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform ${
                      isSel ? "z-20 scale-115" : "z-10 hover:scale-110"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-lg ${
                        isSel
                          ? "border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_25px_#f59e0b]"
                          : "border-cyan-400 bg-slate-950/85 text-cyan-300"
                      }`}
                    >
                      {d.id === "znow" ? (
                        <Coffee className="h-5 w-5" />
                      ) : d.id === "localkart" ? (
                        <Store className="h-5 w-5" />
                      ) : (
                        <MapPin className="h-5 w-5" />
                      )}
                    </div>
                    <span className="font-mono-tech mt-1 block whitespace-nowrap rounded bg-slate-950/90 px-2 py-0.5 text-[10px] font-bold text-white ring-1 ring-cyan-400/40">
                      {d.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INSOMNIAC CONNECTED SKILL TREE */}
      {activeTab === "skills" && (
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {(["frontend", "shared", "systems"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setSkillBranch(b);
                    setSelectedNodeIdx(0);
                  }}
                  className={`font-mono-tech cursor-pointer rounded border px-4 py-2 text-xs font-extrabold uppercase transition-all ${
                    skillBranch === b
                      ? "border-cyan-300 bg-cyan-400 text-slate-950 shadow-[0_0_16px_#00d8ff]"
                      : "border-white/20 bg-white/5 text-white/80 hover:border-cyan-400/50"
                  }`}
                >
                  {b === "frontend" ? "Clients & Apps" : b === "shared" ? "Cloud & AI" : "Backend & Scale"}
                </button>
              ))}
            </div>
            <span className="font-mono-tech rounded border border-amber-400/60 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
              {branchData.completion}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Connected Circuit Skill Nodes */}
            <div className="insomniac-frame flex flex-col justify-center rounded-xl p-6">
              <div className="grid gap-6 md:grid-cols-3">
                {branchData.nodes.map((node, idx) => {
                  const isSel = selectedNodeIdx === idx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeIdx(idx)}
                      className={`relative flex cursor-pointer flex-col items-center rounded-xl border-2 p-5 text-center transition-all ${
                        isSel
                          ? "border-cyan-300 bg-cyan-400/20 shadow-[0_0_24px_rgba(0,216,255,0.4)] scale-105"
                          : "border-cyan-400/35 bg-slate-950/70 hover:border-cyan-400"
                      }`}
                    >
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-cyan-300/60 bg-cyan-400/15 text-cyan-300">
                        <Cpu className="h-6 w-6" />
                      </div>
                      <span className="font-mono-tech text-[10px] font-bold text-amber-300">{node.tier}</span>
                      <p className="font-display mt-1 text-sm font-extrabold text-white">{node.title}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Detail Card */}
            <div className="insomniac-frame insomniac-chamfer flex flex-col justify-between p-5">
              <div>
                <h3 className="font-display text-lg font-extrabold text-amber-400">· {activeNode.title}</h3>
                <p className="font-mono-tech mt-3 border-b border-cyan-400/30 pb-1 text-[11px] font-bold text-cyan-300">
                  ARCHITECTURAL CAPABILITY
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{activeNode.desc}</p>
                <p className="font-mono-tech mt-4 text-[11px] font-bold text-emerald-300">
                  PRODUCTION PROOF: {activeNode.proof}
                </p>
              </div>
              <div className="mt-6 border border-amber-400/70 bg-amber-400/15 py-2 text-center font-mono-tech text-xs font-extrabold text-amber-300">
                OWNED &amp; BATTLE-TESTED
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INSOMNIAC BOSS ABILITIES & SUIT TECH */}
      {activeTab === "abilities" && (
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[260px_1fr_340px]">
          {/* Left Equipped Selector */}
          <div className="flex flex-col gap-2.5">
            <p className="font-mono-tech text-xs font-extrabold text-amber-400 uppercase">▸ Equipped Superpowers</p>
            {BOSS_ABILITIES.map((ab) => {
              const active = selectedAbility.id === ab.id;
              return (
                <button
                  key={ab.id}
                  type="button"
                  onClick={() => setSelectedAbility(ab)}
                  className={`cursor-pointer border px-4 py-3 text-left transition-all ${
                    active
                      ? "border-cyan-300 bg-cyan-400/20 text-white shadow-[0_0_16px_rgba(0,216,255,0.3)]"
                      : "border-white/15 bg-slate-950/65 text-slate-300 hover:border-cyan-400/45"
                  }`}
                >
                  <span className="font-mono-tech block text-[10px] font-bold text-amber-300">{ab.hotkey}</span>
                  <span className="font-display text-sm font-extrabold">{ab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Center Bioelectric Diamond Hub */}
          <div className="insomniac-frame flex flex-col items-center justify-center rounded-xl p-8">
            <div className="grid grid-cols-2 gap-6 rotate-45">
              {BOSS_ABILITIES.map((ab) => {
                const active = selectedAbility.id === ab.id;
                const IconComp =
                  ab.id === "znow-engine"
                    ? Coffee
                    : ab.id === "localkart-grid"
                      ? Store
                      : ab.id === "trapigo-redis"
                        ? Zap
                        : Cpu;
                return (
                  <button
                    key={ab.id}
                    type="button"
                    onClick={() => setSelectedAbility(ab)}
                    className={`flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border-4 transition-all -rotate-45 ${
                      active
                        ? "scale-110 border-amber-300 bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_0_32px_#f59e0b]"
                        : "border-cyan-400/50 bg-slate-950/80 text-cyan-300 hover:border-cyan-300"
                    }`}
                  >
                    <IconComp className="h-7 w-7" />
                  </button>
                );
              })}
            </div>
            <p className="font-mono-tech mt-8 text-xs font-bold text-cyan-300">
              CLICK ANY ABILITY MEDALLION TO INSPECT &amp; LAUNCH · [Q]/[E] SWITCH TAB · [ESC] FLIGHT
            </p>
          </div>

          {/* Right Ability Preview Box */}
          <div className="insomniac-frame insomniac-chamfer flex flex-col justify-between p-5">
            <div>
              <h3 className="font-display text-xl font-extrabold text-amber-400">· {selectedAbility.name}</h3>
              <p className="font-mono-tech mt-1 text-xs font-bold text-cyan-300">{selectedAbility.metric}</p>
              <div className="my-4 border-b border-cyan-400/25 pb-2">
                <p className="text-sm leading-relaxed text-slate-200">{selectedAbility.desc}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Verified in production monorepos &amp; live deployments</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onPlayVoice(selectedAbility.track)}
                className="font-mono-tech flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded bg-cyan-400/20 text-xs font-bold text-cyan-300 ring-1 ring-cyan-400/50 hover:bg-cyan-400/30"
              >
                <Mic className="h-3.5 w-3.5" /> HEAR AI BREAKDOWN
              </button>
              <a
                href={selectedAbility.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex min-h-10 items-center justify-center gap-2 rounded bg-amber-400 text-xs font-extrabold text-slate-950 shadow"
              >
                <span>{selectedAbility.cta}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
