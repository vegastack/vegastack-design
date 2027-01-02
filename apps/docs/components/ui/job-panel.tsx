// @vegastack job-panel@0.251.0 sha256-nCxaTA8V/MQay+E9ksRG3MgIsEAknaph/K+iOefMrNw=

"use client";

import * as React from "react";
import {
  ChevronDownIcon,
  CircleCheckIcon,
  CircleSlashIcon,
  ClockIcon,
  LoaderIcon,
  OctagonXIcon,
  PauseIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { cn } from "@vegastack/design";

import { Button, buttonVariants } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Progress } from "@/components/ui/progress";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { FileTypeIcon } from "@/lib/file-kind";
import { UNDO_MS } from "@/lib/undo";

/* ---
`JobPanel` is the one place a person follows work that takes a while: an import, an export, a
change to many rows, an upload. One card pinned bottom-end in the toast's own surface, one row per
job, the newest on top, so a row that arrives never moves the one under the pointer. Every job has
the same layout in every state: a glyph, the title, one muted line, a bar while it runs, at most
two actions, and a close.

Closing a row only hides it: the work goes on. Stopping it is `onCancel`, which says Cancel.

It is presentational and controlled: the host owns the jobs, runs them and writes their words. While
it is on screen it publishes `--job-panel-inset` on the document root, so the Toast stack rises above
it rather than covering it.
--- */

/** Where a job is in its life. */
export type JobState =
  /** Not started: it waits for its turn. */
  | "waiting"
  | "running"
  /** Held up, by a lost connection say; it goes on by itself. */
  | "paused"
  | "done"
  /** Ended with some of it left undone. */
  | "partial"
  | "failed"
  | "cancelled";

/** One thing to do with a job: "View", "Undo", "Try again". */
export interface JobAction {
  /** The button's text, and its accessible name. */
  label: string;
  /** Runs when it is pressed. On a link, `event.preventDefault()` leaves the routing to the app. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Makes it a link; `onClick` still runs. */
  href?: string;
  /** Saves `href` as a file of this name rather than opening it. */
  download?: string;
}

/** Where a job's file is in its life. */
export type JobFileState =
  | "waiting"
  | "uploading"
  | "finishing"
  | "done"
  | "failed"
  | "cancelled"
  /** The page was reloaded mid-upload: the file has to be chosen again. */
  | "interrupted";

/** One file of an upload. */
export interface JobFile {
  /** Stable key, handed back to the callbacks. */
  id: string;
  /** The file name; truncated in the middle, its extension kept. */
  name: string;
  /** The MIME type, for the file-type icon. */
  contentType?: string | null;
  /** A preview image URL, shown instead of the icon. */
  thumbnailUrl?: string | null;
  /** Where it is in its life. */
  state: JobFileState;
  /** Whole percent sent, while it uploads. */
  percent?: number;
  /** Why it failed, whole, under its name. */
  error?: string | null;
}

/** One job in the panel. */
export interface Job {
  /** Stable key, handed back to `onClose`. */
  id: string;
  /** Where it is in its life: decides its glyph, its bar, and whether it leaves by itself. */
  state: JobState;
  /** What is under way, then what came of it: "Importing contacts", "452 contacts imported". */
  title: string;
  /** One muted line: how far it is ("144 of 480"), then what else to know ("28 were already here"). */
  detail?: string;
  /** The kind of work, drawn while it runs; any other state has its own glyph. */
  icon?: React.ReactNode;
  /**
   * How far it is. Without a known total leave it out: the bar then sweeps.
   * @default undefined
   */
  progress?: { value: number; max: number };
  /**
   * At most two. One stands beside the title, two go under the words, as on a toast.
   * @default undefined
   */
  actions?: readonly [JobAction] | readonly [JobAction, JobAction];
  /** Stops it. Shows Cancel until the job has ended.
   * @default undefined
   */
  onCancel?: () => void;
  /**
   * An upload's files, folded behind a chevron. One file has none: its name is the title, and Try
   * again or Choose file is one of the job's `actions`.
   * @default undefined
   */
  files?: readonly JobFile[];
  /** Sends one failed file again. Without it no file offers it.
   * @default undefined
   */
  onRetryFile?: (fileId: string) => void;
  /** Asks for an interrupted file again.
   * @default undefined
   */
  onChooseFile?: (fileId: string) => void;
}

