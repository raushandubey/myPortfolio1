export type WorldId = "spawn" | "world-1" | "world-2" | "world-3" | "final-gate";
export type FilterCategory = "all" | "bosses" | "relics" | "guilds";
export type VoiceTrackKey =
  | "01-spawn-intro"
  | "02-world1-2024"
  | "03-world2-internships"
  | "04-world2-systems"
  | "05-world3-znow"
  | "06-world3-localkart-gate"
  | "07-symbiote-siege"
  | "08-venom-showdown";

export interface LoreItem {
  era: string;
  type: string;
  title: string;
  subtitle: string;
  image?: string;
  problem: string;
  solution: string;
  highlights: string[];
  tech: string[];
  links: { label: string; url: string; primary?: boolean }[];
}

export interface QuestCardItem {
  id: string;
  badge: string;
  title: string;
  role?: string;
  description: string;
  xp: number;
  questTitle: string;
  category: Exclude<FilterCategory, "all">;
  side: "left" | "right";
  image?: string;
  tags: string[];
  inspectId: string;
  primaryLink?: { label: string; url: string };
  docLinks?: { label: string; url: string }[];
}

export const HERO_STATS = [
  { label: "SYSTEMS ARCHITECTURE", value: 94 },
  { label: "4-APP MONOREPOS", value: 96 },
  { label: "PRODUCT & OPS", value: 91 },
];

export const SKILL_TREE_GROUPS = [
  {
    id: "arsenal",
    title: "Core Arsenal",
    icon: "code",
    tags: ["TypeScript", "Dart 3.9", "PHP 8.2", "Python", "C++"],
  },
  {
    id: "distributed",
    title: "Distributed Grid",
    icon: "database",
    tags: ["Firestore Streams", "Redis", "Cloud Functions", "PostgreSQL / MySQL"],
  },
  {
    id: "clients",
    title: "Native Clients",
    icon: "smartphone",
    tags: ["React Native 0.86", "Expo SDK 52", "Flutter 3.x", "Riverpod 2", "Next.js 15"],
  },
  {
    id: "cloud",
    title: "Cloud & AI",
    icon: "sparkles",
    tags: ["GCP & Firebase", "AWS", "Docker CI/CD", "OpenAI / Anthropic", "Maps & Razorpay"],
  },
];

export const BACKPACK_LINKS = [
  {
    label: "LocalKart Investor Pitch Deck",
    href: "/assets/LocalKart_Pitch_Deck.pdf",
    badge: "PDF",
    download: false,
  },
  {
    label: "Znow Dual-Mode Strategy Plan",
    href: "/assets/Znow_CloudCafe_DualMode_Strategy_Plan.pdf",
    badge: "PDF",
    download: false,
  },
  {
    label: "Founding Engineer Resume",
    href: "/assets/resumes/Founding_Engineer.pdf",
    badge: "CV",
    download: true,
  },
  {
    label: "Software Engineer (Detailed)",
    href: "/assets/resumes/Software_Engineer_Detailed.pdf",
    badge: "CV",
    download: true,
  },
  {
    label: "Software Engineer (Standard)",
    href: "/assets/resumes/Software_Engineer_Standard.pdf",
    badge: "CV",
    download: true,
  },
];

