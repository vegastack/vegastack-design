// @vegastack board-card@0.221.0 sha256-fwad/MMVP08x1vGeGn2KglhNJ6VK/InrUUG7fyZVd8g=

"use client";

import * as React from "react";
import { AppLink } from "@/components/ui/link-provider";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@vegastack/design";
import { LazyPersonCard } from "@/components/ui/person-hover-card";
import type { DateInput, DateTimeOptions } from "@/lib/date-time";
import { CalendarDays, Flag, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDueLabel } from "@/components/ui/relative-time";
import { Checkbox } from "@/components/ui/checkbox";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";

/* ---
`BoardCard` is the content of one card on a `Board` lane, one shape for a task and a deal: where it
belongs (muted, above the title), a two-line title with the agent working on it, one quiet line,
then the foot — the figure or the priority at the start, the date and the face at the end. A tick or
the host's status circle can lead the title. A card that waits on a person carries one ask: the
amber word, what is asked and one action. It is the default card of `DataList`'s board view and is
also usable on its own (a card grid, a "my tasks" rail).

The ⋯ takes the date's place while the card is pointed at or focused, so nothing is reserved for it
and nothing moves; on a touch screen the two sit side by side. On a `Board` the ⋯ is the board's and
is placed over the date with CSS anchor positioning (top end where the browser has none). A card
whose foot is `chips` or `renderField` editors has no date to give up: its ⋯ stays at the top end.

On a `Board` the board owns the surface — the fill, the hover tint, the focus cue, the drag, the
⋯ menu — so pass `surface={false}` there (DataList does). Standalone, the card draws its own soft
surface, a fill with no border, edge or shadow; hover is a tint only (MOT-20). There is no focus ring
anywhere (FOC-13): the focus cue is the background tint.

Deliberately NOT done here:
- No data behaviour. `done` is controlled; the host writes it.
- No date maths of its own: the date reads `useDueLabel` from the system
  date helpers, so a card and a list row always agree on "Overdue 2d" and "Due today".
--- */

/** The priority ladder a card's priority chip speaks. */
export type BoardCardPriority = "urgent" | "high" | "medium" | "low";

/** The person a card is assigned to. */
export interface BoardCardAssignee {
  /** Full name — the avatar's accessible name and the source of its initials. */
  name: string;
  /**
   * Avatar image URL.
   * @default undefined
   */
  image?: string | null;
  /**
   * The person's colour behind their initials.
   * @default undefined
   */
  hue?: Person["hue"];
  /**
   * The muted line in the avatar's hover card — usually the email.
   * @default undefined
   */
  email?: string | null;
  /**
   * A status after the name in the hover card, such as "Inactive".
   * @default undefined
   */
  badge?: React.ReactNode;
}

/** What a card waits on a person for: the amber word, the ask and its one action. */
export interface BoardCardAsk {
  /**
   * The amber word.
   * @default "Needs you"
   */
  word?: string;
  /**
   * What is asked, on one line ("Approve the 12% discount").
   * @default undefined
   */
  text?: React.ReactNode;
  /**
   * The one action: a string is a button that calls `onOpen`; a node (an "Approve" button that
   * answers in place) is drawn as given.
   * @default "Answer" with `onOpen`
   */
  action?: React.ReactNode;
  /**
   * How many more asks wait behind this one ("+2 more"). Pass the first one the viewer can answer.
   * @default 0
   */
  moreCount?: number;
  /**
   * Opens where the ask is answered (the card's peek).
   * @default undefined
   */
  onOpen?: () => void;
}

/** Props accepted by `BoardCard`. */
export interface BoardCardProps extends Omit<
  React.ComponentProps<"div">,
  "title"
