// @vegastack connect-notice@0.205.10 sha256-H6yZ4EcLU8hz2MDxlQzmNSwmBMxzqPBEx92j85f2ifg=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Logo, type LogoProps } from "@/components/ui/logo";
import { VegaStackMark } from "@/components/ui/vegastack-mark";

/* ------------------------------------------------------------------------------------------------
 * ConnectNotice — the one page of every connect flow (DS-3.8): an app asking for access, the
 * desktop app's sign-in hand-off, connecting an account for agents, an expired link. Two marks
 * joined by a dotted line (or a drawing), a serif title that reads as the question or the outcome,
 * one line, what it covers, and the actions full width under it.
 *
 * Server-safe.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ConnectNotice`. */
export interface ConnectNoticeProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /** The left mark. @default VegaStack's own mark */
  from?: LogoProps;
  /** The right mark: the app being connected. Without it, `from` stands alone. @default undefined */
  to?: LogoProps;
  /** A drawing in place of the marks (`<Illustration name="sketch-expired" animate="draw" />`). @default undefined */
  art?: React.ReactNode;
  /** The question or the outcome ("Allow Claude to use VegaStack?"). */
  title: React.ReactNode;
  /** One or two lines under it: who is signed in, what happens next. @default undefined */
  description?: React.ReactNode;
  /** The one primary action, a `Button`; it takes the full width. @default undefined */
  primary?: React.ReactNode;
  /** A second action under it (Cancel). @default undefined */
  secondary?: React.ReactNode;
  /** A last quiet line under the actions. @default undefined */
  footnote?: React.ReactNode;
  /** The title's heading level. @default "h1" */
  titleAs?: "h1" | "h2";
}

/** One mark, 56px. */
function Mark({ logo }: { logo?: LogoProps }) {
  if (logo) return <Logo {...logo} size={56} aria-hidden />;
  return (
    <span
      aria-hidden
      data-slot="connect-notice-own-mark"
      className="flex size-14 shrink-0 items-center justify-center rounded-icon bg-ink text-ink-foreground"
    >
      <VegaStackMark size="lg" />
    </span>
  );
}

/**
 * `ConnectNotice` — a connect page's message: two joined marks or a drawing, the title, the actions.
 * `children` holds what the connection covers (a `SettingsCard` of rows).
 *
 * @example
 * <ConnectNotice
 *   to={{ provider: "claude", name: "Claude" }}
 *   title="Allow Claude to use VegaStack?"
 *   description="Signed in as mk@aster.in in Aster."
 *   primary={<Button size="lg">Allow</Button>}
 *   secondary={<Button size="lg" variant="ghost">Cancel</Button>}
 * />
 */
export function ConnectNotice({
  from,
  to,
  art,
  title,
  description,
  primary,
  secondary,
  footnote,
  titleAs: Title = "h1",
  className,
  children,
  ...props
}: ConnectNoticeProps) {
  return (
    <section
      data-slot="connect-notice"
      className={cn(
        "mx-auto flex w-full max-w-md flex-col items-center text-center",
        className,
      )}
      {...props}
    >
      <div data-slot="connect-notice-art" className="flex items-center gap-3">
        {art ?? (
          <>
            <Mark logo={from} />
            {to ? (
              <>
                <span
                  aria-hidden
                  className="w-10 border-t-2 border-dotted border-muted-foreground/50"
                />
                <Mark logo={to} />
              </>
            ) : null}
          </>
        )}
      </div>
      <Title className="mt-6 max-w-full font-serif text-3xl text-balance wrap-anywhere">
        {title}
      </Title>
      {description != null ? (
        <p className="mt-2 text-base text-balance text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-foreground">
          {description}
        </p>
      ) : null}
      {children != null ? (
        <div data-slot="connect-notice-body" className="mt-6 w-full text-start">
          {children}
        </div>
      ) : null}
      {primary != null || secondary != null ? (
        <div
          data-slot="connect-notice-actions"
          className="mt-6 flex w-full flex-col gap-2 *:w-full"
        >
          {primary}
          {secondary}
        </div>
      ) : null}
      {footnote != null ? (
        <p className="mt-5 text-sm text-pretty text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-foreground">
          {footnote}
        </p>
      ) : null}
    </section>
  );
}