export const WORLD_1_QUESTS: QuestCardItem[] = [
  {
    id: "q-1-1",
    badge: "QUEST 1.1 · +150 XP",
    title: "Healthcare Scheduler",
    description:
      "IBM collaboration — full-stack patient booking, doctor slot locking & automated reminders on IBM Cloud.",
    xp: 150,
    questTitle: "Quest 1.1 Unlocked: Healthcare Scheduler (IBM Cloud)!",
    category: "relics",
    side: "left",
    image: "/assets/HealthCare Scheduler.png",
    tags: ["React.js", "Node.js", "Express", "IBM Cloud"],
    inspectId: "healthcare-scheduler",
    primaryLink: { label: "Play Demo", url: "https://heath-schedular.netlify.app/" },
  },
  {
    id: "q-1-2",
    badge: "QUEST 1.2 · +150 XP",
    title: "Adv Weather App",
    description:
      "Cross-platform Flutter forecast radar with real-time Socket.io alerts and native C++/Swift bindings.",
    xp: 150,
    questTitle: "Quest 1.2 Unlocked: Adv Weather App (Socket.io Telemetry)!",
    category: "relics",
    side: "right",
    image: "/assets/Screenshot 2025-08-21 080907.png",
    tags: ["Flutter", "Dart", "Socket.io", "C++ / Swift"],
    inspectId: "adv-weather",
    primaryLink: { label: "Source", url: "https://github.com/raushandubey/Adv_Weather_Application" },
  },
  {
    id: "q-1-3",
    badge: "QUEST 1.3 · +150 XP",
    title: "Smart AI Calculator",
    description:
      "Voice-activated NLP equation solver with step-by-step math explanations across multiple languages.",
    xp: 150,
    questTitle: "Quest 1.3 Unlocked: Smart AI Calculator (Voice & NLP)!",
    category: "relics",
    side: "left",
    image: "/assets/Screenshot 2025-05-29 040536.png",
    tags: ["React.js", "JavaScript", "NLP API"],
    inspectId: "smart-ai-calc",
    primaryLink: { label: "Play Demo", url: "https://aicalculo.netlify.app/" },
  },
  {
    id: "q-1-4",
    badge: "QUEST 1.4 · +200 XP",
    title: "Dubey GPT & System Clones",
    description:
      "TensorFlow/Flask AI bot plus Full-Stack E-Commerce, Spotify Audio Streaming & TMDB Video-on-Demand builds.",
    xp: 200,
    questTitle: "Quest 1.4 Unlocked: Dubey GPT & 3 System Explorations!",
    category: "relics",
    side: "right",
    image: "/assets/Untitled design.png",
    tags: ["Python", "TensorFlow", "React", "MongoDB"],
    inspectId: "foundations-bundle",
    primaryLink: { label: "GitHub", url: "https://github.com/raushandubey" },
  },
];

