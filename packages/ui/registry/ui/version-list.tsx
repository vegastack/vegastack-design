// @vegastack version-list@0.205.10 sha256-fzHTZpE3UKi4Uns1u3Zb/sAX6Xzeb4rFq/tcKTK2n5A=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ChevronDown, ChevronRight, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadMore } from "@/components/ui/load-more";
import {
  PersonAgentLabel,
  PersonAvatar,
  PersonBadge,
  type Person,
} from "@/components/ui/person-avatar";
import { NoNameCards, PersonName } from "@/components/ui/person-hover-card";
import {
  DateTime,
  RelativeTime,
  useTimeZone,
} from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useRovingFocus } from "@/components/ui/use-roving-focus";

/**
 * How a version came to be. `auto` — a checkpoint while people edit; `safety` — the text just
 * before a large deletion; `restore` — the text just before a restore (what Undo returns to);
 * `import` — the text before an import or replace (and a page's original text when it moved to
 * live editing); `agent_checkpoint` — the text before an agent's first edit; `named` — a version
 * someone named; `approved` — a signed-off copy.
 */
export type VersionKind =
  | "auto"
  | "safety"
  | "restore"
  | "import"
  | "agent_checkpoint"
  | "named"
  | "approved";

/**
 * Each kind's badge. `auto` and `named` have none (a checkpoint shows its time, a named version
 * leads with its name). A row's own `label` replaces it ("Before Claude's edits").
 */
export const VERSION_KIND_LABELS: Record<VersionKind, string | null> = {
  auto: null,
  safety: "Before a large deletion",
  restore: "Before a restore",
  import: "Before an import",
  agent_checkpoint: "Before an agent's edits",
  named: null,
  approved: "Approved",
};

/** One saved state of a document, as `VersionList` shows it. */
export interface VersionItem {
  /** Stable id. */
  id: string;
  /**
   * Who wrote the text this version holds; a `badge` on the person ("Inactive") follows the name.
   * An agent (`kind: "agent"`, `for` its owner) reads as everywhere else: its face and "Claude
   * for Manoj".
   * `null` for a version the system kept with no person behind it (a page's text from before it
   * moved to live editing): the row names no one — never a placeholder person.
   */
  author: Person | null;
  /** When that text was last saved. */
  at: Date | string | number;
  /**
   * A name the author gave it, or a title the host writes ("Before Claude for Manoj's edits");
   * the row leads with it. @default undefined
   */
  name?: string | null;
  /** How it came to be (`VersionKind`): its badge (`VERSION_KIND_LABELS`). */
  kind: VersionKind;
  /**
   * The badge, in place of the kind's — the agent's name in "Before Claude's edits". A row with a
   * `name` shows no kind badge (the name says it: "Before live editing", "Before restoring
   * 12 Oct"), except an approved copy, which always says so. @default undefined
   */
  label?: string;
  /** A muted second line — "12 words added". @default undefined */
  summary?: string;
  /**
   * Its number, where the host counts them: a row that opens in place says "Version 4", and its
   * button "Restore version 4". @default undefined
   */
  n?: number;
}

