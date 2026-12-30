// @vegastack reactions@0.234.0 sha256-Jhk0Sk+Z/qVhEH58wdDXyVbXKjHKe/GmnXp1rD4cV7M=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  FeedbackChoice,
  FeedbackChoicesProps,
} from "@/components/ui/reactions";
import type {
  AnswerStepProps,
  RequestAnswer,
} from "@/components/ui/answer-menu";
import { ListError } from "@/components/ui/list-error";
import { loadPart } from "@/lib/load-part";

/* ------------------------------------------------------------------------------------------------
 * The thumbs-down's menu, in its own file of the reactions item: `FeedbackChoices` loads it the
 * first time the thumbs-down is pressed, so a page of replies carries only the button.
 * ----------------------------------------------------------------------------------------------*/

/**
 * The note step loads only when Other opens it: respond carries the pickers and dialogs of every
 * answer kind. Its code that couldn't be fetched says so in the menu, with Try again.
 */
const AnswerStep = /* @__PURE__ */ loadPart<AnswerStepProps>(
  () => import("@/components/ui/answer-menu").then((m) => m.AnswerStep),
  {
    loading: () => (
      <div
        data-slot="feedback-choices-loading"
        aria-hidden="true"
        className="flex flex-col gap-2"
      >
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-16 w-full" />
      </div>
    ),
    failed: ({ again, busy }) => (
      <ListError
        size="inline"
        things="this step"
        onRetry={again}
        retrying={busy}
      />
    ),
  },
);

const FEEDBACK_CHOICES: readonly { id: FeedbackChoice; label: string }[] = [
  { id: "not_accurate", label: "Not accurate" },
  { id: "ignored_instructions", label: "Didn't follow instructions" },
  { id: "too_long", label: "Too long" },
  { id: "other", label: "Other" },
];

const OTHER_STEP: RequestAnswer = {
  id: "other",
  label: "What went wrong?",
  line: "Your note goes with the reply",
  kind: "neutral",
  needs: "note",
  confirm: "Send",
};

/**
 * `FeedbackChoices`' menu and its trigger, mounted open. Internal: `FeedbackChoices` loads it on the
 * first thumbs-down press; render `FeedbackChoices` instead.
 *
 * @example
 * <FeedbackMenu onChoose={(choice, note) => send(choice, note)} />
 */
export function FeedbackMenu({
  onChoose,
  noteMaxLength,
  pending = false,
  error,
  label = "Bad response",
  pressed,
  className,
}: FeedbackChoicesProps) {
  // It mounts when the thumbs-down is first pressed, so it starts open.
  const [open, setOpen] = React.useState(true);
  const [other, setOther] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const busy = pending || sending;
  const message =
    error ?? (failed ? "Couldn't send your feedback. Try again." : null);

  const send = async (choice: FeedbackChoice, note?: string) => {
    setSending(true);
    setFailed(false);
    try {
      await onChoose(choice, note);
      setOpen(false);
      setOther(false);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(next, details) => {
        // Esc in the note step goes back to the four choices.
        if (!next && other && details?.reason === "escape-key") {
          setOther(false);
          return;
        }
        setOpen(next);
        if (!next) {
          setOther(false);
          setFailed(false);
        }
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={pressed}
            data-slot="feedback-trigger"
            className={className}
          />
        }
      >
        <ThumbsDown aria-hidden="true" strokeWidth={1.5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        data-slot="feedback-choices"
        aria-busy={busy || undefined}
        className={cn(other && "w-80 p-3")}
      >
        {other ? (
          <AnswerStep
            answer={OTHER_STEP}
            noteMaxLength={noteMaxLength}
            submitting={busy}
            error={message}
            onBack={() => {
              setOther(false);
              setFailed(false);
            }}
            onSubmit={(input) => void send("other", input.note)}
          />
        ) : (
          <>
            {FEEDBACK_CHOICES.map((choice) => (
              <DropdownMenuItem
                key={choice.id}
                data-choice={choice.id}
                closeOnClick={false}
                disabled={busy}
                onClick={() => {
                  setFailed(false);
                  if (choice.id === "other") setOther(true);
                  else void send(choice.id);
                }}
              >
                {choice.label}
              </DropdownMenuItem>
            ))}
            {message ? (
              <p
                role="alert"
                className="px-2 pt-1 pb-1.5 text-xs text-destructive-text"
              >
                {message}
              </p>
            ) : null}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