> {
  /** The card's title — wraps to two lines, then truncates. */
  title: React.ReactNode;
  /**
   * The title's weight. A card led by a `status` control reads quieter at normal weight.
   * @default "normal" with `status`, otherwise "medium"
   */
  titleWeight?: "normal" | "medium";
  /**
   * The agent working on the card, an 18px mark after the title's last word: an
   * `<AgentActivity size="mark" faceSize={18} />`, its face with the bolt beside it.
   * @default undefined
   */
  agent?: React.ReactNode;
  /**
   * One muted line under the title ("Quote sent 3 days ago").
   * @default undefined
   */
  quiet?: React.ReactNode;
  /**
   * What the foot starts with, in place of the priority: a deal's value ("₹42.6 L").
   * @default undefined
   */
  figure?: React.ReactNode;
  /**
   * The date in the host's own words ("Closes Thu"). Its tone still comes from `due`.
   * @default the words for `due` ("Today", "Overdue 2d")
   */
  date?: React.ReactNode;
  /**
   * What the foot ends with, in place of the assignee's avatar.
   * @default undefined
   */
  face?: React.ReactNode;
  /**
   * What the card waits on a person for: the amber word and one action.
   * @default undefined
   */
  ask?: BoardCardAsk;
  /**
   * Quieten the card to 35% while a filter keeps the lanes in place ("Needs you"). Its own controls
   * stop taking input; on a `Board` the card still opens and drags.
   * @default false
   */
  faded?: boolean;
  /**
   * The card has just arrived (a suggestion was started): it slides in on a green tint. Pass it for
   * that one moment, then drop it.
   * @default false
   */
  landed?: boolean;
  /**
   * A small muted line above the title.
   * @deprecated Use `context`, which now sits above the title.
   * @default undefined
   */
  eyebrow?: React.ReactNode;
  /**
   * The top-end slot beside the title — usually the assignee's avatar. On a `Board` it sits
   * just before the board's ⋯ menu.
   * @default undefined
   */
  aside?: React.ReactNode;
  /**
   * The card's bottom row of pills, in place of the default assignee, due and priority row —
   * usually `BoardCardChip`s.
   * @default undefined
   */
  chips?: React.ReactNode;
  /**
   * A muted destructive line under the chips — what holds the card up ("Blocked by 2").
   * @default undefined
   */
  alert?: React.ReactNode;
  /**
   * A muted last line — when the card was created or last changed ("Created 9 Oct").
   * @default undefined
   */
  footnote?: React.ReactNode;
  /**
   * One muted line above the title — where the card belongs ("Website redesign · Acme"). With an
   * `eyebrow` it stays under the title.
   * @default undefined
   */
  context?: React.ReactNode;
  /**
   * Whether the card is done. Setting it (or `onDoneChange`) shows the round completion tick at
   * the top start; a done card's title is struck through.
   * @default undefined
   */
  done?: boolean;
  /**
   * Called with the new value when the tick is pressed. Without it the tick is read-only.
   * @default undefined
   */
  onDoneChange?: (done: boolean) => void;
  /**
   * A status control in place of the tick — the host's Status menu (a `StatusIcon` trigger that
   * opens the status menu on click and marks done on Alt-click), the same control its list rows
   * use. It sits at the card's edge before the title (a wrapped title hangs under its own first
   * line); `done` still strikes the title.
   * @default undefined
   */
  status?: React.ReactNode;
  /**
   * The tick's accessible name.
   * @default "Mark done"
   */
  doneLabel?: string;
  /**
   * The due date, in words from the system date helpers: red when overdue, amber when due today,
   * muted otherwise; a done card shows none.
   * @default undefined
   */
  due?: DateInput | null;
  /**
   * `now`, `timeZone` and `dateFormat` for the due date, in place of the `TimeZoneProvider`'s.
   * @default undefined
   */
  dateOptions?: DateTimeOptions;
  /**
   * The priority chip. Urgent and High are coloured; Medium and Low are quiet.
   * @default undefined
   */
  priority?: BoardCardPriority | null;
  /**
   * The priority chip's text.
   * @default the priority in sentence case ("Urgent")
   */
  priorityLabel?: string;
  /**
   * Who the card is assigned to — an avatar at the foot's end.
   * @default undefined
   */
  assignee?: BoardCardAssignee | null;
  /**
   * Make the footer fields editable in place. Called once per field — `assignee`, `due`,
   * `priority` — with the field's face (the avatar, date or chip, or a quiet icon when unset); return
   * the face wrapped in the host's editor, its trigger an `InlineEditTrigger layout="chip"`, so the
   * whole field opens the editor. Unset fields show on hover and keyboard focus only. Omit it, or
   * return the face as-is, where the viewer may not edit.
   * @default undefined
   */
  renderField?: (
    field: BoardCardField,
    face: React.ReactNode,
    empty: boolean,
  ) => React.ReactNode;
  /**
   * The ⋯ — a `RowActionsMenu`. It takes the date's place on hover and on focus (the top end when
   * the card has no date), and always shows on a touch screen. On a `Board`, leave it empty: the board's own card menu takes this place.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * Make the card a link: the title is the link, stretched over the card. Standalone cards only —
   * on a `Board`, use the board's `getItemHref`.
   * @default undefined
   */
  href?: string;
  /**
   * The element the link renders — a router link such as `<Link href="" />`. The card's `href`
   * wins over the template's.
   * @default <a />
   */
  linkRender?: React.ReactElement;
  /**
   * Draw the card's own fill, padding and hover tint. Off on a `Board`, which owns the surface.
   * @default true
   */
  surface?: boolean;
}

