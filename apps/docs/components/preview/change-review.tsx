"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/change-review` (dogfoods the registry) → auto-scanned.
import {
  ChangeReview,
  ChangeReviewSkeleton,
  ChangeReviewStatus,
  type ChangeReviewGroup,
  type ChangeReviewNotice,
  type ChangeReviewRow,
  type ChangeReviewTab,
} from "@/components/ui/change-review";
import { Button } from "@/components/ui/button";

const CRI = [
  { value: "80", label: "80" },
  { value: "90", label: "90" },
  { value: "95", label: "95" },
];
const VERSIONS = ["3000K · 24°", "3000K · 36°", "4000K · 24°"];

/** The host: it keeps the answers and builds the tabs from them, as an app does from its server's read. */
export function changeReview(): ReactNode {
  const [answers, setAnswers] = useState<Record<string, string | null>>({
    efficacy: "update",
    cri: "each",
    "cri-0": "90",
  });
  const [checking, setChecking] = useState(false);
  const set = (id: string, value: string | null) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setChecking(true);
    setTimeout(() => setChecking(false), 600);
  };
  const each = answers.cri === "each";
  const filled = VERSIONS.filter((_, i) => answers[`cri-${i}`]).length;
  const missing = each ? VERSIONS.length - filled : answers["cri-all"] ? 0 : 3;
  const keepBeam = answers.beam === "keep";
  const beam: ChangeReviewRow = {
    id: "beam",
    title: "Beam angle 38°",
    detail: "Out of the list · 2 versions keep it",
    field: {
      kind: "choice",
      label: "Replace beam angle 38°",
      value: answers.beam ?? "36",
      options: [
        { value: "24", label: "24°" },
        { value: "36", label: "36°" },
        { value: "keep", label: "Keep (Outdated)" },
      ],
    },
  };
  const changing: ChangeReviewGroup[] = [
    {
      id: "values",
      title: "Values",
      rows: [
        {
          id: "efficacy",
          title: "Efficacy",
          detail: "16 items · 2 For Sale",
          answers: [
            { value: "update", label: "Update to 104 lm/W" },
            { value: "keep", label: "Keep 98 lm/W" },
          ],
          value: answers.efficacy,
        },
        {
          id: "ip",
          title: "IP rating",
          change: { before: "IP20", after: "IP44" },
          detail: "16 items",
          fixed: "Set to IP44",
        },
      ],
    },
    {
      id: "fills",
      title: "Update existing versions",
      description: "3 versions have no CRI. Each needs a value.",
      rows: [
        {
          id: "cri",
          title: "CRI",
          tag: "Required",
          missing: missing > 0,
          answers: [
            { value: "all", label: "Same for all" },
            { value: "each", label: "Per version" },
          ],
          value: answers.cri,
          progress: each ? `${filled} of 3 set` : undefined,
          field: each
            ? undefined
            : {
                kind: "choice",
                label: "CRI for every version",
                value: answers["cri-all"] ?? null,
                options: CRI,
              },
          rows: each
            ? VERSIONS.map((title, i) => ({
                id: `cri-${i}`,
                title,
                missing: !answers[`cri-${i}`],
                field: {
                  kind: "choice" as const,
                  label: `CRI for ${title}`,
                  value: answers[`cri-${i}`] ?? null,
                  options: CRI,
                },
              }))
            : undefined,
        },
      ],
    },
    ...(keepBeam
      ? []
      : [{ id: "replace", title: "Values no longer allowed", rows: [beam] }]),
  ];
  const tabs: ChangeReviewTab[] = [
    {
      id: "changing",
      label: "Changing",
      count: keepBeam ? 3 : 4,
      groups: changing,
    },
    {
      id: "outdated",
      label: "Outdated",
      count: keepBeam ? 2 : 1,
      intro:
        "These stop matching the family. They stay for sale until you disable them.",
      groups: [
        {
          id: "outdated",
          rows: [
            ...(keepBeam ? [beam] : []),
            {
              id: "v-old",
              title: "Lumo 12W, 2700K",
              detail: "SYS-0192F7A4…0002",
              note: "2700K is out of the list",
              href: "#version",
            },
          ],
        },
      ],
    },
    {
      id: "unchanged",
      label: "Unchanged",
      count: 41,
      groups: [
        {
          id: "unchanged",
          rows: [{ id: "u1", title: "Lumo 18W, 3000K" }],
          remaining: 40,
        },
      ],
    },
  ];
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-6 bg-background">
      <ChangeReview
        notices={[
          {
            id: "draft",
            tone: "warning",
            title: "2 For Sale items move back to Draft.",
          },
        ]}
        tabs={tabs}
        onAnswer={set}
        onFieldChange={set}
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ChangeReviewStatus
          state={checking ? "checking" : missing ? "blocked" : "ready"}
        >
          {checking
            ? undefined
            : missing
              ? `Choose CRI for ${missing} more versions.`
              : null}
        </ChangeReviewStatus>
        <Button variant="ghost">Cancel</Button>
        <Button disabled={missing > 0 || checking}>Apply 4 changes</Button>
      </div>
    </Wrapper>
  );
}

