"use client";

import { Coffee, Compass, Crosshair, Crown, Flame, MapPin, Navigation, ShieldAlert, Store, Wind, Zap } from "lucide-react";
import type { CombatPopup, ProjectedWaypoint } from "./SpatialLiquidScene";
import type { VoiceTrackKey } from "@/data/portfolioData";

interface CityWaypointsOverlayProps {
  freeRoam: boolean;
  campaignActive?: boolean;
  activeMissionCodename?: string;
  swinging?: boolean;
  parryWindowActive?: boolean;
  symbioteMode?: boolean;
  focusPct?: number;
  speedKmh: number;
  waypoints: ProjectedWaypoint[];
  combatPopups?: CombatPopup[];
  combatFlash?: "none" | "damage" | "parry" | "finisher" | "symbiote";
  onLandAtDistrict: (sectionId: string, trackKey: VoiceTrackKey) => void;
  onFirePulse?: () => void;
  onParry?: () => void;
  onFinisher?: () => void;
  onToggleSymbiote?: () => void;
  onSwingStart?: () => void;
  onSwingEnd?: () => void;
  onExitFreeRoam: () => void;
}

const COLOR_STYLES: Record<
  ProjectedWaypoint["color"],
  { border: string; badge: string; glow: string }
> = {
  cyan: {
    border: "border-cyan-400 text-cyan-300",
    badge: "bg-cyan-400 text-slate-950",
    glow: "shadow-[0_0_24px_rgba(0,216,255,0.55)]",
  },
  indigo: {
    border: "border-indigo-400 text-indigo-300",
    badge: "bg-indigo-400 text-slate-950",
    glow: "shadow-[0_0_24px_rgba(129,140,248,0.55)]",
  },
  amber: {
    border: "border-amber-400 text-amber-300",
    badge: "bg-amber-400 text-slate-950",
    glow: "shadow-[0_0_26px_rgba(245,158,11,0.65)]",
  },
  emerald: {
    border: "border-emerald-400 text-emerald-300",
    badge: "bg-emerald-400 text-slate-950",
    glow: "shadow-[0_0_24px_rgba(16,185,129,0.6)]",
  },
};

