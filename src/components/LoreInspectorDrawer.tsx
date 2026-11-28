"use client";

import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, X } from "lucide-react";
import { LORE_DETAILS } from "@/data/portfolioData";

interface LoreInspectorDrawerProps {
  inspectId: string | null;
  onClose: () => void;
}

export function LoreInspectorDrawer({ inspectId, onClose }: LoreInspectorDrawerProps) {
  const item = inspectId ? LORE_DETAILS[inspectId] : null;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-end bg-slate-950/45 p-0 backdrop-blur-sm sm:items-stretch sm:p-4"
        >
          <motion.aside
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lore-drawer-title"
            className="apple-glass-sheet flex h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] sm:h-full sm:rounded-[28px]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-black/10 px-6 py-4 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                <span className="font-mono-tech rounded-full bg-[rgba(var(--world-accent-rgb),0.15)] px-3 py-1 text-[10px] font-bold text-[var(--world-accent)]">
                  {item.era}
                </span>
                <span className="font-mono-tech apple-glass-inset rounded-full px-3 py-1 text-[10px] font-bold text-[var(--text-secondary)]">
                  {item.type}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Quest Lore Drawer"
                className="apple-glass-inset flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)] transition-transform hover:scale-105"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.title}
                  className="max-h-56 w-full rounded-2xl border border-white/50 object-cover dark:border-white/15"
                />
              )}

              <div>
                <h3 id="lore-drawer-title" className="font-display text-2xl font-extrabold text-[var(--text-main)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{item.subtitle}</p>
              </div>

              <div className="apple-glass-inset rounded-2xl p-4">
                <h4 className="font-mono-tech mb-1 text-[11px] font-bold text-[var(--world-accent)] uppercase">
                  Challenge &amp; Bottleneck
                </h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.problem}</p>
              </div>

              <div className="apple-glass-inset rounded-2xl p-4">
                <h4 className="font-mono-tech mb-1 text-[11px] font-bold text-[var(--world-accent)] uppercase">
                  Engineered Architecture
                </h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.solution}</p>
              </div>

              <div className="apple-glass-inset rounded-2xl p-4">
                <h4 className="font-mono-tech mb-2 text-[11px] font-bold text-[var(--world-accent)] uppercase">
                  Key Deliverables
                </h4>
                <ul className="flex flex-col gap-1.5 text-sm text-[var(--text-secondary)]">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span className="mt-1 text-xs text-[var(--world-accent)]">▸</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="apple-glass-inset rounded-2xl p-4">
                <h4 className="font-mono-tech mb-2 text-[11px] font-bold text-[var(--world-accent)] uppercase">
                  Tech Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {item.tech.map((t) => (
                    <span
                      key={t}
                      className="font-mono-tech rounded-lg border border-black/10 bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-[var(--text-main)] dark:border-white/15 dark:bg-white/10"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {item.links.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {item.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        l.primary
                          ? "inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 px-4 text-xs font-bold text-white shadow"
                          : "apple-glass-pill inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-[var(--text-main)]"
                      }
                    >
                      <span>{l.label}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
