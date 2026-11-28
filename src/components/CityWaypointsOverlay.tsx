"use client";

import { Coffee, Compass, Crosshair, Crown, MapPin, Navigation, Store, Wind, Zap } from "lucide-react";
import type { ProjectedWaypoint } from "./SpatialLiquidScene";
import type { VoiceTrackKey } from "@/data/portfolioData";

interface CityWaypointsOverlayProps {
  freeRoam: boolean;
  campaignActive?: boolean;
  activeMissionCodename?: string;
  speedKmh: number;
  waypoints: ProjectedWaypoint[];
  onLandAtDistrict: (sectionId: string, trackKey: VoiceTrackKey) => void;
  onFirePulse?: () => void;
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
  speedKmh,
  waypoints,
  onLandAtDistrict,
  onFirePulse,
  onExitFreeRoam,
}: CityWaypointsOverlayProps) {
  if (!freeRoam) return null;

  const highSpeed = speedKmh > 130;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Subtle Web-Wings Speedlines at High Velocity */}
      {highSpeed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 54%, rgba(0, 216, 255, 0.14) 88%, rgba(255, 255, 255, 0.22) 100%)",
          }}
        />
      )}

      {/* Projected 3D Rooftop District Waypoints & Live Campaign Combat Targets */}
      {waypoints
        .filter((w) => w.visible)
        .map((wp) => {
          const st = COLOR_STYLES[wp.color];
          const isTarget = Boolean(campaignActive && wp.isMissionTarget);
          return (
            <button
              key={wp.id}
              type="button"
              data-hud-interactive="true"
              onClick={() => {
                if (isTarget) {
                  onFirePulse?.();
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
                    isTarget ? "animate-pulse border-rose-400 text-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.8)]" : `${st.border} ${st.glow}`
                  }`}
                >
                  {isTarget ? (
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

                <div className="insomniac-frame rounded px-2.5 py-1 text-center shadow-xl">
                  <div className="font-mono-tech flex items-center justify-center gap-1.5 text-[10px] font-extrabold text-white">
                    <span>{wp.title}</span>
                    <span className={`rounded px-1 text-[9px] font-black ${isTarget ? "bg-rose-500 text-white" : st.badge}`}>
                      {wp.distMeters}m
                    </span>
                  </div>
                  <p className="font-mono-tech text-[9px] font-semibold text-cyan-300 opacity-0 transition-opacity group-hover:opacity-100">
                    {isTarget ? "CLICK OR [F] FIRE PULSE" : "CLICK TO ENTER MISSION"}
                  </p>
                </div>
              </div>
            </button>
          );
        })}

      {/* Spider-Man 2 Center Reticle */}
      <div
        aria-hidden="true"
        className={`absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border shadow-[0_0_16px_rgba(0,216,255,0.3)] ${
          campaignActive ? "border-amber-400/75" : "border-white/35"
        }`}
      >
        <span
          className={`absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${
            campaignActive ? "bg-rose-400" : "bg-cyan-300"
          }`}
        />
      </div>

      {/* Bottom-Left Flight Controls Guide (Exact SM2 Context Keybinds style) */}
      <div
        data-hud-interactive="true"
        className="pointer-events-auto fixed bottom-24 left-3 z-30 flex max-w-[235px] flex-col gap-1.5 sm:bottom-28 sm:left-4 sm:max-w-[265px]"
      >
        <div className="insomniac-frame insomniac-chamfer px-3.5 py-2.5 text-[11px] text-white">
          <div className="font-mono-tech mb-1 flex items-center gap-2 text-[10px] font-extrabold text-amber-300">
            <Wind className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {campaignActive ? activeMissionCodename || "CAMPAIGN GLIDE" : "FREE-ROAM GLIDE ACTIVE"}
            </span>
          </div>
          <div className="font-mono-tech grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-slate-200">
            <span><kbd className="rounded bg-white/15 px-1">W A S D</kbd> Fly/Steer</span>
            <span><kbd className="rounded bg-white/15 px-1">SHIFT</kbd> Boost</span>
            <span><kbd className="rounded bg-white/15 px-1">SPACE/C</kbd> Alt Up/Dn</span>
            <span>
              <kbd className="rounded bg-white/15 px-1">{campaignActive ? "F / CLICK" : "DRAG"}</kbd>{" "}
              {campaignActive ? "Web-Pulse" : "Look"}
            </span>
          </div>
          {campaignActive && onFirePulse && (
            <button
              type="button"
              id="hud-fire-pulse-btn"
              onClick={onFirePulse}
              className="font-mono-tech mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 py-1.5 text-[10px] font-black text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.02]"
            >
              <Zap className="h-3.5 w-3.5 fill-current" /> [F] FIRE WEB-PULSE
            </button>
          )}
          <button
            type="button"
            onClick={onExitFreeRoam}
            className="font-mono-tech mt-1.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-cyan-400 py-1 text-[10px] font-black text-slate-950"
          >
            <Navigation className="h-3 w-3" /> [V] RETURN TO STORY MODE
          </button>
        </div>
      </div>
    </div>
  );
}
