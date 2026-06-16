export type EventStatus = "upcoming" | "active" | "closed";
export type Track = "AI/ML" | "Web3" | "DevTools" | "Climate" | "Fintech" | "OpenSource";

export interface HackathonEvent {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: EventStatus;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  submissionDeadline: string;
  judgingDate: string;
  resultsDate: string;
  tracks: Track[];
  prizes: { track: string; first: string; second: string; third: string }[];
  sponsors: { name: string; tier: "platinum" | "gold" | "silver" }[];
  rules: string[];
  eligibility: string[];
  participantCount: number;
  teamLimit: number;
  location: "Online" | "Hybrid" | "In-person";
  coverGradient: string;
}

const now = Date.now();
const days = (n: number) => new Date(now + n * 86400000).toISOString();

export const events: HackathonEvent[] = [
  {
    id: "hx-2026-spring",
    slug: "beetlex-spring-2026",
    name: "BeetleX Spring Hack 2026",
    tagline: "Build the dev tools the next generation will run on.",
    description:
      "A 72-hour hackathon for developers building at the intersection of AI agents and developer infrastructure. Ship something real. Win serious prizes.",
    status: "active",
    startDate: days(-1),
    endDate: days(2),
    registrationDeadline: days(-1),
    submissionDeadline: days(2),
    judgingDate: days(3),
    resultsDate: days(4),
    tracks: ["AI/ML", "DevTools", "Web3"],
    prizes: [
      { track: "AI/ML", first: "$10,000", second: "$5,000", third: "$2,500" },
      { track: "DevTools", first: "$8,000", second: "$4,000", third: "$2,000" },
      { track: "Web3", first: "$8,000", second: "$4,000", third: "$2,000" },
    ],
    sponsors: [
      { name: "Vercel", tier: "platinum" },
      { name: "Anthropic", tier: "platinum" },
      { name: "Supabase", tier: "gold" },
      { name: "Linear", tier: "gold" },
      { name: "Resend", tier: "silver" },
      { name: "Cloudflare", tier: "silver" },
    ],
    rules: [
      "Teams of 1–4 participants.",
      "All code must be written during the event window.",
      "Open-source libraries are allowed.",
      "Each team submits exactly one project.",
      "Final submission must include a 2-minute demo video.",
    ],
    eligibility: [
      "Open to developers worldwide, 18+.",
      "Students and professionals welcome.",
      "No prior hackathon experience required.",
    ],
    participantCount: 3214,
    teamLimit: 4,
    location: "Online",
    coverGradient: "from-violet-500/30 via-fuchsia-500/20 to-cyan-500/20",
  },
  {
    id: "hx-2026-climate",
    slug: "climate-builders-2026",
    name: "Climate Builders 2026",
    tagline: "Code for a livable planet.",
    description:
      "Two weeks. Open call. Build software that meaningfully reduces emissions or accelerates adaptation.",
    status: "upcoming",
    startDate: days(21),
    endDate: days(35),
    registrationDeadline: days(18),
    submissionDeadline: days(35),
    judgingDate: days(37),
    resultsDate: days(40),
    tracks: ["Climate", "AI/ML", "OpenSource"],
    prizes: [
      { track: "Climate", first: "$15,000", second: "$7,500", third: "$3,000" },
      { track: "AI/ML", first: "$10,000", second: "$5,000", third: "$2,500" },
    ],
    sponsors: [
      { name: "Stripe", tier: "platinum" },
      { name: "Watershed", tier: "gold" },
      { name: "Patch", tier: "silver" },
    ],
    rules: ["Teams 1–5.", "Open-source preferred.", "Must publish methodology."],
    eligibility: ["Worldwide.", "All experience levels."],
    participantCount: 842,
    teamLimit: 5,
    location: "Hybrid",
    coverGradient: "from-emerald-500/30 via-teal-500/20 to-cyan-500/20",
  },
  {
    id: "hx-2026-fintech",
    slug: "fintech-rails-2026",
    name: "Fintech Rails Hack",
    tagline: "Reinvent money movement.",
    description:
      "Build on modern payment rails. Open banking, stablecoins, and account-to-account flows.",
    status: "upcoming",
    startDate: days(45),
    endDate: days(47),
    registrationDeadline: days(42),
    submissionDeadline: days(47),
    judgingDate: days(48),
    resultsDate: days(50),
    tracks: ["Fintech", "Web3"],
    prizes: [
      { track: "Fintech", first: "$12,000", second: "$6,000", third: "$3,000" },
      { track: "Web3", first: "$10,000", second: "$5,000", third: "$2,500" },
    ],
    sponsors: [
      { name: "Stripe", tier: "platinum" },
      { name: "Plaid", tier: "gold" },
    ],
    rules: ["Teams 1–4.", "Sandbox APIs only."],
    eligibility: ["18+.", "KYC required for prize disbursement."],
    participantCount: 156,
    teamLimit: 4,
    location: "Online",
    coverGradient: "from-amber-500/30 via-orange-500/20 to-rose-500/20",
  },
  {
    id: "hx-2025-winter",
    slug: "beetlex-winter-2025",
    name: "BeetleX Winter Hack 2025",
    tagline: "Closed event archive.",
    description:
      "Our largest hackathon to date. 8,200 participants, 1,840 submissions, 38 winning teams.",
    status: "closed",
    startDate: days(-90),
    endDate: days(-87),
    registrationDeadline: days(-95),
    submissionDeadline: days(-87),
    judgingDate: days(-86),
    resultsDate: days(-85),
    tracks: ["AI/ML", "DevTools", "OpenSource"],
    prizes: [{ track: "Overall", first: "$25,000", second: "$10,000", third: "$5,000" }],
    sponsors: [{ name: "Vercel", tier: "platinum" }],
    rules: ["Archived."],
    eligibility: ["Archived."],
    participantCount: 8204,
    teamLimit: 4,
    location: "Online",
    coverGradient: "from-slate-500/30 via-zinc-500/20 to-slate-700/20",
  },
];

