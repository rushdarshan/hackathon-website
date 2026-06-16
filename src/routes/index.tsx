import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import {
  HeroSection,
  AboutSection,
  TimelineSection,
  PrizesSection,
  SponsorsSection,
  FAQSection,
} from "@/components/site/LandingContent";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BeetleX Hack — Build the future with thousands of devs" },
      {
        name: "description",
        content:
          "A 72-hour hackathon for builders in AI, DevTools, and Web3. $60K in prizes. Open to developers worldwide.",
      },
      { property: "og:title", content: "BeetleX Hack — Build the future with thousands of devs" },
      {
        property: "og:description",
        content: "A 72-hour hackathon for builders in AI, DevTools, and Web3. $60K in prizes.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <PageShell>
      <HeroSection />
      <AboutSection />
      <TimelineSection />
      <PrizesSection />
      <SponsorsSection />
      <FAQSection />
    </PageShell>
  );
}
