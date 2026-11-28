import type { VoiceTrackKey } from "./portfolioData";

export type MissionTargetType = "rings" | "drones" | "cores" | "boss" | "beacon";

export interface SciFiMission {
  index: number;
  id: string;
  codename: string;
  district: string;
  sectionId: string;
  missionObjective: string;
  briefingLine: string;
  chronicleTitle: string;
  chronicleStory: string;
  victoryLine: string;
  targetType: MissionTargetType;
  targetCount: number;
  xpReward: number;
  eraBadge: string;
  trackKey: VoiceTrackKey;
  accent: "cyan" | "indigo" | "amber" | "emerald";
  deliverables: string[];
}

export const ACT0_PROLOGUE = {
  id: "act0",
  codename: "PROTOCOL ZERO-1 · BENGALURU BAYFRONT",
  briefingLine:
    "The silicon monsoon is rising above Bengaluru. Ignite the Web-Wings Glider, clear all 5 Sector Missions, and unlock Raushan Dubey's Complete Chronicle.",
  chronicleTitle: "Prologue: Awakening of Architect Zero-1",
  chronicleStory:
    "2024–2026, Bengaluru. As monolithic legacy platforms buckle under city-scale latency, Technical Founder Raushan Dubey — codename Architect Zero-1 — launches over the sunlit waterfront bay. Armed with 4-app monorepos and real-time telemetry, every sector victory decrypts a real chapter from his engineering history.",
};

