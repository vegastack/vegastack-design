// @vegastack setup-card@0.196.0 sha256-Z1Sg/shTpRDYS3XoXikzTrOcRdyg5Qxk2yPPVkrvV8I=

"use client";

import * as React from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@vegastack/design";

import { AgentFace, type AgentFaceSpec } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { ThreadBlock } from "@/components/ui/thread-block";
import { useAnnouncer } from "@/components/ui/use-announcer";

/* ------------------------------------------------------------------------------------------------
 * SetupCard — an agent, or a change to one, that waits for one press in a chat. The agent's face and
 * name, then one line per part of its setup (what it does, when it runs, with what, where the result
 * goes), then the act in words: "Create and turn on", with Try it and Edit beside it. A new agent
 * shows every line that says something; a change shows only what changes, before → after
 * (`SetupCardChange`). Nothing exists until the press. Pressed, it folds to one row: "✓ Created ·
 * First run 28 December", with Open; replaced by a newer card, to a quiet one: "Updated below".
 *
 * In a narrow card, measured by its own width, a line's label stands above its value, which takes the
 * whole width. On a phone the lines marked `rest` wait under Show all, a sheet with every line and
 * the same press.
 * ----------------------------------------------------------------------------------------------*/

/** One part of the setup, as a line of the card. */
export interface SetupCardLine {
  /** The part, in the settings panel's words: "Automation", "Tools & Access". */
  label: string;
  /** What it will be: words, `SetupCardText`, `SetupCardAccess` or `SetupCardChange`. */
  value: React.ReactNode;
  /** A muted line under it: "Runs as you · Sends: nothing". @default undefined */
  detail?: React.ReactNode;
  /** What keeps it from working, in amber under it: "Off until Slack is connected". @default undefined */
  warning?: React.ReactNode;
  /** On a phone it waits under Show all. @default false */
  rest?: boolean;
}

/** The card once it is over: pressed, or replaced by a newer one. */
export interface SetupCardSettled {
  /** What happened, in one or two words: "Created", "Saved", "Updated below". */
  words: string;
  /** What comes next: "First run 28 December". @default undefined */
  detail?: React.ReactNode;
  /** One button at the row's end: Open, Undo. @default undefined */
  action?: React.ReactNode;
  /** A newer card took its place: the row goes quiet, with no check. @default false */
  replaced?: boolean;
}

/** Props accepted by `SetupCard`. */
export interface SetupCardProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "children"
> {
  /** The agent: its name, and its face (none picks one from the name). */
  agent: { name: string; face?: AgentFaceSpec | null };
  /** What the card is, after the name: "New agent", "Change". @default undefined */
  kind?: string;
  /** What the agent does, in one line. @default undefined */
  description?: React.ReactNode;
  /** The parts of the setup, in the settings panel's order. @default [] */
  lines?: readonly SetupCardLine[];
  /** On a change: the whole setup, for Show all on a phone, where the page has no settings beside it. @default lines */
  allLines?: readonly SetupCardLine[];
  /** The act's words: "Create and turn on", "Create", "Save". @default "Create and turn on" */
  confirmLabel?: string;
  /** Does it. The buttons hold until `settled`; rejecting, or a new `error`, frees them and says so. */
  onConfirm: () => void | Promise<unknown>;
  /** Discard, on a change. @default undefined */
  onDiscard?: () => void;
  /** Try it: runs the agent once with nothing changed or sent. @default undefined */
  onTry?: () => void;
  /** Edit: opens the setup, where the page doesn't show it already. @default undefined */
  onEdit?: () => void;
  /** The press is on its way from elsewhere: the buttons hold. @default false */
  pending?: boolean;
  /** Why the press didn't go through, from the server; it frees the buttons. @default undefined */
  error?: string | null;
  /** Pressed or replaced: the card is one row. @default undefined */
  settled?: SetupCardSettled;
}

const FAILED = "Couldn't save it. Try again.";

/** Every line is on show (the Show all sheet): the instructions are whole there. */
const WholeContext = React.createContext(false);