/** Every string the panel shows or announces by itself. */
export interface JobPanelLabels {
  /** The panel's accessible name. */
  region: string;
  /** A row's close button, named for its job. */
  close: (title: string) => string;
  /** A running job's stop button. */
  cancel: string;
  /** A row's disclosure, named for its job. */
  files: (title: string) => string;
  /** The button that shows the jobs past `maxJobs`. */
  more: (count: number) => string;
  /** The same button once they show. */
  fewer: string;
  /** A file that waits for its turn. */
  fileWaiting: string;
  /** A failed file with no `error`. */
  fileFailed: string;
  /** A cancelled file. */
  fileCancelled: string;
  /** A failed file's button. */
  retryFile: string;
  /** An interrupted file's button. */
  chooseFile: string;
  /** The line under a capped list of files. */
  moreFiles: (count: number) => string;
}

const DEFAULT_LABELS: JobPanelLabels = {
  region: "Work in progress",
  close: (title) => `Close: ${title}`,
  cancel: "Cancel",
  files: (title) => `Files: ${title}`,
  more: (n) => `${n} more`,
  fewer: "Show fewer",
  fileWaiting: "Waiting",
  fileFailed: "Couldn't upload",
  fileCancelled: "Cancelled",
  retryFile: "Try again",
  chooseFile: "Choose file",
  moreFiles: (n) => `${n} more`,
};

const LabelsContext = React.createContext<JobPanelLabels>(DEFAULT_LABELS);

/** Still to come to an end: it has a bar, and can be cancelled. */
const isOpen = (state: JobState) =>
  state === "waiting" || state === "running" || state === "paused";

/** Ended well or on purpose: it leaves by itself. What went wrong stays until it is closed. */
const leaves = (state: JobState) => state === "done" || state === "cancelled";

/** Unfinished work stops at 99, so a bar is never full before the job has ended. */
const percentOf = ({ value, max }: { value: number; max: number }) =>
  max > 0 ? Math.min(99, Math.max(0, Math.floor((value / max) * 100))) : 0;

function JobGlyph({ job }: { job: Job }) {
  const glyph = {
    waiting: <ClockIcon className="text-muted-foreground" />,
    running: job.icon ?? <LoaderIcon className="animate-spin" />,
    paused: <PauseIcon className="text-muted-foreground" />,
    done: <CircleCheckIcon className="text-check" />,
    partial: <TriangleAlertIcon className="text-warning-text" />,
    failed: <OctagonXIcon className="text-destructive-text" />,
    cancelled: <CircleSlashIcon className="text-muted-foreground" />,
  }[job.state];
  return (
    <span
      data-slot="job-glyph"
      aria-hidden
      className="flex h-5 w-4 shrink-0 items-center justify-center [&_svg]:size-4 [&_svg]:stroke-[1.75]"
    >
      {glyph}
    </span>
  );
}

function JobButton({
  action,
  quiet = false,
}: {
  action: JobAction;
  quiet?: boolean;
}) {
  const variant = quiet ? "ghost" : "secondary";
  const className = cn(
    "shrink-0 bg-clip-border",
    quiet && "text-muted-foreground",
  );
  return action.href ? (
    <a
      data-slot="job-action"
      href={action.href}
      download={action.download}
      onClick={action.onClick}
      className={cn(buttonVariants({ variant, size: "sm" }), className)}
    >
      {action.label}
    </a>
  ) : (
    <Button
      data-slot="job-action"
      variant={variant}
      size="sm"
      onClick={action.onClick}
      className={className}
    >
      {action.label}
    </Button>
  );
}

/** The stem's last few characters stay beside the extension when a long name truncates. */
const KEPT_STEM = 4;

/** A file name cut in the middle: `quarterly-rep…2026.pdf`. */
function FileName({ name }: { name: string }) {
  const dot = name.lastIndexOf(".");
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const split =
    stem.length > KEPT_STEM * 2 ? stem.length - KEPT_STEM : stem.length;
  return (
    <span title={name} className="flex min-w-0 text-small">
      <span className="truncate whitespace-pre">{name.slice(0, split)}</span>
      <span className="shrink-0 whitespace-pre">{name.slice(split)}</span>
    </span>
  );
}