export const WORLD_2_QUESTS: QuestCardItem[] = [
  {
    id: "g-2-1",
    badge: "GUILD 2.1 · FEB–MAR 2025 · +200 XP",
    title: "Bluestock Fintech",
    role: "Software Development Intern",
    description:
      "Prototyped retail-investor onboarding UX and ran A/B tests across 3 conversion flows to boost task completion.",
    xp: 200,
    questTitle: "Guild Cleared: Bluestock Fintech (A/B Conversion Buff)!",
    category: "guilds",
    side: "left",
    tags: ["React.js", "Fintech UX", "A/B Testing"],
    inspectId: "exp-bluestock",
    docLinks: [
      {
        label: "Certificate",
        url: "https://drive.google.com/file/d/1oar5tWX6qPx25k8NYAnJA6zL0qHSnxsM/view?usp=drive_link",
      },
      {
        label: "Offer",
        url: "https://drive.google.com/file/d/1QB596Eg2APagJcmenRxZeJIHLqaSi9oM/view?usp=drivesdk",
      },
    ],
  },
  {
    id: "g-2-2",
    badge: "GUILD 2.2 · FEB–JUN 2025 · +250 XP",
    title: "Ceeras",
    role: "Frontend Engineer Intern",
    description:
      "Shipped 6+ React.js production modules with 25% faster cycle time and zero regressions across 3 releases.",
    xp: 250,
    questTitle: "Guild Cleared: Ceeras (+25% Ship Velocity, 0 Regressions)!",
    category: "guilds",
    side: "right",
    tags: ["React.js 18", "Lazy Loading", "Memoization"],
    inspectId: "exp-ceeras",
    docLinks: [
      {
        label: "Certificate",
        url: "https://drive.google.com/file/d/1L7DbeAJBtbeUUYR3qTzJLj4BxCDZQ9aW/view?usp=drivesdk",
      },
      {
        label: "Offer",
        url: "https://drive.google.com/file/d/1MU-I0VlGqGdiBpyQRD0fqws8Fvi9yS9R/view?usp=drivesdk",
      },
    ],
  },
  {
    id: "g-2-3",
    badge: "GUILD 2.3 · JUN–SEP 2025 · +300 XP",
    title: "Trapigo",
    role: "Backend Engineer Intern · 30% Latency Drop",
    description:
      "Shipped 15+ REST APIs in Laravel/PHP 8.2; eliminated N+1 queries and added Redis caching under live production load.",
    xp: 300,
    questTitle: "Guild Cleared: Trapigo (-30% Latency Buff Unlocked)!",
    category: "guilds",
    side: "left",
    tags: ["Laravel", "PHP 8.2", "Redis", "MySQL", "JWT"],
    inspectId: "exp-trapigo",
    docLinks: [
      {
        label: "Offer Letter",
        url: "https://drive.google.com/file/d/1X8iy2zv7HJLLFOpQJGsGraITsehJb/view?usp=drivesdk",
      },
    ],
  },
  {
    id: "r-2-4",
    badge: "RELIC 2.4 · LIVE AI · +250 XP",
    title: "Student Internship Hub (SIH)",
    description:
      "Laravel + Flutter platform with OpenAI/Anthropic <2s career-fit scoring, 5-stage hiring state machine & Redis caching (~40% fewer DB reads).",
    xp: 250,
    questTitle: "Relic Acquired: Student Internship Hub (<2s AI Scoring)!",
    category: "relics",
    side: "right",
    image: "/assets/sih.png",
    tags: ["Laravel", "Flutter 3.x", "Redis", "OpenAI / Anthropic"],
    inspectId: "sys-sih",
    primaryLink: {
      label: "Live App",
      url: "https://student-internship-hub-system-master-bzcojt.free.laravel.cloud/",
    },
  },
  {
    id: "r-2-5",
    badge: "RELIC 2.5 · AI SAAS · +200 XP",
    title: "AdFit AI",
    description:
      "Next.js 15 + Prisma + PostgreSQL SaaS evaluating ad-to-landing alignment via an SSRF-hardened crawler and GPT-4o + Zod.",
    xp: 200,
    questTitle: "Relic Acquired: AdFit AI (SSRF-Hardened GPT-4o Analyzer)!",
    category: "relics",
    side: "left",
    image: "/assets/project-3.png",
    tags: ["Next.js 15", "Prisma", "PostgreSQL", "GPT-4o"],
    inspectId: "sys-adfit",
    primaryLink: { label: "Repo", url: "https://github.com/raushandubey" },
  },
  {
    id: "r-2-6",
    badge: "RELIC 2.6 · <100MS SYNC · +200 XP",
    title: "Pulse",
    description:
      "Single Flutter codebase compiled for iOS, Android, Linux, Windows & Web with <100ms Firestore sync and FCM/APNs triggers.",
    xp: 200,
    questTitle: "Relic Acquired: Pulse (5-Platform <100ms Messaging)!",
    category: "relics",
    side: "right",
    image: "/assets/project-2.png",
    tags: ["Flutter 3.x", "Firestore", "Cloud Functions", "FCM/APNs"],
    inspectId: "sys-pulse",
    primaryLink: { label: "Repo", url: "https://github.com/raushandubey" },
  },
  {
    id: "r-2-7",
    badge: "RELIC 2.7 · LIVE SITE · +200 XP",
    title: "Bhaktinama",
    description:
      "Live spiritual services marketplace connecting devotees with verified pandits via conflict-free calendar sync on Laravel & MySQL.",
    xp: 200,
    questTitle: "Relic Acquired: Bhaktinama (bhaktinama.com Live Marketplace)!",
    category: "relics",
    side: "left",
    image: "/assets/bhaktinama 2.png",
    tags: ["Laravel", "PHP 8.2", "MySQL", "Blade"],
    inspectId: "sys-bhaktinama",
    primaryLink: { label: "Live Site", url: "https://www.bhaktinama.com/" },
  },
  {
    id: "r-2-8",
    badge: "RELIC 2.8 · ENTERPRISE · +150 XP",
    title: "Healthcare Inventory & Ops",
    description:
      "Component-driven React dashboard enforcing strict clinical RBAC, automated stock threshold triggers & Map API logistics routing.",
    xp: 150,
    questTitle: "Relic Acquired: Enterprise Healthcare Inventory System!",
    category: "relics",
    side: "right",
    image: "/assets/Screenshot 2025-06-07 083212.png",
    tags: ["React.js", "REST API", "Map API", "RBAC"],
    inspectId: "sys-healthcare-pm",
  },
];

