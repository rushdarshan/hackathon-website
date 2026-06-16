import { Link } from "@tanstack/react-router";
import { Bell, Menu, Moon, Sun } from "lucide-react";
import { useRef, useState } from "react";
import { useTheme } from "@/lib/theme";
import { useNotifications } from "@/lib/notifications";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/dashboard", label: "Team" },
  { to: "/judge", label: "Judge" },
  { to: "/organizer", label: "Organizer" },
] as const;

export function Nav() {
  const { theme, toggle } = useTheme();
  const { items, unread, markRead, markAllRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const [ntfOpen, setNtfOpen] = useState(false);
  const ntfRef = useRef<HTMLDivElement>(null);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span
            className="grid h-7 w-7 place-items-center rounded-md text-primary-foreground"
            style={{ background: "var(--gradient-brand)" }}
          >
            <span className="text-xs font-bold">B</span>
          </span>
          <span>BeetleX</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">/ Hack</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{
                className: "rounded-md px-3 py-1.5 text-sm text-foreground bg-accent",
              }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="relative" ref={ntfRef}>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
              onClick={() => setNtfOpen((v) => !v)}
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Button>
            {ntfOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 origin-top-right rounded-xl border border-border bg-card shadow-xl">
                <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Notifications
                  </span>
                  <div className="flex gap-2">
                    {unread > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-xs text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                    <button
                      onClick={clearAll}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {items.length === 0 && (
                    <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No notifications yet.
                    </li>
                  )}
                  {items.map((n) => (
                    <li
                      key={n.id}
                      className={`flex gap-3 border-b border-border px-4 py-3 transition-colors ${n.read ? "opacity-60" : "bg-primary/[0.02]"}`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${n.priority === "urgent" ? "bg-destructive" : n.priority === "important" ? "bg-warning" : "bg-muted-foreground"}`}
                          />
                          <span className="truncate text-sm font-medium">{n.title}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                          {n.body}
                        </p>
                      </div>
                      {!n.read && (
                        <button
                          onClick={() => markRead(n.id)}
                          className="shrink-0 text-xs text-primary hover:underline"
                        >
                          Read
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Link to="/events" className="hidden md:inline-flex">
            <Button size="sm">Register</Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border/60 bg-background md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-4 py-2">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
