import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { DashShell } from "@/components/site/DashShell";
import {
  StatsGrid,
  SubmissionsMonitor,
  ParticipantsPanel,
  AnnouncementPanel,
  LeaderboardPanel,
  JudgeAssignmentPanel,
} from "@/components/site/OrganizerPanels";
import { api } from "@/lib/mock-api";
import type { Registration, Submission } from "@/lib/mock-data";

export const Route = createFileRoute("/organizer")({
  head: () => ({ meta: [{ title: "Organizer console — BeetleX Hack" }] }),
  component: OrganizerPage,
});

const SIDE = [
  { to: "/organizer", label: "Overview" },
  { to: "/judge", label: "Judge portal" },
  { to: "/events", label: "Events" },
];

function OrganizerPage() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [q, setQ] = useState("");
  const [announcement, setAnnouncement] = useState({ title: "", body: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [leaderboardPublished, setLeaderboardPublished] = useState(true);
  const [subFilter, setSubFilter] = useState<string>("all");

  useEffect(() => {
    api.getRegistrations().then(setRows);
    api.getSubmissions().then(setSubmissions);
  }, []);

  const filtered = useMemo(() => {
    if (!q) return rows;
    const s = q.toLowerCase();
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(s) ||
        r.email.toLowerCase().includes(s) ||
        r.team.toLowerCase().includes(s),
    );
  }, [rows, q]);

  const filteredSubmissions = useMemo(() => {
    if (subFilter === "all") return submissions;
    return submissions.filter((s) => s.status === subFilter);
  }, [submissions, subFilter]);

  const exportCsv = () => {
    const header = "id,name,email,organization,role,track,team,registeredAt\n";
    const body = filtered
      .map((r) =>
        [r.id, r.name, r.email, r.organization, r.role, r.track, r.team, r.registeredAt].join(","),
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const sendAnnouncement = async () => {
    if (!announcement.title.trim()) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    setSending(false);
    setSent(true);
    setAnnouncement({ title: "", body: "" });
    setTimeout(() => setSent(false), 2500);
  };

  const submittedCount = submissions.filter(
    (s) => s.status === "submitted" || s.status === "under_review" || s.status === "scored",
  ).length;

  const stats = [
    { label: "Registrations", value: rows.length || "—" },
    { label: "Teams formed", value: new Set(submissions.map((s) => s.teamName)).size || "—" },
    { label: "Submissions", value: submittedCount || "—" },
    { label: "Judges active", value: 24 },
  ];

  return (
    <DashShell
      title="Organizer console"
      subtitle="Real-time control over the entire event"
      side={SIDE}
    >
      <StatsGrid stats={stats} />

      <div className="mt-8">
        <SubmissionsMonitor
          submissions={filteredSubmissions}
          filter={subFilter}
          onFilterChange={setSubFilter}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <ParticipantsPanel rows={filtered} q={q} onSearchChange={setQ} onExport={exportCsv} />
        <div className="space-y-5">
          <AnnouncementPanel
            title={announcement.title}
            body={announcement.body}
            sending={sending}
            sent={sent}
            onTitleChange={(v) => setAnnouncement({ ...announcement, title: v })}
            onBodyChange={(v) => setAnnouncement({ ...announcement, body: v })}
            onSend={sendAnnouncement}
          />
          <LeaderboardPanel
            published={leaderboardPublished}
            onToggle={() => setLeaderboardPublished((v) => !v)}
          />
          <JudgeAssignmentPanel />
        </div>
      </div>
    </DashShell>
  );
}
