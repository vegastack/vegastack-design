// @vegastack feature-intro@0.183.0 sha256-2OCHPAeRSk/c7ORc/hvorXzZXXfTkTJiAEga+/BI4n4=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** A point's identity-mark hue (L32): a tinted squircle with a glyph in the hue's ink. */
export type FeatureIntroHue =
  "blue" | "green" | "orange" | "purple" | "cyan" | "pink";

const MARK: Record<FeatureIntroHue, string> = {
  blue: "bg-tag-blue-subtle text-tag-blue-text",
  green: "bg-tag-green-subtle text-tag-green-text",
  orange: "bg-tag-orange-subtle text-tag-orange-text",
  purple: "bg-tag-purple-subtle text-tag-purple-text",
  cyan: "bg-tag-cyan-subtle text-tag-cyan-text",
  pink: "bg-tag-pink-subtle text-tag-pink-text",
};

/** One of the three points under the stage. */
export interface FeatureIntroPoint {
  /** A 16px lucide glyph. */
  icon: React.ReactNode;
  /** The mark's hue. */
  hue: FeatureIntroHue;
  /** Three or four words. */
  title: string;
  /** One sentence, two lines at most; left out of a `compact` intro. @default undefined */
  description?: string;
  /** `compact`: where the step goes. @default undefined */
  href?: string;
  /** `compact`: the link element to render instead of `<a>` (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** `compact`: does the step here (opens a picker, a form). @default undefined */
  onSelect?: () => void;
}

/** Props accepted by `FeatureIntro`. */
export interface FeatureIntroProps {
  /** "Introducing Agents". */
  title: React.ReactNode;
  /** One line under the title. @default undefined */
  subtitle?: React.ReactNode;
  /**
   * The focal visual on the toned stage: a real screenshot (`<img>` with its alt text) or a scene
   * built from the app's own parts. It sits in a raised frame that rises from the stage and runs
   * off its bottom edge; an image fills the frame from its top. Not drawn when `compact`.
   * @default undefined
   */
  stage?: React.ReactNode;
  /** Exactly three points, each with its identity mark; `compact` draws them as the steps to take. */
  points: readonly [FeatureIntroPoint, FeatureIntroPoint, FeatureIntroPoint];
  /** The one primary action, a pill `Button` (`size="lg" shape="pill"`). Not drawn when `compact`. @default undefined */
  action?: React.ReactNode;
  /**
   * The start card at the top of a place that has nothing in it yet: the title, one line, and the
   * three points as buttons side by side ("Invite people", "Add a project"). No stage, no badge.
   * @default false
   */
  compact?: boolean;
  /** `compact`: shows × at the corner; called when it is pressed. @default undefined */
  onDismiss?: () => void;
  /** One quiet line under the action (privacy). @default undefined */
  note?: React.ReactNode;
  /** The small mark above the title. @default <Badge variant="outline">New</Badge> */
  badge?: React.ReactNode;
  /**
   * The title's element, for the page outline.
   * @default "h1" ("h2" when `compact`)
   */
  headingLevel?: "h1" | "h2";
  /**
   * Shown once, as `EmptyHero`'s `drawIn`: `seen` reads, and `markSeen` writes, the app's
   * per-person store under `storageKey` (a user preference, not this browser). On the first visit
   * the intro shows and is marked seen; after that `children` (the module itself) shows instead.
   * Until the store has been read, nothing shows. Without `once` the intro always shows.
   * @default undefined
   */
  once?: {
    storageKey: string;
    seen: (storageKey: string) => boolean;
    markSeen: (storageKey: string) => void;
  };
  /** What shows once the intro has been seen (`once`). @default undefined */
  children?: React.ReactNode;
  /** @default undefined */
  className?: string;
}

/**
 * `FeatureIntro` — a module's first visit, as one centred block about 720px wide: a "New" badge,
 * the title and one line, the product itself on a toned stage, a band of three points with
 * identity marks under a shared surface, one primary pill and one quiet line. Shown once per
 * person (`once`), then the module itself.
 *
 * @example
 * <FeatureIntro
 *   title="Introducing Agents"
 *   stage={<img src="/intro/agents.png" alt="An agent's run with its steps and sources" />}
 *   points={points}
 *   action={<Button size="lg" shape="pill" className="px-6">Open Agents</Button>}
 *   note="Agents only see what you share with them."
 *   once={{ storageKey: "intro.agents", seen, markSeen }}
 * >
 *   <AgentsPage />
 * </FeatureIntro>
 *
 * @example
 * <FeatureIntro
 *   compact
 *   title="Set up this space"
 *   subtitle="Three things make a space useful."
 *   points={[
 *     { icon: <UserPlusIcon />, hue: "blue", title: "Add people", onSelect: openPeople },
 *     { icon: <FileTextIcon />, hue: "orange", title: "Write a page", href: "/library/new" },
 *     { icon: <ListTodoIcon />, hue: "green", title: "Add a task", onSelect: openTask },
 *   ]}
 *   onDismiss={dismiss}
 * />
 */