export const SCIFI_MISSIONS: SciFiMission[] = [
  {
    index: 0,
    id: "mission-1",
    codename: "ACT I · ORIGIN KERNEL",
    district: "HSR TRAINING DOCKS",
    sectionId: "world-1",
    missionObjective: "Fly through 3 Cyan Sky-Gates",
    briefingLine:
      "2024 Origin Code Sector: Pilot through 3 holographic sky-gates above the docks to compile the Healthcare IBM Kernel, Socket.io Weather Radar, Smart AI Calculator & Dubey GPT.",
    chronicleTitle: "Chapter 01 · The 2024 Genesis Kernel",
    chronicleStory:
      "In the forge of 2024, analog systems fractured under manual queues. Raushan built his core foundation: a full-stack Healthcare Scheduler on IBM Cloud, a Flutter + Socket.io Weather Radar streaming live storm telemetry, a multilingual voice Smart AI Calculator, and Dubey GPT on TensorFlow. Every committed bug fix forged a sharper architect.",
    victoryLine: "Origin Kernel compiled! Chapter 01 added to your Icon History.",
    targetType: "rings",
    targetCount: 3,
    xpReward: 750,
    eraBadge: "2024 · FOUNDATIONS",
    trackKey: "02-world1-2024",
    accent: "cyan",
    deliverables: [
      "Healthcare Scheduler (IBM Cloud + React/Node)",
      "Adv Weather Radar (Flutter + Socket.io + C++/Swift)",
      "Smart AI Calculator (Voice NLP Engine)",
      "Dubey GPT Bot + E-Commerce / Spotify / VOD",
    ],
  },
  {
    index: 1,
    id: "mission-2",
    codename: "ACT II · SIEGE OF LATENCY",
    district: "STARTUP GUILD CORRIDOR",
    sectionId: "world-2",
    missionObjective: "Blast 4 Red Latency Drones [Click / F]",
    briefingLine:
      "Three live startups are under attack by N+1 query storms and broken onboarding funnels! Aim and pulse-strike all 4 Anomaly Drones to unlock -30% Redis Overdrive.",
    chronicleTitle: "Chapter 02 · The 2025 Velocity Wars",
    chronicleStory:
      "2025 pushed Raushan into live startup battlefields. At Bluestock Fintech he engineered onboarding UX and executed 3 A/B conversion experiments. At Ceeras he shipped 6+ React modules with 25% faster cycle time and zero regressions. Then at Trapigo, facing blocked concurrent traffic across 15+ Laravel REST APIs, he eliminated N+1 queries and wired Redis caching — slashing live API latency by 30%.",
    victoryLine: "Latency drones neutralized! +25% Velocity and -30% Latency decrypted.",
    targetType: "drones",
    targetCount: 4,
    xpReward: 950,
    eraBadge: "FEB–SEP 2025 · GUILDS",
    trackKey: "03-world2-internships",
    accent: "indigo",
    deliverables: [
      "Bluestock Fintech: A/B Conversion Optimization",
      "Ceeras: 6+ React Modules (+25% Ship Speed)",
      "Trapigo: 15+ Laravel REST APIs (-30% Latency)",
    ],
  },
  {
    index: 2,
    id: "mission-3",
    codename: "ACT III · AI FORGE IGNITION",
    district: "INDIRANAGAR AI ARMORY",
    sectionId: "world-2",
    missionObjective: "Collect 4 Armory Forge Cores",
    briefingLine:
      "Ignite five real-world systems simultaneously! Swoop through or click the 4 glowing Armory Diamond Cores to bring SIH, AdFit AI, Pulse & Bhaktinama online.",
    chronicleTitle: "Chapter 03 · Five Engines Online",
    chronicleStory:
      "Beyond guild walls, Raushan ignited the AI Forge solo: Student Internship Hub scoring candidate fit in under 2 seconds via OpenAI/Anthropic; AdFit AI analyzing landing pages on Next.js 15 with an SSRF-hardened GPT-4o crawler; Pulse unifying iOS, Android, Linux, Windows & Web under 100ms Firestore sync; Bhaktinama serving live devotees and verified pandits on bhaktinama.com; plus Healthcare RBAC logistics.",
    victoryLine: "AI Forge ignited at sub-100 millisecond sync! Chapter 03 unlocked.",
    targetType: "cores",
    targetCount: 4,
    xpReward: 1000,
    eraBadge: "2025 · 5 LIVE SYSTEMS",
    trackKey: "04-world2-systems",
    accent: "cyan",
    deliverables: [
      "Student Internship Hub (<2s AI Scoring)",
      "AdFit AI (Next.js 15 + GPT-4o + Prisma)",
      "Pulse (<100ms 5-Platform Flutter Sync)",
      "Bhaktinama (bhaktinama.com Production)",
    ],
  },
  {
    index: 3,
    id: "mission-4",
    codename: "BOSS FIGHT · THE COLD-LAG MONOPOLY",
    district: "KORAMANGALA · ZNOW TOWER",
    sectionId: "znow",
    missionObjective: "Shatter Znow Boss Core (4 Hits)",
    briefingLine:
      "BOSS ALERT! The 40-Minute Cold Delivery & Rs 40 Lakh Dark-Store Monopoly is locking down Koramangala! Strike the Amber Boss Core 4 times to ignite Znow's <10m Engine!",
    chronicleTitle: "Chapter 04 · Boss Defeated: Znow <10m Grid",
    chronicleStory:
      "Evaluating 50+ engineers at Vizva Consultancy sharpened his tactical edge for 2026's Boss Arena: legacy food apps burned 40 minutes delivering cold espresso while warehouses drained Rs 40L+ capex. Raushan solo-architected Znow — a 4-app React Native 0.86 / Expo 52 + Firebase monorepo featuring 0ms cold-boot splash, a Koramangala 3.5km geodesic club, an 11-step deterministic state machine, and 4x4 ft Partner Cafe Connect achieving sub-10 minute coffee delivery.",
    victoryLine: "Monopoly shattered! Znow 4-App Engine unleashed across Bengaluru!",
    targetType: "boss",
    targetCount: 4,
    xpReward: 1250,
    eraBadge: "2026 · BOSS VICTORY",
    trackKey: "05-world3-znow",
    accent: "amber",
    deliverables: [
      "Znow Consumer, Barista POS, Rider & Admin Apps",
      "0ms Android 12+ Frame-0 Dynamic Splash",
      "Dual-Mode 150-250 sq.ft + 4x4 ft Zero-Capex Pods",
    ],
  },
  {
    index: 4,
    id: "mission-5",
    codename: "FINALE · 15M KIRANA CONVERGENCE",
    district: "CO-OP HELIPAD · LOCALKART SPIRE",
    sectionId: "localkart",
    missionObjective: "Activate Emerald Satellite Beacon",
    briefingLine:
      "Final Protocol! Fly toward or Pulse-Lock the Emerald Satellite Beacon above Indiranagar to bring 15 Million Kirana Stores online at Zero Commission!",
    chronicleTitle: "Chapter 05 · Architect Legend · LocalKart",
    chronicleStory:
      "In the final act, Raushan turned quick commerce upside down. Instead of crushing local merchants with 25% commissions, he architected LocalKart — a 4-app Flutter 3.x / Dart 3.9 monorepo giving India's 15M+ kiranas Base32 150m geohash storefronts, <150ms Riverpod Firestore telemetry, USAGE_ALARM rider sirens, and Zero-SMS phone auth on flat Rs 299/mo SaaS. 100% Legend Status achieved — the Co-Op Gate awaits.",
    victoryLine: "Legend Protocol complete! Full Architect Chronicle unlocked!",
    targetType: "beacon",
    targetCount: 1,
    xpReward: 1500,
    eraBadge: "2026 · LEGEND 100%",
    trackKey: "06-world3-localkart-gate",
    accent: "emerald",
    deliverables: [
      "4 Decoupled Flutter Web & Mobile Portals",
      "Base32 150m Geohash Polygon Routing",
      "USAGE_ALARM Sirens + Rs 299/mo 0% Commission",
    ],
  },
];
