import { useEffect, useState } from "react";
import { z } from "zod";
import { Lock, Save, Upload } from "lucide-react";
import { Countdown } from "@/components/site/Countdown";
import { Field } from "@/components/site/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/mock-api";
import { DashShell } from "@/components/site/DashShell";

const schema = z.object({
  title: z.string().trim().min(2, "Required").max(120),
  description: z.string().trim().min(20, "At least 20 characters").max(2000),
  techStack: z.string().trim().min(1, "Required").max(200),
  github: z.string().trim().url("Must be a valid URL"),
  demo: z.string().trim().url("Must be a valid URL"),
  video: z.string().trim().url("Must be a valid URL").or(z.literal("")),
});

type Form = z.infer<typeof schema>;

const SIDE = [
  { to: "/dashboard", label: "Overview" },
  { to: "/submit", label: "Submission" },
  { to: "/events", label: "All events" },
];

function loadDraft(): Form {
  if (typeof window === "undefined")
    return { title: "", description: "", techStack: "", github: "", demo: "", video: "" };
  try {
    return {
      ...{ title: "", description: "", techStack: "", github: "", demo: "", video: "" },
      ...JSON.parse(localStorage.getItem("bx-draft") ?? "{}"),
    };
  } catch {
    return { title: "", description: "", techStack: "", github: "", demo: "", video: "" };
  }
}

export function SubmissionForm({
  eventName,
  deadline,
  deadlinePassed,
}: {
  eventName: string;
  deadline: string;
  deadlinePassed: boolean;
}) {
  const [form, setForm] = useState<Form>(loadDraft);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSaving("saving");
    const t = setTimeout(() => {
      try {
        localStorage.setItem("bx-draft", JSON.stringify(form));
      } catch {
        /* ignore */
      }
      setSaving("saved");
    }, 400);
    return () => clearTimeout(t);
  }, [form]);

  const onSubmit = async () => {
    const r = schema.safeParse(form);
    if (!r.success) {
      const e: Record<string, string> = {};
      for (const issue of r.error.issues) e[issue.path[0] as string] = issue.message;
      setErrors(e);
      return;
    }
    if (file && file.size > 10 * 1024 * 1024) {
      setErrors({ deck: "Max 10MB" });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await api.submitProject({ ...form, deckName: file?.name });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (deadlinePassed || submitted) {
    return (
      <DashShell title="Project submission" subtitle={eventName} side={SIDE}>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">
            {submitted ? "Submission received" : "Submissions are closed"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {submitted
              ? "Your project is in the judges' queue. We'll email you when results are published."
              : "The deadline has passed. Your latest saved draft has been preserved for your records."}
          </p>
        </div>
      </DashShell>
    );
  }

  return (
    <DashShell title="Project submission" subtitle={eventName} side={SIDE}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-5 rounded-xl border border-border bg-card p-5">
          <Field label="Project title" error={errors.title}>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </Field>
          <Field label="Description" error={errors.description}>
            <Textarea
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <Field label="Tech stack" error={errors.techStack}>
            <Input
              placeholder="React, Postgres, OpenAI…"
              value={form.techStack}
              onChange={(e) => setForm({ ...form, techStack: e.target.value })}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="GitHub URL" error={errors.github}>
              <Input
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                placeholder="https://github.com/…"
              />
            </Field>
            <Field label="Demo URL" error={errors.demo}>
              <Input
                value={form.demo}
                onChange={(e) => setForm({ ...form, demo: e.target.value })}
                placeholder="https://…"
              />
            </Field>
          </div>
          <Field label="Demo video URL (optional)" error={errors.video}>
            <Input
              value={form.video}
              onChange={(e) => setForm({ ...form, video: e.target.value })}
              placeholder="YouTube or Loom"
            />
          </Field>
          <Field label="Pitch deck (PDF, max 10MB)" error={errors.deck}>
            <label className="flex cursor-pointer items-center justify-between rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground hover:border-primary/40">
              <span className="inline-flex items-center gap-2">
                <Upload className="h-4 w-4" />
                {file ? file.name : "Choose a PDF file"}
              </span>
              <span className="text-xs">
                {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : ""}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </Field>
          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Save className="h-3.5 w-3.5" />
              {saving === "saving" ? "Saving draft…" : "Draft saved"}
            </span>
            <Button onClick={onSubmit} disabled={submitting}>
              {submitting ? "Submitting…" : "Submit final"}
            </Button>
          </div>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Time remaining
            </div>
            <div className="mt-2">
              <Countdown to={deadline} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Submit early. Drafts auto-save every few seconds.
            </p>
          </div>
        </aside>
      </div>
    </DashShell>
  );
}