function SetupCardLines({
  lines,
  whole = false,
}: {
  lines: readonly SetupCardLine[];
  whole?: boolean;
}) {
  return (
    <WholeContext value={whole}>
      <dl data-slot="setup-card-lines" className="@container/setup-lines">
        {lines.map((line) => (
          <div
            key={line.label}
            className={cn(
              "relative grid grid-cols-[7.25rem_minmax(0,1fr)] gap-x-3 border-t border-thread-hairline py-2.5 @max-md/setup-lines:grid-cols-1 @max-md/setup-lines:gap-y-0.5",
              line.rest && !whole && "max-sm:hidden",
            )}
          >
            <dt className="text-small text-muted-foreground">{line.label}</dt>
            <dd className="min-w-0 text-sm wrap-break-word">
              {line.value}
              {line.detail != null ? (
                <div className="text-small text-muted-foreground">
                  {line.detail}
                </div>
              ) : null}
              {line.warning != null ? (
                <div className="text-small text-tag-orange-text">
                  {line.warning}
                </div>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </WholeContext>
  );
}

/**
 * `SetupCard` — a draft agent, or a change to one, in a chat: its setup line by line, and one press.
 *
 * @example
 * <SetupCard agent={{ name: "Weekly quote chaser" }} kind="New agent"
 *   description="Lists quotes with no reply for 7 days"
 *   lines={[
 *     { label: "Instructions", value: <SetupCardText lines={instructions} />, rest: true },
 *     { label: "Automation", value: "Every Monday at 09:00", detail: "Runs as you · Sends: nothing" },
 *   ]}
 *   onConfirm={create} onTry={tryIt} onEdit={edit} />
 *
 * @example
 * <SetupCard agent={agent} onConfirm={create}
 *   settled={{ words: "Created", detail: "First run 28 December", action: <Button size="sm">Open</Button> }} />
 */
export function SetupCard({
  agent,
  kind,
  description,
  lines = [],
  allLines,
  confirmLabel = "Create and turn on",
  onConfirm,
  onDiscard,
  onTry,
  onEdit,
  pending = false,
  error,
  settled,
  className,
  ref,
  onFocus,
  onBlur,
  ...props
}: SetupCardProps) {
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [all, setAll] = React.useState(false);
  const id = React.useId();
  // Two presses in one frame are one press: state alone would let the second through.
  const pressed = React.useRef(false);
  const busy = sending || pending;

  const { announce, Announcer } = useAnnouncer();
  // Its buttons go when it settles: focus that was among them moves to the row instead of the page.
  const root = React.useRef<HTMLElement>(null);
  const focusInside = React.useRef(false);
  const wasSettled = React.useRef(settled !== undefined);
  const settledWords = settled?.words;
  const setRefs = (node: HTMLElement | null) => {
    root.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
  };

  // A new error from the server frees the buttons, as a rejected press does. New: it wasn't there
  // when the press began, or it still stands when the press's `pending` ends.
  const errorAtPress = React.useRef<string | null>(null);
  const wasPending = React.useRef(pending);
  React.useEffect(() => {
    const ended = wasPending.current && !pending;
    wasPending.current = pending;
    if (!error) errorAtPress.current = null;
    else if (!pending && (ended || error !== errorAtPress.current)) {
      pressed.current = false;
      setSending(false);
    }
  }, [error, pending]);

  React.useEffect(() => {
    if (settledWords !== undefined && !wasSettled.current) {
      pressed.current = false;
      setSending(false);
      setAll(false);
      announce(settledWords);
      // Only when it went with the buttons: never away from where the person is now.
      const at = document.activeElement;
      if (focusInside.current && (!at || at === document.body))
        root.current?.focus();
    }
    wasSettled.current = settledWords !== undefined;
  }, [settledWords, announce]);

  if (settled)
    return (
      <ThreadBlock
        as="div"
        ref={setRefs}
        tabIndex={-1}
        data-setup="settled"
        className={cn("p-0 outline-none max-sm:p-0", className)}
        {...props}
      >
        <div className="flex min-w-0 items-center gap-3 py-2.5 ps-4 pe-3 max-sm:ps-3.5">
          <AgentFace
            face={agent.face}
            name={agent.name}
            size={28}
            label=""
            className={cn("shrink-0", settled.replaced && "opacity-50")}
          />
          <span className="min-w-0 flex-1">
            <span
              className={cn(
                "block truncate text-sm",
                settled.replaced ? "text-muted-foreground" : "font-semibold",
              )}
            >
              {agent.name}
            </span>
            <span
              data-slot="setup-card-settled"
              className="block text-small text-muted-foreground"
            >
              {settled.replaced ? (
                settled.words
              ) : (
                <span className="font-medium text-tag-green-text">
                  <Check
                    aria-hidden
                    strokeWidth={2.4}
                    className="me-1 inline size-3.5 -translate-y-px"
                  />
                  {settled.words}
                </span>
              )}
              {settled.detail != null ? <> · {settled.detail}</> : null}
            </span>
          </span>
          {settled.action}
        </div>
        <Announcer />
      </ThreadBlock>
    );

  const confirm = async () => {
    if (busy || pressed.current) return;
    pressed.current = true;
    errorAtPress.current = error || null;
    setSending(true);
    setFailed(false);
    // It holds until the card settles; only a press that failed lets go.
    try {
      await onConfirm();
    } catch {
      pressed.current = false;
      setSending(false);
      setFailed(true);
    }
  };
  const message = busy ? null : error || (failed ? FAILED : null);
  const more = allLines !== undefined || lines.some((line) => line.rest);

  const act = (
    <Button loading={busy} disabled={busy} onClick={() => void confirm()}>
      {confirmLabel}
    </Button>
  );

  return (
    <ThreadBlock
      ref={setRefs}
      aria-labelledby={`${id}-name`}
      aria-busy={busy || undefined}
      data-setup="open"
      onFocus={(event) => {
        focusInside.current = true;
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (event.relatedTarget) focusInside.current = false;
        onBlur?.(event);
      }}
      className={cn("gap-0 p-0 max-sm:p-0", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3 px-4 py-3 max-sm:px-3.5">
        <AgentFace
          face={agent.face}
          name={agent.name}
          size={36}
          label=""
          className="shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <h3
              id={`${id}-name`}
              className="min-w-0 truncate text-sm font-semibold"
            >
              {agent.name}
            </h3>
            {kind ? (
              <span className="shrink-0 text-small text-muted-foreground">
                {kind}
              </span>
            ) : null}
          </div>
          {description != null ? (
            <p className="text-small text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
      <div className="px-4 max-sm:px-3.5">
        <SetupCardLines lines={lines} />
        {message ? (
          <p
            role="alert"
            className="border-t border-thread-hairline pt-3 text-small text-destructive-text"
          >
            {message}
          </p>
        ) : null}
        <div
          data-slot="setup-card-actions"
          className={cn(
            "flex flex-wrap items-center gap-1.5 py-3",
            !message && "border-t border-thread-hairline",
          )}
        >
          {act}
          {onDiscard ? (
            <Button variant="ghost" disabled={busy} onClick={onDiscard}>
              Discard
            </Button>
          ) : null}
          {onTry ? (
            <Button variant="ghost" disabled={busy} onClick={onTry}>
              Try it
            </Button>
          ) : null}
          {onEdit ? (
            <Button variant="ghost" disabled={busy} onClick={onEdit}>
              Edit
            </Button>
          ) : null}
          {more ? (
            <Button
              variant="ghost"
              className="sm:hidden"
              onClick={() => setAll(true)}
            >
              Show all
            </Button>
          ) : null}
        </div>
      </div>
      {more ? (
        <ResponsiveDialog open={all} onOpenChange={setAll}>
          <ResponsiveDialogContent>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle className="inline-flex items-center justify-center gap-2">
                <AgentFace
                  face={agent.face}
                  name={agent.name}
                  size={24}
                  label=""
                />
                {agent.name}
              </ResponsiveDialogTitle>
              {description != null ? (
                <ResponsiveDialogDescription>
                  {description}
                </ResponsiveDialogDescription>
              ) : null}
            </ResponsiveDialogHeader>
            <ResponsiveDialogBody>
              <SetupCardLines lines={allLines ?? lines} whole />
              {message ? (
                <p role="alert" className="text-small text-destructive-text">
                  {message}
                </p>
              ) : null}
            </ResponsiveDialogBody>
            <ResponsiveDialogFooter>{act}</ResponsiveDialogFooter>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      ) : null}
      <Announcer />
    </ThreadBlock>
  );
}

/** Props accepted by `SetupCardText`. */
export interface SetupCardTextProps {
  /** The instructions, a line each. */
  lines: readonly string[];
}

/**
 * `SetupCardText` — the instructions in a setup line: the first two lines, and the rest in place. One
 * line shows whole.
 *
 * @example
 * <SetupCardText lines={["Find every quote sent more than 7 days ago.", "List the oldest first."]} />
 */
export function SetupCardText({ lines }: SetupCardTextProps) {
  const [shown, setOpen] = React.useState(false);
  const whole = React.use(WholeContext);
  const open = shown || whole;
  const id = React.useId();
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div id={id} className="min-w-0 flex-1">
        {open ? (
          <div className="flex flex-col gap-1.5">
            {lines.map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          </div>
        ) : (
          <p className={cn(lines.length > 1 && "line-clamp-2")}>
            {lines.join(" ")}
          </p>
        )}
      </div>
      {lines.length > 1 && !whole ? (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="-my-0.5 h-6 shrink-0 px-1 text-small font-normal text-muted-foreground @max-md/setup-lines:absolute @max-md/setup-lines:end-0 @max-md/setup-lines:top-2.5 @max-md/setup-lines:-me-1"
        >
          {open ? "Show less" : `Show ${lines.length} lines`}
        </Button>
      ) : null}
    </div>
  );
}

/** One thing the agent can open. */
export interface SetupCardAccessItem {
  /** Its name: "CRM", "Slack". */
  name: string;
  /** Its mark, 24px: a `ConnectionIcon`, a `PlaceIcon`, an `IconTile`. */
  mark: React.ReactNode;
  /** What it may do there: "Can view". @default undefined */
  level?: string;
  /** This change adds it. @default false */
  added?: boolean;
  /** What is wrong with it, in amber after the name: "isn't connected". @default undefined */
  warning?: string;
  /** A button in the level's place: Connect. @default undefined */
  action?: React.ReactNode;
}

/** Props accepted by `SetupCardAccess`. */
export interface SetupCardAccessProps {
  /** What it can open, in the settings panel's order. */
  items: readonly SetupCardAccessItem[];
}

/**
 * `SetupCardAccess` — what the agent can open, in a setup line: a mark, a name and its level.
 *
 * @example
 * <SetupCardAccess items={[{ name: "Slack", mark: <ConnectionIcon connectionKey="slack" />, level: "Can edit" }]} />
 */
export function SetupCardAccess({ items }: SetupCardAccessProps) {
  return (
    <ul className="-my-0.5 flex min-w-0 flex-col gap-1.5">
      {items.map((item) => (
        <li key={item.name} className="flex min-h-6 min-w-0 items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center">
            {item.mark}
          </span>
          <span className="flex min-w-0 flex-1 items-baseline gap-x-2 @max-md/setup-lines:flex-col">
            <span className="max-w-full min-w-0 truncate">
              {item.added ? <Added>{item.name}</Added> : item.name}
            </span>
            {item.warning ? (
              <span className="shrink-0 text-small text-tag-orange-text">
                {item.warning}
              </span>
            ) : null}
          </span>
          {item.action ??
            (item.level ? (
              <span className="shrink-0 text-small text-muted-foreground">
                {item.level}
              </span>
            ) : null)}
        </li>
      ))}
    </ul>
  );
}

function Added({ children }: { children: React.ReactNode }) {
  return (
    <ins className="inline-block max-w-full rounded-inline bg-tag-green-subtle px-1 py-px text-tag-green-text no-underline">
      {children}
    </ins>
  );
}

/** Props accepted by `SetupCardChange`. */
export interface SetupCardChangeProps {
  /** What it is now; none on something new. @default undefined */
  from?: React.ReactNode;
  /** What it becomes. */
  to: React.ReactNode;
}

/**
 * `SetupCardChange` — one value of a setup line, before → after.
 *
 * @example
 * Every <SetupCardChange from="Monday" to="Tuesday" /> at 09:00
 */
export function SetupCardChange({ from, to }: SetupCardChangeProps) {
  if (from == null) return <Added>{to}</Added>;
  return (
    <span>
      <del className="text-muted-foreground decoration-foreground/40">
        {from}
      </del>{" "}
      <ArrowRight
        role="img"
        aria-label="becomes"
        className="mx-0.5 inline size-3.5 text-muted-foreground rtl:rotate-180"
      />{" "}
      <Added>{to}</Added>
    </span>
  );
}