/** Props for `VersionList`. */
export interface VersionListProps {
  /** The versions, newest first. */
  versions: readonly VersionItem[];
  /** The selected version (shown in the diff beside the list). @default null */
  selectedId?: string | null;
  /** Called when a version is picked — by click, or as the arrow keys move. @default undefined */
  onSelect?: (id: string) => void;
  /** The version that is the document's current text: "Current" after its time or name. @default null */
  currentId?: string | null;
  /** Show named versions only (controlled). @default false */
  namedOnly?: boolean;
  /** Called from the header's "Named only" switch; the switch shows when set. @default undefined */
  onNamedOnlyChange?: (namedOnly: boolean) => void;
  /** More versions exist: the next page loads as the list's end scrolls into view (keyset lists have no totals). @default undefined */
  loadMore?: { hasMore: boolean; onLoadMore: () => void; loading?: boolean };
  /** Show the skeleton instead of the list. @default false */
  loading?: boolean;
  /** Shown when there are no versions. @default "No versions yet" */
  emptyState?: React.ReactNode;
  /** Pin the relative times' clock (docs, tests). @default undefined */
  now?: number;
  /**
   * The list's heading is for assistive technology only — where the host
   * already shows that title (a sheet's). @default false
   */
  headingHidden?: boolean;
  /** The list's heading ("History" where the host calls it that). @default "Version history" */
  heading?: string;
  /**
   * `line` draws each version on one line for a small menu (the clip editor's Versions): its name,
   * "Current" or the time at the start; its `summary` and the time muted at the end; no face and
   * no badge but Approved. Not with `renderVersion`. @default "default"
   */
  layout?: "default" | "line";
  /**
   * `day` groups the rows under a heading per calendar day ("Today", "Yesterday", "26 October"),
   * in the viewer's time zone, and an unnamed row shows its time of day only. Not with
   * `renderVersion`.
   * @default undefined
   */
  groupBy?: "day";
  /**
   * A muted line under the heading — "Preview a version before restoring it · last 10" where the
   * host keeps only the latest versions. @default undefined
   */
  hint?: React.ReactNode;
  /**
   * Restores a version. When set, the selected version (the one being previewed) offers Restore
   * under the list, unless it is the current one. Leave it unset for someone who can't edit: the
   * list stays a history to preview. @default undefined
   */
  onRestore?: (id: string) => void;
  /** The version being restored: its Restore shows progress and the others wait. @default null */
  restoringId?: string | null;
  /**
   * Opens a version in its place: a press unfolds what this returns under the row (what going back
   * would change), then Restore; another press folds it. One is open at a time, `selectedId` at
   * first, and the current one doesn't open. The rows are then a plain list of buttons instead of a
   * listbox, with no `groupBy` and no `layout`. @default undefined
   */
  renderVersion?: (version: VersionItem) => React.ReactNode;
  /** Classes for the list. @default undefined */
  className?: string;
}

/** `useSyncExternalStore`'s subscribe for a value that never changes after hydration. */
const subscribeNever = () => () => {};