export function FeatureIntro({ once, children, ...props }: FeatureIntroProps) {
  const storageKey = once?.storageKey;
  // What the store said for this key, read once per key on arrival.
  const [decision, setDecision] = React.useState<{
    key: string;
    seen: boolean;
  } | null>(null);
  // The key already read: Strict Mode replays effects, and a second read would find the intro
  // already marked seen and skip it.
  const decided = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!once || decided.current === once.storageKey) return;
    decided.current = once.storageKey;
    setDecision({ key: once.storageKey, seen: once.seen(once.storageKey) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);
  // Marked seen once the intro has rendered for this key (idempotent if replayed).
  React.useEffect(() => {
    if (once && decision && decision.key === once.storageKey && !decision.seen)
      once.markSeen(once.storageKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decision]);
  const Body = props.compact ? FeatureIntroCompact : FeatureIntroBody;
  if (!once) return <Body {...props} />;
  if (!decision || decision.key !== once.storageKey) return null;
  return decision.seen ? <>{children}</> : <Body {...props} />;
}

function FeatureIntroCompact({
  title,
  subtitle,
  points,
  note,
  onDismiss,
  headingLevel: Heading = "h2",
  className,
}: Omit<FeatureIntroProps, "once" | "children">) {
  return (
    <section
      data-slot="feature-intro"
      data-compact=""
      data-surface=""
      className={cn(
        "@container/intro flex w-full min-w-0 flex-col gap-4 rounded-card bg-surface p-5",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className="min-w-0 flex-1">
          <Heading className="text-sm font-semibold">{title}</Heading>
          {subtitle != null && (
            <p className="text-small text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {onDismiss ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss"
            className="-me-1.5 -mt-1.5 text-muted-foreground"
            onClick={onDismiss}
          >
            <X aria-hidden />
          </Button>
        ) : null}
      </div>
      <ul className="grid grid-cols-1 gap-2 @lg/intro:grid-cols-3 @lg/intro:gap-3">
        {points.map((point) => (
          <li key={point.title} className="min-w-0">
            <Button
              variant="outline"
              onClick={point.onSelect}
              {...(point.href !== undefined
                ? {
                    nativeButton: false,
                    render: point.linkRender ? (
                      React.cloneElement(point.linkRender, { href: point.href })
                    ) : (
                      <a href={point.href} />
                    ),
                  }
                : {})}
              className="h-11 w-full min-w-0 justify-start gap-2.5 rounded-block px-2 text-start"
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-segment [&_svg]:size-4",
                  MARK[point.hue],
                )}
              >
                {point.icon}
              </span>
              <span className="min-w-0 truncate">{point.title}</span>
            </Button>
          </li>
        ))}
      </ul>
      {note != null && <p className="text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}

function FeatureIntroBody({
  title,
  subtitle,
  stage,
  points,
  action,
  note,
  badge = <Badge variant="outline">New</Badge>,
  headingLevel = "h1",
  className,
}: Omit<FeatureIntroProps, "once" | "children">) {
  const Heading = headingLevel;
  return (
    <section
      data-slot="feature-intro"
      className={cn(
        "@container/intro mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-2">
        {badge}
        <Heading className="text-3xl font-semibold text-balance sm:text-4xl">
          {title}
        </Heading>
        {subtitle != null && (
          <p className="max-w-md text-base text-muted-foreground">{subtitle}</p>
        )}
      </div>
      <div
        data-slot="feature-intro-stage"
        className="surface-grain stage-tone relative h-80 w-full overflow-hidden rounded-overlay px-4 pt-6 @xl/intro:h-64 sm:px-10 sm:pt-8"
      >
        <div className="mx-auto h-[calc(100%+var(--spacing)*4)] max-w-2xl overflow-hidden rounded-t-card bg-raised text-start text-foreground shadow-lg [&>img]:size-full [&>img]:object-cover [&>img]:object-top">
          {stage}
        </div>
      </div>
      <ul
        data-surface=""
        className="grid w-full max-w-180 grid-cols-1 divide-y divide-border overflow-hidden rounded-card bg-surface @xl/intro:grid-cols-3 @xl/intro:divide-x @xl/intro:divide-y-0"
      >
        {points.map((point) => (
          <li
            key={point.title}
            className="flex flex-col gap-2.5 p-5 text-start sm:p-6"
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 items-center justify-center rounded-icon [&_svg]:size-4.5",
                MARK[point.hue],
              )}
            >
              {point.icon}
            </span>
            <span className="text-sm font-medium">{point.title}</span>
            <span className="line-clamp-2 text-sm text-muted-foreground">
              {point.description}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-3">
        {action}
        {note != null && (
          <p className="text-xs text-muted-foreground">{note}</p>
        )}
      </div>
    </section>
  );
}