export interface LeaderboardEntry {
  rank: number;
  prevRank: number;
  teamId: string;
  teamName: string;
  track: Track;
  score: number;
}

export const leaderboard: LeaderboardEntry[] = [
  { rank: 1, prevRank: 2, teamId: "t-001", teamName: "Reactor Core", track: "AI/ML", score: 94.2 },
  {
    rank: 2,
    prevRank: 1,
    teamId: "t-002",
    teamName: "Null Pointer",
    track: "DevTools",
    score: 93.8,
  },
  { rank: 3, prevRank: 3, teamId: "t-003", teamName: "Solid Ground", track: "Web3", score: 91.4 },
  { rank: 4, prevRank: 6, teamId: "t-004", teamName: "Quiet Loop", track: "AI/ML", score: 89.7 },
  {
    rank: 5,
    prevRank: 4,
    teamId: "t-005",
    teamName: "Wirecutters",
    track: "DevTools",
    score: 88.1,
  },
  { rank: 6, prevRank: 5, teamId: "t-006", teamName: "Kernel Panic", track: "AI/ML", score: 86.9 },
  { rank: 7, prevRank: 9, teamId: "t-007", teamName: "Daemon Set", track: "DevTools", score: 85.4 },
  { rank: 8, prevRank: 7, teamId: "t-008", teamName: "Edge Cases", track: "Web3", score: 84.0 },
  { rank: 9, prevRank: 8, teamId: "t-009", teamName: "Side Effect", track: "AI/ML", score: 82.6 },
  {
    rank: 10,
    prevRank: 10,
    teamId: "t-010",
    teamName: "Idle Hands",
    track: "DevTools",
    score: 80.1,
  },
];

export interface Announcement {
  id: string;
  title: string;
  body: string;
  priority: "info" | "important" | "urgent";
  postedAt: string;
}

export const announcements: Announcement[] = [
  {
    id: "a1",
    title: "Submission deadline extended by 30 minutes",
    body: "Due to high traffic we've extended the deadline to 12:29 AM. Use the time wisely.",
    priority: "urgent",
    postedAt: new Date(now - 1000 * 60 * 12).toISOString(),
  },
  {
    id: "a2",
    title: "Mentor office hours starting in Discord #mentors",
    body: "Drop your questions in the thread. Mentors will answer in priority order.",
    priority: "important",
    postedAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "a3",
    title: "Welcome to BeetleX Spring Hack",
    body: "Glad to have you. Read the rules carefully and start forming teams in #team-formation.",
    priority: "info",
    postedAt: new Date(now - 1000 * 60 * 60 * 22).toISOString(),
  },
];

export interface FAQ {
  q: string;
  a: string;
}
export const faqs: FAQ[] = [
  {
    q: "Is BeetleX Hack free to attend?",
    a: "Yes. Registration is free and open to anyone 18 or older.",
  },
  {
    q: "Can I participate solo?",
    a: "Absolutely. Teams of 1–4 are allowed. You can also find teammates after registering.",
  },
  {
    q: "Do I need to be experienced?",
    a: "No. We have tracks suited for first-timers and seasoned engineers alike.",
  },
  {
    q: "What can I build?",
    a: "Anything that fits a chosen track. Originality and execution matter more than scope.",
  },
  { q: "Who owns the IP?", a: "You do. We never claim rights to projects built during the event." },
  {
    q: "How are projects judged?",
    a: "Across Innovation, Technical Execution, Impact, and Presentation — each scored 1–10.",
  },
];

export interface JudgeProject {
  id: string;
  teamName: string;
  title: string;
  description: string;
  track: Track;
  github: string;
  demo: string;
  pitchDeck: string;
  status: "pending" | "reviewed";
  scores?: { innovation: number; technical: number; impact: number; presentation: number };
  notes?: string;
}

