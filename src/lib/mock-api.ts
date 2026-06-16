import {
  events,
  leaderboard,
  announcements,
  judgeQueue,
  registrations,
  submissions,
  type HackathonEvent,
  type LeaderboardEntry,
} from "./mock-data";

const delay = (ms = 300) => new Promise<void>((r) => setTimeout(r, ms));

const allEvents: HackathonEvent[] = (() => {
  const now = Date.now();
  const days = (n: number) => new Date(now + n * 86400000).toISOString();
  const tracks = ["AI/ML", "DevTools", "Web3", "Climate", "Fintech", "OpenSource"] as const;
  const gradients = [
    "from-violet-500/30 via-fuchsia-500/20 to-cyan-500/20",
    "from-emerald-500/30 via-teal-500/20 to-cyan-500/20",
    "from-amber-500/30 via-orange-500/20 to-rose-500/20",
    "from-sky-500/30 via-blue-500/20 to-indigo-500/20",
    "from-pink-500/30 via-rose-500/20 to-purple-500/20",
    "from-teal-500/30 via-cyan-500/20 to-sky-500/20",
  ];
  const names = [
    "BeetleX Spring Hack 2026",
    "Climate Builders 2026",
    "Fintech Rails Hack",
    "AI Agents Jam",
    "Open Source Sprint",
    "Cloud Native Hack",
    "Web3 Frontiers",
    "DevToolathon",
    "Green Code Summit",
    "Hack for Health",
    "EdTech Buildathon",
    "Security Shield Hack",
    "Game Dev Gauntlet",
    "Mobile First Hack",
    "Data Viz Challenge",
  ];
  const statuses: Array<HackathonEvent["status"]> = [
    "active",
    "upcoming",
    "upcoming",
    "upcoming",
    "upcoming",
    "upcoming",
    "upcoming",
    "closed",
    "closed",
    "closed",
    "closed",
    "closed",
    "closed",
    "closed",
    "closed",
  ];
  return events.concat(
    names.slice(events.length).map((name, i) => {
      const idx = events.length + i;
      const isUpcoming = statuses[idx] === "upcoming";
      const offset = 60 + idx * 14;
      return {
        id: `hx-gen-${idx}`,
        slug: name.toLowerCase().replace(/\s+/g, "-"),
        name,
        tagline: `Build something amazing at the ${name}.`,
        description: `A multi-track hackathon for developers, designers, and builders. Ship real projects, win prizes, and connect with industry mentors.`,
        status: statuses[idx],
        startDate: isUpcoming ? days(offset) : days(-offset - 30),
        endDate: isUpcoming ? days(offset + 2) : days(-offset - 28),
        registrationDeadline: isUpcoming ? days(offset - 3) : days(-offset - 33),
        submissionDeadline: isUpcoming ? days(offset + 2) : days(-offset - 28),
        judgingDate: isUpcoming ? days(offset + 3) : days(-offset - 27),
        resultsDate: isUpcoming ? days(offset + 5) : days(-offset - 25),
        tracks: [tracks[idx % tracks.length], tracks[(idx + 1) % tracks.length]].slice(
          0,
          Math.min(2, 1 + (idx % 3)),
        ) as HackathonEvent["tracks"],
        prizes: [
          {
            track: tracks[idx % tracks.length],
            first: "$8,000",
            second: "$4,000",
            third: "$2,000",
          },
        ],
        sponsors: [{ name: "Vercel", tier: "platinum" as const }],
        rules: [
          "Teams 1–4 participants.",
          "Open-source libraries allowed.",
          "Projects judged on innovation, execution, impact.",
        ],
        eligibility: ["Open to developers worldwide, 18+."],
        participantCount: 100 + Math.floor(Math.random() * 5000),
        teamLimit: 4,
        location: "Online" as const,
        coverGradient: gradients[idx % gradients.length],
      };
    }),
  );
})();

/**
 * Tiny mock API layer. Async + artificial latency so loading/error/empty
 * states feel real. In a production build this would be MSW or a real backend.
 */
export const api = {
  async listEvents(filters?: {
    status?: string;
    track?: string;
    q?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ events: HackathonEvent[]; total: number; page: number; pageSize: number }> {
    await delay(250);
    let out = allEvents.slice();
    if (filters?.status && filters.status !== "all")
      out = out.filter((e) => e.status === filters.status);
    if (filters?.track && filters.track !== "all")
      out = out.filter((e) => e.tracks.includes(filters.track as never));
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      out = out.filter(
        (e) => e.name.toLowerCase().includes(q) || e.tagline.toLowerCase().includes(q),
      );
    }
    const page = filters?.page ?? 1;
    const pageSize = filters?.pageSize ?? 6;
    const total = out.length;
    const start = (page - 1) * pageSize;
    return { events: out.slice(start, start + pageSize), total, page, pageSize };
  },
  async getEvent(slug: string): Promise<HackathonEvent | undefined> {
    await delay(200);
    return allEvents.find((e) => e.slug === slug || e.id === slug);
  },
  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    await delay(150);
    return leaderboard.slice();
  },
  async getAnnouncements() {
    await delay(150);
    return announcements.slice();
  },
  async getJudgeQueue() {
    await delay(200);
    return judgeQueue.slice();
  },
  async getRegistrations() {
    await delay(200);
    return registrations.slice();
  },
  async getSubmissions() {
    await delay(200);
    return submissions.slice();
  },
  async register(_payload: unknown): Promise<{ id: string }> {
    await delay(700);
    return { id: `BX-${Math.floor(1000 + Math.random() * 9000)}` };
  },
  async submitProject(_payload: unknown): Promise<{ ok: true }> {
    await delay(900);
    return { ok: true };
  },
  async submitScore(_payload: unknown): Promise<{ ok: true }> {
    await delay(600);
    return { ok: true };
  },
};