/** A calendar day's key in a time zone (the viewer's when unset): `2026-10-27`. */
function dayKey(at: VersionItem["at"], timeZone: string | undefined): string {
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** A row's badge: its own `label`, else its kind's — unless its name already says it. */
function badgeOf(version: VersionItem): string | null {
  if (version.label) return version.label;
  if (version.name && version.kind !== "approved") return null;
  return VERSION_KIND_LABELS[version.kind];
}

/**
 * `VersionList` — a document's version history: each row the time it was saved, who wrote it, its
 * name when it has one, a badge for how it came to be ("Before a large deletion", "Before an
 * agent's edits", "Approved" — `VersionKind`) and one for the document's current text ("Current"). A listbox with one tab stop: ↑/↓, Home and End move
 * the selection. A "Named only" switch in the header, and the next page loads on scroll.
 * `groupBy="day"` puts the rows under a heading per day. An agent author (`kind: "agent"`) shows
 * the agent avatar. Picking a row previews it; with `onRestore`, a previewed version that is not
 * the current one offers "Restore this version" (`restoringId` while it runs). With `renderVersion` a
 * row opens in place instead.
 *
 * @example
 * <VersionList versions={versions} selectedId={selected} onSelect={setSelected}
 *   currentId={versions[0]?.id} namedOnly={namedOnly} onNamedOnlyChange={setNamedOnly}
 *   loadMore={{ hasMore, onLoadMore: fetchMore, loading: fetching }} />
 * @example
 * <VersionList versions={clipVersions.slice(0, 10)} selectedId={previewing} onSelect={preview}
 *   currentId={currentId} hint="Preview a version before restoring it · last 10"
 *   onRestore={canEdit ? restore : undefined} restoringId={restoring} />
 * @example
 * <VersionList headingHidden versions={versions} currentId={current} onRestore={restore}
 *   renderVersion={(version) => <VersionChanges id={version.id} />} />
 */
export function VersionList({
  versions,
  selectedId = null,
  onSelect,
  currentId = null,
  namedOnly = false,
  onNamedOnlyChange,
  loadMore,
  loading = false,
  emptyState = "No versions yet",
  now,
  headingHidden = false,
  layout = "default",
  heading = "Version history",
  groupBy,
  hint,
  onRestore,
  restoringId = null,
  renderVersion,
  className,
}: VersionListProps) {
  const headingId = React.useId();
  const switchLabelId = React.useId();
  const groupId = React.useId();
  // The day a row falls on: in the app's time zone when one is provided; otherwise UTC on the
  // server and through hydration (both sides group alike), then the viewer's own zone.
  const contextZone = useTimeZone();
  const hydrated = React.useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const timeZone = contextZone ?? (hydrated ? undefined : "UTC");
  const switchId = React.useId();
  const selectedIndex = versions.findIndex((v) => v.id === selectedId);
  const nav = useRovingFocus({
    orientation: "both",
    count: versions.length,
    defaultActiveIndex: Math.max(0, selectedIndex),
  });
  const { setActiveIndex } = nav;
  React.useEffect(() => {
    if (selectedIndex >= 0) setActiveIndex(selectedIndex);
  }, [selectedIndex, setActiveIndex]);

  // The rows, in day groups when `groupBy="day"` (the list's own order, newest first).
  const byDay = groupBy === "day";
  const groups: {
    key: string;
    rows: { version: VersionItem; index: number }[];
  }[] = [];
  if (byDay)
    versions.forEach((version, index) => {
      const key = dayKey(version.at, timeZone);
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.rows.push({ version, index });
      else groups.push({ key, rows: [{ version, index }] });
    });

  const [openId, setOpenId] = React.useState(selectedId);
  const [asked, setAsked] = React.useState(selectedId);
  // The version this list last reported: the host's own word of it, late or not, opens nothing.
  const [told, setTold] = React.useState<string | null>(null);
  if (asked !== selectedId) {
    setAsked(selectedId);
    setTold(null);
    if (selectedId !== told) setOpenId(selectedId);
  }
  // Restored, it is the current one: it doesn't spring open when another takes its place.
  if (openId !== null && openId === currentId) setOpenId(null);

  const openRow = (version: VersionItem) => (
    <VersionInPlace
      key={version.id}
      version={version}
      current={version.id === currentId}
      open={version.id === openId && version.id !== currentId}
      onToggle={() => {
        const next = version.id === openId ? null : version.id;
        setOpenId(next);
        if (next === null) return;
        setTold(next);
        onSelect?.(next);
      }}
      onRestore={onRestore ? () => onRestore(version.id) : undefined}
      restoring={restoringId === version.id}
      held={restoringId != null}
      now={now}
    >
      {renderVersion ?? (() => null)}
    </VersionInPlace>
  );

  const row = (version: VersionItem, index: number) => {
    const selected = version.id === selectedId;
    const badge = badgeOf(version);
    const item = nav.getItemProps(index);
    const line = layout === "line";
    const current = version.id === currentId;
    // What a one-line row leads with; a version with neither leads with its time.
    const lead = version.name || (current ? "Current" : null);
    // The day is the group's heading: the row says the time.
    const time = byDay ? (
      <DateTime
        date={version.at}
        variant="time"
        title={false}
        focusable={false}
        timeZone={timeZone}
        className="tabular-nums"
      />
    ) : (
      <RelativeTime
        date={version.at}
        // Versions of one day are told apart by their time.
        clock
        // Alone on its line it starts it: "Now".
        capitalize={!line || !lead}
        now={now}
        // An option holds no tab stop of its own: the list is one (its roving focus).
        focusable={false}
        className="tabular-nums"
      />
    );
    return (
      <div
        key={version.id}
        role="option"
        aria-selected={selected}
        data-slot="version-list-item"
        data-selected={selected ? "true" : undefined}
        data-kind={version.kind}
        tabIndex={item.tabIndex}
        ref={item.ref}
        onFocus={() => {
          item.onFocus();
          if (!selected) onSelect?.(version.id);
        }}
        onClick={() => {
          if (!selected) onSelect?.(version.id);
        }}
        className={cn(
          "flex min-w-0 cursor-default gap-2.5 rounded-item px-2.5 py-2 select-none state-layer data-selected:bg-state-selected",
          line ? "items-baseline" : "items-start",
        )}
      >
        {line ? (
          <>
            <span className="min-w-0 flex-1 truncate text-small font-medium">
              {lead ?? time}
              {version.name && current ? (
                <span className="font-normal text-muted-foreground">
                  {" · "}
                  Current
                </span>
              ) : null}
            </span>
            {version.kind === "approved" && badge ? (
              <Badge variant="success">{badge}</Badge>
            ) : null}
            <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
              {version.summary}
              {version.summary && lead ? " · " : null}
              {lead ? time : null}
            </span>
          </>
        ) : (
          <>
            {version.author ? (
              <PersonAvatar person={version.author} size="xs" />
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-small font-medium">
                {version.name ? (
                  <span className="min-w-0 wrap-anywhere">{version.name}</span>
                ) : (
                  time
                )}
                {current ? (
                  <span
                    data-slot="version-list-current"
                    className="font-normal text-muted-foreground"
                  >
                    {"· "}
                    Current
                  </span>
                ) : null}
                {badge ? (
                  <Badge
                    variant={
                      version.kind === "approved" ? "success" : "outline"
                    }
                  >
                    {badge}
                  </Badge>
                ) : null}
              </span>
              {version.author || version.name ? (
                <span className="flex min-w-0 items-center gap-x-1.5 text-xs leading-4.5 text-muted-foreground">
                  {version.author ? (
                    <>
                      <span className="min-w-0 truncate">
                        {/* The row is an option: its name is text, with no card of its own. */}
                        <NoNameCards>
                          <PersonName
                            person={version.author}
                            variant="compact"
                          />
                        </NoNameCards>
                      </span>
                      {version.author.kind === "agent" ? (
                        // Outside the truncation, so the label stays whole; the name already
                        // says "agent" to a screen reader.
                        <PersonAgentLabel aria-hidden />
                      ) : null}
                      {/* An agent already carries its label; a host's own "Agent" badge would repeat it. */}
                      {version.author.kind === "agent" &&
                      version.author.badge === "Agent" ? null : (
                        <PersonBadge badge={version.author.badge} />
                      )}
                    </>
                  ) : null}
                  {version.name ? (
                    <>
                      {version.author ? <span aria-hidden>·</span> : null}
                      <RelativeTime
                        date={version.at}
                        clock
                        // Alone on its line (no author before it): it starts the line.
                        capitalize={!version.author}
                        now={now}
                        focusable={false}
                        className="shrink-0 tabular-nums"
                      />
                    </>
                  ) : null}
                </span>
              ) : null}
              {version.summary ? (
                <span className="text-xs leading-4.5 text-muted-foreground">
                  {version.summary}
                </span>
              ) : null}
            </span>
          </>
        )}
      </div>
    );
  };

  return (
    <section
      data-slot="version-list"
      aria-labelledby={headingId}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <div
        data-slot="version-list-header"
        className={cn(
          "flex min-h-8 items-center justify-between gap-2",
          // A hidden heading with no switch beside it: nothing to show, so the row takes no room.
          headingHidden && !onNamedOnlyChange && "sr-only",
        )}
      >
        <h2
          id={headingId}
          className={cn("text-small font-medium", headingHidden && "sr-only")}
        >
          {heading}
        </h2>
        {onNamedOnlyChange ? (
          <label
            htmlFor={switchId}
            className="ms-auto flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Switch
              id={switchId}
              // Named by its words from the server's first paint: a label's own association
              // reaches the switch only once it hydrates.
              aria-labelledby={switchLabelId}
              size="sm"
              checked={namedOnly}
              onCheckedChange={(checked) => onNamedOnlyChange(checked)}
            />
            <span id={switchLabelId}>Named only</span>
          </label>
        ) : null}
      </div>
      {hint ? (
        <p
          data-slot="version-list-hint"
          className="-mt-2 px-2.5 text-xs text-muted-foreground"
        >
          {hint}
        </p>
      ) : null}
      {loading ? (
        <div
          aria-hidden
          data-slot="version-list-skeleton"
          className="flex flex-col gap-0.5"
        >
          {[0, 1, 2, 3].map((i) => (
            <VersionRowSkeleton key={i} />
          ))}
        </div>
      ) : versions.length === 0 ? (
        <p
          data-slot="version-list-empty"
          className="px-2.5 py-6 text-center text-sm text-muted-foreground"
        >
          {emptyState}
        </p>
      ) : renderVersion ? (
        <ul
          aria-labelledby={headingId}
          data-slot="version-list-items"
          className="flex flex-col gap-1"
        >
          {versions.map(openRow)}
        </ul>
      ) : (
        <div
          role="listbox"
          aria-labelledby={headingId}
          data-slot="version-list-items"
          onKeyDown={nav.handleKeyDown}
          className="flex flex-col gap-0.5"
        >
          {!byDay
            ? versions.map((version, index) => row(version, index))
            : groups.map((group) => (
                <div
                  key={group.key}
                  role="group"
                  aria-labelledby={`${groupId}-${group.key}`}
                  data-slot="version-list-group"
                  className="flex flex-col gap-0.5 not-first:mt-2"
                >
                  <div
                    id={`${groupId}-${group.key}`}
                    role="presentation"
                    data-slot="version-list-group-label"
                    className="px-2.5 pt-1 pb-0.5 text-xs font-medium text-muted-foreground"
                  >
                    <RelativeTime
                      date={group.rows[0]!.version.at}
                      mode="day"
                      capitalize
                      title={false}
                      now={now}
                      timeZone={timeZone}
                    />
                  </div>
                  {group.rows.map(({ version, index }) => row(version, index))}
                </div>
              ))}
        </div>
      )}
      {onRestore &&
      !renderVersion &&
      !loading &&
      selectedId != null &&
      selectedId !== currentId &&
      versions.some((v) => v.id === selectedId) ? (
        <div data-slot="version-list-restore" className="flex px-2.5">
          <Button
            size="sm"
            variant="outline"
            loading={restoringId === selectedId}
            disabled={restoringId != null}
            onClick={() => onRestore(selectedId)}
          >
            Restore this version
          </Button>
        </div>
      ) : null}
      {!loading && versions.length > 0 && loadMore ? (
        <LoadMore
          {...loadMore}
          rootMargin="0px 0px 160px 0px"
          skeleton={
            <div className="flex flex-col gap-0.5">
              {[0, 1].map((i) => (
                <VersionRowSkeleton key={i} />
              ))}
            </div>
          }
        />
      ) : null}
    </section>
  );
}

/** One version that opens in its place: the row is the button, its changes and Restore under it. */
function VersionInPlace({
  version,
  current,
  open,
  onToggle,
  onRestore,
  restoring,
  held,
  now,
  children: render,
}: {
  version: VersionItem;
  current: boolean;
  open: boolean;
  onToggle: () => void;
  onRestore?: () => void;
  restoring: boolean;
  held: boolean;
  now?: number;
  children: (version: VersionItem) => React.ReactNode;
}) {
  const id = React.useId();
  const time = (
    <RelativeTime
      date={version.at}
      clock
      now={now}
      focusable={false}
      className="tabular-nums"
    />
  );
  const Chevron = open ? ChevronDown : ChevronRight;
  const badge = badgeOf(version);
  const lead = version.name || version.summary || badge;
  // Its button and its panel go once it is the current one: focus that was there stays on the row.
  const row = React.useRef<HTMLLIElement>(null);
  const focusInside = React.useRef(false);
  const wasCurrent = React.useRef(current);
  React.useEffect(() => {
    const at = document.activeElement;
    if (
      current &&
      !wasCurrent.current &&
      focusInside.current &&
      (!at || at === document.body)
    )
      row.current?.focus();
    wasCurrent.current = current;
  }, [current]);
  const words = (
    <>
      {version.author ? (
        <PersonAvatar person={version.author} size="sm" />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm">{lead || time}</span>
        <span className="flex min-w-0 items-baseline text-small whitespace-pre text-muted-foreground">
          {version.n !== undefined ? (
            <span className="shrink-0">Version {version.n} · </span>
          ) : null}
          {version.author ? (
            <>
              <span className="min-w-0 truncate">
                {/* The row is a button: its name is text, with no card of its own. */}
                <NoNameCards>
                  <PersonName person={version.author} variant="compact" />
                </NoNameCards>
              </span>
              {version.author.kind !== "agent" && version.author.badge ? (
                <span className="shrink-0"> · {version.author.badge}</span>
              ) : null}
            </>
          ) : null}
          {lead ? (
            <span className="shrink-0">
              {version.author ? " · " : null}
              {time}
            </span>
          ) : null}
          {badge && badge !== lead ? (
            <span className="shrink-0"> · {badge}</span>
          ) : null}
        </span>
      </span>
    </>
  );
  const line = "flex w-full min-w-0 items-start gap-3 px-3 py-2.5 text-start";
  return (
    <li
      ref={row}
      tabIndex={-1}
      onFocus={() => {
        focusInside.current = true;
      }}
      onBlur={(event) => {
        if (event.relatedTarget) focusInside.current = false;
      }}
      data-slot="version-list-item"
      data-open={open ? "" : undefined}
      className={cn(
        "rounded-card border border-transparent outline-none",

        open && "border-border",
      )}
    >
      {current ? (
        <div className={line}>
          {words}
          <span
            data-slot="version-list-current"
            className="shrink-0 text-small text-muted-foreground"
          >
            Current
          </span>
        </div>
      ) : (
        <Button
          variant="ghost"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={onToggle}
          className={cn(
            line,
            "h-auto justify-start rounded-card font-normal whitespace-normal aria-expanded:bg-transparent",
          )}
        >
          {words}
          <Chevron
            aria-hidden
            className={cn(
              "mt-1 size-4 shrink-0 text-muted-foreground",
              !open && "rtl:rotate-180",
            )}
          />
        </Button>
      )}
      {open ? (
        <div
          id={id}
          data-slot="version-list-open"
          className="flex min-w-0 flex-col gap-4 border-t px-3 py-3"
        >
          {render(version)}
          {onRestore ? (
            <div data-slot="version-list-restore" className="flex justify-end">
              <Button
                size="sm"
                loading={restoring}
                disabled={held}
                onClick={onRestore}
              >
                <Undo2 aria-hidden />
                {version.n !== undefined
                  ? `Restore version ${version.n}`
                  : "Restore this version"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** One row's placeholder: the author's face over its two lines. */
function VersionRowSkeleton() {
  return (
    <div className="flex items-start gap-2.5 px-2.5 py-2">
      <Skeleton className="size-5 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-col gap-2 py-1">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-2.5 w-24" />
      </div>
    </div>
  );
}
