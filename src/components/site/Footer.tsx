import { Link } from "@tanstack/react-router";
import { Github, Twitter, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-semibold">
            <span
              className="grid h-7 w-7 place-items-center rounded-md text-primary-foreground"
              style={{ background: "var(--gradient-brand)" }}
            >
              <span className="text-xs font-bold">B</span>
            </span>
            BeetleX
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            A developer-first agency building tools, communities, and experiences for Web3 and AI.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/events" className="hover:text-foreground">
                Events
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-foreground">
                Team dashboard
              </Link>
            </li>
            <li>
              <Link to="/judge" className="hover:text-foreground">
                Judge portal
              </Link>
            </li>
            <li>
              <Link to="/organizer" className="hover:text-foreground">
                Organizer console
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Company</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a href="mailto:team@beetlex.io" className="hover:text-foreground">
                team@beetlex.io
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-foreground">
                About
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-foreground">
                Careers
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-foreground">
                Press kit
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Social</h4>
          <div className="mt-3 flex gap-2">
            <a
              href="#"
              aria-label="GitHub"
              className="grid h-9 w-9 place-items-center rounded-md border border-border hover:bg-accent"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="grid h-9 w-9 place-items-center rounded-md border border-border hover:bg-accent"
            >
              <Twitter className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              className="grid h-9 w-9 place-items-center rounded-md border border-border hover:bg-accent"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} BeetleX Labs. All rights reserved.</span>
          <span>Built with care for builders.</span>
        </div>
      </div>
    </footer>
  );
}
