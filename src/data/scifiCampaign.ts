import type { VoiceTrackKey } from "./portfolioData";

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
  targetType: "swing-gates" | "enforcers" | "phantom-boss" | "titan-boss" | "satellite";
  targetCount: number;
  xpReward: number;
  eraBadge: string;
  trackKey: VoiceTrackKey;
  accent: "cyan" | "indigo" | "amber" | "emerald";
  deliverables: string[];
}

export const ACT0_PROLOGUE = {
  id: "act-0",
  codename: "ARCHITECT ZERO-1",
  briefingLine:
    "2026 · Koramangala Bayfront Skyline. Legacy Cold-Lag Synths and 40-minute monopolies are jamming city commerce. Web-Swing into patrol, parry incoming strikes, and restore Raushan Dubey's engineering Chronicle.",
  chronicleTitle: "Prologue: The Architect Awakens Over Bengaluru",
  chronicleStory:
    "In an ultra-competitive engineering grid dominated by bloated apps and 40-minute delivery queues, Architect Zero-1 stepped forward from zero external capital—fusing sub-150ms telemetry with city-scale execution.",
};

export const SCIFI_MISSIONS: SciFiMission[] = [
  {
    index: 0,
    id: "mission-1",
    codename: "ACT I · NIGHTFALL SWING TRIAL",
    district: "HSR TRAINING DOCKS",
    sectionId: "world-1",
    missionObjective: "Web-Swing [J / RMB] through 3 Aerial Slipstream Rings",
    briefingLine:
      "Act I: Latch your web lines onto the glass towers and swing through 3 glowing sky-rings to compile the 2024 Origin Kernels.",
    chronicleTitle: "Chapter 01: The 2024 Origin Kernels (IBM, Socket.io & Flutter)",
    chronicleStory:
      "Long before city-scale commerce grids, 2024 was forged in pure fundamentals: architecting the IBM Cloud Healthcare Scheduler, building sub-50ms Socket.io Weather Radars, C++/Swift Flutter bridges, and early neural Dubey GPT assistants.",
    victoryLine: "SKY-RINGS CLEARED! 2024 Origin Kernels compiled into the Architect Archive.",
    targetType: "swing-gates",
    targetCount: 3,
    xpReward: 400,
    eraBadge: "2024 · ORIGIN",
    trackKey: "02-world1-2024",
    accent: "cyan",
    deliverables: [
      "Healthcare IBM Cloud Scheduler",
      "Socket.io Adv Weather App (Flutter/C++)",
      "Smart AI Calculator & Dubey GPT",
    ],
  },
  {
    index: 1,
    id: "mission-2",
    codename: "ACT II · SYNDICATE ROOFTOP AMBUSH",
    district: "TRAPIGO GUILD CORRIDOR",
    sectionId: "world-2",
    missionObjective: "Fight & defeat 4 Synth Enforcers & Shield Brutes ([F]/Click Strike, [R] Parry)",
    briefingLine:
      "Act II: Crimson Latency Enforcers seized the Trapigo rooftops! Web-Zip strike them down and parry incoming crimson attacks to slash API lag.",
    chronicleTitle: "Chapter 02: Trapigo & StockiFy (30% Latency Crush & +25% Speed)",
    chronicleStory:
      "Inside Feb–Sep 2025 startup battlegrounds, Raushan refactored 15+ N+1 bottlenecks on Laravel 11 & MySQL with Redis caching to slash p95 API latency by 30%, engineered live fintech A/B funnels at StockiFy, and accelerated React workflows by 25%.",
    victoryLine: "ENFORCER SQUAD NEUTRALIZED! Guild Corridor telemetry unlocked.",
    targetType: "enforcers",
    targetCount: 4,
    xpReward: 550,
    eraBadge: "FEB–SEP 2025 · GUILDS",
    trackKey: "03-world2-internships",
    accent: "indigo",
    deliverables: [
      "-30% Backend Latency on 15+ Laravel APIs",
      "+25% React Delivery Velocity (A/B Tested)",
      "Live Production Ops on bhaktinama.com",
    ],
  },
  {
    index: 2,
    id: "mission-3",
    codename: "ACT III · THE LATENCY PHANTOM",
    district: "SIH AI TOWER PLAZA",
    sectionId: "r-2-4",
    missionObjective: "Defeat the N+1 Latency Phantom Mini-Boss (4 Strikes · Watch Red Parry Rings!)",
    briefingLine:
      "Act III Mini-Boss Alert: The N+1 Latency Phantom guards the AI Tower. Time your [R] Parry to stun his shield and unleash combos!",
    chronicleTitle: "Chapter 03: The 5-System Foundry (SIH AI, AdFit & Pulse Guard)",
    chronicleStory:
      "Raushan deployed 5 live autonomous platforms back-to-back: Student Internship Hub (<2s OpenAI/Anthropic resume scoring + 5-stage state machine), SSRF-hardened AdFit AI crawlers, Pulse ServerGuard (<100ms alerts), and WebSocket TaskFlow.",
    victoryLine: "LATENCY PHANTOM SHATTERED! Autonomous AI systems online.",
    targetType: "phantom-boss",
    targetCount: 4,
    xpReward: 700,
    eraBadge: "MID 2025 · 5 LIVE SYSTEMS",
    trackKey: "04-world2-systems",
    accent: "indigo",
    deliverables: [
      "Student Internship Hub (<2s AI Scoring)",
      "SSRF-Safe AdFit AI SaaS (Next.js + Postgres)",
      "Pulse ServerGuard (<100ms WebSocket Alerts)",
    ],
  },
  {
    index: 3,
    id: "mission-4",
    codename: "ACT IV · MONOPOLY TITAN BOSS FIGHT",
    district: "KORAMANGALA · ZNOW ARENA",
    sectionId: "znow",
    missionObjective: "Shatter the 40-Min Cold-Lag Titan (6 Heavy Strikes + [X] Focus Finisher)",
    briefingLine:
      "Final Boss Alert! The 40-Minute Cold-Lag Titan is locking Koramangala! Build Focus with strikes & parries, then unleash your [X] Finisher!",
    chronicleTitle: "Chapter 04: Vizva 50+ Engineers & Znow <10m Coffee Monorepo",
    chronicleStory:
      "After evaluating 50+ enterprise engineers at Vizva Consultancy, Raushan engineered Znow alone: 4 synchronized React Native apps + Razorpay/Maps orchestration pairing 250 sq.ft micro dark pods with zero-capex 4x4 cafe counters for sub-10-minute hot delivery.",
    victoryLine: "MONOPOLY TITAN DEFEATED! Sub-10m Znow quick-commerce grid live!",
    targetType: "titan-boss",
    targetCount: 6,
    xpReward: 1000,
    eraBadge: "DEC 2025–2026 · FOUNDER",
    trackKey: "05-world3-znow",
    accent: "amber",
    deliverables: [
      "Evaluated 50+ Engineers at Vizva Consultancy",
      "Znow 4-App React Native Monorepo (<10m Delivery)",
      "Hybrid Dark Pod + Zero-Capex 4x4ft Host Model",
    ],
  },
  {
    index: 4,
    id: "mission-5",
    codename: "ACT V · LOCALKART KIRANA BEACON",
    district: "BAYFRONT CO-OP HELIPAD",
    sectionId: "localkart",
    missionObjective: "Swing & Dive-Launch into the Emerald Geohash Satellite",
    briefingLine:
      "Final Ascent! Dive across the suspension bridge and fire your Web-Pulse to ignite the LocalKart Emerald Satellite across 15M+ neighborhood kiranas.",
    chronicleTitle: "Chapter 05: LocalKart — Empowering 15M+ Kiranas at 0% Commission",
    chronicleStory:
      "To safeguard local commerce across India, Raushan architected LocalKart: 4 Flutter apps running sub-150ms Base32 Geohash radius matching, atomic Firestore rider allocation, and a disruptive ₹299/month SaaS model at 0% commission.",
    victoryLine: "EMERALD BEACON LIT! 100% of Architect Zero-1 Chronicle Restored!",
    targetType: "satellite",
    targetCount: 1,
    xpReward: 1200,
    eraBadge: "2026 · 15M+ KIRANA MESH",
    trackKey: "06-world3-localkart-gate",
    accent: "emerald",
    deliverables: [
      "LocalKart 4-App Flutter Quick-Commerce Grid",
      "<150ms Base32 Geohash & Atomic Allocation",
      "0% Commission · ₹299/mo Empowering 15M+ Kiranas",
    ],
  },
];
