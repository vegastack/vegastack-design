"use client";

import type { ReactNode } from "react";
import { Bot, FileUp, ListChecks, ShieldCheck, UserPlus } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { FeatureIntro } from "@/components/ui/feature-intro";

/** A small scene for the stage: an agent's run, its steps ticking down the page. */
function AgentRunScene() {
  const steps = [
    "Read the brief and the open tasks",
    "Drafted the site-visit plan",
    "Asked Priya to confirm Tuesday",
  ];
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 p-5 sm:p-6">
      <span className="text-xs text-muted-foreground">
        Agents · Site planner
      </span>
      <span className="text-lg font-semibold">
        Plan next week's site visits
      </span>
      <ol className="flex flex-col gap-2 text-sm">
        {steps.map((step) => (
          <li key={step} className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-success" />
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A module's first visit: title, the product on a toned stage, three points, one pill. */
export function featureIntro(): ReactNode {
  return (
    <Wrapper className="block px-4 py-8">
      <FeatureIntro
        title="Introducing Agents"
        subtitle="Teammates that take on the busywork and show their work."
        stage={<AgentRunScene />}
        points={[
          {
            icon: <Bot />,
            hue: "purple",
            title: "Work you can hand off",
            description:
              "Give an agent a goal; it plans the steps and does them.",
          },
          {
            icon: <ListChecks />,
            hue: "blue",
            title: "Every step in view",
            description: "Each run shows what it read, did and asked you.",
          },
          {
            icon: <ShieldCheck />,
            hue: "green",
            title: "Only what you share",
            description: "Agents see the spaces and files you give them.",
          },
        ]}
        action={
          <Button size="lg" shape="pill" className="px-6">
            Open Agents
          </Button>
        }
        note="Agents only see what you share with them."
        headingLevel="h2"
      />
    </Wrapper>
  );
}

/** The start card of a new space: three ways in, dismissed for good. */
export function featureIntroCompact(): ReactNode {
  return (
    <Wrapper className="block px-4 py-8">
      <FeatureIntro
        compact
        title="Start this space"
        onDismiss={() => {}}
        points={[
          {
            icon: <UserPlus />,
            hue: "blue",
            title: "Add people",
            onSelect: () => {},
          },
          {
            icon: <ListChecks />,
            hue: "green",
            title: "Make a project",
            onSelect: () => {},
          },
          {
            icon: <FileUp />,
            hue: "orange",
            title: "Bring in files",
            onSelect: () => {},
          },
        ]}
      />
    </Wrapper>
  );
}
