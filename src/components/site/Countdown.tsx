import { useEffect, useState } from "react";

export function Countdown({ to, label }: { to: string; label?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const diff = Math.max(0, new Date(to).getTime() - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const parts: Array<[number, string]> = [
    [d, "d"],
    [h, "h"],
    [m, "m"],
    [s, "s"],
  ];
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      )}
      <div className="flex items-baseline gap-2 font-mono text-2xl tabular-nums sm:text-3xl">
        {parts.map(([v, u]) => (
          <span key={u} className="flex items-baseline">
            <span className="font-semibold">{String(v).padStart(2, "0")}</span>
            <span className="ml-0.5 text-xs text-muted-foreground">{u}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
