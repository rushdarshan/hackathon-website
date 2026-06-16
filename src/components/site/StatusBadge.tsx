import type { EventStatus } from "@/lib/mock-data";

export function StatusBadge({ status }: { status: EventStatus }) {
  const map: Record<EventStatus, { label: string; dot: string; bg: string }> = {
    upcoming: {
      label: "Upcoming",
      dot: "bg-warning",
      bg: "bg-warning/10 text-warning border-warning/30",
    },
    active: {
      label: "Live now",
      dot: "bg-success",
      bg: "bg-success/10 text-success border-success/30",
    },
    closed: {
      label: "Closed",
      dot: "bg-muted-foreground",
      bg: "bg-muted text-muted-foreground border-border",
    },
  };
  const c = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.bg}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${c.dot} ${status === "active" ? "animate-pulse" : ""}`}
      />
      {c.label}
    </span>
  );
}
