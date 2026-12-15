"use client";

import type { ReactNode } from "react";
import { Copy, FileText, Link2, Pencil, Star, Trash2 } from "lucide-react";
import { ContextRow, Wrapper } from "./wrapper";
import { RecordMenu, type RecordMenuProps } from "@/components/ui/record-menu";
import { cn } from "@/lib/cn";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Row({
  title,
  hovered,
  children,
}: {
  title: string;
  /** Painted in its hover state, so a still shot shows where the ⋯ lives. */
  hovered?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "group/record-row flex w-full max-w-md items-center gap-2 rounded-item px-2 py-1.5 state-layer",
        hovered && "layer-hover",
      )}
    >
      <FileText aria-hidden className="size-4 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate text-sm">{title}</span>
      {children}
    </div>
  );
}

const PAGE_ITEMS = [
  {
    id: "rename",
    label: "Rename",
    icon: <Pencil aria-hidden />,
    onSelect: () => {},
  },
  {
    id: "duplicate",
    label: "Duplicate",
    icon: <Copy aria-hidden />,
    onSelect: () => {},
  },
  {
    id: "copy",
    label: "Copy link",
    icon: <Link2 aria-hidden />,
    shortcut: "⌘L",
    onSelect: () => {},
  },
  "separator",
  {
    id: "delete",
    label: "Delete",
    icon: <Trash2 aria-hidden />,
    destructive: true,
    confirm: { description: "It moves to Trash for 30 days." },
    onSelect: () => wait(800),
  },
] satisfies RecordMenuProps["items"];

/**
 * A row's ⋯: hidden on a fine pointer until the row is hovered or focused; Delete asks first. The
 * middle row is drawn hovered so the still picture shows the trigger in place.
 */
export function recordMenu(): ReactNode {
  return (
    <Wrapper className="flex-col gap-0.5">
      {["Q3 plan", "Onboarding guide", "Pricing deck"].map((title, index) => (
        <Row key={title} title={title} hovered={index === 1}>
          <RecordMenu
            name={title}
            reveal={index === 1 ? "always" : "hover"}
            items={PAGE_ITEMS}
          />
        </Row>
      ))}
    </Wrapper>
  );
}

/** One action is its own icon button; none renders nothing (the ⋯ needs two). */
export function recordMenuSingle(): ReactNode {
  return (
    <Wrapper className="flex-col">
      <Row title="Pinned brief">
        <RecordMenu
          reveal="always"
          items={[
            {
              id: "star",
              label: "Add to favourites",
              icon: <Star aria-hidden />,
              onSelect: () => {},
            },
          ]}
        />
      </Row>
      <Row title="Read-only page">
        <RecordMenu items={[]} />
      </Row>
    </Wrapper>
  );
}

/** Always visible: a record's own page, a card. */
export function recordMenuAlways(): ReactNode {
  return (
    <Wrapper>
      <ContextRow
        icon={<FileText />}
        title="Onboarding guide"
        meta="Library · edited 2 hours ago"
      >
        <RecordMenu
          reveal="always"
          name="Onboarding guide"
          items={[
            {
              id: "rename",
              label: "Rename",
              icon: <Pencil aria-hidden />,
              onSelect: () => {},
            },
            {
              id: "copy",
              label: "Copy link",
              icon: <Link2 aria-hidden />,
              onSelect: () => {},
            },
            "separator",
            {
              id: "delete",
              label: "Move to Trash",
              icon: <Trash2 aria-hidden />,
              destructive: true,
              confirm: {
                title: "Move Onboarding guide to Trash?",
                description: "You can restore it for 30 days.",
              },
              onSelect: () => wait(600),
            },
          ]}
        />
      </ContextRow>
    </Wrapper>
  );
}
