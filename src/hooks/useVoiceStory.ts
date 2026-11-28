"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceTrackKey, WorldId } from "@/data/portfolioData";

interface ManifestTrack {
  label: string;
  file: string;
  sourceType?: "ai-narrator" | "founder-cloned";
  subtitle?: string;
}

interface VoiceManifest {
  audioReady?: boolean;
  clonedReady?: boolean;
  tracks: Record<string, ManifestTrack>;
}

const DEFAULT_MANIFEST: VoiceManifest = {
  audioReady: true,
  clonedReady: false,
  tracks: {
    "01-spawn-intro": {
      label: "ACT 0 · SPIDER-VERSE BENGALURU",
      file: "/assets/audio/01-spawn-intro.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Midnight monsoon over Bengaluru Bayfront. Venom & six syndicate bosses have hijacked the grid—swing out, bond with Symbiote [B], and unlock Architect Zero-1's Chronicle.",
    },
    "02-world1-2024": {
      label: "ACT I · 2024 ORIGIN KERNEL",
      file: "/assets/audio/02-world1-2024.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Act I: Web-Swing through 3 Slipstream Rings to compile IBM Cloud Healthcare, Socket.io Weather Radars, C++ bridges & Dubey GPT.",
    },
    "03-world2-internships": {
      label: "ACT II–III · SYNDICATE & ELECTRO (-30% LAG)",
      file: "/assets/audio/03-world2-internships.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Acts II–III: Battle Bridge Enforcers & Electro Surge—unlocking StockiFy A/B funnels, Ceeras +25% speed & Trapigo -30% Redis.",
    },
    "04-world2-systems": {
      label: "ACT IV–V · IRON RHINO & DOC OCTO-ARM",
      file: "/assets/audio/04-world2-systems.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Acts IV–V: Smash Iron Rhino & Doc Octo-Arm's mechanical tentacles to deploy SIH <2s LLM Scoring, AdFit AI & Pulse ServerGuard.",
    },
    "05-world3-znow": {
      label: "ACT VI · SKY GOBLIN, KRAVEN & VIZVA 50+",
      file: "/assets/audio/05-world3-znow.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Act VI: Clear Sky Goblin & Kraven on the South Bridge—chronicling Raushan evaluating 50+ engineers at Vizva Consultancy.",
    },
    "06-world3-localkart-gate": {
      label: "FINALE · 15M KIRANA MESH",
      file: "/assets/audio/06-world3-localkart-gate.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Finale Gate: LocalKart 4-app Flutter Geohash grid empowering 15M+ kiranas at 0% commission.",
    },
    "07-symbiote-siege": {
      label: "ACT VII · ZNOW & SYMBIOTE OUTBREAK",
      file: "/assets/audio/07-symbiote-siege.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Act VII: Trigger Black Symbiote Surge [B] in Koramangala Plaza to forge Znow's 4-app <10-minute hot coffee monorepo.",
    },
    "08-venom-showdown": {
      label: "ACT VIII · VENOM SYMBIOTE FINALE",
      file: "/assets/audio/08-venom-showdown.wav",
      sourceType: "ai-narrator",
      subtitle:
        "Act VIII Boss Showdown: Defeat Venom atop Bayfront Citadel using [R] Parries & [X] Finishers to liberate all 8 Chapters!",
    },
  },
};

export function useVoiceStory() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [manifest, setManifest] = useState<VoiceManifest>(DEFAULT_MANIFEST);
  const [autoNarrate, setAutoNarrate] = useState(false);
  const [activeChapterKey, setActiveChapterKey] = useState<VoiceTrackKey>("01-spawn-intro");
  const [playingTrackKey, setPlayingTrackKey] = useState<VoiceTrackKey | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceStatusLabel, setVoiceStatusLabel] = useState("COMMS STANDBY · ACT 0 · SPIDER-VERSE");
  const [activeSubtitle, setActiveSubtitle] = useState<string>("");

  useEffect(() => {
    let mounted = true;
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const handleEnded = () => {
      if (!mounted) return;
      setPlayingTrackKey(null);
      setIsSpeaking(false);
    };

    const handlePause = () => {
      if (!mounted || audio.ended) return;
      setIsSpeaking(false);
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);

    fetch("/assets/audio/manifest.json", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.tracks) setManifest(data);
      })
      .catch(() => {});

    return () => {
      mounted = false;
      audio.pause();
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
    };
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlayingTrackKey(null);
    setIsSpeaking(false);
    const track = manifest.tracks[activeChapterKey];
    setVoiceStatusLabel(`COMMS READY · ${(track?.label || "CHAPTER").toUpperCase()}`);
  }, [activeChapterKey, manifest]);

  const playTrack = useCallback(
    async (key: VoiceTrackKey) => {
      const audio = audioRef.current;
      const track = manifest.tracks[key] ?? DEFAULT_MANIFEST.tracks[key];
      if (!audio || !track?.file) return;

      try {
        audio.pause();
        audio.src = track.file;
        audio.currentTime = 0;
        setPlayingTrackKey(key);
        setActiveChapterKey(key);
        await audio.play();
        setIsSpeaking(true);

        if (track.subtitle) {
          setActiveSubtitle(track.subtitle);
        }

        setVoiceStatusLabel(`VEGA AI · ${track.label.toUpperCase()}`);
      } catch {
        setPlayingTrackKey(null);
        setIsSpeaking(false);
        setVoiceStatusLabel("TAP COMMS OR PRESS [G] FOR AI BRIEFING");
      }
    },
    [manifest]
  );

  const toggleTrack = useCallback(
    (key: VoiceTrackKey) => {
      if (isSpeaking && playingTrackKey === key) {
        stop();
      } else {
        setAutoNarrate(true);
        void playTrack(key);
      }
    },
    [isSpeaking, playTrack, playingTrackKey, stop]
  );

  const startGuidedStory = useCallback(() => {
    setAutoNarrate(true);
    void playTrack(activeChapterKey);
  }, [activeChapterKey, playTrack]);

  const toggleAutoNarrate = useCallback(() => {
    setAutoNarrate((prev) => {
      const next = !prev;
      if (next) {
        void playTrack(activeChapterKey);
      } else {
        stop();
      }
      return next;
    });
  }, [activeChapterKey, playTrack, stop]);

  const syncScrollWorld = useCallback(
    (world: WorldId, inSystemsZone: boolean, inLocalKartZone: boolean) => {
      let nextKey: VoiceTrackKey = "01-spawn-intro";
      if (world === "world-1") nextKey = "02-world1-2024";
      else if (world === "world-2") nextKey = inSystemsZone ? "04-world2-systems" : "03-world2-internships";
      else if (world === "world-3") nextKey = inLocalKartZone ? "08-venom-showdown" : "07-symbiote-siege";
      else if (world === "final-gate") nextKey = "06-world3-localkart-gate";

      setActiveChapterKey((prev) => {
        if (prev === nextKey) return prev;
        const track = manifest.tracks[nextKey] ?? DEFAULT_MANIFEST.tracks[nextKey];
        if (!isSpeaking) {
          setVoiceStatusLabel(`COMMS READY · ${(track?.label || nextKey).toUpperCase()}`);
        }
        if (autoNarrate) {
          void playTrack(nextKey);
        }
        return nextKey;
      });
    },
    [autoNarrate, isSpeaking, manifest.tracks, playTrack]
  );

  return {
    autoNarrate,
    activeChapterKey,
    playingTrackKey,
    isSpeaking,
    voiceStatusLabel,
    activeSubtitle,
    toggleTrack,
    startGuidedStory,
    toggleAutoNarrate,
    stop,
    syncScrollWorld,
  };
}
