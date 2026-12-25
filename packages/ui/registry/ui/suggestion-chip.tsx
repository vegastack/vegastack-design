// @vegastack suggestion-chip@0.205.0 sha256-AtGSE4ajzrvMKPW9/w7seRZPv0Et9gv2KgXZfQbLdrE=

"use client";

import * as React from "react";
import { Sparkles, X } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { SplitChip, SplitChipButton } from "@/components/ui/record-chip";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * SuggestionChip — a value the app proposes for a field, before the person accepts it: a dashed
 * pill with a sparkle and the value itself, an optional muted reason beside it, and a × that
 * dismisses it. The sparkle and the dashes say it is a proposal; a screen reader hears "Suggested"
 * before the value. A click (or Enter) accepts; Backspace, or the ×, dismisses.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `SuggestionChip`. */
export interface SuggestionChipProps {
  /** The proposed value, drawn as it is. */
  label: React.ReactNode;
  /** Why it is proposed: one muted line beside the chip, and its title. @default undefined */
  reason?: string;
  /** Accepts the suggestion. */
  onClick: () => void;
  /** Dismisses it; without it there is no ×. @default undefined */
  onDismiss?: () => void;
  /** No actions: the chip is shown but can't be accepted or dismissed. @default false */
  disabled?: boolean;
  /** The accept is saving: the chip is busy and takes no second click. @default false */
  pending?: boolean;
  /** Extra classes on the row. @default undefined */
  className?: string;
}

/**
 * A value the app proposes: accept with a click, dismiss with ×.
 *
 * @example
 * <SuggestionChip
 *   label="Lighting retrofit"
 *   reason="From the meeting's title"
 *   onClick={() => setProject(suggested)}
 *   onDismiss={() => setSuggested(null)}
 * />
 */
export function SuggestionChip({
  label,
  reason,
  onClick,
  onDismiss,
  disabled = false,
  pending = false,
  className,
}: SuggestionChipProps) {
  const inert = disabled || pending;
  return (
    <span
      data-slot="suggestion-chip-row"
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-2",
        className,
      )}
    >
      <SplitChip
        data-slot="suggestion-chip"
        data-disabled={disabled ? "" : undefined}
        aria-busy={pending || undefined}
        className="border-dashed data-disabled:opacity-50"
      >
        <SplitChipButton
          data-slot="suggestion-chip-accept"
          title={reason}
          disabled={inert}
          onClick={() => {
            if (!inert) onClick();
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && onDismiss && !inert) {
              event.preventDefault();
              onDismiss();
            }
          }}
          className="font-normal"
        >
          <Sparkles aria-hidden className="text-muted-foreground" />
          <span className="min-w-0 truncate">
            <span className="sr-only">Suggested: </span>
            {label}
          </span>
        </SplitChipButton>
        {onDismiss ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  data-slot="suggestion-chip-dismiss"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Dismiss suggestion"
                  disabled={inert}
                  onClick={onDismiss}
                  className="rounded-capsule text-muted-foreground"
                />
              }
            >
              <X aria-hidden />
            </TooltipTrigger>
            <TooltipContent>Dismiss suggestion</TooltipContent>
          </Tooltip>
        ) : null}
      </SplitChip>
      {reason ? (
        <span
          data-slot="suggestion-chip-reason"
          className="min-w-0 truncate text-xs text-muted-foreground"
        >
          {reason}
        </span>
      ) : null}
    </span>
  );
}
