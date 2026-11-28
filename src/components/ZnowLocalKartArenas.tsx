"use client";

import { useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Coffee,
  ExternalLink,
  FileText,
  GitBranch,
  Layers,
  Lock,
  MapPin,
  ShoppingBag,
  Skull,
  Store,
  Zap,
} from "lucide-react";
import {
  LOCALKART_HIGHLIGHTS,
  LOCALKART_PORTALS,
  ZNOW_BREAKTHROUGHS,
  ZNOW_SCREENS,
  ZNOW_SUBSYSTEMS,
  type VoiceTrackKey,
} from "@/data/portfolioData";
import { LiquidGlass } from "./LiquidGlass";
import { VoicePillButton } from "./VoicePillButton";

interface BossArenasProps {
  playingTrackKey: VoiceTrackKey | null;
  isSpeaking: boolean;
  onToggleVoice: (key: VoiceTrackKey) => void;
  unlockedIds: Set<string>;
}

export function ZnowLocalKartArenas({
  playingTrackKey,
  isSpeaking,
  onToggleVoice,
  unlockedIds,
}: BossArenasProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const slideCarousel = (dx: number) => {
    carouselRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  };

  const znowUnlocked = unlockedIds.has("znow");
  const lkUnlocked = unlockedIds.has("localkart");

  return (
    <div className="flex flex-col gap-12">
      {/* BOSS 01: ZNOW */}
      <div
        id="znow"
        data-checkpoint="true"
        data-category="bosses"
        data-xp="500"
        data-quest-title="BOSS STAGE 01: ZNOW — 10-Min Coffee Q-Commerce (+500 XP)!"
        className="relative"
      >
        <LiquidGlass className="overflow-hidden rounded-[30px] !border-amber-400/55">
          {/* Boss Header Strip */}
          <div className="font-mono-tech flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/10 px-6 py-3 text-xs font-extrabold text-amber-700 dark:text-amber-300">
            <span className="flex items-center gap-2">
              <Skull className="h-4 w-4" />
              BOSS STAGE 01 · LVL 99 · +500 XP
            </span>
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px]">
              {znowUnlocked ? "DEFEATED ✓" : "ACTIVE BOSS"}
            </span>
          </div>

          <div className="p-5 sm:p-8 flex flex-col gap-7">
            {/* Hero Visual Banner */}
            <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white shadow-md dark:border-white/15">
              <img
                src="/assets/znow-hero-banner.png"
                alt="Znow 10-Minute Specialty Coffee Platform"
                className="max-h-80 w-full object-cover object-top"
              />
              <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                  PILOT READY · KORAMANGALA, BENGALURU
                </span>
                <span className="font-mono-tech rounded-full bg-amber-500 px-3 py-1 text-[11px] font-extrabold text-slate-950 shadow">
                  FLAGSHIP · 10-MIN Q-COMMERCE
                </span>
              </div>
            </div>

            {/* Title & Voice Row */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-5 dark:border-white/10">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
                  <Coffee className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-3xl font-extrabold text-[var(--text-main)]">Znow</h3>
                    <span className="font-mono-tech inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Zap className="h-3 w-3" /> &lt;10 MINS
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-muted)]">
                    India&apos;s Fastest Specialty Coffee Quick-Commerce &amp; Cloud Cafe Grid
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="apple-glass-inset font-mono-tech inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <MapPin className="h-3.5 w-3.5" /> Koramangala Hub · Pre-Seed Active
                </span>
                <VoicePillButton
                  trackKey="05-world3-znow"
                  label="Hear Znow Story"
                  playingTrackKey={playingTrackKey}
                  isSpeaking={isSpeaking}
                  onToggle={onToggleVoice}
                />
              </div>
            </div>

            {/* Enemy vs Solution */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="apple-glass-inset rounded-2xl border-rose-500/30 p-5">
                <span className="font-mono-tech mb-2 inline-block rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                  THE ENEMY · LEGACY APPS
                </span>
                <h4 className="mb-1.5 font-bold text-[var(--text-main)]">
                  The 40-Minute Delivery Trap &amp; Capex Burn
                </h4>
                <p className="text-sm text-[var(--text-muted)]">
                  Traditional food apps take <strong>35–45 minutes</strong>, collapsing espresso crema, while centralized
                  dark stores burn <strong>~₹40L+ capex</strong> per pod.
                </p>
              </div>
              <div className="apple-glass-inset rounded-2xl border-amber-500/35 p-5">
                <span className="font-mono-tech mb-2 inline-block rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  SPECIAL MOVE · DUAL-MODE ENGINE
                </span>
                <h4 className="mb-1.5 font-bold text-[var(--text-main)]">
                  Decentralized &lt;10-Min Coffee Grid
                </h4>
                <p className="text-sm text-[var(--text-muted)]">
                  Solo-architected a 4-app monorepo combining 150–250 sq.ft pods with 4x4 ft asset-light host cafe
                  counters within <strong>1.5–3km</strong>.
                </p>
              </div>
            </div>

            {/* Live Mobile Carousel */}
            <div className="apple-glass-inset rounded-2xl p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-lg font-bold text-[var(--text-main)]">
                    Production Mobile &amp; Fleet Visuals
                  </h4>
                  <p className="text-xs text-[var(--text-muted)]">
                    Live screens from the React Native 0.86 &amp; Expo SDK 52 build
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => slideCarousel(-260)}
                    aria-label="Scroll phones left"
                    className="apple-glass-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => slideCarousel(260)}
                    aria-label="Scroll phones right"
                    className="apple-glass-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={carouselRef}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
              >
                {ZNOW_SCREENS.map((screen) => (
                  <div key={screen.tag} className="w-52 shrink-0 snap-start">
                    <div className="relative h-96 overflow-hidden rounded-[30px] border-4 border-slate-900 bg-slate-950 p-1.5 shadow-xl">
                      <div className="mx-auto mb-1 h-2.5 w-14 rounded-full bg-slate-800" />
                      <img
                        src={screen.src}
                        alt={screen.name}
                        loading="lazy"
                        className="h-[calc(100%-14px)] w-full rounded-[22px] object-cover object-top"
                      />
                    </div>
                    <div className="apple-glass-pill mt-2.5 rounded-xl p-2.5">
                      <span className="font-mono-tech text-[10px] font-bold text-amber-600 dark:text-amber-300">
                        {screen.tag}
                      </span>
                      <p className="text-xs font-bold text-[var(--text-main)]">{screen.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{screen.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6 Architectural Breakthroughs */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {ZNOW_BREAKTHROUGHS.map((item) => (
                <div key={item.title} className="apple-glass-inset rounded-2xl p-4">
                  <span className="font-mono-tech mb-2 inline-block rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    {item.badge}
                  </span>
                  <h5 className="mb-1 text-sm font-bold text-[var(--text-main)]">{item.title}</h5>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* 4 Party Monorepo Units */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ZNOW_SUBSYSTEMS.map((unit) =>
                unit.active && unit.url ? (
                  <a
                    key={unit.title}
                    href={unit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="apple-glass-inset flex flex-col justify-between rounded-2xl !border-amber-500/45 p-4 transition-transform hover:-translate-y-1"
                  >
                    <div>
                      <span className="font-mono-tech mb-1.5 inline-block text-[10px] font-bold text-amber-600 dark:text-amber-300">
                        {unit.role}
                      </span>
                      <h5 className="mb-1 text-sm font-bold text-[var(--text-main)]">{unit.title}</h5>
                      <p className="text-xs text-[var(--text-muted)]">{unit.desc}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                      {unit.cta} <ExternalLink className="h-3 w-3" />
                    </span>
                  </a>
                ) : (
                  <div
                    key={unit.title}
                    className="apple-glass-inset flex flex-col justify-between rounded-2xl p-4 opacity-90"
                  >
                    <div>
                      <span className="font-mono-tech mb-1.5 inline-block text-[10px] font-bold text-[var(--text-muted)]">
                        {unit.role}
                      </span>
                      <h5 className="mb-1 text-sm font-bold text-[var(--text-main)]">{unit.title}</h5>
                      <p className="text-xs text-[var(--text-muted)]">{unit.desc}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-subtle)]">
                      <Lock className="h-3 w-3" /> {unit.cta}
                    </span>
                  </div>
                )
              )}
            </div>

            {/* Znow Action Links */}
            <div className="flex flex-wrap gap-3">
              <a
                href="https://znow-9b00d.web.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-5 text-xs font-extrabold text-slate-950 shadow-md transition-transform hover:-translate-y-0.5"
              >
                <Coffee className="h-3.5 w-3.5" /> Launch Customer App (znow.in)
              </a>
              <a
                href="https://github.com/raushandubey/Znow-website-"
                target="_blank"
                rel="noopener noreferrer"
                className="apple-glass-pill inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-[var(--text-main)]"
              >
                <GitBranch className="h-3.5 w-3.5" /> Monorepo Codebase
              </a>
              <a
                href="/assets/Znow_CloudCafe_DualMode_Strategy_Plan.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="apple-glass-pill inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-[var(--text-main)]"
              >
                <FileText className="h-3.5 w-3.5 text-amber-500" /> Strategy Plan (PDF)
              </a>
            </div>
          </div>
        </LiquidGlass>
      </div>

      {/* BOSS 02: LOCALKART */}
      <div
        id="localkart"
        data-checkpoint="true"
        data-category="bosses"
        data-xp="500"
        data-quest-title="BOSS STAGE 02: LOCALKART — 15M+ Kirana Grid (+500 XP)!"
        className="flex flex-col gap-6"
      >
        {/* Founder Thesis Card */}
        <LiquidGlass className="rounded-[28px] !border-emerald-400/50 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono-tech mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <Layers className="h-3.5 w-3.5" /> FOUNDER THESIS · ZERO-CAPEX COMMERCE
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
                Why Asset-Light Quick Commerce Beats Dark Stores
              </h3>
              <p className="mt-1 max-w-3xl text-sm text-[var(--text-muted)]">
                Zepto and Blinkit burn ₹40L+ per dark store and charge 15–25% commissions. India&apos;s 15 Million+
                kiranas already own the shelf, real estate, and customer trust.
              </p>
            </div>
            <VoicePillButton
              trackKey="06-world3-localkart-gate"
              label="Hear LocalKart Story"
              playingTrackKey={playingTrackKey}
              isSpeaking={isSpeaking}
              onToggle={onToggleVoice}
            />
          </div>

          <div className="grid gap-3.5 md:grid-cols-3">
            <div className="apple-glass-inset rounded-2xl p-4">
              <h4 className="mb-1 text-sm font-bold text-[var(--text-main)]">Zero Dark Store Capex</h4>
              <p className="text-xs text-[var(--text-muted)]">
                Neighborhood kiranas become instant 15-min fulfillment nodes with ₹0 lease burn.
              </p>
            </div>
            <div className="apple-glass-inset rounded-2xl p-4">
              <h4 className="mb-1 text-sm font-bold text-[var(--text-main)]">100% Margin Retention</h4>
              <p className="text-xs text-[var(--text-muted)]">
                Flat ₹299/mo micro-SaaS replaces predatory commissions so merchants retain 100% profit.
              </p>
            </div>
            <div className="apple-glass-inset rounded-2xl p-4">
              <h4 className="mb-1 text-sm font-bold text-[var(--text-main)]">&lt;150ms Telemetry Sync</h4>
              <p className="text-xs text-[var(--text-muted)]">
                4-app Flutter 3.x monorepo with Firestore streams, USAGE_ALARM sirens &amp; zero-SMS auth.
              </p>
            </div>
          </div>
        </LiquidGlass>

        {/* Main LocalKart Flagship Card */}
        <LiquidGlass className="overflow-hidden rounded-[30px] !border-emerald-400/55">
          <div className="font-mono-tech flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 bg-emerald-500/10 px-6 py-3 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            <span className="flex items-center gap-2">
              <Store className="h-4 w-4" />
              BOSS STAGE 02 · ASSET-LIGHT KIRANA GRID · +500 XP
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px]">
              {lkUnlocked ? "DEFEATED ✓" : "ACTIVE BOSS"}
            </span>
          </div>

          <div className="p-5 sm:p-8 flex flex-col gap-6">
            <div className="relative overflow-hidden rounded-2xl border border-white/60 dark:border-white/15">
              <img
                src="/assets/project-1.png"
                alt="LocalKart Quick Commerce Grid"
                loading="lazy"
                className="max-h-72 w-full object-cover"
              />
              <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-md">
                  PILOT READY · BENGALURU
                </span>
                <span className="font-mono-tech rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-extrabold text-slate-950">
                  FLAGSHIP VENTURE · PRE-SEED
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4 dark:border-white/10">
              <div>
                <h3 className="font-display text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  LocalKart
                </h3>
                <p className="text-sm text-[var(--text-muted)]">
                  4-App Flutter Monorepo Empowering 15M+ Indian Kirana Stores
                </p>
              </div>
              <span className="font-mono-tech rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                0% Commission · ₹299/mo SaaS
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {LOCALKART_HIGHLIGHTS.map((h) => (
                <div key={h.label} className="apple-glass-inset rounded-2xl p-3.5 text-xs text-[var(--text-muted)]">
                  <strong className="text-[var(--text-main)]">{h.label}:</strong> {h.desc}
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {LOCALKART_PORTALS.map((portal) => (
                <a
                  key={portal.title}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-glass-inset flex flex-col justify-between rounded-2xl !border-emerald-500/35 p-4 transition-transform hover:-translate-y-1"
                >
                  <div>
                    <span className="font-mono-tech mb-1 inline-block text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      {portal.role}
                    </span>
                    <h5 className="mb-1 text-sm font-bold text-[var(--text-main)]">{portal.title}</h5>
                    <p className="text-xs text-[var(--text-muted)]">{portal.desc}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Launch Live App <ExternalLink className="h-3 w-3" />
                  </span>
                </a>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://message-23b1d-a8e7b.web.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-5 text-xs font-extrabold text-slate-950 shadow-md transition-transform hover:-translate-y-0.5"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Customer Web App
              </a>
              <a
                href="/assets/LocalKart_Pitch_Deck.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="apple-glass-pill inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-emerald-700 dark:text-emerald-300"
              >
                <FileText className="h-3.5 w-3.5" /> Pitch Deck (PDF)
              </a>
              <a
                href="https://github.com/raushandubey/localkart-monorepo"
                target="_blank"
                rel="noopener noreferrer"
                className="apple-glass-pill inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-[var(--text-main)]"
              >
                <GitBranch className="h-3.5 w-3.5" /> Monorepo Codebase
              </a>
            </div>
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
}