export const judgeQueue: JudgeProject[] = [
  {
    id: "p-001",
    teamName: "Reactor Core",
    title: "Helios — Self-healing CI for monorepos",
    description:
      "Helios watches your CI logs and proposes patches when builds fail. Built on a local LLM + retrieval over your repo history.",
    track: "DevTools",
    github: "https://github.com/example/helios",
    demo: "https://helios.demo",
    pitchDeck: "/decks/helios.pdf",
    status: "pending",
  },
  {
    id: "p-002",
    teamName: "Quiet Loop",
    title: "Cadence — Async-first standups",
    description:
      "Replace daily standups with structured async updates that summarize into a weekly digest.",
    track: "AI/ML",
    github: "https://github.com/example/cadence",
    demo: "https://cadence.demo",
    pitchDeck: "/decks/cadence.pdf",
    status: "pending",
  },
  {
    id: "p-003",
    teamName: "Edge Cases",
    title: "Verity — Onchain reputation primitives",
    description: "Composable reputation scores backed by attestations. SDK + dashboard.",
    track: "Web3",
    github: "https://github.com/example/verity",
    demo: "https://verity.demo",
    pitchDeck: "/decks/verity.pdf",
    status: "reviewed",
    scores: { innovation: 8, technical: 9, impact: 7, presentation: 8 },
    notes: "Strong technical execution, clear demo. Roadmap convincing.",
  },
];

export interface Submission {
  id: string;
  teamName: string;
  projectTitle: string;
  track: Track;
  status: "not_submitted" | "draft" | "submitted" | "under_review" | "scored";
  teamMembers: number;
  submittedAt?: string;
  score?: number;
}

export const submissions: Submission[] = [
  {
    id: "s-001",
    teamName: "Reactor Core",
    projectTitle: "Helios — Self-healing CI",
    track: "DevTools",
    status: "submitted",
    teamMembers: 3,
    submittedAt: new Date(now - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "s-002",
    teamName: "Null Pointer",
    projectTitle: "Zep — Ephemeral environments",
    track: "DevTools",
    status: "under_review",
    teamMembers: 4,
    submittedAt: new Date(now - 1000 * 60 * 45).toISOString(),
  },
  {
    id: "s-003",
    teamName: "Solid Ground",
    projectTitle: "Trustless identity protocol",
    track: "Web3",
    status: "submitted",
    teamMembers: 2,
    submittedAt: new Date(now - 1000 * 60 * 55).toISOString(),
  },
  {
    id: "s-004",
    teamName: "Quiet Loop",
    projectTitle: "Cadence — Async standups",
    track: "AI/ML",
    status: "scored",
    teamMembers: 3,
    submittedAt: new Date(now - 1000 * 60 * 120).toISOString(),
    score: 89.7,
  },
  {
    id: "s-005",
    teamName: "Wirecutters",
    projectTitle: "Circuit — Visual API designer",
    track: "DevTools",
    status: "submitted",
    teamMembers: 4,
    submittedAt: new Date(now - 1000 * 60 * 180).toISOString(),
  },
  {
    id: "s-006",
    teamName: "Kernel Panic",
    projectTitle: "ML model explainer tool",
    track: "AI/ML",
    status: "draft",
    teamMembers: 2,
  },
  {
    id: "s-007",
    teamName: "Daemon Set",
    projectTitle: "Kubernetes cost optimizer",
    track: "DevTools",
    status: "submitted",
    teamMembers: 3,
    submittedAt: new Date(now - 1000 * 60 * 210).toISOString(),
  },
  {
    id: "s-008",
    teamName: "Edge Cases",
    projectTitle: "Verity — Onchain reputation",
    track: "Web3",
    status: "scored",
    teamMembers: 4,
    submittedAt: new Date(now - 1000 * 60 * 300).toISOString(),
    score: 84.0,
  },
  {
    id: "s-009",
    teamName: "Side Effect",
    projectTitle: "AI commit message generator",
    track: "AI/ML",
    status: "submitted",
    teamMembers: 3,
    submittedAt: new Date(now - 1000 * 60 * 400).toISOString(),
  },
  {
    id: "s-010",
    teamName: "Idle Hands",
    projectTitle: "CLI onboarding wizard",
    track: "DevTools",
    status: "not_submitted",
    teamMembers: 1,
  },
];

export interface Registration {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: string;
  track: Track;
  team: string;
  registeredAt: string;
}

export const registrations: Registration[] = Array.from({ length: 24 }).map((_, i) => ({
  id: `BX-${String(1000 + i)}`,
  name:
    ["Avery Chen", "Mira Patel", "Theo Park", "Sasha Kim", "Noor Hassan", "Devon Lee"][i % 6] +
    ` ${i}`,
  email: `participant${i}@example.com`,
  organization: ["MIT", "Recurse", "Stripe", "Solo", "ETHZurich", "IIT"][i % 6],
  role: ["Backend", "Frontend", "Designer", "ML", "Founder", "Student"][i % 6],
  track: (["AI/ML", "DevTools", "Web3", "Climate", "Fintech", "OpenSource"] as Track[])[i % 6],
  team: ["Reactor Core", "Null Pointer", "Solid Ground", "Quiet Loop", "Wirecutters", "Free Agent"][
    i % 6
  ],
  registeredAt: new Date(now - i * 1000 * 60 * 37).toISOString(),
}));
