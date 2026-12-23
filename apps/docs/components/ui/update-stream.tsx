// @vegastack update-stream@0.193.0 sha256-mGeE8GLL+5SrtdWoJV/5IJUjClT5iEnIo7G+eJTOom0=

"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  CommentComposer,
  CommentStreamSkeleton,
  CommentThread,
  type CommentComposerProps,
  type CommentThreadProps,
} from "@/components/ui/comments";
import { HealthIndicator, type Health } from "@/components/ui/health-indicator";
import {
  HealthPicker,
  type HealthPickerValue,
} from "@/components/ui/health-picker";
import type { Person } from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * UpdateStream — a project's posted updates, newest first (decision 92): who, when and the health
 * they set, the text, then that update's own replies. An update is a plain `CommentThread` and a
 * reply is its `CommentItem`, so a reply here has everything a comment has; nothing is redrawn.
 * `UpdateComposer` writes the next one: `CommentComposer` with the health over the text.
 * ----------------------------------------------------------------------------------------------*/

/** A reply under an update. */
export interface UpdateReply {
  /** Stable id; the reply's anchor is `comment-<id>`. */
  id: string;
  /** Who wrote it. */
  author: Person;
  /** When it was posted. */
  date: Date | string | number;
  /** The reply: Markdown, or what the host rendered. */
  body: React.ReactNode;
}

/** One posted update. */
export interface UpdateStreamItem {
  /** Stable id; the update's anchor is `comment-<id>`. */
  id: string;
  /** Who posted it. */
  author: Person;
  /** When it was posted. */
  date: Date | string | number;
  /** How it is going, as this update set it. @default undefined */
  health?: Health;
  /** The update: Markdown, or what the host rendered. */
  body: React.ReactNode;
  /** Its replies, oldest first. */
  replies: UpdateReply[];
  /**
   * An agent asked in a reply: still working, or it couldn't finish (`CommentWorkingRow`). Its
   * finished answer is a reply of its own. @default undefined
   */
  agentWork?: React.ReactNode;
}

/** Props accepted by `UpdateStream`. */
export interface UpdateStreamProps extends Pick<
  CommentThreadProps,
  | "onReactionToggle"
  | "onCopyLink"
  | "onCopyText"
  | "highlightedId"
  | "agentMarkdown"
  | "now"
  | "renderMeta"
> {
  /** The updates, newest first. */
  updates: readonly UpdateStreamItem[];
  /** Post a reply; without it nobody can reply here. The box clears on success and keeps its text on failure. @default undefined */
  onReply?: (updateId: string, text: string) => void | Promise<unknown>;
  /** The reply box's options: mentions, uploads, limits (`CommentThread`'s `composer`). @default undefined */
  replyComposer?: CommentThreadProps["composer"];
  /**
   * How many updates show before "Earlier updates · 4". The newest shows its replies; the ones
   * under it start folded.
   * @default 2
   */
  initialCount?: number;
  /** Updates not loaded yet, counted in "Earlier updates". @default 0 */
  earlierCount?: number;
  /** Load the earlier updates; runs when "Earlier updates" is pressed. @default undefined */
  onLoadEarlier?: () => void | Promise<unknown>;
  /** Where the next update is written, over the list (`UpdateComposer`). @default undefined */
  composer?: React.ReactNode;
  /**
   * The updates are loading: the skeleton shows while there are none. Updates already here stay,
   * with any reply being written.
   * @default false
   */
  loading?: boolean;
  /** The line shown while there are none. @default "No updates yet" */
  emptyText?: React.ReactNode;
  /** Classes for the section. @default undefined */
  className?: string;
}

/** A body as `CommentData` takes it: Markdown as it is, anything else as rendered content. */
const bodyOf = (body: React.ReactNode) =>
  typeof body === "string" ? { body } : { body: "", content: body };

/**
 * `UpdateStream` — posted updates with their health and their own replies, newest first.
 *
 * @example
 * <UpdateStream
 *   updates={updates}
 *   onReply={(updateId, text) => reply(updateId, text)}
 *   composer={<UpdateComposer health={health} onHealthChange={setHealth} onSubmit={post} />}
 * />
 */
