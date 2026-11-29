"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bike, Compass, Crown, Key, ScrollText, Swords } from "lucide-react";
import {
  WORLD_1_QUESTS,
  WORLD_2_QUESTS,
  type FilterCategory,
  type VoiceTrackKey,
  type WorldId,
} from "@/data/portfolioData";
import { SCIFI_MISSIONS } from "@/data/scifiCampaign";
import { useRetroAudio } from "@/hooks/useRetroAudio";
import { useVoiceStory } from "@/hooks/useVoiceStory";
import { CityWaypointsOverlay } from "@/components/CityWaypointsOverlay";
import { CoopGateSection } from "@/components/CoopGateSection";
import { FluidChapterStage } from "@/components/FluidChapterStage";
import { InsomniacHud, type GameModeTab } from "@/components/InsomniacHud";
import { LiquidGlass } from "@/components/LiquidGlass";
import { LoreInspectorDrawer } from "@/components/LoreInspectorDrawer";
import { QuestStationCard } from "@/components/QuestStationCard";
import {
  SpatialLiquidScene,
  type CityTelemetry,
  type MissionProgressEvent,
  type ProjectedWaypoint,
} from "@/components/SpatialLiquidScene";
import { SpawnGlassHero } from "@/components/SpawnGlassHero";
import { SpiderGameOverlays } from "@/components/SpiderGameOverlays";
import { VoicePillButton } from "@/components/VoicePillButton";
import { ZnowLocalKartArenas } from "@/components/ZnowLocalKartArenas";

interface PathPoint {
  id: string;
  el: HTMLElement;
  x: number;
  y: number;
  xp: number;
  title: string;
}

const DEFAULT_NARRATOR =
  "Bengaluru Bayfront · Scroll to explore, press [G] to Play Sci-Fi Mission Game, or [V] for Free-Roam Glide!";

const MODAL_CYCLE: GameModeTab[] = ["world", "map", "chronicle", "skills", "abilities"];

const CELEBRATION_LABELS: Record<WorldId, string> = {
  spawn: "DISTRICT ENTERED · HSR LAUNCHPAD",
  "world-1": "DISTRICT ENTERED · 2024 TRAINING DOCKS",
  "world-2": "DISTRICT ENTERED · 2025 GUILD CORRIDOR",
  "world-3": "BOSS DISTRICT ENTERED · ZNOW & LOCALKART",
  "final-gate": "100% CITY COMPLETE · CO-OP HELIPAD OPEN",
};