const CLASH: ChangeReviewNotice[] = [
  {
    id: "clash",
    tone: "danger",
    title: "2 versions would become identical",
    description:
      "You can't save until this is fixed: keep one of the old values.",
  },
  {
    id: "cap",
    title: "This run: 3,000 · Remaining after: 600",
    action: (
      <Button variant="inline" className="text-small">
        Learn more
      </Button>
    ),
  },
];

/** What stops the change, rows that are new since it opened, a decision that can't be changed. */
export function changeReviewStates(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-6 bg-background">
      <ChangeReview
        notices={CLASH}
        tabs={[
          {
            id: "changing",
            label: "Changing",
            count: 3,
            groups: [
              {
                id: "clash",
                title: "Group 1 · 2 versions",
                tone: "danger",
                rows: [
                  { id: "c1", title: "Lumo 12W, 36°", detail: "For Sale" },
                  { id: "c2", title: "Lumo 12W, 38°", detail: "Draft" },
                ],
              },
              {
                id: "answers",
                title: "Values",
                rows: [
                  {
                    id: "fresh",
                    title: "Wattage",
                    detail: "4 items",
                    isNew: true,
                    answers: [
                      { value: "update", label: "Update to 12 W" },
                      { value: "keep", label: "Keep 11 W" },
                    ],
                    value: null,
                  },
                  {
                    id: "follow",
                    title: "5 values follow",
                    answers: [
                      {
                        value: "accept",
                        label: "Accept",
                        description: "Update them to follow.",
                      },
                      {
                        value: "reject",
                        label: "Reject",
                        description:
                          "Keep the old values. They show as Changed.",
                      },
                    ],
                    value: "accept",
                  },
                  {
                    id: "locked",
                    title: "Colour",
                    answers: [
                      { value: "update", label: "Update to White" },
                      { value: "keep", label: "Keep Grey" },
                    ],
                    value: "update",
                    disabledReason: "Only an admin can change a locked spec.",
                  },
                  {
                    id: "number",
                    title: "Lifetime",
                    tag: "Needs a value",
                    missing: true,
                    field: {
                      kind: "number",
                      label: "Lifetime",
                      value: "900000",
                      hint: "hours",
                      invalid: "Between 10,000 and 200,000",
                    },
                  },
                ],
              },
            ],
          },
        ]}
      />
      <ChangeReviewStatus state="error" onRetry={() => {}} />
      <ChangeReviewSkeleton rows={3} />
    </Wrapper>
  );
}

/** Hundreds of rows: 50 at first, the next as the list is read. */
export function changeReviewLong(): ReactNode {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  return (
    <Wrapper className="block bg-background p-0">
      <div
        role="region"
        aria-label="Versions"
        tabIndex={0}
        className="relative h-96 overflow-y-auto px-6 py-4"
      >
        <ChangeReview
          onAnswer={(id, value) =>
            setAnswers((prev) => ({ ...prev, [id]: value }))
          }
          tabs={[
            {
              id: "changing",
              label: "Changing",
              count: 600,
              groups: [
                {
                  id: "versions",
                  title: "600 versions",
                  rows: Array.from({ length: 600 }, (_, n) => ({
                    id: `v${n}`,
                    title: `Lumo ${n + 1}W downlight`,
                    detail: "98 lm/W",
                    answers: [
                      { value: "update", label: "Update to 104" },
                      { value: "keep", label: "Keep 98" },
                    ],
                    value: answers[`v${n}`] ?? "update",
                  })),
                },
              ],
            },
          ]}
        />
      </div>
    </Wrapper>
  );
}
