import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, Copy, ExternalLink, Users } from "lucide-react";
import { DashShell } from "@/components/site/DashShell";
import { Leaderboard } from "@/components/site/Leaderboard";
import { Countdown } from "@/components/site/Countdown";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/mock-api";
import { events, type Announcement } from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Team dashboard — BeetleX Hack" }] }),
  component: TeamDashboard,
});

const SIDE = [
  { to: "/dashboard", label: "Overview" },
  { to: "/submit", label: "Submission" },
  { to: "/events", label: "All events" },
];

const team = {
  name: "Reactor Core",
  inviteCode: "BX-RC42-9X1",
  members: [
    { name: "Avery Chen", role: "Captain · Backend" },
    { name: "Mira Patel", role: "Frontend" },
    { name: "Theo Park", role: "ML" },
  ],
  submissionStatus: "in_progress" as "not_started" | "in_progress" | "submitted",
};

function TeamDashboard() {
  const event = events[0];
  const [news, setNews] = useState<Announcement[]>([]);
  useEffect(() => {
    api.getAnnouncements().then(setNews);
  }, []);

  return (
    <DashShell title={team.name} subtitle={`Competing in ${event.name}`} side={SIDE}>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Submission deadline
              </div>
              <div className="mt-2">
                <Countdown to={event.submissionDeadline} />
              </div>
            </div>
            <StatusPill status={team.submissionStatus} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/submit">
              <Button>Open submission</Button>
            </Link>
            <Button variant="outline">View rules</Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Live leaderboard
          </div>
          <div className="mt-3">
            <Leaderboard compact />
          </div>
          <Link to="/dashboard" className="mt-3 inline-block text-xs text-primary hover:underline">
            View full leaderboard →
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              <Users className="mr-2 inline h-4 w-4" />
              Team
            </h3>
            <span className="text-xs text-muted-foreground">
              {team.members.length} of {event.teamLimit}
            </span>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {team.members.map((m) => (
              <li key={m.name} className="flex items-center gap-3 py-2.5">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {m.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.role}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between rounded-md border border-border bg-muted p-3">
            <div>
              <div className="text-xs text-muted-foreground">Invite teammates with this code</div>
              <div className="font-mono text-sm">{team.inviteCode}</div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              aria-label="Copy invite code"
              onClick={() => navigator.clipboard?.writeText(team.inviteCode)}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="flex items-center text-sm font-semibold">
            <Bell className="mr-2 h-4 w-4" />
            Announcements
          </h3>
          <ul className="mt-3 space-y-3">
            {news.map((n) => (
              <li key={n.id} className="rounded-md border border-border p-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${n.priority === "urgent" ? "bg-destructive" : n.priority === "important" ? "bg-warning" : "bg-muted-foreground"}`}
                  />
                  <span className="text-sm font-medium">{n.title}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-3">
          <h3 className="text-sm font-semibold">Resources</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "API docs", href: "#" },
              { label: "Problem statements", href: "#" },
              { label: "Mentor schedule", href: "#" },
              { label: "Discord", href: "#" },
            ].map((r) => (
              <a
                key={r.label}
                href={r.href}
                className="flex items-center justify-between rounded-md border border-border p-3 text-sm hover:border-primary/40"
              >
                {r.label}
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </DashShell>
  );
}

function StatusPill({ status }: { status: "not_started" | "in_progress" | "submitted" }) {
  const map = {
    not_started: { label: "Not started", cls: "border-border text-muted-foreground" },
    in_progress: { label: "In progress", cls: "border-warning/30 bg-warning/10 text-warning" },
    submitted: { label: "Submitted", cls: "border-success/30 bg-success/10 text-success" },
  } as const;
  const c = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.cls}`}
    >
      {c.label}
    </span>
  );
}