export default function FounderQuestPage() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [activeTab, setActiveTab] = useState<GameModeTab>("world");
  const [freeRoam, setFreeRoam] = useState(false);
  const [campaignActive, setCampaignActive] = useState(false);
  const [campaignNonce, setCampaignNonce] = useState(0);
  const [activeMissionIdx, setActiveMissionIdx] = useState(0);
  const [symbioteMode, setSymbioteMode] = useState(false);
  const [stageCleared, setStageCleared] = useState(0);
  const [stageTotal, setStageTotal] = useState(SCIFI_MISSIONS[0].targetCount);
  const [bossHpPct, setBossHpPct] = useState(100);
  const [comboCount, setComboCount] = useState(0);
  const [completedMissions, setCompletedMissions] = useState<Set<number>>(() => new Set());
  const [campaignFinished, setCampaignFinished] = useState(false);
  const [bonusXP, setBonusXP] = useState(0);
  const [triggerAttackNonce, setTriggerAttackNonce] = useState(0);
  const [triggerParryNonce, setTriggerParryNonce] = useState(0);
  const [triggerFinisherNonce, setTriggerFinisherNonce] = useState(0);
  const [swingHoldActive, setSwingHoldActive] = useState(false);
  const [typewriterSource, setTypewriterSource] = useState<{
    title: string;
    eraBadge: string;
    fullText: string;
  } | null>(null);
  const [typedText, setTypedText] = useState("");
  const [flyRequestId, setFlyRequestId] = useState<string | null>(null);
  const [activeWorld, setActiveWorld] = useState<WorldId>("spawn");
  const [activeFilter] = useState<FilterCategory>("all");
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(() => new Set());
  const [earnedXP, setEarnedXP] = useState(0);
  const [totalXP, setTotalXP] = useState(4150);
  const [narratorText, setNarratorText] = useState(DEFAULT_NARRATOR);
  const [celebrationTitle, setCelebrationTitle] = useState<string | null>(null);

  const [telemetry, setTelemetry] = useState<CityTelemetry>({
    speedKmh: 76,
    altitudeM: 68,
    yawDeg: 0,
    swinging: false,
    parryWindowActive: false,
    focusPct: 25,
    heroHpPct: 100,
    waypoints: [] as ProjectedWaypoint[],
    combatPopups: [],
    combatFlash: "none",
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const roadBgRef = useRef<SVGPathElement>(null);
  const roadGlowRef = useRef<SVGPathElement>(null);
  const roadCasingRef = useRef<SVGPathElement>(null);
  const heroSpriteRef = useRef<HTMLDivElement>(null);
  const heroPodRef = useRef<HTMLDivElement>(null);
  const pointsRef = useRef<PathPoint[]>([]);
  const totalLenRef = useRef(0);
  const prevUnlockedRef = useRef<Set<string>>(new Set());
  const seenWorldsRef = useRef<Set<WorldId>>(new Set(["spawn"]));
  const celebTimerRef = useRef<number | null>(null);
  const missionAdvanceRef = useRef<number | null>(null);
  const feedHideRef = useRef<number | null>(null);

  const sfx = useRetroAudio();
  const voice = useVoiceStory();

  useEffect(() => {
    if (!typewriterSource) {
      setTypedText("");
      return;
    }
    setTypedText("");
    let cursor = 0;
    const text = typewriterSource.fullText;
    const iv = window.setInterval(() => {
      cursor += 3;
      if (cursor >= text.length) {
        setTypedText(text);
        window.clearInterval(iv);
      } else {
        setTypedText(text.slice(0, cursor));
      }
    }, 18);
    return () => window.clearInterval(iv);
  }, [typewriterSource]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("raushan-glass-theme");
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-active-world", activeWorld);
    try {
      localStorage.setItem("raushan-glass-theme", theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme, activeWorld]);

  const triggerDistrictCelebration = useCallback((w: WorldId) => {
    if (seenWorldsRef.current.has(w)) return;
    seenWorldsRef.current.add(w);
    setCelebrationTitle(CELEBRATION_LABELS[w]);
    if (celebTimerRef.current) window.clearTimeout(celebTimerRef.current);
    celebTimerRef.current = window.setTimeout(() => setCelebrationTitle(null), 3200);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const findLengthForY = useCallback((targetY: number) => {
    const glow = roadGlowRef.current;
    const pts = pointsRef.current;
    const total = totalLenRef.current;
    if (!glow || !total || !pts.length) return 0;
    if (targetY <= pts[0].y) return 0;
    const lastY = pts[pts.length - 1].y;
    if (targetY >= lastY) return total;

    let low = 0;
    let high = total;
    for (let i = 0; i < 14; i++) {
      const mid = (low + high) / 2;
      const pt = glow.getPointAtLength(mid);
      if (pt.y < targetY) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  }, []);

  const updateScrollPhysics = useCallback(() => {
    const probeY = window.innerHeight * 0.42;
    const worldEls = Array.from(document.querySelectorAll<HTMLElement>("[data-world]"));
    let detectedWorld: WorldId = "spawn";

    for (const el of worldEls) {
      const r = el.getBoundingClientRect();
      if (r.top <= probeY && r.bottom >= 80) {
        detectedWorld = (el.dataset.world as WorldId) || "spawn";
      }
    }
    setActiveWorld(detectedWorld);
    triggerDistrictCelebration(detectedWorld);

    const sihEl = document.getElementById("r-2-4");
    const lkEl = document.getElementById("localkart");
    const inSystems = Boolean(sihEl && sihEl.getBoundingClientRect().top <= window.innerHeight * 0.55);
    const inLk = Boolean(lkEl && lkEl.getBoundingClientRect().top <= window.innerHeight * 0.55);
    voice.syncScrollWorld(detectedWorld, inSystems, inLk);

    const stage = stageRef.current;
    const glow = roadGlowRef.current;
    const totalLen = totalLenRef.current;
    if (!stage || !glow || !totalLen) return;

    const stageRect = stage.getBoundingClientRect();
    const focalY = window.innerHeight * 0.44 - stageRect.top;
    const currentLen = findLengthForY(focalY);

    glow.style.strokeDashoffset = `${Math.max(totalLen - currentLen, 0)}`;

    if (heroSpriteRef.current) {
      const pt = glow.getPointAtLength(currentLen);
      const ahead = glow.getPointAtLength(Math.min(currentLen + 12, totalLen));
      const dx = ahead.x - pt.x;
      const tilt = Math.max(Math.min(dx * 2, 22), -22);
      heroSpriteRef.current.style.transform = `translate3d(${(pt.x - 22).toFixed(1)}px, ${(
        pt.y - 22
      ).toFixed(1)}px, 0)`;
      if (heroPodRef.current) {
        heroPodRef.current.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
      }
    }

    let xpSum = 0;
    let latestTitle = "";
    const nextUnlocked = new Set<string>();
    let newlyUnlocked = false;

    for (const p of pointsRef.current) {
      if (focalY >= p.y - 20) {
        nextUnlocked.add(p.id);
        if (!prevUnlockedRef.current.has(p.id)) {
          newlyUnlocked = true;
        }
        xpSum += p.xp;
        if (p.title) latestTitle = p.title;
      }
    }

    if (newlyUnlocked) sfx.playChime();
    prevUnlockedRef.current = nextUnlocked;
    setUnlockedIds(nextUnlocked);
    setEarnedXP(xpSum);
    if (!voice.isSpeaking) {
      setNarratorText(latestTitle || DEFAULT_NARRATOR);
    }
  }, [findLengthForY, sfx, triggerDistrictCelebration, voice]);

  const rebuildPath = useCallback(() => {
    const stage = stageRef.current;
    const bg = roadBgRef.current;
    const glow = roadGlowRef.current;
    const casing = roadCasingRef.current;
    if (!stage || !bg || !glow || !casing) return;

    const stageRect = stage.getBoundingClientRect();
    const isDesktop = window.innerWidth >= 1024;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-checkpoint='true']"));

    let xpTotal = 0;
    const pts: PathPoint[] = [];

    targets.forEach((el, idx) => {
      const xp = parseInt(el.dataset.xp || "0", 10);
      xpTotal += xp;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0) return;

      const side = el.dataset.side;
      let x: number;
      if (!isDesktop) {
        x = 22;
      } else if (side === "left") {
        x = rect.right - stageRect.left + 20;
      } else if (side === "right") {
        x = rect.left - stageRect.left - 20;
      } else if (el.id === "znow" || el.id === "localkart") {
        x = Math.max(rect.left - stageRect.left + 24, 32);
      } else {
        x = rect.left - stageRect.left + rect.width / 2;
      }

      const y = rect.top - stageRect.top + 32;
      pts.push({
        id: el.id || `cp-${idx}`,
        el,
        x,
        y,
        xp,
        title: el.dataset.questTitle || "",
      });
    });

    setTotalXP(Math.max(xpTotal, 1));
    pointsRef.current = pts;

    if (pts.length < 2) return;

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dy = b.y - a.y;
      const cp1y = a.y + dy * 0.45;
      const cp2y = a.y + dy * 0.55;
      d += ` C ${a.x.toFixed(1)} ${cp1y.toFixed(1)}, ${b.x.toFixed(1)} ${cp2y.toFixed(1)}, ${b.x.toFixed(
        1
      )} ${b.y.toFixed(1)}`;
    }

    casing.setAttribute("d", d);
    bg.setAttribute("d", d);
    glow.setAttribute("d", d);

    const totalLength = glow.getTotalLength();
    totalLenRef.current = totalLength;
    glow.style.strokeDasharray = `${totalLength}`;
    updateScrollPhysics();
  }, [updateScrollPhysics]);

  useEffect(() => {
    if (freeRoam) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        updateScrollPhysics();
        raf = 0;
      });
    };

    const onResize = () => rebuildPath();
    const timer = window.setTimeout(rebuildPath, 150);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", rebuildPath);

    return () => {
      window.clearTimeout(timer);
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", rebuildPath);
    };
  }, [freeRoam, rebuildPath, updateScrollPhysics, activeFilter]);

  const jumpCheckpoint = useCallback((direction: 1 | -1 = 1) => {
    const pts = pointsRef.current;
    if (!pts.length) return;
    const currentY = window.scrollY + window.innerHeight * 0.35;

    if (direction > 0) {
      const next = pts.find((p) => p.el.getBoundingClientRect().top + window.scrollY > currentY + 40);
      if (next) {
        const y = next.el.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: y, behavior: "smooth" });
      } else {
        window.scrollTo({ top: document.documentElement.scrollHeight - window.innerHeight, behavior: "smooth" });
      }
    } else {
      const prev = [...pts].reverse().find((p) => p.el.getBoundingClientRect().top + window.scrollY < currentY - 140);
      if (prev) {
        const y = prev.el.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: y, behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, []);

  const handleSelectTab = useCallback((tab: GameModeTab) => {
    setFreeRoam(false);
    setCampaignActive(false);
    if (tab === "missions") {
      setActiveTab("world");
      setTimeout(() => {
        const el = document.getElementById("world-1");
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 78, behavior: "smooth" });
      }, 60);
      return;
    }
    if (tab === "inbound") {
      setActiveTab("world");
      setTimeout(() => {
        const el = document.getElementById("final-gate");
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 78, behavior: "smooth" });
      }, 60);
      return;
    }
    setActiveTab(tab);
  }, []);

  const handleFastTravel = useCallback(
    (sectionId: string, trackKey: VoiceTrackKey) => {
      setActiveTab("world");
      setFreeRoam(false);
      setCampaignActive(false);
      setFlyRequestId(sectionId);
      voice.toggleTrack(trackKey);
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - 78,
            behavior: "smooth",
          });
        }
      }, 80);
    },
    [voice]
  );

  const startCampaign = useCallback(
    (startIdx?: number) => {
      if (missionAdvanceRef.current) window.clearTimeout(missionAdvanceRef.current);
      const idx =
        typeof startIdx === "number"
          ? Math.max(0, Math.min(SCIFI_MISSIONS.length - 1, startIdx))
          : campaignFinished
            ? 0
            : activeMissionIdx;
      const mission = SCIFI_MISSIONS[idx];
      setActiveTab("world");
      setCampaignFinished(false);
      setActiveMissionIdx(idx);
      setStageCleared(0);
      setStageTotal(mission.targetCount);
      setBossHpPct(100);
      setComboCount(0);
      setFreeRoam(true);
      setCampaignActive(true);
      setCampaignNonce((n) => n + 1);
      setCelebrationTitle(`MISSION 0${idx + 1} · ${mission.codename}`);
      if (celebTimerRef.current) window.clearTimeout(celebTimerRef.current);
      celebTimerRef.current = window.setTimeout(() => setCelebrationTitle(null), 2800);
      setNarratorText(mission.briefingLine);
      if (voice.playingTrackKey !== mission.trackKey || !voice.isSpeaking) {
        voice.toggleTrack(mission.trackKey);
      }
    },
    [activeMissionIdx, campaignFinished, voice]
  );

  const toggleCampaign = useCallback(() => {
    if (campaignActive) {
      setCampaignActive(false);
      setFreeRoam(false);
    } else {
      startCampaign();
    }
  }, [campaignActive, startCampaign]);

  const firePulse = useCallback(() => {
    if (!campaignActive || campaignFinished) return;
    sfx.playPulse();
    setTriggerAttackNonce((n) => n + 1);
  }, [campaignActive, campaignFinished, sfx]);

  const fireParry = useCallback(() => {
    if (!campaignActive || campaignFinished) return;
    sfx.playParry();
    setTriggerParryNonce((n) => n + 1);
  }, [campaignActive, campaignFinished, sfx]);

  const fireFinisher = useCallback(() => {
    if (!campaignActive || campaignFinished) return;
    sfx.playFinisher();
    setTriggerFinisherNonce((n) => n + 1);
  }, [campaignActive, campaignFinished, sfx]);

  const handleMissionEvent = useCallback(
    (ev: MissionProgressEvent) => {
      const m = SCIFI_MISSIONS[ev.missionIndex];
      if (!m) return;
      setStageCleared(ev.clearedInStage);
      setStageTotal(ev.stageTotal);
      setBossHpPct(ev.bossHpPct);
      setComboCount(ev.comboCount);
      setTelemetry((prev) => ({
        ...prev,
        focusPct: ev.focusPct,
        heroHpPct: ev.heroHpPct,
      }));

      if (!ev.stageCompleted) {
        if (ev.isFinisher) sfx.playFinisher();
        else if (ev.isParryCounter) sfx.playParry();
        else sfx.playShatter();
        return;
      }

      sfx.playMissionClear();
      setBonusXP((prev) => prev + m.xpReward);
      setCompletedMissions((prev) => {
        if (prev.has(ev.missionIndex)) return prev;
        const next = new Set(prev);
        next.add(ev.missionIndex);
        return next;
      });
      setCelebrationTitle(`${m.codename} COMPLETE · +${m.xpReward} XP`);
      if (celebTimerRef.current) window.clearTimeout(celebTimerRef.current);
      celebTimerRef.current = window.setTimeout(() => setCelebrationTitle(null), 3200);

      setTypewriterSource({
        title: m.chronicleTitle,
        eraBadge: m.eraBadge,
        fullText: m.chronicleStory,
      });
      if (feedHideRef.current) window.clearTimeout(feedHideRef.current);
      feedHideRef.current = window.setTimeout(() => setTypewriterSource(null), 11000);

      const nextIdx = ev.missionIndex + 1;
      if (missionAdvanceRef.current) window.clearTimeout(missionAdvanceRef.current);
      missionAdvanceRef.current = window.setTimeout(() => {
        if (nextIdx < SCIFI_MISSIONS.length) {
          const nextMission = SCIFI_MISSIONS[nextIdx];
          setActiveMissionIdx(nextIdx);
          setStageCleared(0);
          setStageTotal(nextMission.targetCount);
          setBossHpPct(100);
          setNarratorText(nextMission.briefingLine);
          if (voice.playingTrackKey !== nextMission.trackKey || !voice.isSpeaking) {
            voice.toggleTrack(nextMission.trackKey);
          }
        } else {
          setCampaignFinished(true);
          setCelebrationTitle("VENOM DEFEATED · ALL 8 SPIDER-VERSE CHAPTERS COMPLETE!");
        }
      }, 2200);
    },
    [sfx, voice]
  );

  const toggleSymbiote = useCallback(() => {
    setSymbioteMode((prev) => {
      const next = !prev;
      if (next) sfx.playFinisher();
      else sfx.playChime();
      return next;
    });
  }, [sfx]);

  const unlockAllHistory = useCallback(() => {
    setCompletedMissions(new Set(SCIFI_MISSIONS.map((m) => m.index)));
    sfx.playMissionClear();
  }, [sfx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectId(null);
        setActiveTab("world");
        setFreeRoam(false);
        setCampaignActive(false);
        setSwingHoldActive(false);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || inspectId) return;

      if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        toggleCampaign();
        return;
      }
      if ((e.key === "b" || e.key === "B") && freeRoam) {
        e.preventDefault();
        toggleSymbiote();
        return;
      }
      if ((e.key === "f" || e.key === "F") && campaignActive) {
        e.preventDefault();
        firePulse();
        return;
      }
      if ((e.key === "r" || e.key === "R") && campaignActive) {
        e.preventDefault();
        fireParry();
        return;
      }
      if ((e.key === "x" || e.key === "X") && campaignActive) {
        e.preventDefault();
        fireFinisher();
        return;
      }
      if ((e.key === "j" || e.key === "J") && freeRoam && !e.repeat) {
        sfx.playWebShoot();
        return;
      }
      if (e.key === "v" || e.key === "V") {
        setActiveTab("world");
        setCampaignActive(false);
        setSwingHoldActive(false);
        setFreeRoam((prev) => !prev);
        return;
      }
      if (e.key === "q" || e.key === "Q") {
        setFreeRoam(false);
        setCampaignActive(false);
        setSwingHoldActive(false);
        setActiveTab((prev) => {
          const i = MODAL_CYCLE.indexOf(prev);
          return MODAL_CYCLE[(i - 1 + MODAL_CYCLE.length) % MODAL_CYCLE.length];
        });
        return;
      }
      if (e.key === "e" || e.key === "E") {
        setFreeRoam(false);
        setCampaignActive(false);
        setSwingHoldActive(false);
        setActiveTab((prev) => {
          const i = MODAL_CYCLE.indexOf(prev);
          return MODAL_CYCLE[(i + 1) % MODAL_CYCLE.length];
        });
        return;
      }

      if (activeTab === "world" && !freeRoam) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          jumpCheckpoint(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          jumpCheckpoint(-1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, campaignActive, fireFinisher, fireParry, firePulse, freeRoam, inspectId, jumpCheckpoint, sfx, toggleCampaign, toggleSymbiote]);

  const displayedSubtitle = useMemo(() => {
    if (voice.isSpeaking && voice.activeSubtitle) return voice.activeSubtitle;
    return narratorText;
  }, [narratorText, voice.activeSubtitle, voice.isSpeaking]);

  const activeMission = SCIFI_MISSIONS[activeMissionIdx] ?? SCIFI_MISSIONS[0];

  const typewriterFeed = useMemo(
    () =>
      typewriterSource
        ? {
            title: typewriterSource.title,
            eraBadge: typewriterSource.eraBadge,
            text: typedText,
          }
        : null,
    [typewriterSource, typedText]
  );

  const showWorld1 = activeFilter === "all" || activeFilter === "relics";
  const showWorld2 = activeFilter === "all" || activeFilter === "relics" || activeFilter === "guilds";
  const showWorld3 = activeFilter === "all" || activeFilter === "bosses" || activeFilter === "guilds";

  return (
    <main className="relative overflow-x-clip">
      <SpatialLiquidScene
        theme={theme}
        activeWorld={activeWorld}
        freeRoam={freeRoam}
        campaignActive={campaignActive}
        campaignNonce={campaignNonce}
        activeMissionIdx={activeMissionIdx}
        symbioteMode={symbioteMode}
        flyRequestId={flyRequestId}
        triggerAttackNonce={triggerAttackNonce}
        triggerParryNonce={triggerParryNonce}
        triggerFinisherNonce={triggerFinisherNonce}
        swingHoldActive={swingHoldActive}
        onClearFlyRequest={() => setFlyRequestId(null)}
        onTelemetry={setTelemetry}
        onMissionEvent={handleMissionEvent}
      />

      <CityWaypointsOverlay
        freeRoam={freeRoam}
        campaignActive={campaignActive}
        activeMissionCodename={activeMission.codename}
        swinging={telemetry.swinging}
        parryWindowActive={telemetry.parryWindowActive}
        symbioteMode={symbioteMode}
        focusPct={telemetry.focusPct}
        speedKmh={telemetry.speedKmh}
        waypoints={telemetry.waypoints}
        combatPopups={telemetry.combatPopups}
        combatFlash={telemetry.combatFlash}
        onLandAtDistrict={handleFastTravel}
        onFirePulse={firePulse}
        onParry={fireParry}
        onFinisher={fireFinisher}
        onToggleSymbiote={toggleSymbiote}
        onSwingStart={() => {
          sfx.playWebShoot();
          setSwingHoldActive(true);
        }}
        onSwingEnd={() => setSwingHoldActive(false)}
        onExitFreeRoam={() => {
          setCampaignActive(false);
          setSwingHoldActive(false);
          setFreeRoam(false);
        }}
      />

      <InsomniacHud
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        freeRoam={freeRoam}
        onToggleFreeRoam={() => {
          setActiveTab("world");
          setCampaignActive(false);
          setSwingHoldActive(false);
          setFreeRoam((prev) => !prev);
        }}
        campaignActive={campaignActive}
        onToggleCampaign={toggleCampaign}
        activeMissionIdx={activeMissionIdx}
        stageCleared={stageCleared}
        stageTotal={stageTotal}
        bossHpPct={bossHpPct}
        comboCount={comboCount}
        focusPct={telemetry.focusPct}
        heroHpPct={telemetry.heroHpPct}
        parryWindowActive={telemetry.parryWindowActive}
        swinging={telemetry.swinging}
        symbioteMode={symbioteMode}
        completedMissionsCount={completedMissions.size}
        campaignFinished={campaignFinished}
        typewriterFeed={typewriterFeed}
        onFirePulse={firePulse}
        onParry={fireParry}
        onFinisher={fireFinisher}
        onToggleSymbiote={toggleSymbiote}
        onOpenChronicle={() => {
          setCampaignActive(false);
          setSwingHoldActive(false);
          setFreeRoam(false);
          setActiveTab("chronicle");
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
        activeWorld={activeWorld}
        earnedXP={earnedXP + bonusXP}
        totalXP={totalXP}
        compassYaw={telemetry.yawDeg}
        speedKmh={telemetry.speedKmh}
        altitudeM={telemetry.altitudeM}
        celebrationTitle={celebrationTitle}
        autoNarrate={voice.autoNarrate}
        isSpeaking={voice.isSpeaking}
        activeChapterKey={voice.activeChapterKey}
        voiceStatusLabel={voice.voiceStatusLabel}
        narratorText={displayedSubtitle}
        onToggleAutoNarrate={voice.toggleAutoNarrate}
        onToggleTrack={voice.toggleTrack}
        sfxEnabled={sfx.enabled}
        onToggleSfx={sfx.toggle}
        onJumpNext={() => {
          setCampaignActive(false);
          setFreeRoam(false);
          if (activeTab !== "world") setActiveTab("world");
          jumpCheckpoint(1);
        }}
      />

      <SpiderGameOverlays
        activeTab={activeTab}
        completedMissions={completedMissions}
        activeMissionIdx={activeMissionIdx}
        onFastTravel={handleFastTravel}
        onPlayVoice={voice.toggleTrack}
        onUnlockAllHistory={unlockAllHistory}
        onLaunchMission={(missionIdx) => startCampaign(missionIdx)}
        onCloseOverlay={() => setActiveTab("world")}
      />

      {/* Scrollable 3D Story UI (fades smoothly clear in Free-Roam 3D City Flight Mode) */}
      <div
        className={`transition-all duration-500 ${
          freeRoam ? "pointer-events-none opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
      >
        <SpawnGlassHero
          playingTrackKey={voice.playingTrackKey}
          isSpeaking={voice.isSpeaking}
          onToggleVoice={voice.toggleTrack}
          onStartQuest={() => {
            voice.startGuidedStory();
            jumpCheckpoint(1);
          }}
          onPlayCampaign={() => startCampaign(0)}
          onOpenMap={() => setActiveTab("map")}
          onEnterFreeRoam={() => {
            setActiveTab("world");
            setCampaignActive(false);
            setFreeRoam(true);
          }}
        />

        {/* Playable Winding Quest Overworld */}
        <div
          ref={stageRef}
          id="overworld-stage"
          className="relative mx-auto max-w-6xl px-4 pt-6 pl-12 sm:px-6 sm:pl-14 lg:pl-6"
        >
          <svg
            className="pointer-events-none absolute inset-0 -z-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="quest-trail-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00d8ff" />
                <stop offset="40%" stopColor="#818cf8" />
                <stop offset="75%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <path ref={roadCasingRef} d="" fill="none" stroke="var(--road-casing)" strokeWidth={14} strokeLinecap="round" />
            <path
              ref={roadBgRef}
              d=""
              fill="none"
              stroke="var(--road-dash)"
              strokeWidth={3}
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
            <path
              ref={roadGlowRef}
              d=""
              fill="none"
              stroke="url(#quest-trail-grad)"
              strokeWidth={5}
              strokeLinecap="round"
            />
          </svg>

          {/* Scroll-Steered Hero Rider Sprite */}
          <div
            ref={heroSpriteRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-30 flex flex-col items-center gap-1 transition-transform duration-100 ease-out"
          >
            <div
              ref={heroPodRef}
              className="apple-glass-pill flex h-11 w-11 items-center justify-center rounded-full !border-cyan-400 shadow-[0_0_24px_rgba(0,216,255,0.6)]"
            >
              <Bike className="h-5 w-5 text-cyan-400" />
            </div>
            <span className="font-mono-tech rounded-full bg-cyan-400 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shadow">
              SWING
            </span>
          </div>

          {showWorld1 && (
            <FluidChapterStage id="world-1" dataWorld="world-1" className="relative z-10 mb-20">
              <div
                id="gate-w1"
                data-checkpoint="true"
                data-xp="100"
                data-quest-title="Entered World 1 · 2024 Training Grounds"
                className="mx-auto mb-10 max-w-3xl"
              >
                <LiquidGlass tilt3D className="rounded-[28px] p-6 text-center sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
                    <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-cyan-400">
                      <Compass className="h-3.5 w-3.5" /> DISTRICT 01 · WORLD 01 · 2024
                    </span>
                    <VoicePillButton
                      trackKey="02-world1-2024"
                      label="Hear AI Chapter 01"
                      playingTrackKey={voice.playingTrackKey}
                      isSpeaking={voice.isSpeaking}
                      onToggle={voice.toggleTrack}
                    />
                  </div>
                  <h2 className="font-display mb-2 text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                    The Training Grounds
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    Chapter 01: Before orchestrating city-wide quick-commerce grids, I forged raw engineering muscle across
                    React, Node.js, Flutter, and early AI pipelines.
                  </p>
                </LiquidGlass>
              </div>

              <div className="flex flex-col gap-10">
                {WORLD_1_QUESTS.map((q) => (
                  <QuestStationCard
                    key={q.id}
                    item={q}
                    unlocked={unlockedIds.has(q.id)}
                    hidden={false}
                    onInspect={setInspectId}
                  />
                ))}
              </div>
            </FluidChapterStage>
          )}

          {showWorld2 && (
            <FluidChapterStage id="world-2" dataWorld="world-2" className="relative z-10 mb-20">
              <div
                id="gate-w2"
                data-checkpoint="true"
                data-xp="150"
                data-quest-title="Entered World 2 · 2025 Guild Trials!"
                className="mx-auto mb-10 max-w-3xl"
              >
                <LiquidGlass tilt3D className="rounded-[28px] !border-indigo-400/50 p-6 text-center sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                    <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-[11px] font-bold text-indigo-400">
                      <Swords className="h-3.5 w-3.5" /> DISTRICT 02 · WORLD 02 · FEB – SEP 2025
                    </span>
                    <VoicePillButton
                      trackKey="03-world2-internships"
                      label="Hear AI Guild Trials"
                      playingTrackKey={voice.playingTrackKey}
                      isSpeaking={voice.isSpeaking}
                      onToggle={voice.toggleTrack}
                    />
                    <VoicePillButton
                      trackKey="04-world2-systems"
                      label="Hear AI Live Systems"
                      playingTrackKey={voice.playingTrackKey}
                      isSpeaking={voice.isSpeaking}
                      onToggle={voice.toggleTrack}
                    />
                  </div>
                  <h2 className="font-display mb-2 text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                    The Guild Trials &amp; Live Systems
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    Chapter 02: Real startup battlegrounds — A/B testing fintech onboarding, accelerating React delivery by
                    25%, slashing backend latency by 30%, and shipping 5 live platforms.
                  </p>
                </LiquidGlass>
              </div>

              <div className="flex flex-col gap-10">
                {WORLD_2_QUESTS.map((q) => (
                  <QuestStationCard
                    key={q.id}
                    item={q}
                    unlocked={unlockedIds.has(q.id)}
                    hidden={activeFilter !== "all" && q.category !== activeFilter}
                    onInspect={setInspectId}
                  />
                ))}
              </div>
            </FluidChapterStage>
          )}

          {showWorld3 && (
            <FluidChapterStage id="world-3" dataWorld="world-3" className="relative z-10 mb-14">
              <div
                id="gate-w3"
                data-checkpoint="true"
                data-xp="200"
                data-quest-title="Entered World 3 · 2026 Founder Boss Arena!"
                className="mx-auto mb-10 max-w-3xl"
              >
                <LiquidGlass tilt3D className="rounded-[28px] !border-amber-400/55 p-6 text-center sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
                    <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-400">
                      <Crown className="h-3.5 w-3.5" /> DISTRICT 03 · BOSS ARENA · DEC 2025 – 2026
                    </span>
                    <VoicePillButton
                      trackKey="05-world3-znow"
                      label="Hear AI Boss Pitch"
                      playingTrackKey={voice.playingTrackKey}
                      isSpeaking={voice.isSpeaking}
                      onToggle={voice.toggleTrack}
                    />
                  </div>
                  <h2 className="font-display mb-2 text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                    The Boss Arena: Quick-Commerce Grids
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    Chapter 03: After evaluating 50+ engineers at Vizva Consultancy, I turned architectural mastery into two
                    solo-built, 4-application quick-commerce monorepos in Bengaluru.
                  </p>
                </LiquidGlass>
              </div>

              <div
                id="mini-boss-vizva"
                data-checkpoint="true"
                data-xp="200"
                data-quest-title="Mini-Boss Cleared: Vizva Consultancy (50+ Engineers Evaluated)!"
                className="mx-auto mb-10 max-w-4xl"
              >
                <LiquidGlass tilt3D className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] !border-amber-400/50 p-6">
                  <div className="max-w-2xl">
                    <span className="font-mono-tech mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-400">
                      <Key className="h-3 w-3" /> MINI-BOSS · DEC 2025 – APR 2026 · +200 XP
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-[var(--text-main)]">
                      Vizva Consultancy · Technical Recruitment Analyst
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                      Evaluated <strong>50+ software engineers</strong> across Java, .NET, Python &amp; DevOps stacks;
                      designed production assessment frameworks for US enterprise clients.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectId("exp-vizva")}
                    className="apple-glass-pill font-mono-tech inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[var(--text-main)]"
                  >
                    <span>Inspect Key</span>
                    <ScrollText className="h-3.5 w-3.5 text-amber-400" />
                  </button>
                </LiquidGlass>
              </div>

              <ZnowLocalKartArenas
                playingTrackKey={voice.playingTrackKey}
                isSpeaking={voice.isSpeaking}
                onToggleVoice={voice.toggleTrack}
                unlockedIds={unlockedIds}
              />
            </FluidChapterStage>
          )}
        </div>

        <CoopGateSection
          playingTrackKey={voice.playingTrackKey}
          isSpeaking={voice.isSpeaking}
          onToggleVoice={voice.toggleTrack}
          unlocked={unlockedIds.has("gate-final")}
        />

        <footer className="pb-24 text-center text-xs font-medium text-[var(--text-subtle)]">
          Raushan Dubey · Real-World 3D City &amp; Liquid Glass Game · Press [V] Free-Roam Fly · [Q]/[E] Map &amp; Skills
        </footer>
      </div>

      <LoreInspectorDrawer inspectId={inspectId} onClose={() => setInspectId(null)} />
    </main>
  );
}