export function CityWaypointsOverlay({
  freeRoam,
  campaignActive = false,
  activeMissionCodename,
  swinging = false,
  parryWindowActive = false,
  symbioteMode = false,
  focusPct = 25,
  speedKmh,
  waypoints,
  combatPopups = [],
  combatFlash = "none",
  onLandAtDistrict,
  onFirePulse,
  onParry,
  onFinisher,
  onToggleSymbiote,
  onSwingStart,
  onSwingEnd,
  onExitFreeRoam,
}: CityWaypointsOverlayProps) {
  if (!freeRoam) return null;

  const highSpeed = speedKmh > 125 || swinging;
  const finisherReady = focusPct >= 50;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* AAA High-Speed Slipstream & Hit-Stop Combat Adrenaline Vignette */}
      {(highSpeed || combatFlash !== "none") && (
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-200"
          style={{
            background:
              combatFlash === "damage"
                ? "radial-gradient(ellipse at center, transparent 48%, rgba(244, 63, 94, 0.34) 88%, rgba(225, 29, 72, 0.55) 100%)"
                : combatFlash === "parry"
                  ? "radial-gradient(ellipse at center, transparent 52%, rgba(16, 185, 129, 0.28) 88%, rgba(56, 189, 248, 0.42) 100%)"
                  : combatFlash === "finisher"
                    ? "radial-gradient(ellipse at center, transparent 48%, rgba(245, 158, 11, 0.32) 86%, rgba(251, 191, 36, 0.52) 100%)"
                    : combatFlash === "symbiote"
                      ? "radial-gradient(ellipse at center, transparent 52%, rgba(168, 85, 247, 0.25) 88%, rgba(192, 132, 252, 0.38) 100%)"
                      : swinging
                        ? "radial-gradient(ellipse at center, transparent 52%, rgba(56, 189, 248, 0.16) 86%, rgba(255, 255, 255, 0.25) 100%)"
                        : "radial-gradient(ellipse at center, transparent 56%, rgba(0, 216, 255, 0.12) 90%)",
          }}
        />
      )}

      {/* Projected 3D AAA Combat Damage & Parry Counter Popups */}
      {combatPopups.map((cp) => (
        <div
          key={cp.id}
          aria-hidden="true"
          style={{
            left: `${cp.xPct.toFixed(1)}%`,
            top: `${cp.yPct.toFixed(1)}%`,
            opacity: cp.alpha,
          }}
          className={`font-mono-tech pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 rounded border px-2 py-0.5 text-[11px] font-black tracking-wider uppercase shadow-lg backdrop-blur-sm ${
            cp.tone === "gold"
              ? "border-amber-300 bg-amber-950/90 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.75)]"
              : cp.tone === "emerald"
                ? "border-emerald-300 bg-emerald-950/90 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.75)]"
                : cp.tone === "purple"
                  ? "border-purple-300 bg-purple-950/90 text-purple-200 shadow-[0_0_20px_rgba(168,85,247,0.75)]"
                  : cp.tone === "rose"
                    ? "border-rose-300 bg-rose-950/90 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.75)]"
                    : "border-cyan-300 bg-slate-950/90 text-cyan-200 shadow-[0_0_16px_rgba(0,216,255,0.6)]"
          }`}
        >
          {cp.text}
        </div>
      ))}

      {/* Projected 3D Rooftop District Pins & Live Villain Combat Lock-Ons */}
      {waypoints
        .filter((w) => w.visible)
        .map((wp) => {
          const st = COLOR_STYLES[wp.color];
          const isTarget = Boolean(campaignActive && wp.isMissionTarget);
          const parrying = Boolean(wp.isParrying);
          return (
            <button
              key={wp.id}
              type="button"
              data-hud-interactive="true"
              onClick={() => {
                if (isTarget) {
                  if (parrying) onParry?.();
                  else onFirePulse?.();
                } else {
                  onLandAtDistrict(wp.sectionId, wp.trackKey);
                }
              }}
              style={{ left: `${wp.xPct.toFixed(1)}%`, top: `${wp.yPct.toFixed(1)}%` }}
              className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110"
            >
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border-2 bg-slate-950/85 backdrop-blur-md ${
                    parrying
                      ? "animate-ping border-amber-300 text-amber-300 shadow-[0_0_28px_#f43f5e]"
                      : isTarget
                        ? "animate-pulse border-rose-400 text-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.85)]"
                        : `${st.border} ${st.glow}`
                  }`}
                >
                  {parrying ? (
                    <ShieldAlert className="h-5 w-5 text-rose-400" />
                  ) : isTarget ? (
                    <Crosshair className="h-5 w-5" />
                  ) : wp.sectionId === "znow" ? (
                    <Coffee className="h-4 w-4" />
                  ) : wp.sectionId === "localkart" ? (
                    <Store className="h-4 w-4" />
                  ) : wp.sectionId === "world-1" ? (
                    <Compass className="h-4 w-4" />
                  ) : wp.sectionId === "world-2" ? (
                    <Crown className="h-4 w-4" />
                  ) : (
                    <MapPin className="h-4 w-4" />
                  )}
                </div>

                <div
                  className={`insomniac-frame rounded px-2.5 py-1 text-center shadow-xl ${
                    parrying ? "!border-rose-400 bg-rose-950/90" : ""
                  }`}
                >
                  <div className="font-mono-tech flex items-center justify-center gap-1.5 text-[10px] font-extrabold text-white">
                    <span>{wp.title}</span>
                    <span
                      className={`rounded px-1 text-[9px] font-black ${
                        parrying || isTarget ? "bg-rose-500 text-white" : st.badge
                      }`}
                    >
                      {wp.distMeters}m
                    </span>
                  </div>
                  <p className="font-mono-tech text-[9px] font-semibold text-cyan-300 opacity-0 transition-opacity group-hover:opacity-100">
                    {parrying ? "CLICK OR [R] PARRY!" : isTarget ? "CLICK OR [F] ZIP-STRIKE" : "CLICK TO ENTER DISTRICT"}
                  </p>
                </div>
              </div>
            </button>
          );
        })}

      {/* Spider-Sense Parry Alert Banner */}
      {campaignActive && parryWindowActive && (
        <div className="pointer-events-auto fixed left-1/2 top-44 z-30 -translate-x-1/2">
          <button
            type="button"
            id="hud-parry-alert-btn"
            onClick={onParry}
            className="font-mono-tech flex animate-bounce cursor-pointer items-center gap-2 rounded-full border-2 border-amber-300 bg-rose-600/95 px-4 py-1.5 text-xs font-black tracking-wider text-white shadow-[0_0_32px_#f43f5e]"
          >
            <ShieldAlert className="h-4 w-4 text-amber-300" /> [R] PARRY COUNTER NOW!
          </button>
        </div>
      )}

      {/* AAA Targeting Reticle */}
      <div
        aria-hidden="true"
        className={`absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border shadow-[0_0_16px_rgba(0,216,255,0.3)] ${
          parryWindowActive
            ? "border-rose-400 scale-110"
            : swinging
              ? "border-cyan-300 scale-110"
              : campaignActive
                ? "border-amber-400/75"
                : "border-white/35"
        }`}
      >
        <span
          className={`absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${
            campaignActive ? "bg-rose-400" : "bg-cyan-300"
          }`}
        />
      </div>

      {/* Bottom-Left AAA Web-Swing + Combat Deck */}
      <div
        data-hud-interactive="true"
        className="pointer-events-auto fixed bottom-24 left-3 z-30 flex max-w-[265px] flex-col gap-1.5 sm:bottom-28 sm:left-4 sm:max-w-[290px]"
      >
        <div className="insomniac-frame insomniac-chamfer px-3.5 py-2.5 text-[11px] text-white">
          <div className="font-mono-tech mb-1.5 flex items-center justify-between gap-2 text-[10px] font-extrabold text-amber-300">
            <span className="flex items-center gap-1.5 truncate">
              <Wind className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span className="truncate">
                {campaignActive ? activeMissionCodename || "SPIDER COMBAT" : "WEB-SWING ROAM"}
              </span>
            </span>
            {swinging && (
              <span className="rounded bg-cyan-400 px-1.5 py-0.5 text-[9px] font-black text-slate-950">
                SWINGING
              </span>
            )}
          </div>

          <div className="font-mono-tech grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-slate-200">
            <span><kbd className="rounded bg-white/15 px-1">W A S D</kbd> Move / Carve</span>
            <span><kbd className="rounded bg-white/15 px-1">J / RMB</kbd> Web-Swing</span>
            <span><kbd className="rounded bg-white/15 px-1">F / CLICK</kbd> Zip-Strike</span>
            <span><kbd className="rounded bg-white/15 px-1">R / X</kbd> Parry / Finish</span>
          </div>

          {/* Interactive Holdable Web-Swing & Combat Action Buttons */}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              id="hud-swing-btn"
              onPointerDown={onSwingStart}
              onPointerUp={onSwingEnd}
              onPointerLeave={onSwingEnd}
              className={`font-mono-tech flex cursor-pointer items-center justify-center gap-1 rounded py-1.5 text-[10px] font-black transition-all ${
                swinging
                  ? "bg-cyan-300 text-slate-950 shadow-[0_0_16px_#38bdf8]"
                  : "border border-cyan-400/60 bg-cyan-400/20 text-cyan-200 hover:bg-cyan-400/35"
              }`}
            >
              <Wind className="h-3 w-3" /> HOLD [J] SWING
            </button>

            {campaignActive ? (
              <button
                type="button"
                id="hud-fire-pulse-btn"
                onClick={onFirePulse}
                className="font-mono-tech flex cursor-pointer items-center justify-center gap-1 rounded bg-gradient-to-r from-amber-400 to-rose-500 py-1.5 text-[10px] font-black text-slate-950 shadow-[0_0_16px_rgba(245,158,11,0.45)]"
              >
                <Zap className="h-3 w-3 fill-current" /> [F] STRIKE
              </button>
            ) : (
              <button
                type="button"
                onClick={onExitFreeRoam}
                className="font-mono-tech flex cursor-pointer items-center justify-center gap-1 rounded bg-cyan-400 py-1.5 text-[10px] font-black text-slate-950"
              >
                <Navigation className="h-3 w-3" /> [V] STORY
              </button>
            )}
          </div>

          {campaignActive && (
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                id="hud-parry-btn"
                onClick={onParry}
                className={`font-mono-tech flex cursor-pointer items-center justify-center gap-1 rounded py-1 text-[10px] font-black transition-all ${
                  parryWindowActive
                    ? "animate-pulse bg-rose-500 text-white shadow-[0_0_18px_#f43f5e]"
                    : "border border-white/25 bg-white/10 text-slate-200 hover:bg-white/20"
                }`}
              >
                <ShieldAlert className="h-3 w-3" /> [R] PARRY
              </button>

              <button
                type="button"
                id="hud-finisher-btn"
                onClick={onFinisher}
                className={`font-mono-tech flex cursor-pointer items-center justify-center gap-1 rounded py-1 text-[10px] font-black transition-all ${
                  finisherReady
                    ? "bg-gradient-to-r from-yellow-300 to-amber-500 text-slate-950 shadow-[0_0_16px_#fbbf24]"
                    : "border border-amber-400/35 bg-amber-400/10 text-amber-200/80"
                }`}
              >
                <Flame className="h-3 w-3" /> [X] FINISH
              </button>
            </div>
          )}

          {campaignActive && (
            <div className="mt-1.5 flex flex-col gap-1.5">
              {onToggleSymbiote && (
                <button
                  type="button"
                  id="hud-symbiote-btn"
                  onClick={onToggleSymbiote}
                  className={`font-mono-tech flex w-full cursor-pointer items-center justify-center gap-1.5 rounded py-1 text-[10px] font-black transition-all ${
                    symbioteMode
                      ? "border border-purple-300 bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white shadow-[0_0_20px_#a855f7]"
                      : "border border-purple-400/50 bg-purple-950/60 text-purple-200 hover:bg-purple-800/60"
                  }`}
                >
                  <span>[B] {symbioteMode ? "SYMBIOTE SUIT ACTIVE (2X)" : "ACTIVATE SYMBIOTE SUIT"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onExitFreeRoam}
                className="font-mono-tech flex w-full cursor-pointer items-center justify-center gap-1.5 rounded border border-cyan-400/50 bg-cyan-400/15 py-1 text-[10px] font-bold text-cyan-200 hover:bg-cyan-400/30"
              >
                <Navigation className="h-3 w-3" /> [V] RETURN TO STORY MODE
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