function JobFileRow({
  file,
  told,
  onRetry,
  onChoose,
}: {
  file: JobFile;
  /** The job's own mark says every file is done. */
  told: boolean;
  onRetry?: (fileId: string) => void;
  onChoose?: (fileId: string) => void;
}) {
  const labels = React.useContext(LabelsContext);
  const muted = "text-xs text-muted-foreground tabular-nums";
  const button = (label: string, run?: (fileId: string) => void) =>
    run ? (
      <Button
        variant="ghost"
        size="xs"
        aria-label={`${label}: ${file.name}`}
        className="-me-2"
        onClick={() => run(file.id)}
      >
        {label}
      </Button>
    ) : null;
  const end = {
    waiting: <span className={muted}>{labels.fileWaiting}</span>,
    uploading: <span className={muted}>{file.percent ?? 0}%</span>,
    finishing: (
      <LoaderIcon
        aria-hidden
        className="size-3.5 animate-spin text-muted-foreground"
      />
    ),
    done: told ? null : (
      <CircleCheckIcon aria-hidden className="size-3.5 text-check" />
    ),
    failed: button(labels.retryFile, onRetry),
    cancelled: <span className={muted}>{labels.fileCancelled}</span>,
    interrupted: button(labels.chooseFile, onChoose),
  }[file.state];
  return (
    <li
      data-slot="job-file"
      data-state={file.state}
      className="flex min-h-8 items-center gap-2 data-[state=cancelled]:text-muted-foreground"
    >
      {file.thumbnailUrl ? (
        <Image
          src={file.thumbnailUrl}
          alt=""
          aspectRatio="square"
          className="size-5 shrink-0 rounded-mark"
        />
      ) : (
        <span className="flex size-5 shrink-0 items-center justify-center">
          <FileTypeIcon
            contentType={file.contentType}
            name={file.name}
            tinted
            className="size-4"
          />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <FileName name={file.name} />
        {file.state === "failed" ? (
          <span className="text-xs text-pretty wrap-anywhere text-muted-foreground">
            {file.error || labels.fileFailed}
          </span>
        ) : null}
      </span>
      <span className="flex shrink-0 items-center">{end}</span>
    </li>
  );
}

/** Past this an upload's list says how many more there are. */
const MAX_FILES = 200;

function JobRow({
  job,
  held,
  dismissMs,
  onClose,
}: {
  job: Job;
  /** Someone is reading the panel, or the tab is out of sight: nothing leaves. */
  held: boolean;
  dismissMs: number;
  onClose: (id: string) => void;
}) {
  const labels = React.useContext(LabelsContext);
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const running = isOpen(job.state);
  const files = job.files ?? [];
  const closeRef = React.useRef(onClose);
  React.useEffect(() => {
    closeRef.current = onClose;
  });
  const reading = open && files.length > 0;
  const stays = held || reading || !leaves(job.state) || !dismissMs;
  React.useEffect(() => {
    if (stays) return;
    const timer = window.setTimeout(() => closeRef.current(job.id), dismissMs);
    return () => window.clearTimeout(timer);
  }, [stays, dismissMs, job.id, job.state]);

  const actions: readonly JobAction[] =
    running && job.onCancel
      ? [{ label: labels.cancel, onClick: job.onCancel }]
      : (job.actions ?? []);
  const below = actions.length > 1;
  return (
    <li
      data-slot="job"
      data-state={job.state}
      className="flex flex-col px-4 py-2.5 not-first:border-t"
    >
      <div className="flex items-start gap-3">
        <span className="py-1">
          <JobGlyph job={job} />
        </span>
        <p
          data-slot="job-title"
          className="line-clamp-3 min-w-0 flex-1 py-1 text-sm font-medium wrap-anywhere tabular-nums"
          title={job.title}
        >
          {job.title}
        </p>
        <span className="-me-2 flex shrink-0 items-center gap-1">
          {actions.length === 1 ? <JobButton action={actions[0]!} /> : null}
          {files.length > 1 ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.files(job.title)}
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              data-disclosure=""
              onClick={() => setOpen(!open)}
              className="text-muted-foreground aria-expanded:bg-transparent"
            >
              <ChevronDownIcon
                className={cn("transition-transform", open && "rotate-180")}
              />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            data-slot="job-close"
            aria-label={labels.close(job.title)}
            onClick={() => onClose(job.id)}
            className="text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3.75" strokeWidth={1.75} />
          </Button>
        </span>
      </div>
      {running ? (
        <Progress
          aria-label={job.title}
          value={
            job.progress
              ? percentOf(job.progress)
              : job.state === "running"
                ? null
                : 0
          }
          className={cn("my-1 ps-7", job.state === "paused" && "opacity-50")}
        />
      ) : null}
      {job.detail ? (
        <p
          data-slot="job-detail"
          className={cn(
            "ps-7 pb-1 text-sm text-pretty wrap-anywhere text-muted-foreground tabular-nums",
            // Level with the title's own box, which the buttons beside it outgrow.
            !running && "-mt-1",
          )}
        >
          {job.detail}
        </p>
      ) : null}
      {below ? (
        <div className="flex items-center gap-1.5 ps-7 pt-1 pb-1">
          {actions.map((action, index) => (
            <JobButton key={action.label} action={action} quiet={index > 0} />
          ))}
        </div>
      ) : null}
      {open && files.length ? (
        <ul
          id={listId}
          data-slot="job-files"
          className="relative -me-2 max-h-[40dvh] overflow-y-auto ps-7 pe-2 pt-1"
        >
          {files.slice(0, MAX_FILES).map((file) => (
            <JobFileRow
              key={file.id}
              file={file}
              told={job.state === "done"}
              onRetry={job.onRetryFile}
              onChoose={job.onChooseFile}
            />
          ))}
          {files.length > MAX_FILES ? (
            <li className="py-1.5 text-xs text-muted-foreground">
              {labels.moreFiles(files.length - MAX_FILES)}
            </li>
          ) : null}
        </ul>
      ) : null}
    </li>
  );
}

/** Props accepted by `JobPanel`. */
export interface JobPanelProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "children"
> {
  /** The jobs, newest first. An empty list renders nothing. */
  jobs: readonly Job[];
  /**
   * A row is to go: closed by the person, or ended well and read. A job still under way goes on;
   * the host shows it again when it ends.
   */
  onClose: (id: string) => void;
  /**
   * How long a job that ended well stays, paused while the panel is hovered or focused, its files
   * are open, or the tab is out of sight; `0` keeps it until closed.
   * @default 10000
   */
  dismissMs?: number;
  /**
   * The most jobs shown at once; the rest wait behind "2 more".
   * @default 3
   */
  maxJobs?: number;
  /**
   * Any wording to replace.
   * @default undefined
   */
  labels?: Partial<JobPanelLabels>;
}

/** The space the panel keeps between itself and a toast stack above it. */
const TOAST_GAP_PX = 8;
/** The Toast viewport's own bottom offset, which the inset is added to. */
const TOAST_OFFSET_PX = 16;

/**
 * `JobPanel` — every job that takes a while, in one card pinned bottom-end: what runs and how far it
 * is, then what came of it, with View and Undo. The same layout for an import, an export, a change to
 * many rows and an upload, whose files unfold in place. Closing a row hides it and the work goes on;
 * Cancel stops it. What ended well leaves after ten seconds, what went wrong stays. Mount it once, in
 * the app's shell, so jobs outlive the page that started them.
 *
 * @example
 * <JobPanel
 *   jobs={[
 *     {
 *       id: "import",
 *       state: "running",
 *       title: "Importing contacts",
 *       detail: "144 of 480",
 *       icon: <ImportIcon />,
 *       progress: { value: 144, max: 480 },
 *     },
 *   ]}
 *   onClose={hide}
 * />
 */
export function JobPanel({
  jobs,
  onClose,
  dismissMs = UNDO_MS,
  maxJobs = 3,
  labels: labelOverrides,
  className,
  ...props
}: JobPanelProps) {
  const labels = React.useMemo(
    () => ({ ...DEFAULT_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const { announce, Announcer } = useAnnouncer();
  const [root, setRoot] = React.useState<HTMLElement | null>(null);
  const [all, setAll] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const away = React.useSyncExternalStore(
    (changed) => {
      document.addEventListener("visibilitychange", changed);
      return () => document.removeEventListener("visibilitychange", changed);
    },
    () => document.visibilityState === "hidden",
    () => false,
  );
  // Where focus was before it entered the panel, to hand it back when its row goes.
  const cameFrom = React.useRef<HTMLElement | null>(null);

  // A job's start and its end are read out, each time it is tried or taken back; never how far it is.
  const said = React.useRef(new Map<string, JobState>());
  React.useEffect(() => {
    const before = said.current;
    const now = new Map(jobs.map((job) => [job.id, job.state]));
    const news = jobs.filter((job) => {
      const was = before.get(job.id);
      return !was || (was !== job.state && !(isOpen(was) && isOpen(job.state)));
    });
    said.current = now;
    if (news.length)
      announce(
        news
          .map((job) =>
            isOpen(job.state) || !job.detail
              ? job.title
              : `${job.title}. ${job.detail}`,
          )
          .join(". "),
      );
  }, [jobs, announce]);

  React.useLayoutEffect(() => {
    if (!root) return;
    const host = document.documentElement;
    const measure = () => {
      const inset = `${Math.max(0, Math.round(window.innerHeight - root.getBoundingClientRect().top + TOAST_GAP_PX - TOAST_OFFSET_PX))}px`;
      if (host.style.getPropertyValue("--job-panel-inset") !== inset)
        host.style.setProperty("--job-panel-inset", inset);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    // A dock below (the audio player) moves the panel without resizing it: `--dock-inset-bottom`.
    // Only what moves it counts: two panels on a page would answer each other's inset for ever.
    let bottom = getComputedStyle(root).bottom;
    const moved = new MutationObserver(() => {
      const now = getComputedStyle(root).bottom;
      if (now === bottom) return;
      bottom = now;
      measure();
    });
    for (const el of [host, root.closest('[data-slot="shell"]')])
      if (el)
        moved.observe(el, { attributes: true, attributeFilter: ["style"] });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      moved.disconnect();
      window.removeEventListener("resize", measure);
      host.style.removeProperty("--job-panel-inset");
    };
  }, [root]);

  // Gone with its last row, the panel never hears the pointer or focus leave.
  if (!jobs.length && (hovered || focused || all)) {
    setHovered(false);
    setFocused(false);
    setAll(false);
  }

  // The row that held focus went: to the close of the row in its place, or with none left, back to
  // where focus came from.
  const held = React.useRef(false);
  const at = React.useRef(0);
  const onRow = React.useRef<Element | null>(null);
  const noteRow = (target: Element) => {
    const row = target.closest('[data-slot="job"]');
    if (!row) return;
    onRow.current = row;
    at.current = [...row.parentElement!.children].indexOf(row);
  };
  React.useLayoutEffect(() => {
    if (!held.current) return;
    const active = document.activeElement;
    // Still there, perhaps lower: a job that arrived on top moved it.
    if (active && active !== document.body) return noteRow(active);
    const closes = root?.isConnected
      ? root.querySelectorAll<HTMLElement>('[data-slot="job-close"]')
      : [];
    // Only its button went (Cancel, when it ended): the same row's close, wherever it is now.
    const next =
      (onRow.current?.isConnected &&
        onRow.current.querySelector<HTMLElement>('[data-slot="job-close"]')) ||
      closes[Math.min(at.current, closes.length - 1)];
    if (next) return next.focus({ preventScroll: true });
    held.current = false;
    const main = document.querySelector<HTMLElement>("main, [role='main']");
    const back = cameFrom.current?.isConnected ? cameFrom.current : main;
    if (back === main) main?.setAttribute("tabindex", "-1");
    back?.focus({ preventScroll: true });
  }, [jobs, root]);

  if (!jobs.length) return <Announcer />;
  const over = jobs.length - maxJobs;
  const shown = all ? jobs : jobs.slice(0, maxJobs);
  return (
    <LabelsContext.Provider value={labels}>
      <section
        ref={setRoot}
        aria-label={labels.region}
        data-slot="job-panel"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => {
          held.current = true;
          noteRow(event.target);
          setFocused(true);
          const from = event.relatedTarget as HTMLElement | null;
          if (from && !event.currentTarget.contains(from))
            cameFrom.current = from;
        }}
        onBlur={(event) => {
          const to = event.relatedTarget as Node | null;
          if (event.currentTarget.contains(to)) return;
          if (to) held.current = false;
          setFocused(false);
        }}
        className={cn(
          "fixed end-4 bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom)+var(--dock-inset-bottom,0px))] z-50 flex w-96 max-w-[calc(100vw-var(--spacing)*8)] flex-col overflow-hidden rounded-card border border-popover-border surface-popup bg-popover text-popover-foreground shadow-toast motion-enter-up",
          className,
        )}
        {...props}
      >
        <ul
          data-slot="job-list"
          className="relative max-h-[60dvh] overflow-y-auto"
        >
          {shown.map((job) => (
            <JobRow
              key={job.id}
              job={job}
              held={hovered || focused || away}
              dismissMs={dismissMs}
              onClose={onClose}
            />
          ))}
        </ul>
        {over > 0 ? (
          <div className="border-t px-2 py-1">
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={all}
              onClick={() => setAll(!all)}
              className="w-full text-muted-foreground aria-expanded:bg-transparent"
            >
              {all ? labels.fewer : labels.more(over)}
            </Button>
          </div>
        ) : null}
        <Announcer />
      </section>
    </LabelsContext.Provider>
  );
}
