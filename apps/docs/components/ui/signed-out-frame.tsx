// @vegastack signed-out-frame@0.235.0 sha256-W6cewlT8FH3ZGHRo+KpZs1hRLztocqpupPtxHCcluMQ=

import * as React from "react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { HeroSurface } from "@/components/ui/hero-surface";
import {
  Illustration,
  type IllustrationName,
} from "@/components/ui/illustration";
import { Input } from "@/components/ui/input";
import { SignedOutLine } from "@/components/ui/signed-out-line";
import { SignedOutStepTitle } from "@/components/ui/signed-out-step-title";
import { SkeletonText } from "@/components/ui/skeleton";
import { VegaStackMark } from "@/components/ui/vegastack-mark";

/* ---
`SignedOutFrame` is the one frame of the pages outside the app: signing in, a new password, two-factor
setup, connecting an app, a link that stopped, an unsubscribe. The product's wordmark stands at the
top. Its `line` (`SignedOutLine`) says in one large serif sentence what the page is for, with a band
of light passing through its words and one thin stroke of the hero colours under it. The page's panel
stands on its own: beside the line on a wide screen, under it on a phone, so the form sits in thumb
reach. In dark the page lies on a very faint aurora; the fields stay solid and their empty edge reads
at 3:1, and a focused field takes the soft focus tint.

`SignedOutPanel` is what the page asks for: a title, one line and the form. No card: the frame is the
surface. Every part keeps its room when it is empty, so a title stays at one height from the skeleton
through each step. A quiet line about the page, not part of its task (how someone new gets in, whose
account a step is for, where to change it later), is its `foot`: under the form beside the line, at
the bottom of the column on a phone.

`moment` (`SignedOutMoment`, a drawing on a ground beside the panel) is the frame before the line, and
goes once no page uses it.

Server-safe: a page or layout draws all of it on the server, and only what needs the browser is a
client part (the line's light, a step's title, which takes the focus; the form controls in the
skeleton).
--- */

/** Props accepted by `SignedOutFrame`. */
export interface SignedOutFrameProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * What the page is for: a `SignedOutLine`. A layout that holds it keeps the frame still between
   * pages, and only the words change. @default undefined
   */
  line?: React.ReactNode;
  /**
   * @deprecated The frame before the line: a `SignedOutMoment`, a drawing on a ground beside the
   * panel. Pass `line` instead; `moment` goes once no page uses it.
   * @default undefined
   */
  moment?: React.ReactNode;
  /**
   * What stands at the top: the product. A workspace's own name belongs in the panel's `lead`, and
   * only when a working link named it.
   * @default the VegaStack wordmark
   */
  lockup?: React.ReactNode;
  /** The page: a `SignedOutPanel`. @default undefined */
  children?: React.ReactNode;
}

/**
 * `SignedOutFrame` — the wordmark, the page's line and its panel, for every page outside the app.
 *
 * @example
 * <SignedOutFrame line={<SignedOutLine line="Where people and their agents work." />}>
 *   <SignedOutPanel title="Welcome back" foot="New here? Ask your admin for an invite.">
 *     <SignInForm />
 *   </SignedOutPanel>
 * </SignedOutFrame>
 */
