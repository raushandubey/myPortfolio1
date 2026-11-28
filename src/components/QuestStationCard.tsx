"use client";

import { ExternalLink, ScrollText } from "lucide-react";
import type { QuestCardItem } from "@/data/portfolioData";
import { LiquidGlass } from "./LiquidGlass";

interface QuestStationCardProps {
  item: QuestCardItem;
  unlocked: boolean;
  hidden: boolean;
  onInspect: (id: string) => void;
}

export function QuestStationCard({
  item,
  unlocked,
  hidden,
  onInspect,
}: QuestStationCardProps) {
  if (hidden) return null;

  const isGuild = item.category === "guilds";

  return (
    <div
      id={item.id}
      data-checkpoint="true"
      data-side={item.side}
      data-category={item.category}
      data-xp={item.xp}
      data-quest-title={item.questTitle}
      className={`relative w-full lg:w-[44%] ${
        item.side === "left" ? "lg:mr-auto" : "lg:ml-auto"
      }`}
    >
      {/* Highway Edge Beacon aligned directly with road anchor */}
      <span
        data-beacon="true"
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all -left-10 ${
          item.side === "left" ? "lg:left-[calc(100%+4px)]" : "lg:-left-9"
        } ${
          unlocked
            ? "scale-110 border-transparent bg-[var(--world-accent)] text-white shadow-[0_0_20px_rgba(var(--world-accent-rgb),0.55)]"
            : "apple-glass-pill text-[var(--text-subtle)]"
        }`}
      >
        {unlocked ? "✓" : "•"}
      </span>
      <LiquidGlass
        tilt3D
        className={`rounded-[26px] p-5 ${
          unlocked ? "!border-[rgba(var(--world-accent-rgb),0.55)]" : ""
        } ${isGuild ? "!border-indigo-400/45" : ""}`}
      >
        {/* Card Header Badge */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`font-mono-tech rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
              isGuild
                ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                : "bg-[rgba(var(--world-accent-rgb),0.15)] text-[var(--world-accent)]"
            }`}
          >
            {item.badge}
          </span>
          <span
            className={`font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              unlocked
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-black/5 text-[var(--text-subtle)] dark:bg-white/10"
            }`}
          >
            {unlocked ? "UNLOCKED ✓" : "QUEST"}
          </span>
        </div>

        {/* Media Screenshot */}
        {item.image && (
          <div className="mb-3.5 overflow-hidden rounded-2xl border border-white/55 bg-slate-900/10 dark:border-white/10">
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="h-44 w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        )}

        <h3 className="font-display text-lg font-extrabold leading-snug text-[var(--text-main)]">
          {item.title}
        </h3>
        {item.role && (
          <p className="font-mono-tech mt-0.5 text-xs font-bold text-indigo-600 dark:text-indigo-300">
            {item.role}
          </p>
        )}
        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-muted)]">
          {item.description}
        </p>

        {/* Tech Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <span
              key={t}
              className="font-mono-tech rounded-lg border border-white/60 bg-white/50 px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] dark:border-white/10 dark:bg-white/5"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Actions Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/8 pt-3 dark:border-white/10">
          <button
            type="button"
            onClick={() => onInspect(item.inspectId)}
            className="apple-glass-pill font-mono-tech inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] font-bold text-[var(--text-main)] transition-transform hover:scale-[1.03]"
          >
            <span>Inspect Lore</span>
            <ScrollText className="h-3.5 w-3.5 text-[var(--world-accent)]" />
          </button>

          {item.primaryLink && (
            <a
              href={item.primaryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-tech inline-flex items-center gap-1 text-xs font-bold text-[var(--world-accent)] hover:underline"
            >
              <span>{item.primaryLink.label}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {item.docLinks && (
            <div className="flex items-center gap-2.5">
              {item.docLinks.map((d) => (
                <a
                  key={d.label}
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech text-[11px] font-bold text-[var(--world-accent)] hover:underline"
                >
                  {d.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </LiquidGlass>
    </div>
  );
}
