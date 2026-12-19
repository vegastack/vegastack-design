"use client";

import type { ReactNode } from "react";
import {
  WorkflowIcon,
  type WorkflowIconProps,
} from "@/components/ui/workflow-icon";
import {
  PropsPlayground,
  type PlaygroundConfig,
} from "@/components/playground";

type StatusIconPlaygroundKey = "group" | "semanticKey" | "hue" | "size";

const GROUP_OPTIONS = [
  "triage",
  "backlog",
  "unstarted",
  "planned",
  "started",
  "completed",
  "canceled",
  "open",
  "won",
  "lost",
  "new",
  "working",
  "qualified",
  "disqualified",
  "active",
  "inactive",
].map((value) => ({ value, label: value }));

const KEY_OPTIONS = [
  { value: "none", label: "None" },
  { value: "in_review", label: "in_review" },
  { value: "duplicate", label: "duplicate" },
  { value: "paused", label: "paused" },
];

const HUE_OPTIONS = [
  "default",
  "neutral",
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
  "gray",
].map((value) => ({ value, label: value }));

const SIZE_OPTIONS = [
  { value: "xs", label: "Extra small" },
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
] as const;

const statusIconPlaygroundConfig: PlaygroundConfig<StatusIconPlaygroundKey> = {
  controls: [
    {
      type: "select",
      key: "group",
      label: "Group",
      options: GROUP_OPTIONS,
      defaultValue: "started",
    },
    {
      type: "select",
      key: "semanticKey",
      label: "Semantic key",
      options: KEY_OPTIONS,
      defaultValue: "none",
    },
    {
      type: "select",
      key: "hue",
      label: "Hue",
      options: HUE_OPTIONS,
      defaultValue: "default",
    },
    {
      type: "select",
      key: "size",
      label: "Size",
      options: SIZE_OPTIONS,
      defaultValue: "md",
    },
  ],
  render: (state): ReactNode => (
    <WorkflowIcon
      group={state.group as WorkflowIconProps["group"]}
      semanticKey={
        state.semanticKey === "none"
          ? undefined
          : (state.semanticKey as WorkflowIconProps["semanticKey"])
      }
      hue={
        state.hue === "default"
          ? undefined
          : (state.hue as WorkflowIconProps["hue"])
      }
      size={state.size as WorkflowIconProps["size"]}
    />
  ),
  toCode: (state) => {
    const props: string[] = [`group="${state.group}"`];
    if (state.semanticKey !== "none")
      props.push(`semanticKey="${state.semanticKey}"`);
    if (state.hue !== "default") props.push(`hue="${state.hue}"`);
    if (state.size !== "md") props.push(`size="${state.size}"`);
    const propsString = props.length > 0 ? ` ${props.join(" ")}` : "";
    return `<StatusIcon${propsString} />`;
  },
};

/**
 * `StatusIconPlayground` — interactive props playground for `StatusIcon` (group / semantic key / hue / size),
 * backed by the generic {@link PropsPlayground}. Registered in `mdx.tsx`, adopted in
 * `content/docs/components/status-icon.mdx`.
 */
export function StatusIconPlayground() {
  return <PropsPlayground {...statusIconPlaygroundConfig} />;
}
