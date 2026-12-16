"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { CommentMargin, CommentPopover } from "@/components/ui/comment-margin";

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
