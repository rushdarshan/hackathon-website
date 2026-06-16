import { createFileRoute } from "@tanstack/react-router";
import { SubmissionForm } from "@/components/site/SubmissionForm";
import { events } from "@/lib/mock-data";

export const Route = createFileRoute("/submit")({
  head: () => ({ meta: [{ title: "Submit project — BeetleX Hack" }] }),
  component: SubmitPage,
});

function SubmitPage() {
  const event = events[0];
  const deadlinePassed = new Date(event.submissionDeadline).getTime() < Date.now();

  return (
    <SubmissionForm
      eventName={event.name}
      deadline={event.submissionDeadline}
      deadlinePassed={deadlinePassed}
    />
  );
}
