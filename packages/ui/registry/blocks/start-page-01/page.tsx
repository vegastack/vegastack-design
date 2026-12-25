// @vegastack start-page-01@0.205.10 sha256-QGCxdeDtW47L1Dl2K0rhxnpN4s4e4t/yCXVKnS1Hg40=

import { HeroPanel } from "@/components/ui/hero-panel";
import { TemplateCard } from "@/components/ui/template-card";
import { makeArtifacts } from "./components/make-artifacts";
import { MakePrompt } from "./components/make-prompt";
import {
  EmailScene,
  MeetingScene,
  SchedulerScene,
  TrackerScene,
} from "./components/template-scenes";

const TEMPLATES = [
  {
    id: "emails",
    title: "Emails to answer",
    description: "Replies drafted in your voice, ready to send",
    scene: <EmailScene />,
  },
  {
    id: "meetings",
    title: "Meeting notes",
    description: "Decisions, owners and follow-ups from every call",
    scene: <MeetingScene />,
  },
  {
    id: "scheduler",
    title: "Calendar scheduler",
    description: "Free slots this week, ready to offer",
    scene: <SchedulerScene />,
  },
  {
    id: "deals",
    title: "Deal tracker",
    description: "Every deal's stage at a glance",
    scene: <TrackerScene />,
  },
];

/**
 * `start-page-01` — a Make start page: the hero (a headline, a pill prompt with its type chip, and the
 * real things you can make rising from its bottom edge) over "Start from a template", four
 * template cards whose scenes are drawn from real parts. For the ink panel, give `HeroPanel`
 * `variant="ink"`.
 *
 * Server-safe: the prompt is the one client leaf.
 *
 * @example
 * // app/start-page-01/page.tsx, straight after `shadcn add @vegastack/start-page-01`
 * export { default } from "./page";
 */
export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 p-4 sm:p-8">
      <HeroPanel
        title="Make something that works for you"
        artifacts={makeArtifacts()}
      >
        <MakePrompt />
      </HeroPanel>
      <section className="@container/templates flex flex-col gap-3">
        <h2 className="text-base font-semibold">Start from a template</h2>
        <div className="grid grid-cols-1 gap-4 @md/templates:grid-cols-2 @4xl/templates:grid-cols-4">
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              href={`#${template.id}`}
              title={template.title}
              description={template.description}
              scene={template.scene}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
