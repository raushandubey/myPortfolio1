import type { VoiceTrackKey } from "./portfolioData";

export interface SciFiMission {
  index: number;
  id: string;
  codename: string;
  district: string;
  sectionId: string;
  bossName?: string;
  missionObjective: string;
  briefingLine: string;
  chronicleTitle: string;
  chronicleStory: string;
  victoryLine: string;
  targetType:
    | "swing-gates"
    | "enforcers"
    | "electro"
    | "rhino"
    | "ock"
    | "goblin-kraven"
    | "symbiote-squad"
    | "venom";
  targetCount: number;
  xpReward: number;
  eraBadge: string;
  trackKey: VoiceTrackKey;
  accent: "cyan" | "indigo" | "amber" | "emerald";
  deliverables: string[];
}

export const ACT0_PROLOGUE = {
  id: "act-0",
  codename: "SPIDER-VERSE · ARCHITECT ZERO-1",
  briefingLine:
    "Midnight monsoon over Bengaluru Bayfront. Venom and six rogue syndicate bosses have fractured the city grid. Swing through the skyline, master the Symbiote Suit [B], and reclaim every chapter of Raushan Dubey's engineering Chronicle.",
  chronicleTitle: "Prologue: Nightfall Over Bengaluru — Rise of the Solo Architect",
  chronicleStory:
    "When venture monopolies locked urban speed behind 40-minute wait queues and bloated cloud infrastructure, one builder in Bengaluru engineered an entire dual-grid counteroffensive from scratch. Across eight relentless chapters—from 2024 solo experiments to city-wide 4-app monorepos—Raushan Dubey proved that relentless systems mastery defeats brute capital.",
};