export function UpdateStream({
  updates: given,
  onReply,
  replyComposer,
  initialCount = 2,
  earlierCount = 0,
  onLoadEarlier,
  composer,
  loading = false,
  emptyText = "No updates yet",
  highlightedId,
  className,
  ...thread
}: UpdateStreamProps) {
  // Fetching again with none to show keeps the last ones mounted under the skeleton.
  const last = React.useRef(given);
  if (given.length > 0 || !loading) last.current = given;
  const updates = last.current;
  const waiting = loading && given.length === 0;
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // A link to an earlier update, or to a reply under one, opens the fold it is in.
  const linked = updates.findIndex(
    (update) =>
      update.id === highlightedId ||
      update.replies.some((reply) => reply.id === highlightedId),
  );
  // An update on screen stays on it: a newer one pushes it down, never into the fold with the reply
  // being typed under it.
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(new Set());
  const lastSeen = updates.reduce(
    (at, update, i) => (seen.has(update.id) ? i : at),
    -1,
  );
  const shown = open
    ? updates
    : updates.slice(0, Math.max(initialCount, linked + 1, lastSeen + 1));
  if (shown.some((update) => !seen.has(update.id)))
    setSeen(new Set([...seen, ...shown.map((update) => update.id)]));
  const folded = updates.length - shown.length + earlierCount;
  const showEarlier = () => {
    setOpen(true);
    const loaded = onLoadEarlier?.();
    if (!(loaded instanceof Promise)) return;
    setBusy(true);
    setFailed(false);
    void loaded.catch(() => setFailed(true)).finally(() => setBusy(false));
  };

  return (
    <section
      data-slot="update-stream"
      aria-label="Updates"
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-6", className)}
    >
      {composer}
      {waiting ? <UpdateStreamSkeleton /> : null}
      {updates.length === 0 && earlierCount === 0 ? (
        waiting ? null : (
          <p
            data-slot="update-stream-empty"
            className="text-sm text-muted-foreground"
          >
            {emptyText}
          </p>
        )
      ) : (
        <div hidden={waiting} className="flex min-w-0 flex-col">
          <ul className="flex min-w-0 flex-col divide-y divide-border/60">
            {shown.map((update, i) => (
              <li
                key={update.id}
                data-slot="update-stream-item"
                className="py-6 first:pt-0"
              >
                <CommentThread
                  {...thread}
                  variant="plain"
                  // An update's own replies hang from it on a hairline.
                  className="[&_[data-slot=comment-thread-replies]]:border-s [&_[data-slot=comment-thread-replies]]:border-border/70 [&_[data-slot=comment-thread-replies]]:ps-4"
                  highlightedId={highlightedId}
                  foldReplies={i > 0}
                  meta={
                    update.health ? (
                      <HealthIndicator health={update.health} size={14} />
                    ) : undefined
                  }
                  thread={{
                    id: update.id,
                    root: {
                      id: update.id,
                      author: update.author,
                      createdAt: update.date,
                      ...bodyOf(update.body),
                    },
                    replies: update.replies.map((reply) => ({
                      id: reply.id,
                      author: reply.author,
                      createdAt: reply.date,
                      ...bodyOf(reply.body),
                    })),
                  }}
                  working={update.agentWork}
                  // Only the newest update keeps its box open; the others reply from the header.
                  density={i === 0 ? "default" : "compact"}
                  onReply={
                    onReply ? (text) => onReply(update.id, text) : undefined
                  }
                  composer={{
                    placeholder: "Reply, or type @ to ask an agent",
                    ...replyComposer,
                  }}
                />
              </li>
            ))}
          </ul>
          {folded > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              loading={busy}
              data-slot="update-stream-earlier"
              onClick={showEarlier}
              className="mt-2 self-start text-small font-normal text-muted-foreground pointer-coarse:h-11"
            >
              <ChevronDown aria-hidden />
              Earlier updates · {folded}
            </Button>
          ) : null}
          {failed ? (
            <p role="alert" className="mt-1 text-xs text-destructive">
              Couldn't load earlier updates. Try again.
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}

/** Props accepted by `UpdateComposer`. */
export interface UpdateComposerProps extends Omit<
  CommentComposerProps,
  | "lead"
  | "compact"
  | "submitVariant"
  | "replyingTo"
  | "onCancelReply"
  | "guest"
> {
  /** The health that goes with this update; `null` until picked. */
  health: HealthPickerValue | null;
  /** Called with the health the person picks. */
  onHealthChange: (health: HealthPickerValue) => void;
}

/**
 * `UpdateComposer` — writes this week's update: one quiet line at rest; open, "How is it going?"
 * with the three healths, then the text and Post update. `attachments` takes "Draft it for me".
 *
 * @example
 * <UpdateComposer
 *   health={health}
 *   onHealthChange={setHealth}
 *   hint="Everyone on the project is notified"
 *   onSubmit={(text) => postUpdate(projectId, health, text)}
 * />
 */
export function UpdateComposer({
  health,
  onHealthChange,
  placeholder = "Write this week's update…",
  submitLabel = "Post update",
  ...props
}: UpdateComposerProps) {
  const labelId = React.useId();
  return (
    <CommentComposer
      {...props}
      compact
      submitVariant="text"
      placeholder={placeholder}
      submitLabel={submitLabel}
      lead={
        <>
          <span id={labelId} className="text-small text-muted-foreground">
            How is it going?
          </span>
          <HealthPicker
            aria-labelledby={labelId}
            value={health}
            onValueChange={onHealthChange}
          />
        </>
      }
    />
  );
}

/**
 * `UpdateStreamSkeleton` — two updates' placeholder in their shape. Hidden from assistive
 * technology.
 *
 * @example <UpdateStreamSkeleton />
 */
export function UpdateStreamSkeleton() {
  return (
    <div aria-hidden data-slot="update-stream-skeleton">
      <CommentStreamSkeleton rows={2} />
    </div>
  );
}
