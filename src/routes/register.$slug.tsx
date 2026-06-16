import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import {
  PersonalInfoStep,
  TeamSetupStep,
  TrackSelectionStep,
  ReviewStep,
  ConfirmationStep,
} from "@/components/site/RegistrationSteps";
import { api } from "@/lib/mock-api";
import { events } from "@/lib/mock-data";

export const Route = createFileRoute("/register/$slug")({
  head: () => ({ meta: [{ title: "Register — BeetleX Hack" }] }),
  component: RegistrationFlow,
});

const STEPS = ["Personal info", "Team", "Track", "Review", "Done"] as const;

const personalSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  organization: z.string().trim().min(1, "Required").max(100),
  role: z.string().trim().min(1, "Required").max(100),
});

const teamSchema = z
  .object({
    mode: z.enum(["create", "join"]),
    teamName: z.string().trim().max(60).optional(),
    inviteCode: z.string().trim().max(20).optional(),
  })
  .refine((d) => (d.mode === "create" ? !!d.teamName : !!d.inviteCode), {
    message: "Required",
    path: ["teamName"],
  });

function RegistrationFlow() {
  const { slug } = Route.useParams();
  const event = events.find((e) => e.slug === slug) ?? events[0];
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const [personal, setPersonal] = useState({ name: "", email: "", organization: "", role: "" });
  const [team, setTeam] = useState<{
    mode: "create" | "join";
    teamName: string;
    inviteCode: string;
  }>({ mode: "create", teamName: "", inviteCode: "" });
  const [track, setTrack] = useState<string>(event.tracks[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const seenEmail = useMemo(() => {
    if (typeof window === "undefined") return new Set<string>();
    try {
      return new Set<string>(JSON.parse(localStorage.getItem("bx-registered-emails") ?? "[]"));
    } catch {
      return new Set<string>();
    }
  }, []);

  const validateStep = () => {
    setErrors({});
    if (step === 0) {
      const r = personalSchema.safeParse(personal);
      if (!r.success) {
        const e: Record<string, string> = {};
        for (const issue of r.error.issues) e[issue.path[0] as string] = issue.message;
        setErrors(e);
        return false;
      }
      if (seenEmail.has(personal.email.toLowerCase())) {
        setErrors({ email: "This email is already registered. Use a different email or sign in." });
        return false;
      }
    }
    if (step === 1) {
      const r = teamSchema.safeParse(team);
      if (!r.success) {
        const e: Record<string, string> = {};
        for (const issue of r.error.issues) e[issue.path[0] as string] = issue.message;
        setErrors(e);
        return false;
      }
    }
    return true;
  };

  const onNext = () => {
    if (validateStep()) setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };
  const onBack = () => setStep((s) => Math.max(0, s - 1));

  const onSubmit = async () => {
    setSubmitting(true);
    setSubmitErr(null);
    try {
      const res = await api.register({ personal, team, track, eventId: event.id });
      try {
        const prev = JSON.parse(localStorage.getItem("bx-registered-emails") ?? "[]") as string[];
        prev.push(personal.email.toLowerCase());
        localStorage.setItem("bx-registered-emails", JSON.stringify(prev));
      } catch {
        /* ignore */
      }
      setConfirmation(res.id);
      setStep(4);
    } catch {
      setSubmitErr("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell hideFooter>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Registering for
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{event.name}</h1>
        </div>

        <div className="mb-8" aria-label="Progress">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Step {Math.min(step + 1, 4)} of 4</span>
            <span>{STEPS[step]}</span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {STEPS.slice(0, 4).map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          {step === 0 && (
            <PersonalInfoStep data={personal} onChange={setPersonal} errors={errors} />
          )}
          {step === 1 && <TeamSetupStep data={team} onChange={setTeam} errors={errors} />}
          {step === 2 && (
            <TrackSelectionStep tracks={event.tracks} selected={track} onChange={setTrack} />
          )}
          {step === 3 && (
            <ReviewStep
              personal={personal}
              team={team}
              track={track}
              error={submitErr}
              onEdit={setStep}
            />
          )}
          {step === 4 && confirmation && <ConfirmationStep registrationId={confirmation} />}
        </div>

        {step < 4 && (
          <div className="mt-6 flex items-center justify-between">
            <Button variant="ghost" onClick={onBack} disabled={step === 0}>
              Back
            </Button>
            {step < 3 ? (
              <Button onClick={onNext}>Continue</Button>
            ) : (
              <Button onClick={onSubmit} disabled={submitting}>
                {submitting ? "Submitting…" : "Submit registration"}
              </Button>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}
