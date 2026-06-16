import { Link } from "@tanstack/react-router";
import type { HackathonEvent } from "@/lib/mock-data";
import { StatusBadge } from "./StatusBadge";
import { Users, Calendar } from "lucide-react";

const fmt = (d: string) =>
  new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export function EventCard({ event }: { event: HackathonEvent }) {
  return (
    <Link
      to="/events/$slug"
      params={{ slug: event.slug }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40"
    >
      <div className={`relative h-32 bg-gradient-to-br ${event.coverGradient}`}>
        <div className="absolute inset-0 bg-grid-fade opacity-50" />
        <div className="absolute right-3 top-3">
          <StatusBadge status={event.status} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold tracking-tight">{event.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{event.tagline}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {event.tracks.map((t) => (
            <span
              key={t}
              className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {fmt(event.startDate)} – {fmt(event.endDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            {event.participantCount.toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  );
}
