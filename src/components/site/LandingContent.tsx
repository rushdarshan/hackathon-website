import { Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, Code2, Trophy, Users, Zap } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/site/Countdown";
import { Section } from "@/components/site/Section";
import { faqs, events } from "@/lib/mock-data";

export function HeroSection() {
  const featured = events[0];
  return (
    <div className="relative overflow-hidden border-b border-border/60">
      <div className="pointer-events-none absolute inset-0 bg-grid-fade" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-32 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
            Registration open — {featured.participantCount.toLocaleString()} builders joined
          </div>
          <h1 className="text-balance text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
            Build what's next.
            <br />
            <span className="text-muted-foreground">In 72 hours.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
            {featured.tagline} Join thousands of developers shipping serious projects across AI,
            DevTools, and Web3.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/events/$slug" params={{ slug: featured.slug }}>
              <Button size="lg" className="min-w-44">
                Register now <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/events">
              <Button size="lg" variant="ghost">
                Browse events
              </Button>
            </Link>
          </div>
          <div className="mt-12 inline-flex items-center justify-center rounded-xl border border-border bg-card/60 px-6 py-4 backdrop-blur">
            <Countdown to={featured.submissionDeadline} label="Submission closes in" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AboutSection() {
  return (
    <Section
      eyebrow="About"
      title="A hackathon built by developers, for developers."
      description="No gimmicks. No fluff. A real environment to ship real things alongside thousands of peers and dozens of mentors from across the industry."
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            icon: Code2,
            title: "Ship real code",
            body: "Build something you'd actually deploy. Open source encouraged.",
          },
          {
            icon: Users,
            title: "Find your team",
            body: "Solo or in groups up to 4. Built-in team formation tools.",
          },
          {
            icon: Trophy,
            title: "Win real money",
            body: "$60K+ in prizes across tracks. Plus cloud credits and hardware.",
          },
          {
            icon: Zap,
            title: "Live mentorship",
            body: "Engineers from Vercel, Anthropic, Stripe in the room with you.",
          },
          {
            icon: Calendar,
            title: "Async friendly",
            body: "Fully online. Pick your hours. Submit when you're ready.",
          },
          {
            icon: ArrowRight,
            title: "Path to hire",
            body: "Top teams interviewed by partner companies. Talent stays connected.",
          },
        ].map((f) => (
          <div key={f.title} className="rounded-xl border border-border bg-card p-6">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
              <f.icon className="h-4 w-4" />
            </div>
            <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function TimelineSection() {
  const featured = events[0];
  return (
    <Section id="timeline" eyebrow="Timeline" title="Mark the dates.">
      <ol className="relative space-y-6 border-l border-border pl-6">
        {[
          { label: "Registration opens", date: featured.registrationDeadline, done: true },
          { label: "Event starts", date: featured.startDate, done: true },
          { label: "Submissions close", date: featured.submissionDeadline },
          { label: "Judging", date: featured.judgingDate },
          { label: "Winners announced", date: featured.resultsDate },
        ].map((step) => (
          <li key={step.label} className="relative">
            <span
              className={`absolute -left-[29px] mt-1 grid h-4 w-4 place-items-center rounded-full border-2 ${step.done ? "border-primary bg-primary" : "border-border bg-background"}`}
            />
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
              <h4 className="text-base font-medium">{step.label}</h4>
              <span className="text-sm text-muted-foreground">
                {new Date(step.date).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function PrizesSection() {
  const featured = events[0];
  return (
    <Section
      eyebrow="Prizes & Tracks"
      title="$60,000+ in prizes."
      description="One winning team per track. Plus an overall grand prize and special category awards."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {featured.prizes.map((p, i) => (
          <div
            key={p.track}
            className={`relative overflow-hidden rounded-xl border bg-card p-6 ${i === 0 ? "border-primary/40" : "border-border"}`}
          >
            {i === 0 && (
              <div className="absolute right-3 top-3 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary">
                Grand prize
              </div>
            )}
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{p.track}</div>
            <div className="mt-2 font-mono text-3xl font-semibold tabular-nums">{p.first}</div>
            <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
              <li>
                2nd: <span className="text-foreground">{p.second}</span>
              </li>
              <li>
                3rd: <span className="text-foreground">{p.third}</span>
              </li>
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function SponsorsSection() {
  const featured = events[0];
  return (
    <Section eyebrow="Sponsors" title="Backed by companies you respect.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {featured.sponsors.map((s) => (
          <div
            key={s.name}
            className="flex h-20 items-center justify-center rounded-lg border border-border bg-card text-sm font-semibold text-muted-foreground"
          >
            {s.name}
          </div>
        ))}
      </div>
    </Section>
  );
}

export function FAQSection() {
  return (
    <Section eyebrow="FAQ" title="Questions, answered.">
      <Accordion type="single" collapsible className="w-full">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`}>
            <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
}
