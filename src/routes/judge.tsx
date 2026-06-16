import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, FileText } from "lucide-react";
import { DashShell } from "@/components/site/DashShell";
import { PitchDeckDialog } from "@/components/site/PitchDeckDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/mock-api";
import type { JudgeProject } from "@/lib/mock-data";

export const Route = createFileRoute("/judge")({
  head: () => ({ meta: [{ title: "Judge dashboard — BeetleX Hack" }] }),
  component: JudgePage,
});

const SIDE = [
  { to: "/judge", label: "Review queue" },
  { to: "/organizer", label: "Organizer" },
  { to: "/events", label: "Events" },
];

const CRITERIA = ["innovation", "technical", "impact", "presentation"] as const;
type Criterion = (typeof CRITERIA)[number];

function JudgePage() {
  const [queue, setQueue] = useState<JudgeProject[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<Criterion, number>>({
    innovation: 7,
    technical: 7,
    impact: 7,
    presentation: 7,
  });
  const [notes, setNotes] = useState("");
  const [deckOpen, setDeckOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getJudgeQueue().then((q) => {
      setQueue(q);
      setActiveId(q.find((x) => x.status === "pending")?.id ?? q[0]?.id ?? null);
    });
  }, []);

  const active = useMemo(() => queue.find((q) => q.id === activeId), [queue, activeId]);
  const pending = queue.filter((q) => q.status === "pending");
  const reviewed = queue.filter((q) => q.status === "reviewed");

  useEffect(() => {
    if (active?.scores) setScores(active.scores);
    else setScores({ innovation: 7, technical: 7, impact: 7, presentation: 7 });
    setNotes(active?.notes ?? "");
  }, [activeId]);

  const submit = async () => {
    if (!active) return;
    setSaving(true);
    try {
      await api.submitScore({ projectId: active.id, scores, notes });
      setQueue((q) =>
        q.map((p) => (p.id === active.id ? { ...p, status: "reviewed", scores, notes } : p)),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashShell
      title="Judge dashboard"
      subtitle={`${pending.length} pending · ${reviewed.length} reviewed`}
      side={SIDE}
    >
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-2">
          <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Assigned queue
          </h3>
          <ul className="space-y-1">
            {queue.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => setActiveId(p.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-md border p-3 text-left transition-colors ${activeId === p.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{p.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.teamName} · {p.track}
                    </div>
                  </div>
                  {p.status === "reviewed" && <Check className="h-4 w-4 shrink-0 text-success" />}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {active ? (
          <div className="space-y-5 rounded-xl border border-border bg-card p-6">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                {active.track}
              </div>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">{active.title}</h2>
              <p className="text-sm text-muted-foreground">by {active.teamName}</p>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{active.description}</p>
            <div className="flex flex-wrap gap-2">
              <a
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs hover:border-primary/40"
                href={active.github}
              >
                GitHub <ExternalLink className="h-3 w-3" />
              </a>
              <a
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs hover:border-primary/40"
                href={active.demo}
              >
                Demo <ExternalLink className="h-3 w-3" />
              </a>
              <button
                onClick={() => setDeckOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs hover:border-primary/40"
              >
                <FileText className="h-3 w-3" /> Pitch deck
              </button>
            </div>

            <div className="space-y-4 border-t border-border pt-5">
              <h3 className="text-sm font-semibold">Scoring rubric</h3>
              {CRITERIA.map((c) => (
                <div key={c}>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm capitalize">{c}</Label>
                    <span className="font-mono text-sm tabular-nums">{scores[c]} / 10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={scores[c]}
                    onChange={(e) => setScores((s) => ({ ...s, [c]: Number(e.target.value) }))}
                    className="mt-1.5 w-full accent-[var(--primary)]"
                    aria-label={`${c} score`}
                  />
                </div>
              ))}
              <div>
                <Label className="text-sm">Notes</Label>
                <Textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5"
                  placeholder="What stood out?"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">
                Total: {Object.values(scores).reduce((a, b) => a + b, 0)} / 40
              </span>
              <Button onClick={submit} disabled={saving}>
                {saving
                  ? "Saving…"
                  : active.status === "reviewed"
                    ? "Update score"
                    : "Submit score"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No project selected.
          </div>
        )}
      </div>

      <PitchDeckDialog
        open={deckOpen}
        onOpenChange={setDeckOpen}
        title={active?.title}
        pitchDeck={active?.pitchDeck}
      />
    </DashShell>
  );
}