export const ZNOW_SCREENS = [
  { tag: "01 · STOREFRONT", name: "Customer Storefront", desc: "Artisanal menu, 11-min dynamic ETA & BOGO perks", src: "/assets/znow-live.png" },
  { tag: "02 · VECTOR MAP", name: "Live Route & OTP", desc: "Sub-150ms GPS tracking & 4-digit delivery OTP", src: "/assets/znow-route.png" },
  { tag: "03 · REWARDS", name: "Proof & Superbeans", desc: "Instant delivery confirmation & 50 Superbeans credit", src: "/assets/znow-tracking.png" },
  { tag: "04 · RIDER RADAR", name: "Fleet Radar Dispatch", desc: "Adaptive 10s GPS stream & live rider wallet", src: "/assets/znow-rider.png" },
  { tag: "05 · SUBSCRIPTION", name: "Daily Subscriptions", desc: "Automated 9:30 AM dispatch & monthly plans", src: "/assets/znow-store.png" },
  { tag: "06 · CHECKOUT", name: "Cart & Razorpay", desc: "Rapid bag review & instant checkout", src: "/assets/znow-cart.png" },
];

export const ZNOW_BREAKTHROUGHS = [
  {
    badge: "0ms Cold Boot",
    title: "0ms Frame 0 Dynamic Splash",
    desc: "Native Android 12+ One UI pipeline in res/drawable-* + React Native instant mount with embedded WebP URI.",
  },
  {
    badge: "<=3.5km Geofence",
    title: "First 100 Exclusive Club",
    desc: "3-way geodesic geofence (Koramangala 12.9352, 77.6245) + atomic Firestore locks assigning Member #1-#100.",
  },
  {
    badge: "Determinism",
    title: "11-Step State Machine",
    desc: "Strict terminal transitions (ORDER_PLACED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED) with audit logs.",
  },
  {
    badge: "Zero Fraud",
    title: "4-Digit Cryptographic OTP",
    desc: "Cloud Functions validate secret doorstep OTP before crediting rider wallet payouts.",
  },
  {
    badge: "<100ms Alert",
    title: "Audio Sirens & Priority Push",
    desc: "Importance.HIGH channels with siren overrides & deduplication tokens for sub-10m dispatch.",
  },
  {
    badge: "1-Tap Invite",
    title: "Viral Contact Sync Engine",
    desc: "Secure expo-contacts address sync with 1-tap WhatsApp deep-linking & Superbeans rewards.",
  },
];

export const ZNOW_SUBSYSTEMS = [
  {
    role: "CUSTOMER · LIVE",
    title: "Consumer Storefront",
    desc: "35+ screens, 0ms splash boot, geofenced First 100 club, Razorpay & Google Maps.",
    url: "https://znow-9b00d.web.app",
    cta: "Launch Web App",
    active: true,
  },
  {
    role: "CAFE POS",
    title: "Merchant Terminal",
    desc: "Audio siren alerts, 10-min brewing timers & instant stock toggles.",
    cta: "Merchant Terminal",
    active: false,
  },
  {
    role: "RIDER FLEET",
    title: "Delivery App",
    desc: "Sub-150ms GPS streams, turn-by-turn routes & 4-digit OTP completion.",
    cta: "Partner App",
    active: false,
  },
  {
    role: "ADMIN HUB",
    title: "Operations Dispatch",
    desc: "Live fleet telemetry, dynamic surge controls & hub inventory audit.",
    cta: "Admin Console",
    active: false,
  },
];

