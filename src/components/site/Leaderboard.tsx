import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import { api } from "@/lib/mock-api";
import type { LeaderboardEntry } from "@/lib/mock-data";

export function Leaderboard({ compact }: { compact?: boolean }) {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.getLeaderboard().then((r) => {
      if (mounted) {
        setRows(r);
        setLoading(false);
      }
    });
    const i = setInterval(() => {
      setRows((prev) => {
        const next = prev.map((r) => ({
          ...r,
          prevRank: r.rank,
          score: +(r.score + (Math.random() - 0.5) * 0.4).toFixed(2),
        }));
        next.sort((a, b) => b.score - a.score);
        return next.map((r, idx) => ({ ...r, rank: idx + 1 }));
      });
    }, 4000);
    return () => {
      mounted = false;
      clearInterval(i);
    };
  }, []);

  const list = compact ? rows.slice(0, 5) : rows;

  if (loading)
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">Loading leaderboard…</div>
    );

  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
      {list.map((row) => {
        const delta = row.prevRank - row.rank;
        return (
          <li
            key={row.teamId}
            className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors"
          >
            <span
              className={`font-mono text-sm tabular-nums ${row.rank <= 3 ? "text-primary" : "text-muted-foreground"}`}
            >
              #{row.rank}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{row.teamName}</div>
              <div className="text-xs text-muted-foreground">{row.track}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm tabular-nums">{row.score.toFixed(1)}</span>
              <span
                className={`inline-flex items-center gap-0.5 rounded px-1 text-xs ${delta > 0 ? "text-success" : delta < 0 ? "text-destructive" : "text-muted-foreground"}`}
                aria-label={delta > 0 ? `Up ${delta}` : delta < 0 ? `Down ${-delta}` : "No change"}
              >
                {delta > 0 ? (
                  <ArrowUp className="h-3 w-3" />
                ) : delta < 0 ? (
                  <ArrowDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
                {delta !== 0 ? Math.abs(delta) : ""}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