/** A `BoardCard` footer field `renderField` can make editable. */
export type BoardCardField = "assignee" | "due" | "priority";

const PRIORITY_VARIANT: Record<
  BoardCardPriority,
  "destructive" | "warning" | "outline"
> = {
  urgent: "destructive",
  high: "warning",
  medium: "outline",
  low: "outline",
};

/**
 * One editable footer field: the host's editor around the face, lifted above the card's link.
 * An unset field is a muted icon that shows on card hover, on keyboard focus and while open.
 */
function editableField(
  renderField: NonNullable<BoardCardProps["renderField"]>,
  field: BoardCardField,
  face: React.ReactNode,
  empty: boolean,
) {
  return (
    <span
      data-slot="board-card-field"
      data-field={field}
      data-empty={empty ? "" : undefined}
      className={cn(
        "relative z-10 inline-flex min-w-0",
        // A chip face already has its padding: the trigger's own 6px hangs outside it, so chips
        // sit the row's one gap apart whether or not they are editable.
        "has-data-[slot=board-card-due]:-mx-1.5 has-data-[slot=board-card-priority]:-mx-1.5",
        field === "priority" && "me-auto",
        empty &&
          "text-muted-foreground opacity-0 transition-opacity group-hover/board-card:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 has-aria-expanded:opacity-100 pointer-coarse:opacity-100 [&_svg]:size-3.5",
      )}
    >
      {renderField(field, face, empty)}
    </span>
  );
}

/** The date's ink: red when overdue, amber when due today, muted otherwise. */
function dueTone(days: number | undefined) {
  if (days === undefined || days > 0) return "text-muted-foreground";
  return days < 0 ? "text-destructive-text" : "text-tag-orange-text";
}

// The date steps aside for the board's ⋯, which the board anchors over it: on hover, on the card's
// keyboard focus and while the menu is open. A browser without anchor positioning keeps the ⋯ at
// the card's top end, so there the date stays.
const DATE_ANCHOR = cn(
  "in-data-board-card-menu:[anchor-name:--board-card-date] in-data-board-card-menu:min-w-6",
  "pointer-coarse:supports-[anchor-scope:all]:in-data-board-card-menu:pe-7",
);
const DATE_YIELDS = cn(
  "transition-opacity duration-instant ease-standard",
  "supports-[anchor-scope:all]:pointer-fine:[[data-board-card-menu]:hover_&]:opacity-0",
  "supports-[anchor-scope:all]:pointer-fine:[[data-board-card-menu]:has([data-slot=board-card-surface]:focus-visible,[data-slot=board-card-menu]:focus-visible,[data-slot=board-card-menu][aria-expanded=true])_&]:opacity-0",
);

/** The card's one ask: the amber word and its action, over what is asked. */
function CardAsk({
  word = "Needs you",
  text,
  action,
  moreCount = 0,
  onOpen,
}: BoardCardAsk) {
  const textId = React.useId();
  const label = action ?? (onOpen ? "Answer" : null);
  return (
    <div
      data-slot="board-card-ask"
      className="mt-1 flex min-w-0 flex-col rounded-item bg-foreground/4 py-1 ps-2.5 pe-1 text-xs"
    >
      <span className="flex h-6 min-w-0 items-center gap-1.5">
        <span className="min-w-0 truncate font-medium text-tag-orange-text">
          {word}
        </span>
        {moreCount > 0 ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">
            +{moreCount} more
          </span>
        ) : null}
        {/* The action reads as a button on the tinted box in both themes, the host's own included. */}
        <span className="relative z-10 ms-auto flex shrink-0 [&_[data-slot=button]]:bg-background dark:[&_[data-slot=button]]:bg-foreground/10">
          {typeof label === "string" ? (
            <Button
              size="xs"
              variant="secondary"
              shape="pill"
              aria-describedby={text != null ? textId : undefined}
              onClick={onOpen}
            >
              {label}
            </Button>
          ) : (
            label
          )}
        </span>
      </span>
      {text != null ? (
        <span id={textId} className="block truncate pb-0.5 text-foreground/85">
          {text}
        </span>
      ) : null}
    </div>
  );
}