export const LOCALKART_HIGHLIGHTS = [
  { label: "4 Decoupled Apps", desc: "Customer, Store POS, Rider & Admin in one Flutter monorepo" },
  { label: "<150ms Sync", desc: "Firestore streams + Riverpod 2 StreamProviders" },
  { label: "USAGE_ALARM Siren", desc: "Looping rider audio override + 15s claim modal" },
  { label: "Base32 150m Geohash", desc: "Polygon geofencing eliminating address ambiguity" },
  { label: "Zero-SMS Auth", desc: "Saves ~₹1.50/order via custom phone+password auth" },
  { label: "Countertop QR Loop", desc: "Zero-CAC onboarding across 150+ daily walk-ins" },
];

export const LOCALKART_PORTALS = [
  {
    role: "CUSTOMER",
    title: "Consumer Storefront",
    desc: "Sub-15m checkout & geohash discovery.",
    url: "https://message-23b1d-a8e7b.web.app",
  },
  {
    role: "MERCHANT",
    title: "Kirana Store POS",
    desc: "Audio ping, stock toggles & fast accept.",
    url: "https://message-23b1d-store.web.app",
  },
  {
    role: "RIDER",
    title: "Delivery Partner",
    desc: "Radar siren alert & turn-by-turn route.",
    url: "https://message-23b1d-delivery.web.app",
  },
  {
    role: "ADMIN",
    title: "Super Admin Grid",
    desc: "Global telemetry, locks & settlements.",
    url: "https://message-23b1d.web.app",
  },
];

