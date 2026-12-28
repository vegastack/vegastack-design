"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { cn } from "@vegastack/design";
import { Check, ChevronDown, ChevronUp, MessageSquare, X } from "lucide-react";
import {
  CommentMargin,
  CommentPopover,
  CommentPopoverHeader,
} from "@/components/ui/comment-margin";
import {
  annotationActiveClassName,
  annotationHighlightClassName,
} from "@/components/ui/markdown-view";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CommentComposer, CommentThread } from "@/components/ui/comments";
import { ScopeTabs } from "@/components/ui/scope-tabs";

const CARD =
  "rounded-card border border-border bg-card p-3 text-sm text-card-foreground";

const ITEMS = [
  { id: "a", top: 0, text: "Is 25 A right for a 7 kW cooker?", lines: 2 },
  { id: "b", top: 28, text: "Add a photo of the earth bar.", lines: 1 },
  { id: "c", top: 56, text: "Who signs off the RCD test?", lines: 1 },
  { id: "d", top: 260, text: "Label the new circuit.", lines: 1 },
];

/**
 * Cards sit level with their text (`top`), pushed down just enough not to overlap; pick a
 * highlight to make its card active — it sits exactly at its `top` and the cards above it move up.
 */
export function commentMargin(): ReactNode {
  const [active, setActive] = React.useState<string | null>(null);
  return (
    <Wrapper className="block">
      <div className="flex gap-4 sm:gap-6">
        <div className="relative min-w-0 flex-1 text-sm text-muted-foreground">
          {ITEMS.map((item) => (
            <div
              key={item.id}
              className="absolute inset-x-0 border-t border-dashed border-border pt-0.5"
              style={{ top: item.top }}
            >
              {/* Picking the highlight makes its card active, as a click in the text does. */}
              <Button
                variant="ghost"
                size="xs"
                aria-pressed={active === item.id}
                className="-ms-2 max-w-full font-normal text-muted-foreground aria-pressed:bg-state-selected aria-pressed:text-foreground"
                onClick={() => setActive(active === item.id ? null : item.id)}
              >
                <span className="truncate">
                  <span className="max-sm:hidden">Highlight </span>
                  {item.id.toUpperCase()} · {item.top}px
                </span>
              </Button>
            </div>
          ))}
        </div>
        <CommentMargin
          className="w-44 shrink-0 sm:w-64"
          activeId={active}
          items={ITEMS.map((item) => ({
            id: item.id,
            top: item.top,
            node: (
              <div className={CARD}>
                <p>{item.text}</p>
              </div>
            ),
          }))}
        />
      </div>
    </Wrapper>
  );
}

const BESIDE = ["Asha Rao", "Vikram Nair", "Asha Rao", "Vikram Nair"].map(
  (name, i) => ({
    id: `b${i}`,
    author: { name, hue: i % 2 ? ("blue" as const) : ("pink" as const) },
    body: [
      "One at each end, or one in the middle?",
      "Both ends. The corridor is 40 metres long.",
      "Then we need two more.",
      "Ordered.",
    ][i]!,
    createdAt: Date.parse("2026-12-11T10:51:00Z") + i * 600_000,
  }),
);

/** Beside the words: a card that stays open while one reads, and the list's own button. */
export function commentMarginBeside(): ReactNode {
  const words = React.useRef<HTMLElement>(null);
  const [open, setOpen] = React.useState(false);
  const [list, setList] = React.useState(false);
  return (
    <Wrapper className="items-start justify-start">
      <p className="w-60 text-base leading-relaxed">
        Corridors:{" "}
        <span
          ref={words}
          className={cn(
            annotationHighlightClassName,
            open && annotationActiveClassName,
          )}
        >
          daylight sensors
        </span>
        , half power at night. Reception:{" "}
        <span className={annotationHighlightClassName}>accent lighting</span> on
        the logo wall.{" "}
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Open the comment
        </Button>
      </p>
      <CommentPopover
        variant="panel"
        side="inline-end"
        sideOffset={20}
        open={open}
        onOpenChange={setOpen}
        anchorRect={() => {
          const line = words.current!.getBoundingClientRect();
          const text = words.current!.parentElement!.getBoundingClientRect();
          return new DOMRect(text.left, line.top, text.width, line.height);
        }}
      >
        <CommentPopoverHeader>
          <span>3 of 4</span>
          <div>
            <Button variant="ghost" size="icon" aria-label="Previous comment">
              <ChevronUp />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Next comment">
              <ChevronDown />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Resolve">
              <Check />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          </div>
        </CommentPopoverHeader>
        <CommentThread
          variant="panel"
          thread={{ id: "b", root: BESIDE[0]!, replies: BESIDE.slice(1) }}
          now={Date.parse("2026-12-11T12:00:00Z")}
          onReply={async () => {}}
          composer={{ mentions: MENTIONS }}
        />
      </CommentPopover>
      <Popover open={list} onOpenChange={setList}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              className="ms-auto h-12.5 gap-2 rounded-capsule px-4 surface-chrome chrome-clear [&_svg:not([data-icon-tone])]:size-4.75 [&&&_svg]:text-glass-ink"
              aria-label="Comments, 4 open"
            />
          }
        >
          <MessageSquare /> 4
        </PopoverTrigger>
        <PopoverContent size="panel" align="end" side="top" className="p-3">
          <div className="flex items-center justify-between ps-1.5">
            <PopoverTitle size="lg">Comments</PopoverTitle>
            <div className="shrink-0">
              <ScopeTabs
                variant="pill"
                defaultValue="open"
                aria-label="Comments"
                items={[
                  { value: "open", label: "Open", count: 4 },
                  { value: "resolved", label: "Resolved", count: 6 },
                ]}
              />
            </div>
          </div>
          <p className="px-1.5 py-6 text-muted-foreground">
            The comments, in the order of the text.
          </p>
          <CommentComposer
            variant="quiet"
            mentions={MENTIONS}
            onSubmit={async () => {}}
          />
        </PopoverContent>
      </Popover>
    </Wrapper>
  );
}

const MENTIONS = {
  kinds: [{ id: "user", noun: "Person", plural: "People", order: 0 }],
  search: async () => [{ kind: "user", id: "vikram", label: "Vikram Nair" }],
};

/** Below the margin breakpoint the thread opens in a popover anchored to its highlight. */
export function commentMarginPopover(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [rect, setRect] = React.useState<DOMRect | null>(null);
  return (
    <Wrapper>
      <Button
        variant="outline"
        size="sm"
        onClick={(event) => {
          setRect(event.currentTarget.getBoundingClientRect());
          setOpen(true);
        }}
      >
        Open the thread on “25 A breaker”
      </Button>
      <CommentPopover anchorRect={rect} open={open} onOpenChange={setOpen}>
        <p className="p-3 text-sm">Is 25 A right for a 7 kW cooker?</p>
      </CommentPopover>
    </Wrapper>
  );
}
