import { Download, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Registration, Submission } from "@/lib/mock-data";

const subStatusConfig: Record<string, { label: string; cls: string }> = {
  not_submitted: { label: "Not submitted", cls: "border-border text-muted-foreground" },
  draft: { label: "Draft", cls: "border-warning/30 bg-warning/10 text-warning" },
  submitted: { label: "Submitted", cls: "border-sky-500/30 bg-sky-500/10 text-sky-500" },
  under_review: { label: "Under review", cls: "border-primary/30 bg-primary/10 text-primary" },
  scored: { label: "Scored", cls: "border-success/30 bg-success/10 text-success" },
};

export const SUB_STATUSES = [
  "all",
  "submitted",
  "under_review",
  "scored",
  "draft",
  "not_submitted",
] as const;

function SubmissionStatusBadge({ status }: { status: string }) {
  const c = subStatusConfig[status] ?? {
    label: status,
    cls: "border-border text-muted-foreground",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.cls}`}
    >
      {c.label}
    </span>
  );
}

function StatsCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
    </div>
  );
}

export function StatsGrid({ stats }: { stats: { label: string; value: string | number }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <StatsCard key={s.label} label={s.label} value={s.value} />
      ))}
    </div>
  );
}

export function SubmissionsMonitor({
  submissions,
  filter,
  onFilterChange,
}: {
  submissions: Submission[];
  filter: string;
  onFilterChange: (f: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm font-semibold">Submissions monitor</div>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUB_STATUSES.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={filter === s ? "secondary" : "ghost"}
            className="capitalize"
            onClick={() => onFilterChange(s)}
          >
            {s.replace("_", " ")}
          </Button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Track</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Members</th>
              <th className="px-4 py-3 font-medium">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {submissions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No submissions match this filter.
                </td>
              </tr>
            )}
            {submissions.map((s) => (
              <tr key={s.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{s.teamName}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.projectTitle}</td>
                <td className="px-4 py-3">
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs">
                    {s.track}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <SubmissionStatusBadge status={s.status} />
                </td>
                <td className="px-4 py-3 text-muted-foreground">{s.teamMembers}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ParticipantsPanel({
  rows,
  q,
  onSearchChange,
  onExport,
}: {
  rows: Registration[];
  q: string;
  onSearchChange: (q: string) => void;
  onExport: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:items-center sm:justify-between">
        <h3 className="truncate text-sm font-semibold">Participants</h3>
        <Button size="sm" variant="outline" onClick={onExport} className="shrink-0">
          <Download className="mr-1 h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by name, email, team"
          value={q}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-2 py-2 font-medium">ID</th>
              <th className="px-2 py-2 font-medium">Name</th>
              <th className="px-2 py-2 font-medium">Email</th>
              <th className="px-2 py-2 font-medium">Team</th>
              <th className="px-2 py-2 font-medium">Track</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.slice(0, 10).map((r) => (
              <tr key={r.id}>
                <td className="px-2 py-2 font-mono text-xs text-muted-foreground">{r.id}</td>
                <td className="px-2 py-2">{r.name}</td>
                <td className="px-2 py-2 text-muted-foreground">{r.email}</td>
                <td className="px-2 py-2">{r.team}</td>
                <td className="px-2 py-2">
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs">
                    {r.track}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="py-10 text-center text-sm text-muted-foreground">No results.</div>
        )}
      </div>
    </div>
  );
}

export function AnnouncementPanel({
  title,
  body,
  sending,
  sent,
  onTitleChange,
  onBodyChange,
  onSend,
}: {
  title: string;
  body: string;
  sending: boolean;
  sent: boolean;
  onTitleChange: (v: string) => void;
  onBodyChange: (v: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold">Broadcast announcement</h3>
      <Input
        className="mt-3"
        placeholder="Title"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
      />
      <Textarea
        className="mt-2"
        rows={3}
        placeholder="Message body"
        value={body}
        onChange={(e) => onBodyChange(e.target.value)}
      />
      <Button className="mt-3 w-full" onClick={onSend} disabled={sending || !title.trim()}>
        <Send className="mr-1.5 h-3.5 w-3.5" />
        {sending ? "Sending…" : sent ? "Sent" : "Send to all participants"}
      </Button>
    </div>
  );
}

export function LeaderboardPanel({
  published,
  onToggle,
}: {
  published: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold">Leaderboard</h3>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {published ? "Visible to participants" : "Hidden from participants"}
        </span>
        <Button size="sm" variant={published ? "outline" : "default"} onClick={onToggle}>
          {published ? "Unpublish" : "Publish"}
        </Button>
      </div>
    </div>
  );
}

const JUDGE_ASSIGNMENTS = [
  { judge: "Priya N.", track: "AI/ML", projects: 12 },
  { judge: "Jordan B.", track: "DevTools", projects: 9 },
  { judge: "Sam K.", track: "Web3", projects: 11 },
];

export function JudgeAssignmentPanel() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold">Judge assignment</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {JUDGE_ASSIGNMENTS.map((a) => (
          <li
            key={a.judge}
            className="flex items-center justify-between rounded-md border border-border p-2.5"
          >
            <div>
              <div className="text-sm font-medium">{a.judge}</div>
              <div className="text-xs text-muted-foreground">
                {a.track} · {a.projects} projects
              </div>
            </div>
            <Button size="sm" variant="ghost">
              Reassign
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
