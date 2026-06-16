import { Check, Copy } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/site/Field";

export function PersonalInfoStep({
  data,
  onChange,
  errors,
}: {
  data: { name: string; email: string; organization: string; role: string };
  onChange: (d: typeof data) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">About you</h2>
      <Field label="Full name" error={errors.name}>
        <Input
          value={data.name}
          onChange={(e) => onChange({ ...data, name: e.target.value })}
          autoComplete="name"
        />
      </Field>
      <Field label="Email" error={errors.email}>
        <Input
          type="email"
          value={data.email}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
          autoComplete="email"
        />
      </Field>
      <Field label="College or organization" error={errors.organization}>
        <Input
          value={data.organization}
          onChange={(e) => onChange({ ...data, organization: e.target.value })}
        />
      </Field>
      <Field label="Your role" error={errors.role}>
        <Input
          placeholder="e.g. Frontend, Designer, Founder"
          value={data.role}
          onChange={(e) => onChange({ ...data, role: e.target.value })}
        />
      </Field>
    </div>
  );
}

export function TeamSetupStep({
  data,
  onChange,
  errors,
}: {
  data: { mode: "create" | "join"; teamName: string; inviteCode: string };
  onChange: (d: typeof data) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Team setup</h2>
      <div className="grid grid-cols-2 gap-2">
        {(["create", "join"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange({ ...data, mode: m })}
            className={`rounded-lg border p-4 text-left transition-colors ${data.mode === m ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
          >
            <div className="font-medium">{m === "create" ? "Create a team" : "Join a team"}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              {m === "create"
                ? "Start fresh and invite others."
                : "Use an invite code from a teammate."}
            </div>
          </button>
        ))}
      </div>
      {data.mode === "create" ? (
        <Field label="Team name" error={errors.teamName}>
          <Input
            value={data.teamName}
            onChange={(e) => onChange({ ...data, teamName: e.target.value })}
            placeholder="Reactor Core"
          />
        </Field>
      ) : (
        <Field label="Invite code" error={errors.inviteCode || errors.teamName}>
          <Input
            value={data.inviteCode}
            onChange={(e) => onChange({ ...data, inviteCode: e.target.value })}
            placeholder="BX-XXXX-XXXX"
          />
        </Field>
      )}
    </div>
  );
}

export function TrackSelectionStep({
  tracks,
  selected,
  onChange,
}: {
  tracks: string[];
  selected: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Pick a track</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {tracks.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange(t)}
            className={`rounded-lg border p-4 text-left transition-colors ${selected === t ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
          >
            <div className="font-medium">{t}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Compete for the {t} prize pool.
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ReviewStep({
  personal,
  team,
  track,
  error,
  onEdit,
}: {
  personal: { name: string; email: string; organization: string; role: string };
  team: { mode: "create" | "join"; teamName: string; inviteCode: string };
  track: string;
  error: string | null;
  onEdit: (step: number) => void;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Review & submit</h2>
      <ReviewRow label="Name" value={personal.name} onEdit={() => onEdit(0)} />
      <ReviewRow label="Email" value={personal.email} onEdit={() => onEdit(0)} />
      <ReviewRow label="Organization" value={personal.organization} onEdit={() => onEdit(0)} />
      <ReviewRow label="Role" value={personal.role} onEdit={() => onEdit(0)} />
      <ReviewRow
        label="Team"
        value={team.mode === "create" ? `Create — ${team.teamName}` : `Join — ${team.inviteCode}`}
        onEdit={() => onEdit(1)}
      />
      <ReviewRow label="Track" value={track} onEdit={() => onEdit(2)} />
      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
    </div>
  );
}

export function ConfirmationStep({ registrationId }: { registrationId: string }) {
  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
        <Check className="h-6 w-6" />
      </div>
      <div>
        <h2 className="text-xl font-semibold">You're in.</h2>
        <p className="mt-1 text-sm text-muted-foreground">A confirmation email is on its way.</p>
      </div>
      <div className="mx-auto inline-flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-2 font-mono text-sm">
        {registrationId}
        <button
          aria-label="Copy registration ID"
          onClick={() => navigator.clipboard?.writeText(registrationId)}
          className="text-muted-foreground hover:text-foreground"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link to="/dashboard">
          <Button>Go to dashboard</Button>
        </Link>
        <Link to="/events">
          <Button variant="ghost">Browse more events</Button>
        </Link>
      </div>
    </div>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2 last:border-b-0">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="truncate text-sm">
          {value || <span className="text-muted-foreground">—</span>}
        </div>
      </div>
      <button onClick={onEdit} className="text-xs text-primary hover:underline">
        Edit
      </button>
    </div>
  );
}