export function SignedOutFrame({
  line,
  moment,
  lockup = <VegaStackMark variant="wordmark" size="lg" label="VegaStack" />,
  className,
  children,
  ...props
}: SignedOutFrameProps) {
  if (line == null)
    return (
      <MomentFrame
        moment={moment}
        lockup={lockup}
        className={className}
        {...props}
      >
        {children}
      </MomentFrame>
    );
  return (
    <div
      data-slot="signed-out-frame"
      data-layout="line"
      className={cn(
        "group/frame @container/frame relative isolate min-h-svh w-full bg-background text-foreground",
        className,
      )}
      {...props}
    >
      {/* In dark, a very faint aurora under the whole page; light stays plain. Decoration. */}
      <HeroSurface
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-1 hidden opacity-15 dark:block"
      />
      {/* The grid inside the container: a container query never reads its own element. */}
      <div className="grid min-h-svh grid-cols-1 grid-rows-[auto_auto_1fr] ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)] @5xl/frame:grid-cols-[minmax(0,1fr)_auto] @5xl/frame:grid-rows-[auto_1fr]">
        <header
          data-slot="signed-out-lockup"
          className="col-start-1 row-start-1 self-start px-6 pt-[max(--spacing(6),env(safe-area-inset-top))] @xl/frame:px-8 @xl/frame:pt-8 @5xl/frame:px-18 @5xl/frame:pt-13"
        >
          <div className="flex h-7 items-center">{lockup}</div>
        </header>
        {/* Decoration: the panel's title says the page's task. */}
        <div
          aria-hidden="true"
          className="col-start-1 row-start-2 px-6 pt-10 @xl/frame:px-8 @5xl/frame:self-end @5xl/frame:px-18 @5xl/frame:pt-12 @5xl/frame:pb-26"
        >
          {line}
        </div>
        <main
          data-slot="signed-out-main"
          className="signed-out-fields col-start-1 row-start-3 flex flex-col px-6 pt-14 pb-[max(--spacing(10),env(safe-area-inset-bottom))] @xl/frame:px-8 @5xl/frame:col-start-2 @5xl/frame:row-span-2 @5xl/frame:row-start-1 @5xl/frame:justify-center @5xl/frame:py-16 @5xl/frame:ps-12 @5xl/frame:pe-[max(--spacing(12),min(8cqi,--spacing(30)))]"
        >
          <div className="flex w-full max-w-sm flex-1 flex-col @5xl/frame:w-90 @5xl/frame:flex-none">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/** The frame before the line: a drawing on a ground beside the panel. Goes with `moment`. */
function MomentFrame({
  moment,
  lockup,
  className,
  children,
  ...props
}: Omit<SignedOutFrameProps, "line">) {
  return (
    <div
      data-slot="signed-out-frame"
      className={cn(
        "grid min-h-svh w-full grid-cols-1 grid-rows-[auto_1fr] bg-background ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)] text-foreground lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
        className,
      )}
      {...props}
    >
      <header
        data-slot="signed-out-lockup"
        className="z-10 col-start-1 row-start-1 self-start p-6 pt-[max(--spacing(6),env(safe-area-inset-top))] max-lg:text-hero-ink sm:p-8 lg:px-8 lg:pt-10 lg:pb-0"
      >
        <div className="flex h-7 items-center lg:mx-auto lg:max-w-sm">
          {lockup}
        </div>
      </header>
      {/* Decoration: the page's words carry its meaning. */}
      <div
        aria-hidden="true"
        className="col-start-1 row-start-1 p-2 pt-[max(--spacing(2),env(safe-area-inset-top))] lg:sticky lg:top-0 lg:col-start-2 lg:row-span-2 lg:h-svh lg:p-3"
      >
        <HeroSurface
          variant="grain-soft"
          className="min-h-48 rounded-overlay sm:min-h-60 lg:h-full"
        >
          {moment}
        </HeroSurface>
      </div>
      <main
        data-slot="signed-out-main"
        className="col-start-1 row-start-2 flex flex-col px-6 pt-4 pb-[max(--spacing(10),env(safe-area-inset-bottom))] sm:px-8 lg:pt-[max(--spacing(4),14svh)]"
      >
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}

export { SignedOutLine };

/** Props accepted by `SignedOutMoment`. */
export interface SignedOutMomentProps {
  /**
   * The page's drawing: `sketch-door` to sign in, `sketch-key` for a password, `sketch-phone` for a
   * second step, `sketch-connect`, `sketch-expired` for a link that stopped.
   */
  art: IllustrationName;
  /** One line, up to about 30 characters: three short rows ("Something only you know"). */
  line: React.ReactNode;
}

/**
 * @deprecated The frame's `line` (`SignedOutLine`) replaces it.
 *
 * `SignedOutMoment` — the drawing and its line on the frame's ground. The drawing draws itself on
 * once; another `art` plays its own arrival and the ground stays.
 *
 * @example
 * <SignedOutMoment art="sketch-key" line="Something only you know" />
 */
export function SignedOutMoment({ art, line }: SignedOutMomentProps) {
  return (
    <div
      key={art}
      // On a phone the band grows with the line, clear of the product's name above it, so a large
      // text size never lays one over the other.
      data-slot="signed-out-moment"
      className="@container/moment relative flex min-h-48 items-end justify-between gap-3 p-4 pt-20 sm:min-h-60 sm:gap-4 sm:p-6 sm:pt-20 lg:absolute lg:inset-0 lg:min-h-0 lg:flex-col lg:items-start lg:justify-between lg:p-10"
    >
      {/* The line leads: on a phone the drawing is small beside it, and leaves where the line needs the
          whole width (a small phone, a large text size). */}
      <div className="order-2 ground-art w-18 shrink-0 [--illustration-scale:0.8] @max-xs/moment:hidden sm:w-1/3 sm:max-w-40 lg:order-none lg:flex lg:min-h-0 lg:w-full lg:max-w-none lg:flex-1 lg:items-center lg:justify-center lg:[--illustration-scale:1.6]">
        <Illustration
          name={art}
          animate="draw"
          // Beside the form it is the panel's one picture: large, centred, and never taller than its room.
          className="w-full lg:max-w-[min(--spacing(160),calc((100svh---spacing(60))*4/3))]"
        />
      </div>
      <p className="max-w-[14ch] motion-enter-up text-display-sm text-balance lg:text-display-lg">
        {line}
      </p>
    </div>
  );
}

/** Props accepted by `SignedOutPanel`. */
export interface SignedOutPanelProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** What the page asks for ("Set a new password"); the page's `h1`. */
  title: React.ReactNode;
  /** One line under the title. @default undefined */
  description?: React.ReactNode;
  /** An `Alert` in the description's place: why the person was sent here. @default undefined */
  notice?: React.ReactNode;
  /**
   * The line above the title: the workspace a link names, or how far a setup is. It keeps its room
   * when it is empty.
   * @default undefined
   */
  lead?: React.ReactNode;
  /**
   * It replaced another step on the page: it arrives in one short move and its title takes the
   * focus, since the button that was pressed is gone.
   * @default false
   */
  step?: boolean;
  /**
   * One quiet line at the bottom of the column, after everything the page asks for: how someone new
   * gets in ("New here? Ask your admin for an invite."), whose account a step is for ("Signing in as
   * priya@halo.in"), where to change it later. Never an error or the page's next step.
   * @default undefined
   */
  foot?: React.ReactNode;
}

const PANEL = "flex w-full flex-col gap-6";
/**
 * Under the form, at the column's foot on a phone: the panel grows to the column's height and the
 * line takes the rest. Beside the page's line it stands under the form.
 */
const FOOT =
  "mt-auto text-sm/6 text-pretty wrap-anywhere text-muted-foreground @5xl/frame:mt-1";
/** One title style on every page out here, a welcome included; the moment's line is the serif. */
const TITLE = "text-page-title leading-9 wrap-anywhere outline-none";
const LEAD = "-mb-3 flex min-h-8 items-end text-sm text-muted-foreground";

/**
 * `SignedOutPanel` — a title, one line and the form, in `SignedOutFrame`.
 *
 * @example
 * <SignedOutPanel key="code" step title="Enter your code" foot="Signing in as priya@halo.in">
 *   …
 * </SignedOutPanel>
 */
export function SignedOutPanel({
  title,
  description,
  notice,
  lead,
  step = false,
  foot,
  className,
  children,
  ...props
}: SignedOutPanelProps) {
  const titleId = React.useId();
  return (
    <section
      data-slot="signed-out-panel"
      aria-labelledby={titleId}
      className={cn(
        PANEL,
        foot != null && "flex-1 @5xl/frame:flex-none",
        step && "motion-enter-up [--motion-travel:2]",
        className,
      )}
      {...props}
    >
      <div className={LEAD}>{lead}</div>
      <div className="flex flex-col gap-2">
        {step ? (
          <SignedOutStepTitle id={titleId} className={TITLE}>
            {title}
          </SignedOutStepTitle>
        ) : (
          <h1 id={titleId} className={TITLE}>
            {title}
          </h1>
        )}
        {notice ?? (
          <div className="text-sm/6 text-pretty wrap-anywhere text-muted-foreground">
            {description}
          </div>
        )}
      </div>
      {children}
      {foot != null ? (
        <p data-slot="signed-out-panel-foot" className={FOOT}>
          {foot}
        </p>
      ) : null}
    </section>
  );
}

/** Props accepted by `SignedOutPanelSkeleton`. */
export interface SignedOutPanelSkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /** How many fields the form has. @default 2 */
  fields?: 0 | 1 | 2 | 3;
}

/**
 * `SignedOutPanelSkeleton` — the panel while it loads: its title, its line, the form's empty fields and
 * its button, at their own sizes. Inert.
 *
 * @example
 * <Suspense fallback={<SignedOutPanelSkeleton />}><SignInPanel /></Suspense>
 */
export function SignedOutPanelSkeleton({
  fields = 2,
  className,
  ...props
}: SignedOutPanelSkeletonProps) {
  return (
    <div
      data-slot="signed-out-panel-skeleton"
      aria-busy="true"
      className={cn(PANEL, className)}
      {...props}
    >
      <div className={LEAD} />
      <div className="flex flex-col gap-2">
        <SkeletonText size="title" className="py-1" />
        <SkeletonText className="py-1.25" />
      </div>
      <div inert className="flex flex-col gap-5">
        {Array.from({ length: fields }, (_, i) => (
          <Field key={i}>
            <SkeletonText size="xs" className="py-1" />
            <Input disabled />
          </Field>
        ))}
        <Button size="lg" variant="secondary" disabled />
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
