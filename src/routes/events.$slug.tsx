import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Calendar, MapPin, Users, Trophy } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Countdown } from "@/components/site/Countdown";
import { StatusBadge } from "@/components/site/StatusBadge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/mock-api";
import type { HackathonEvent } from "@/lib/mock-data";

export const Route = createFileRoute("/events/$slug")({
  loader: async ({ params }): Promise<HackathonEvent> => {
    const event = await api.getEvent(params.slug);
    if (!event) throw notFound();
    return event;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — BeetleX Hack` },
          { name: "description", content: loaderData.tagline },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: loaderData.tagline },
        ]
      : [{ title: "Event — BeetleX Hack" }],
  }),
  errorComponent: ({ error }) => (
    <div className="p-8 text-sm text-destructive">{error.message}</div>
  ),
  notFoundComponent: () => (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been removed or the link is incorrect.
        </p>
        <Link to="/events" className="mt-6 inline-block text-sm text-primary underline">
          ← All events
        </Link>
      </div>
    </PageShell>
  ),
  component: EventDetails,
});

const fmt = (d: string) =>
  new Date(d).toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric" });

function EventDetails() {
  const event = Route.useLoaderData() as HackathonEvent;
  return (
    <PageShell>
      <div
        className={`relative overflow-hidden border-b border-border/60 bg-gradient-to-br ${event.coverGradient}`}
      >
        <div className="absolute inset-0 bg-grid-fade" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={event.status} />
            <span className="text-xs text-muted-foreground">{event.tracks.join(" · ")}</span>
          </div>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            {event.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            {event.tagline}
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {fmt(event.startDate)} – {fmt(event.endDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {event.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {event.participantCount.toLocaleString()} registered
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-10">
          <section>
            <h2 className="text-xl font-semibold tracking-tight">About</h2>
            <p className="mt-3 text-muted-foreground">{event.description}</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold tracking-tight">Rules</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {event.rules.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                  {r}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold tracking-tight">Eligibility</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {event.eligibility.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                  {r}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold tracking-tight">Prizes by track</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {event.prizes.map((p) => (
                <div key={p.track} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                    <Trophy className="h-3.5 w-3.5" />
                    {p.track}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                    {p.first}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    2nd {p.second} · 3rd {p.third}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-5">
            <Countdown to={event.submissionDeadline} label="Submissions close in" />
            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg border border-border p-3">
                <div className="text-xs text-muted-foreground">Team size</div>
                <div className="mt-1 font-semibold">1–{event.teamLimit}</div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-xs text-muted-foreground">Joined</div>
                <div className="mt-1 font-semibold">{event.participantCount.toLocaleString()}</div>
              </div>
            </div>
            <Link to="/register/$slug" params={{ slug: event.slug }} className="mt-5 block">
              <Button size="lg" className="w-full">
                Register for this event
              </Button>
            </Link>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Free · No credit card required
            </p>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