export const LORE_DETAILS: Record<string, LoreItem> = {
  "healthcare-scheduler": {
    era: "WORLD 01 · 2024",
    type: "IBM COLLABORATION (+150 XP)",
    title: "Healthcare Scheduler",
    subtitle: "Full-Stack Patient Appointment & Medical Record System",
    image: "/assets/HealthCare Scheduler.png",
    problem:
      "Manual clinic appointment booking caused double-bookings, fragmented patient records, and missed follow-ups.",
    solution:
      "Built collaboratively with IBM using React.js, Node.js, and Express deployed on IBM Cloud with automated reminder hooks and unified patient registries.",
    highlights: [
      "Patient registration & doctor availability slot locking",
      "Automated appointment notifications and medical record indexing",
      "Deployed cloud full-stack REST architecture on IBM Cloud",
    ],
    tech: ["React.js", "Node.js", "Express", "IBM Cloud", "HTML5", "CSS3", "JavaScript"],
    links: [
      { label: "Play Live Demo", url: "https://heath-schedular.netlify.app/", primary: true },
      { label: "GitHub", url: "https://github.com/raushandubey" },
    ],
  },
  "adv-weather": {
    era: "WORLD 01 · 2024",
    type: "CROSS-PLATFORM (+150 XP)",
    title: "Adv Weather App",
    subtitle: "Real-Time Socket-Driven Forecast & Location Alerts",
    image: "/assets/Screenshot 2025-08-21 080907.png",
    problem: "Static weather dashboards fail to push urgent hyper-local forecast changes without manual polling.",
    solution:
      "Built a cross-platform Flutter app integrating C++/CMake native builds, Swift modules, and Socket.io live updates for instantaneous weather alerts.",
    highlights: [
      "Real-time Socket.io streaming telemetry for forecast updates",
      "Location-based push alerts and multi-OS native build tooling",
      "Lightweight client state updates in Dart",
    ],
    tech: ["Flutter", "Dart", "Socket.io", "C++", "CMake", "Swift"],
    links: [
      { label: "Source Code", url: "https://github.com/raushandubey/Adv_Weather_Application", primary: true },
    ],
  },
  "smart-ai-calc": {
    era: "WORLD 01 · 2024",
    type: "APPLIED AI / NLP (+150 XP)",
    title: "Smart AI Calculator",
    subtitle: "Conversational Natural-Language Math & Voice Solver",
    image: "/assets/Screenshot 2025-05-29 040536.png",
    problem: "Standard calculators fail when users want to speak or write multi-step word problems and inspect reasoning.",
    solution:
      "Built an NLP-powered React.js solver with voice recognition, multi-language support, and step-by-step equation breakdowns.",
    highlights: [
      "Voice recognition + natural language equation parsing",
      "Step-by-step intermediate derivations for complex math",
      "Multi-language accessibility directly in browser",
    ],
    tech: ["React.js", "JavaScript", "HTML5", "CSS3", "NLP API"],
    links: [
      { label: "Play Live App", url: "https://aicalculo.netlify.app/", primary: true },
      { label: "GitHub", url: "https://github.com/raushandubey/Ai-cal" },
    ],
  },
  "foundations-bundle": {
    era: "WORLD 01 · 2024",
    type: "AI & SYSTEM EXPLORATIONS (+200 XP)",
    title: "Dubey GPT & Full-Stack Clones",
    subtitle: "Applied AI Bot + E-Commerce, Audio & Video Streaming Prototypes",
    image: "/assets/Untitled design.png",
    problem:
      "Mastering high-throughput media streaming, payment carts, and conversational LLM backends required hands-on end-to-end builds.",
    solution:
      "Built 4 focused architectural explorations: Dubey GPT AI Discord Bot (Python/TensorFlow/Flask), Full-Stack E-Commerce (React/Node/MongoDB), Spotify Media Streaming, and TMDB Video-on-Demand UI.",
    highlights: [
      "Dubey GPT Bot: Prompt-driven Python + TensorFlow + Flask generation",
      "E-Commerce System: Real-time inventory sync, cart state & payment flow",
      "Media Streaming: Low-latency audio queues with Spotify API",
      "VOD Interface: Dynamic TMDB indexing, trailer modals & Firebase auth",
    ],
    tech: ["Python", "TensorFlow", "Flask", "React.js", "Node.js", "MongoDB", "Firebase", "Spotify API", "TMDB API"],
    links: [
      { label: "E-Commerce Demo", url: "https://ecomamazon.netlify.app/", primary: true },
      { label: "Streaming Demo", url: "https://spoti.netlify.app/" },
      { label: "VOD Demo", url: "https://zingy-kheer-d8ef04.netlify.app/" },
      { label: "GitHub Profile", url: "https://github.com/raushandubey" },
    ],
  },
  "exp-bluestock": {
    era: "WORLD 02 · FEB – MAR 2025",
    type: "GUILD TRIAL (+200 XP)",
    title: "Bluestock Fintech",
    subtitle: "Software Development Intern",
    problem: "Retail-investor onboarding funnels suffered drop-offs during multi-step identity and profile setup.",
    solution:
      "Prototyped clean React.js onboarding UX and executed structured A/B tests across 3 primary conversion flows to lift user task completion.",
    highlights: [
      "UI/UX prototyping and frontend implementation for retail-investor platform",
      "Conducted A/B experiments across 3 conversion funnels",
      "Improved onboarding task-completion metrics through iterative UX polish",
    ],
    tech: ["React.js", "Fintech UI/UX", "A/B Testing", "REST APIs", "Task Completion"],
    links: [
      {
        label: "Completion Certificate",
        url: "https://drive.google.com/file/d/1oar5tWX6qPx25k8NYAnJA6zL0qHSnxsM/view?usp=drive_link",
        primary: true,
      },
      {
        label: "Offer Letter",
        url: "https://drive.google.com/file/d/1QB596Eg2APagJcmenRxZeJIHLqaSi9oM/view?usp=drivesdk",
      },
    ],
  },
  "exp-ceeras": {
    era: "WORLD 02 · FEB – JUN 2025",
    type: "GUILD TRIAL (+250 XP)",
    title: "Ceeras",
    subtitle: "Frontend Engineer Intern",
    problem: "Design-to-production handoff slowed down feature velocity and introduced bundle bloat.",
    solution:
      "Built a reusable component architecture in React.js 18 against Figma specs, applying code-splitting, lazy loading, and memoization.",
    highlights: [
      "Delivered 6+ production React.js feature modules with pixel accuracy",
      "Reduced design-to-implementation cycle time by 25%",
      "Maintained zero regressions across 3 major production releases",
    ],
    tech: ["React.js 18", "JavaScript ES6+", "REST APIs", "Lazy Loading", "Code Splitting", "Lighthouse"],
    links: [
      {
        label: "Completion Certificate",
        url: "https://drive.google.com/file/d/1L7DbeAJBtbeUUYR3qTzJLj4BxCDZQ9aW/view?usp=drivesdk",
        primary: true,
      },
      {
        label: "Offer Letter",
        url: "https://drive.google.com/file/d/1MU-I0VlGqGdiBpyQRD0fqws8Fvi9yS9R/view?usp=drivesdk",
      },
    ],
  },
  "exp-trapigo": {
    era: "WORLD 02 · JUN – SEP 2025",
    type: "GUILD TRIAL (+300 XP)",
    title: "Trapigo",
    subtitle: "Backend Engineer Intern · 30% Latency Reduction",
    problem:
      "High-frequency relational endpoints suffered N+1 query overhead and repeated session lookups under concurrent load.",
    solution:
      "Architected 15+ Laravel / PHP 8.2 REST APIs with eager loading, MySQL composite indexing, JWT/RBAC auth, PHPUnit tests, and Redis session caching.",
    highlights: [
      "Achieved 30% API latency reduction under live production traffic",
      "Eliminated N+1 queries across core relational endpoints consumed by Flutter & React",
      "Enforced controller-service-model separation + automated PHPUnit coverage",
    ],
    tech: ["Laravel", "PHP 8.2", "MySQL", "Redis Caching", "JWT Auth", "RBAC", "PHPUnit"],
    links: [
      {
        label: "Offer Letter",
        url: "https://drive.google.com/file/d/1X8iy2zv7HJLLFOpQJGsGraITsehJb/view?usp=drivesdk",
        primary: true,
      },
    ],
  },
  "exp-vizva": {
    era: "WORLD 03 · DEC 2025 – APR 2026",
    type: "MINI-BOSS GATE (+200 XP)",
    title: "Vizva Consultancy",
    subtitle: "Technical Recruitment Analyst",
    problem: "US enterprise clients needed rigorous filtering for architectural depth rather than keyword-matched resumes.",
    solution:
      "Evaluated 50+ software engineers across Java, .NET, Python, and DevOps stacks using structured system-design assessment rubrics.",
    highlights: [
      "Evaluated technical depth of 50+ senior & mid-level software engineers",
      "Built structured scoring rubrics covering backend, cloud, and DevOps production rigor",
      "Coordinated 10–15 concurrent enterprise hiring pipelines end-to-end",
    ],
    tech: ["Technical Evaluation", "Java / .NET / Python", "DevOps Stacks", "ATS Tracking", "Assessment Frameworks"],
    links: [],
  },
  "sys-sih": {
    era: "WORLD 02 · 2025",
    type: "AI RELIC (+250 XP)",
    title: "Student Internship Hub (SIH)",
    subtitle: "EdTech + Recruitment Platform (Laravel Web + Flutter Mobile)",
    image: "/assets/sih.png",
    problem:
      "Students struggled to discover verified internships while recruiters drowned in manual screening across hundreds of resumes.",
    solution:
      "Built an end-to-end Laravel + Flutter platform powered by OpenAI/Anthropic pipelines computing structured career-fit scores in <2s and managing a 5-stage hiring state machine.",
    highlights: [
      "Autonomous multi-step LLM pipeline returning type-safe fit scores in <2s",
      "5-stage hiring state machine (Applied -> Review -> Shortlisted -> Interview -> Decision) with event-sourced audit logs",
      "Redis query caching reducing database reads by ~40%",
      "GoRouter 14 role guards, flutter_secure_storage & Dio 5 token rotation",
    ],
    tech: ["Laravel", "PHP 8.2", "Flutter 3.x", "Dart 3.9", "Riverpod 2", "MySQL", "Redis", "OpenAI / Anthropic API", "Docker"],
    links: [
      {
        label: "Launch Live Web App",
        url: "https://student-internship-hub-system-master-bzcojt.free.laravel.cloud/",
        primary: true,
      },
      { label: "GitHub Repo", url: "https://github.com/raushandubey" },
    ],
  },
  "sys-adfit": {
    era: "WORLD 02 · 2025",
    type: "AI SAAS RELIC (+200 XP)",
    title: "AdFit AI",
    subtitle: "Ad-to-Landing Page Fit Analyzer",
    image: "/assets/project-3.png",
    problem:
      "Marketers waste ad spend sending paid clicks to mismatched landing pages without automated messaging alignment checks.",
    solution:
      "Engineered a Next.js 15 + Prisma + PostgreSQL SaaS using an SSRF-hardened crawler and GPT-4o via Vercel AI SDK with strict Zod schemas.",
    highlights: [
      "SSRF-hardened Node web crawler extracting page headers, copy & metadata safely",
      "Type-safe structured AI evaluations validated against strict Zod schemas",
      "Cryptographic auth and PostgreSQL history tracking via Prisma ORM",
    ],
    tech: ["Next.js 15", "React 18", "TypeScript", "Prisma ORM", "PostgreSQL", "Vercel AI SDK", "OpenAI GPT-4o", "Zod"],
    links: [{ label: "GitHub Repository", url: "https://github.com/raushandubey", primary: true }],
  },
  "sys-pulse": {
    era: "WORLD 02 · 2025",
    type: "5-PLATFORM RELIC (+200 XP)",
    title: "Pulse",
    subtitle: "Cross-Platform Messaging System (<100ms Sync)",
    image: "/assets/project-2.png",
    problem: "Maintaining separate native chat codebases across desktop and mobile slows iteration while naive sync exceeds 500ms.",
    solution:
      "Shipped a unified Flutter codebase targeting iOS, Android, Linux, Windows & Web with <100ms Firestore streams and Node.js FCM/APNs push triggers.",
    highlights: [
      "Single Flutter codebase natively targeting 5 operating environments",
      "Sub-100ms delivery via reactive Firestore stream bindings",
      "Cloud Function onCreate triggers with platform-specific FCM/APNs deep-links",
      "WhatsApp-style foreground suppression & MockNotificationService offline fallback",
    ],
    tech: ["Flutter 3.x", "Dart", "Firebase Firestore", "Firebase Auth", "Cloud Functions (Node.js)", "FCM / APNs"],
    links: [{ label: "GitHub Repository", url: "https://github.com/raushandubey", primary: true }],
  },
  "sys-bhaktinama": {
    era: "WORLD 02 · 2025",
    type: "LIVE RELIC (+200 XP)",
    title: "Bhaktinama",
    subtitle: "Spiritual Services & Verified Pandit Booking Platform",
    image: "/assets/bhaktinama 2.png",
    problem: "Booking Vedic rituals relied on unverified manual coordination with zero schedule transparency or record keeping.",
    solution:
      "Built and deployed bhaktinama.com on Laravel & MySQL featuring real-time calendar conflict checks, pandit verification workflows, and booking notifications.",
    highlights: [
      "Conflict-free calendar synchronization across pandit schedules",
      "Role-separated Laravel MVC workflows (Devotees, Pandits, Admin)",
      "Automated booking confirmations, reminders & payment integration",
    ],
    tech: ["Laravel", "PHP 8.2", "MySQL", "Blade", "JavaScript", "HTML5", "CSS3"],
    links: [{ label: "Visit Live Platform", url: "https://www.bhaktinama.com/", primary: true }],
  },
  "sys-healthcare-pm": {
    era: "WORLD 02 · 2025",
    type: "ENTERPRISE RELIC (+150 XP)",
    title: "Healthcare Product Management System",
    subtitle: "Enterprise Inventory, Order Processing & Route Analytics",
    image: "/assets/Screenshot 2025-06-07 083212.png",
    problem: "Manual stock tracking created inventory discrepancies and delayed critical healthcare deliveries.",
    solution:
      "Delivered a component-driven React SPA with real-time stock alerts, role-based access control, sales analytics, and Map API delivery route optimization.",
    highlights: [
      "RBAC permission tiers for clinical staff and administrators",
      "Real-time inventory ledger with automated low-stock alerts",
      "Map API integration with custom markers for delivery routing",
    ],
    tech: ["React.js", "JavaScript", "REST API", "Map API", "RBAC"],
    links: [],
  },
};