export const SCIFI_MISSIONS: SciFiMission[] = [
  {
    index: 0,
    id: "mission-1",
    codename: "ACT I · NIGHTFALL WEB-SWING",
    district: "HSR TRAINING DOCKS",
    sectionId: "world-1",
    missionObjective: "Web-Swing [J / RMB] through 3 High-Altitude Slipstream Rings",
    briefingLine:
      "Act I: Test your web-shooters along the flooded avenue! Latch onto skyscraper spires and swing through 3 aerial rings to boot the 2024 Origin Kernels.",
    chronicleTitle: "Chapter 01: The 2024 Origin Kernels — First Silicon Crucible",
    chronicleStory:
      "Long before city-scale delivery grids, 2024 was forged through late-night architecture sprints and shipped full-stack prototypes. Collaborating on the IBM Cloud Healthcare Scheduler taught disciplined slot locking and transactional reliability. Next came Socket.io Weather Radars built with native Flutter C++ and Swift bridges, smart AI telemetry calculators, and early conversational agents—turning raw code experiments into production reflexes.",
    victoryLine: "SLIPSTREAM RINGS CLEARED! 2024 Origin Kernels compiled into the Chronicle.",
    targetType: "swing-gates",
    targetCount: 3,
    xpReward: 400,
    eraBadge: "2024 · ORIGIN",
    trackKey: "02-world1-2024",
    accent: "cyan",
    deliverables: [
      "Healthcare IBM Cloud Scheduler",
      "Adv Weather App (Socket.io + C++/Swift)",
      "Smart AI Calculator & Dubey GPT",
    ],
  },
  {
    index: 1,
    id: "mission-2",
    codename: "ACT II · BRIDGE SYNDICATE AMBUSH",
    district: "SUSPENSION BRIDGE",
    sectionId: "world-2",
    missionObjective: "Defeat 4 Syndicate Enforcers on the Bayfront Bridge ([F] Strike, [R] Parry)",
    briefingLine:
      "Act II: Armed Syndicate Enforcers locked down the Bayfront bridge! Zip-strike their squad down and watch for crimson parry rings to smash frontend bottlenecks.",
    chronicleTitle: "Chapter 02: StockiFy & Ceeras — High-Velocity Frontend Combat",
    chronicleStory:
      "Stepping into live startup battlegrounds in early 2025 demanded instant shipping under metric scrutiny. At StockiFy, Raushan orchestrated conversion-critical A/B onboarding funnels across live retail investors. Moving into Ceeras as a Frontend Lead Intern, he rebuilt component pipelines, hardened responsive state machines, and drove team React velocity up by 25% without sacrificing visual craft.",
    victoryLine: "BRIDGE CLEARED! Fintech funnels & +25% React velocity restored.",
    targetType: "enforcers",
    targetCount: 4,
    xpReward: 500,
    eraBadge: "FEB–JUN 2025 · FRONTEND OPS",
    trackKey: "03-world2-internships",
    accent: "indigo",
    deliverables: [
      "StockiFy Live Fintech A/B Onboarding",
      "Ceeras +25% React Engineering Velocity",
      "Production Web & Payment Gateways",
    ],
  },
  {
    index: 2,
    id: "mission-3",
    codename: "ACT III · ELECTRO GRID OVERLOAD",
    district: "TRAPIGO SUBSTATION",
    sectionId: "r-2-3",
    bossName: "ELECTRO SURGE",
    missionObjective: "Defeat ELECTRO SURGE (4 Strikes · Time [R] Parry against Lightning Halo!)",
    briefingLine:
      "Act III Villain Alert: Electro is hijacking Bengaluru's database powerlines with N+1 surge lag! Strike his plasma core and crush API latency by 30%!",
    chronicleTitle: "Chapter 03: Trapigo & Bhaktinama — Slashing p95 Latency by 30%",
    chronicleStory:
      "High voltage alone collapses without backend discipline. Inside Trapigo's production Laravel 11 and MySQL core, Raushan tracked down choking N+1 database queries across 15+ mission-critical APIs. By engineering composite indexes, eager-loading joins, and multi-tier Redis cache invalidation, he cut p95 API latency by 30%—simultaneously delivering full-stack architecture powering live traffic on bhaktinama.com.",
    victoryLine: "ELECTRO SHORT-CIRCUITED! Redis overdrive online (-30% p95 latency).",
    targetType: "electro",
    targetCount: 4,
    xpReward: 650,
    eraBadge: "MID 2025 · BACKEND OVERDRIVE",
    trackKey: "03-world2-internships",
    accent: "cyan",
    deliverables: [
      "-30% Backend Latency Across 15+ APIs",
      "Redis Caching & Composite MySQL Indexing",
      "Live Production Launch: bhaktinama.com",
    ],
  },
  {
    index: 3,
    id: "mission-4",
    codename: "ACT IV · IRON RHINO EXPRESSWAY",
    district: "WEST EXPRESSWAY",
    sectionId: "r-2-5",
    bossName: "IRON RHINO",
    missionObjective: "Shatter IRON RHINO's Titanium Armor (5 Heavy Hits · Use [X] Focus Finisher!)",
    briefingLine:
      "Act IV Boss Alert: Iron Rhino is charging the West Expressway deck! Parry his ramming strike to crack his titanium armor!",
    chronicleTitle: "Chapter 04: Security & Uptime — AdFit AI, Pulse Guard & TaskFlow",
    chronicleStory:
      "Enterprise infrastructure cannot crumble under heavy load or malicious payloads. Raushan shipped three resilient SaaS systems in parallel: AdFit AI featuring strict Zod schemas and SSRF-hardened web crawlers over Next.js and PostgreSQL; Pulse ServerGuard delivering sub-100ms WebSocket downtime telemetry; and TaskFlow orchestrating multi-user real-time workspaces.",
    victoryLine: "IRON RHINO SHATTERED! SSRF-hardened AI & <100ms monitoring secured.",
    targetType: "rhino",
    targetCount: 5,
    xpReward: 750,
    eraBadge: "2025 · SECURITY & TELEMETRY",
    trackKey: "04-world2-systems",
    accent: "amber",
    deliverables: [
      "AdFit AI SaaS (Next.js + Postgres + SSRF Guard)",
      "Pulse ServerGuard (<100ms Live Telemetry)",
      "TaskFlow Real-Time Socket Engine",
    ],
  },
  {
    index: 4,
    id: "mission-5",
    codename: "ACT V · DOC OCTO-ARM PLAZA",
    district: "SIH AI TOWER",
    sectionId: "r-2-4",
    bossName: "DOC OCTO-ARM",
    missionObjective: "Defeat DOC OCTO-ARM & his 4 Mechanical Tentacles (5 Hits!)",
    briefingLine:
      "Act V Boss Alert: Doc Octo-Arm hijacked the SIH AI Tower with four neural arms! Parry his steel claws and restore sub-2-second AI orchestration!",
    chronicleTitle: "Chapter 05: Student Internship Hub — Multi-LLM Career State Machine",
    chronicleStory:
      "Recruiters drowned under thousands of unstructured resumes until Raushan engineered the Student Internship Hub: an autonomous OpenAI GPT-4o and Anthropic scoring pipeline executing full skill-fit evaluation in under two seconds. Backed by a rigorous 5-stage stateful hiring workflow and PHPUnit-hardened Laravel endpoints, the platform turned manual chaos into deterministic matching.",
    victoryLine: "DOC OCTO-ARM TOPPLED! <2s autonomous LLM evaluation online.",
    targetType: "ock",
    targetCount: 5,
    xpReward: 850,
    eraBadge: "2025 · APPLIED AI FOUNDRY",
    trackKey: "04-world2-systems",
    accent: "indigo",
    deliverables: [
      "OpenAI + Anthropic <2s Resume Matching",
      "5-Stage Deterministic Hiring State Machine",
      "Live Cloud Platform Deployment",
    ],
  },
  {
    index: 5,
    id: "mission-6",
    codename: "ACT VI · SKY GOBLIN & KRAVEN SKYLINE",
    district: "VIZVA SKY-BRIDGE",
    sectionId: "mini-boss-vizva",
    bossName: "GOBLIN & KRAVEN DUO",
    missionObjective: "Take down SKY GOBLIN & KRAVEN THE HUNTER guarding the Second Bridge!",
    briefingLine:
      "Act VI Ambush! Sky Goblin is dive-bombing from above while Kraven locks sniper sightlines from the bridge! Clear both rogues cleanly!",
    chronicleTitle: "Chapter 06: Vizva Consultancy — Auditing 50+ Enterprise Engineers",
    chronicleStory:
      "Between December 2025 and April 2026, Raushan operated behind enemy technical screens at Vizva Consultancy—auditing and evaluating over 50 senior Java, .NET, Python, and DevOps engineers for US enterprise deployments. Assessing fifty architectural minds sharpened his own bar for distributed systems, zero-latency trade-offs, and solo venture scale.",
    victoryLine: "GOBLIN & KRAVEN DEFEATED! Architecture command credentials verified.",
    targetType: "goblin-kraven",
    targetCount: 2,
    xpReward: 900,
    eraBadge: "DEC 2025–APR 2026 · VIZVA",
    trackKey: "05-world3-znow",
    accent: "amber",
    deliverables: [
      "Evaluated 50+ Enterprise Software Engineers",
      "Java / .NET / Python / DevOps System Rubrics",
      "Executive Venture Architecture Readiness",
    ],
  },
  {
    index: 6,
    id: "mission-7",
    codename: "ACT VII · ZNOW & SYMBIOTE OUTBREAK",
    district: "KORAMANGALA · ZNOW ARENA",
    sectionId: "znow",
    missionObjective: "Press [B] for SYMBIOTE SURGE & defeat 3 Symbiote Hunters in Znow Plaza!",
    briefingLine:
      "Act VII Alert! Symbiote spores have overrun Koramangala! Press [B] to bond with the Black Symbiote Suit for 2x damage and crush the cold-lag siege!",
    chronicleTitle: "Chapter 07: Znow — The 4-App <10-Minute Coffee Q-Commerce Monorepo",
    chronicleStory:
      "Why settle for cold, 40-minute aggregator delivery? Raushan solo-built Znow: a 4-application React Native monorepo unifying Customer, Host, Delivery Partner, and Fleet Control apps over Firebase, Razorpay webhooks, and Google Maps. By pairing compact 150–250 sq.ft micro dark store pods with zero-capex 4x4ft existing cafe counters, Znow unlocks sub-10-minute hot delivery with razor unit economics.",
    victoryLine: "SYMBIOTE HORDE CRUSHED! Znow <10m quick-commerce grid armed.",
    targetType: "symbiote-squad",
    targetCount: 3,
    xpReward: 1050,
    eraBadge: "2026 · FOUNDER ARENA I",
    trackKey: "07-symbiote-siege",
    accent: "amber",
    deliverables: [
      "4-App React Native Monorepo (<10m Coffee)",
      "Hybrid Dark Pod + Zero-Capex 4x4ft Cafe Model",
      "Razorpay Webhooks & Live Rider Dispatch",
    ],
  },
  {
    index: 7,
    id: "mission-8",
    codename: "ACT VIII · VENOM SYMBIOTE SHOWDOWN",
    district: "LOCALKART BAYFRONT CITADEL",
    sectionId: "localkart",
    bossName: "VENOM · SYMBIOTE OVERLORD",
    missionObjective: "Defeat VENOM (8 Strikes · Unleash Symbiote [B] + [R] Parry + [X] Finishers!)",
    briefingLine:
      "FINAL ACT SHOWDOWN! Venom has emerged with full symbiote tentacles atop LocalKart Plaza! Combine Parries, Symbiote Strikes, and Finishers to liberate 15M+ kiranas!",
    chronicleTitle: "Chapter 08: LocalKart — Empowering 15M+ Indian Kiranas at 0% Commission",
    chronicleStory:
      "For his crowning architecture, Raushan refused to build another fee-extracting middleman. He architected LocalKart from first principles: 4 decoupled Flutter applications backed by Firebase Cloud Functions, Base32 150-meter Geohash perimeter queries, and atomic rider allocation locking. Priced as a disruptive ₹299/month SaaS with 0% commission, LocalKart equips India's 15M+ neighborhood kiranas to dispatch hyperlocal orders in 15 minutes—and stands ready for your engineering team.",
    victoryLine: "VENOM DEFEATED! 100% OF SPIDER-VERSE ARCHITECT ZERO-1 CHRONICLE UNLOCKED!",
    targetType: "venom",
    targetCount: 8,
    xpReward: 1500,
    eraBadge: "2026 · GRAND FINALE",
    trackKey: "08-venom-showdown",
    accent: "emerald",
    deliverables: [
      "LocalKart 4-App Flutter Grid (<150ms Geohash)",
      "Atomic Rider Allocation & High-Priority Sirens",
      "0% Commission · ₹299/mo Empowering 15M+ Kiranas",
    ],
  },
];
