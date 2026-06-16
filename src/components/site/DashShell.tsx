import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Nav } from "./Nav";

interface NavItem {
  to: string;
  label: string;
}

export function DashShell({
  title,
  subtitle,
  side,
  children,
}: {
  title: string;
  subtitle?: string;
  side: NavItem[];
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Nav />
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-lg border border-border bg-card p-2">
            <nav className="flex flex-col">
              {side.map((s) => (
                <Link
                  key={s.to}
                  to={s.to}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                  activeProps={{
                    className: "rounded-md px-3 py-2 text-sm bg-accent text-foreground",
                  }}
                >
                  {s.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>
        <section className="min-w-0">
          <header className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