/**
 * `BoardCard` — a task or a deal as a board card: where it belongs, a two-line title with its
 * agent, one quiet line, then the figure or priority, the date and the face. `ask` adds what it
 * waits on a person for. The default card of `DataList`'s board view; pass `surface={false}` inside
 * a `Board`, which owns the surface.
 *
 * @example
 * <BoardCard
 *   surface={false}
 *   title={task.title}
 *   context={`${task.project} · ${task.company}`}
 *   done={task.done}
 *   onDoneChange={(done) => api.setDone(task.id, done)}
 *   due={task.dueAt}
 *   priority={task.priority}
 *   assignee={{ name: task.owner.name, image: task.owner.avatarUrl }}
 * />
 *
 * @example
 * <BoardCard
 *   surface={false}
 *   title={deal.name}
 *   context={deal.company}
 *   agent={<AgentActivity size="mark" state="working" faceSize={18} agent={{ name: "Sales agent" }} />}
 *   figure="₹42.6 L"
 *   due={deal.closesAt}
 *   assignee={deal.owner}
 *   ask={{ text: "Approve the 12% discount", onOpen: () => openPeek(deal.id) }}
 * />
 */
export function BoardCard({
  title,
  titleWeight,
  agent,
  quiet,
  figure,
  date,
  face,
  ask,
  faded = false,
  landed = false,
  eyebrow,
  aside,
  chips,
  alert,
  footnote,
  context,
  done,
  onDoneChange,
  status,
  doneLabel = "Mark done",
  due,
  dateOptions,
  priority,
  priorityLabel,
  assignee,
  renderField,
  actions,
  href,
  linkRender,
  surface = true,
  className,
  ...props
}: BoardCardProps) {
  const hasTick =
    status == null && (done !== undefined || onDoneChange !== undefined);
  const hasLead = status != null || hasTick;
  const dueLabel = useDueLabel(due, dateOptions);
  // A done card has no due date: "Overdue 1d" on finished work is a false alarm (C11).
  const dateWords =
    date ?? (!done && dueLabel.label ? dueLabel.label : undefined);
  const hasDate = dateWords != null && dateWords !== "";
  const hasFoot =
    renderField != null ||
    hasDate ||
    figure != null ||
    face != null ||
    Boolean(priority || assignee);
  const weight = titleWeight ?? (status != null ? "normal" : "medium");
  // Where the card belongs sits above the title. A card that still passes both an `eyebrow` and a
  // `context` keeps the context under it.
  const place = eyebrow ?? context;
  const under = quiet ?? (eyebrow != null ? context : undefined);
  // The ⋯ takes the date's place, unless the foot is the host's chips or editors.
  const menuAtDate = hasDate && chips == null && renderField == null;
  // Room on the first band for a ⋯ at the top end.
  const menuRoom = menuAtDate
    ? "not-supports-[anchor-scope:all]:in-data-board-card-menu:pe-7"
    : "in-data-board-card-menu:pe-7";

  const dateText = hasDate ? (
    <span
      data-slot="board-card-due"
      className={cn(
        "tabular-nums",
        done ? "text-muted-foreground" : dueTone(dueLabel.days),
      )}
    >
      {dateWords}
    </span>
  ) : null;
  const priorityBadge = priority ? (
    <Badge
      data-slot="board-card-priority"
      data-priority={priority}
      variant={PRIORITY_VARIANT[priority]}
    >
      {priorityLabel ?? priority.charAt(0).toUpperCase() + priority.slice(1)}
    </Badge>
  ) : null;

  const titleText = href
    ? React.cloneElement(
        linkRender ?? <AppLink />,
        mergeProps((linkRender?.props ?? {}) as object, {
          href,
          "data-slot": "board-card-link",
          className:
            "text-inherit no-underline after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] hover:no-underline focus-visible:bg-none focus-visible:no-underline",
          children: title,
        }) as object,
      )
    : title;

  return (
    <div
      data-slot="board-card-content"
      data-surface={surface ? "flat" : undefined}
      data-done={done ? "" : undefined}
      data-faded={faded ? "" : undefined}
      data-landed={landed ? "" : undefined}
      inert={faded || undefined}
      className={cn(
        "group/board-card relative isolate flex min-w-0 flex-col gap-1 text-start text-card-foreground transition-opacity duration-quick ease-standard",
        surface &&
          "rounded-block bg-surface px-3 py-2.5 state-layer has-[[data-slot=board-card-link]:focus-visible]:layer-focus",
        faded && "opacity-35",
        // The tint covers the whole card: on a `Board` it reaches over the board's padding.
        landed &&
          "animate-in duration-panel ease-enter fade-in-0 slide-in-from-left-6 before:pointer-events-none before:absolute before:-z-10 before:rounded-block before:bg-tag-green/10",
        landed &&
          (surface
            ? "before:inset-0"
            : "before:-inset-x-3 before:-inset-y-2.5"),
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {place != null ? (
            <span
              data-slot={
                eyebrow != null ? "board-card-eyebrow" : "board-card-context"
              }
              className={cn(
                "block min-w-0 truncate text-xs text-muted-foreground",
                menuRoom,
              )}
            >
              {place}
            </span>
          ) : null}
          {/* The tick or status leads the title; a wrapped title hangs under its own first
              line, never under the status. */}
          <div
            className={cn(
              "flex min-w-0 items-start gap-2",
              place == null && menuRoom,
            )}
          >
            {hasLead ? (
              <div
                data-slot="board-card-lead"
                className={cn(
                  "relative z-10 flex h-5 shrink-0 items-center",
                  // A status trigger is an `icon-xs` button: its icon, not its hit area, meets
                  // the card's edge, and the title keeps the tick's gap from it.
                  status != null && "-ms-1 -me-1",
                )}
              >
                {status != null ? (
                  status
                ) : (
                  <Checkbox
                    shape="circle"
                    data-slot="board-card-done"
                    aria-label={doneLabel}
                    checked={done ?? false}
                    readOnly={onDoneChange === undefined}
                    onCheckedChange={(checked) =>
                      onDoneChange?.(checked === true)
                    }
                  />
                )}
              </div>
            ) : null}
            <span
              data-slot="board-card-title"
              data-weight={weight}
              className={cn(
                // `text-pretty`: a wrapped title never leaves one word ("3") alone on its last line.
                "line-clamp-2 min-w-0 flex-1 text-sm leading-5 text-pretty break-words",
                weight === "medium" ? "font-medium" : "font-normal",
                done && "text-muted-foreground",
              )}
            >
              {/* The strike sits on an inline box so line-clamp never clips it. */}
              <span className={cn(done && "line-through")}>{titleText}</span>
              {agent != null ? (
                <span
                  data-slot="board-card-agent"
                  className="ms-1.5 inline-flex align-[-0.25em]"
                >
                  {agent}
                </span>
              ) : null}
            </span>
          </div>
          {under != null ? (
            <span
              data-slot={
                quiet != null ? "board-card-quiet" : "board-card-context"
              }
              className="block min-w-0 truncate text-xs text-muted-foreground"
            >
              {under}
            </span>
          ) : null}
        </div>
        {aside != null ? (
          <div
            data-slot="board-card-aside"
            className="relative z-10 flex shrink-0 items-center self-start"
          >
            {aside}
          </div>
        ) : null}
        {actions != null && !menuAtDate ? (
          <div
            data-slot="board-card-actions"
            className="relative z-10 -me-1 -mt-1 shrink-0 self-start opacity-0 transition-opacity group-hover/board-card:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100"
          >
            {actions}
          </div>
        ) : null}
      </div>
      {ask ? <CardAsk {...ask} /> : null}
      {chips != null || hasFoot || alert != null || footnote != null ? (
        <div className="mt-1.5 flex min-w-0 flex-col gap-2">
          {chips != null ? (
            <div
              data-slot="board-card-footer"
              className="flex min-w-0 flex-wrap items-center gap-1"
            >
              {chips}
            </div>
          ) : hasFoot ? (
            <div
              data-slot="board-card-footer"
              className="flex min-h-5 min-w-0 items-center justify-end gap-2 text-small"
            >
              {renderField ? (
                <>
                  {figure != null ? (
                    <span className="me-auto min-w-0 truncate">{figure}</span>
                  ) : null}
                  {editableField(
                    renderField,
                    "priority",
                    priorityBadge ?? <Flag aria-hidden />,
                    !priorityBadge,
                  )}
                  {editableField(
                    renderField,
                    "due",
                    dateText ?? <CalendarDays aria-hidden />,
                    !dateText,
                  )}
                  {face ??
                    editableField(
                      renderField,
                      "assignee",
                      assignee ? (
                        <>
                          <PersonAvatar person={assignee} />
                          <span className="sr-only">{assignee.name}</span>
                        </>
                      ) : (
                        <UserRound aria-hidden />
                      ),
                      !assignee,
                    )}
                </>
              ) : (
                <>
                  <span
                    data-slot="board-card-figure"
                    className="flex min-w-0 flex-1"
                  >
                    {figure != null ? (
                      <span className="min-w-0 truncate">{figure}</span>
                    ) : (
                      priorityBadge
                    )}
                  </span>
                  {dateText ? (
                    <span
                      data-slot="board-card-date"
                      className={cn(
                        "relative inline-flex shrink-0 justify-end",
                        DATE_ANCHOR,
                        actions != null && "min-w-6 pointer-coarse:pe-7",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex",
                          DATE_YIELDS,
                          actions != null &&
                            "pointer-fine:group-focus-within/board-card:opacity-0 pointer-fine:group-hover/board-card:opacity-0 pointer-fine:group-has-data-popup-open/board-card:opacity-0",
                        )}
                      >
                        {dateText}
                      </span>
                      {actions != null ? (
                        <span
                          data-slot="board-card-actions"
                          className="absolute end-0 top-1/2 z-10 flex -translate-y-1/2 opacity-0 transition-opacity duration-instant ease-standard group-focus-within/board-card:opacity-100 group-hover/board-card:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100"
                        >
                          {actions}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                  {face ??
                    (assignee ? (
                      <HoverCard>
                        <HoverCardTrigger
                          render={
                            <span
                              data-slot="board-card-assignee"
                              className="inline-flex shrink-0 rounded-full"
                            />
                          }
                        >
                          <PersonAvatar person={assignee} />
                          <span className="sr-only">{assignee.name}</span>
                        </HoverCardTrigger>
                        <HoverCardContent align="end" className="w-60 p-2">
                          <LazyPersonCard person={assignee} />
                        </HoverCardContent>
                      </HoverCard>
                    ) : null)}
                </>
              )}
            </div>
          ) : null}
          {alert != null ? (
            <span
              data-slot="board-card-alert"
              className="min-w-0 truncate text-xs text-destructive-text"
            >
              {alert}
            </span>
          ) : null}
          {footnote != null ? (
            <span
              data-slot="board-card-footnote"
              className="block h-6 min-w-0 truncate text-xs leading-6 text-muted-foreground"
            >
              {footnote}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Props accepted by `BoardCardSkeleton`. */
export interface BoardCardSkeletonProps extends React.ComponentProps<"div"> {
  /**
   * Draw the card's own fill and padding.
   * @default true
   */
  surface?: boolean;
  /**
   * The lines the host's cards have, so a grey card is as tall as the real one and the lane
   * doesn't jump when it fills: `place` (the line above the title), `title` (1 or 2 lines),
   * `quiet` (the muted line under it; `"chips"` when it holds 22px chips, as a field's choices),
   * `foot` (the figure and date row) and `face` (a person at the foot's end). The default is a task's or a deal's card.
   * @default { place: true, title: 1, quiet: false, foot: true, face: true }
   */
  lines?: BoardCardLines;
}

/** The lines of a board's cards, for their skeleton (`BoardCardSkeleton`, `Board`'s `cardLines`). */
export interface BoardCardLines {
  place?: boolean;
  title?: 1 | 2;
  quiet?: boolean | "chips";
  foot?: boolean;
  face?: boolean;
}

/**
 * `BoardCardSkeleton` — a card while it loads, line for line as the real one: the place, the title,
 * the muted line and the foot at their heights (`lines`).
 *
 * @example
 * <BoardCardSkeleton />
 * <BoardCardSkeleton lines={{ place: false, quiet: true, face: false }} />
 */
export function BoardCardSkeleton({
  surface = true,
  lines,
  className,
  ...props
}: BoardCardSkeletonProps) {
  const {
    place = true,
    title = 1,
    quiet = false,
    foot = true,
    face = true,
  } = lines ?? {};
  return (
    <div
      aria-hidden
      data-surface={surface ? "flat" : undefined}
      data-slot="board-card-skeleton"
      className={cn(
        "flex min-w-0 flex-col gap-1",
        surface && "rounded-block bg-surface px-3 py-2.5",
        className,
      )}
      {...props}
    >
      {place ? (
        <span className="flex h-4 items-center">
          <Skeleton className="h-3 w-1/3" />
        </span>
      ) : null}
      {/* A title's lines are one box, as the real title's are. */}
      <span className="flex flex-col">
        <span className="flex h-5 items-center">
          <Skeleton className="h-3.5 w-3/4" />
        </span>
        {title === 2 ? (
          <span className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-1/2" />
          </span>
        ) : null}
      </span>
      {quiet ? (
        <span
          className={cn(
            "flex items-center",
            quiet === "chips" ? "h-5.5" : "h-4",
          )}
        >
          <Skeleton className="h-3 w-2/5" />
        </span>
      ) : null}
      {foot ? (
        <span className="mt-1.5 flex h-5 items-center justify-between">
          <Skeleton className="h-3 w-14" />
          {face ? <Skeleton className="size-5 rounded-full" /> : null}
        </span>
      ) : null}
    </div>
  );
}

/** Props accepted by `BoardCardChip`. */
export type BoardCardChipProps = useRender.ComponentProps<"span"> & {
  /**
   * The field has no value (no priority, no due date): the chip is invisible at rest and shows
   * on card hover, keyboard focus (its own, or the card's) and while its own menu is open (and
   * always on a touch screen), so a card never carries an empty flag yet the field stays one Tab
   * away. It keeps its place in the row, so put empty chips last. Pass it on an editable chip
   * whose face is the unset icon.
   * @default false
   */
  empty?: boolean;
};

/**
 * `BoardCardChip` — one small pill in a `BoardCard`'s `chips` row: a thin border, no fill, an
 * icon and a short label. Render it as the trigger of a host menu (`render={<button />}`, or a
 * `DropdownMenuTrigger`'s `render`) to make the field editable from the card.
 *
 * @example
 * <BoardCard
 *   title={task.title}
 *   chips={
 *     <>
 *       <BoardCardChip><Flag />High</BoardCardChip>
 *       <DropdownMenuTrigger render={<BoardCardChip render={<button type="button" />} />}>
 *         <Tag />Design
 *       </DropdownMenuTrigger>
 *     </>
 *   }
 * />
 */
export function BoardCardChip({
  className,
  render,
  empty = false,
  ...props
}: BoardCardChipProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        "data-empty": empty ? "" : undefined,
        className: cn(
          "inline-flex h-6 max-w-full min-w-0 shrink-0 items-center gap-1 rounded-chip border border-border bg-transparent px-2 text-xs whitespace-nowrap text-muted-foreground [&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0 [a,button]:relative [a,button]:z-10",
          // An empty value is invisible at rest — shown when the card is pointed at or focused
          // (standalone, or on a Board), when the chip itself has focus, while its menu is open,
          // and on touch. Invisible, not gone: it stays in the tab order (the `renderField`
          // precedent).
          empty &&
            "opacity-0 transition-opacity group-hover/board-card:opacity-100 group-focus-within/board-card:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100 [[data-slot=board-card]:focus-within_&]:opacity-100 [[data-slot=board-card]:hover_&]:opacity-100",
          className,
        ),
      } as React.ComponentProps<"span">,
      props,
    ),
    render,
    state: { slot: "board-card-chip" },
  });
}
