// @vegastack request-status-chip@0.166.1 sha256-lKGzQj+v3khfNXtSq9e9iM9PTTm50S3dwxR3ktPWwYY=

import * as React from "react";
import { cn } from "@vegastack/design";

import { StatusChip, type StatusOption } from "@/components/ui/status-picker";

/* ------------------------------------------------------------------------------------------------
 * RequestStatusChip — where a request stands, as one quiet chip: the lifecycle's glyph in its ink,
 * then its words, on `StatusChip`'s tonal capsule — the one status look, never a filled pill
 * (API-50). The glyph always follows the lifecycle `state`; its words are the state's own, or the table's renamed Status label, or the name of a
 * stage inside In progress ("Awaiting receipt"). The chip shows the status only: the request's ID
 * sits beside it in the caller's row.
 * ----------------------------------------------------------------------------------------------*/

/**
 * A request's lifecycle state: exactly P3.1's `REQUEST_STATES`; P3.1's two-way type check keeps
 * the lists equal.
 */
export type RequestState =
  | "draft"
  | "open"
  | "in_progress"
  | "awaiting_approval"
  | "approved"
  | "declined"
  | "completed"
  | "cancelled";

/** Props accepted by `RequestStatusChip`. */
export interface RequestStatusChipProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The lifecycle state; it decides the tone. */
  state: RequestState;
  /** Words in place of the state's own: a renamed Status label, or a stage name. @default the state's name */
  label?: string;
  /** `sm` for a dense table row. @default "default" */
  size?: "sm" | "default";
}

/** The default words for each state. */
export const REQUEST_STATE_LABEL: Record<RequestState, string> = {
  draft: "Draft",
  open: "Open",
  in_progress: "In progress",
  awaiting_approval: "Awaiting approval",
  approved: "Approved",
  declined: "Declined",
  completed: "Completed",
  cancelled: "Cancelled",
};

/** Each state as the one status look: its glyph group, a semantic key where the glyph is its own, and
 * a hue only where the state needs one beyond its group's ink. */
const STATUS: Record<
  RequestState,
  Pick<StatusOption, "group" | "semanticKey" | "hue">
> = {
  draft: { group: "backlog" },
  open: { group: "unstarted" },
  in_progress: { group: "started" },
  awaiting_approval: {
    group: "started",
    semanticKey: "in_review",
    hue: "yellow",
  },
  approved: { group: "completed" },
  declined: { group: "lost", hue: "red" },
  completed: { group: "completed" },
  cancelled: { group: "canceled" },
};

/**
 * `RequestStatusChip` — a request's status as one quiet chip: the glyph from `state`, the words
 * from `label` or the state.
 *
 * @example
 * <RequestStatusChip state="in_progress" label="Awaiting receipt" />
 */
export function RequestStatusChip({
  state,
  label,
  size = "default",
  className,
  ...props
}: RequestStatusChipProps) {
  return (
    <StatusChip
      variant="chip"
      size={size === "sm" ? "sm" : "default"}
      status={{ ...STATUS[state], label: label ?? REQUEST_STATE_LABEL[state] }}
      data-slot="request-status-chip"
      data-state={state}
      className={cn("max-w-full min-w-0", className)}
      {...props}
    />
  );
}
