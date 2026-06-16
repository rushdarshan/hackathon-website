import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { EventCard } from "@/components/site/EventCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/mock-api";
import type { HackathonEvent } from "@/lib/mock-data";

export const Route = createFileRoute("/events/")({
  head: () => ({
    meta: [
      { title: "Events — BeetleX Hack" },
      { name: "description", content: "Browse upcoming, active, and past BeetleX hackathons." },
    ],
  }),
  component: EventsListing,
});

const STATUSES = ["all", "upcoming", "active", "closed"] as const;
const TRACKS = ["all", "AI/ML", "DevTools", "Web3", "Climate", "Fintech", "OpenSource"] as const;

const PAGE_SIZE = 6;

function EventsListing() {
  const [data, setData] = useState<{ events: HackathonEvent[]; total: number; page: number }>({
    events: [],
    total: 0,
    page: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("all");
  const [track, setTrack] = useState<(typeof TRACKS)[number]>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    api
      .listEvents({ status, track, q, page, pageSize: PAGE_SIZE })
      .then((r) => {
        if (mounted) setData(r);
      })
      .catch(() => {
        if (mounted) setError("We couldn't load events. Please try again.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [status, track, q, page]);

  const totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const showingTo = Math.min(data.page * PAGE_SIZE, data.total);
  const resultStart = (data.page - 1) * PAGE_SIZE + 1;

  const recommended = data.events.find((e) => e.status === "active") ?? data.events[0];

  return (
    <PageShell>
      <div className="border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">All events</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Browse upcoming, active, and past BeetleX hackathons.
          </p>
        </div>
      </div>

      {recommended && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Recommended for you
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Based on your interest in AI tools and developer infrastructure.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <EventCard event={recommended} />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search events…"
              className="pl-9"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              aria-label="Search events"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto rounded-md border border-border bg-card p-1">
            {STATUSES.map((s) => (
              <Button
                key={s}
                variant={status === s ? "secondary" : "ghost"}
                size="sm"
                className="capitalize"
                onClick={() => {
                  setStatus(s);
                  setPage(1);
                }}
              >
                {s}
              </Button>
            ))}
          </div>
          <select
            value={track}
            onChange={(e) => {
              setTrack(e.target.value as (typeof TRACKS)[number]);
              setPage(1);
            }}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            aria-label="Filter by track"
          >
            {TRACKS.map((t) => (
              <option key={t} value={t}>
                {t === "all" ? "All tracks" : t}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-xl border border-border bg-card" />
            ))}
          </div>
        )}
        {!loading && error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
            {error}
          </div>
        )}
        {!loading && !error && data.events.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No events match your filters.
          </div>
        )}
        {!loading && data.events.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.events.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
        <div className="mt-10 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Showing {resultStart}–{showingTo} of {data.total}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
