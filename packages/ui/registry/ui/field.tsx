// @vegastack field@0.234.0 sha256-9+cB575znZk1CTOEHabLB73CM90aT2a2XgQ53xz9MXo=

"use client";

import { useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "@vegastack/design";
import { CircleAlertIcon } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  FieldScopeContext,
  labelIdFor,
  type FieldScope,
} from "@/lib/server-label";

// API-26: the Base UI Field parts need a `Field.Root` above them, and upstream also places these
// parts outside one (a FieldDescription in a FieldSet, a FieldLabel wrapping a choice-card Field, a
// standalone FieldError). Each part renders its Base UI part only inside a `Field`, and upstream's
// plain element everywhere else.

/**
 * The enclosing `Field`'s identity, or `false` outside one. A composite control reads it to tell
 * its own `Field` from the one around a part of it — `RadioGroup` names only the group from its
 * Field, while an item inside its own nested `Field` still takes that Field's label (API-26).
 *
 * @example
 * const field = useFieldScope();
 */
function useFieldScope(): FieldScope | false {
  return useContext(FieldScopeContext);
}

function FieldPartLabel(props: React.ComponentProps<typeof Label>) {
  const field = useContext(FieldScopeContext);
  // A11Y-16: an id known at render, so the server's HTML can name the control by it.
  const id = props.htmlFor
    ? labelIdFor(props.htmlFor)
    : field
      ? field.labelId
      : undefined;
  return <FieldPrimitive.Label render={<Label />} id={id} {...props} />;
}

function FieldPartError(props: React.ComponentProps<"div">) {
  return <FieldPrimitive.Error match {...props} />;
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        // A `fieldset` is as wide as its longest line by default: `min-w-0` lets a long row truncate.
        "flex min-w-0 flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className,
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-1.5 font-medium data-[variant=label]:mb-2 data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva("group/field flex w-full gap-2", {
  variants: {
    orientation: {
      // A `FieldAction` put after the control (tab order: field, then its link) keeps its place at
      // the end of the label's row.
      vertical:
        "flex-col *:w-full [&>.sr-only]:w-auto has-[>[data-slot=field-action]]:grid has-[>[data-slot=field-action]]:grid-cols-[minmax(min-content,1fr)_auto] has-[>[data-slot=field-action]]:items-baseline has-[>[data-slot=field-action]]:gap-x-4 [&>:not([data-slot=field-label],[data-slot=field-action]):is(:has(~[data-slot=field-action]),[data-slot=field-action]~*)]:col-span-full",
      // A radio beside its text steps 1px down; one inside a `RadioGroup` takes it through
      // `--field-radio-nudge` (read by `RadioGroupItem`), with no `:has()` in front of it.
      horizontal:
        "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto [&>:is([role=checkbox],[role=radio]):is(:has(~[data-slot=field-content]),[data-slot=field-content]~*)]:mt-px [&>[data-slot=field-content]_[role=radio],&>[data-slot=field-content]~*_[role=radio]]:mt-px has-[>[data-slot=field-content]]:[--field-radio-nudge:1px]",
      responsive:
        "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:[&>:is([role=checkbox],[role=radio]):is(:has(~[data-slot=field-content]),[data-slot=field-content]~*)]:mt-px @md/field-group:[&>[data-slot=field-content]_[role=radio],&>[data-slot=field-content]~*_[role=radio]]:mt-px @md/field-group:has-[>[data-slot=field-content]]:[--field-radio-nudge:1px]",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

/** LAY-34: the widths a form's fields take, so no call site states its own. */
const FIELD_WIDTH = {
  sm: "max-w-64",
  md: "max-w-96",
  full: undefined,
} as const;

function Field({
  className,
  orientation = "vertical",
  width = "full",
  "data-invalid": dataInvalid,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof fieldVariants> & {
    "data-invalid"?: boolean | "true" | "false";
    /**
     * How wide the field is where the form is wider than its value: `sm` 256px (a name, a key, a
     * date), `md` 384px (a title, an email), `full` the form's width. Never wider than the form.
     * @default "full"
     */
    width?: keyof typeof FIELD_WIDTH;
  }) {
  // A stable identity per Field, so `useFieldScope` can tell one Field from another.
  const labelId = useId();
  const scope = useMemo(() => ({ labelId }), [labelId]);
  return (
    <FieldPrimitive.Root
      role="group"
      data-slot="field"
      data-orientation={orientation}
      data-invalid={dataInvalid}
      invalid={dataInvalid === true || dataInvalid === "true"}
      className={cn(
        fieldVariants({ orientation }),
        FIELD_WIDTH[width],
        className,
      )}
      {...props}
    >
      <FieldScopeContext.Provider value={scope}>
        {children}
      </FieldScopeContext.Provider>
    </FieldPrimitive.Root>
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-0.5 leading-snug",
        className,
      )}
      {...props}
    />
  );
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  const Root = useContext(FieldScopeContext) ? FieldPartLabel : Label;
  return (
    <Root
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 rounded-item leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:border-ink/70 has-data-checked:bg-state-selected has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-data-checked:border-border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:state-layer *:data-[slot=field]:p-2.5 dark:has-data-checked:border-ink/60",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The label row of a `Field` or `FieldSet`: the label (or a `FieldContent` of label and
 * description) at the start and a `FieldAction` at the end, on the label's baseline. It wraps on
 * narrow widths, and the action keeps to the end.
 *
 * @example
 * <FieldHeader>
 *   <FieldLabel>Images</FieldLabel>
 *   <FieldAction>
 *     <Button variant="ghost" size="sm">Add more</Button>
 *   </FieldAction>
 * </FieldHeader>
 */
function FieldHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-header"
      className={cn(
        "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The trailing action of a `FieldHeader` — a small button or link that acts on the whole field.
 * Its negative block margin lets a `size="sm"` button sit on the label row without making the
 * row taller than the label. It centres on that row rather than sharing the label's baseline: a
 * button that leads with an icon takes its baseline from the icon's bottom edge, which lifted
 * "+ Add more" 2.5px above the label.
 *
 * A link that comes after the field ("Forgot password?") goes straight in the `Field`, after its
 * control, with no `FieldHeader`: it draws on the label's row and Tab reaches the control first.
 *
 * @example
 * <Field>
 *   <FieldLabel>Password</FieldLabel>
 *   <PasswordInput autoComplete="current-password" />
 *   <FieldAction><a href="/forgot-password">Forgot password?</a></FieldAction>
 * </Field>
 */
function FieldAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-action"
      className={cn(
        "-my-1 ms-auto flex shrink-0 items-center gap-2 self-center [[data-slot=field]>&]:col-start-2 [[data-slot=field]>&]:row-start-1 [[data-slot=field]>&]:w-auto [[data-slot=field]>&]:self-baseline",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `FieldCounter`. */
interface FieldCounterProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The field's current value; its length is counted the way `maxLength` counts it. */
  value: string;
  /** The limit — the same number as the control's own `maxLength`. */
  maxLength: number;
  /**
   * The share of `maxLength` at which the counter appears, from 0 to 1. Below it nothing shows.
   * @default 0.8
   */
  threshold?: number;
  /**
   * Show it for the last so many characters instead: a long limit (2,000) wants 200 left, not 80%.
   * Wins over `threshold`.
   * @default undefined
   */
  last?: number;
}

type FieldCounterBand = "below" | "near" | "limit";

function counterBand(
  length: number,
  maxLength: number,
  from: number,
): FieldCounterBand {
  if (length >= maxLength) return "limit";
  return length >= from ? "near" : "below";
}

/**
 * The character counter of a text field. It sits at the end of the label row (`FieldHeader`), so
 * it takes no room under the control, and shows only once the value nears the limit (`92/100`,
 * from `threshold` of `maxLength`, or for its `last` characters), in the destructive ink at the limit. Inside a `Field` it is a
 * field description, so the control's `aria-describedby` names it while it shows. Screen readers
 * hear it only when it crosses a threshold — "8 characters left", then "Character limit
 * reached" — never on every keystroke.
 *
 * @example
 * <Field>
 *   <FieldHeader>
 *     <FieldLabel htmlFor="bio">Bio</FieldLabel>
 *     <FieldCounter value={bio} maxLength={160} />
 *   </FieldHeader>
 *   <Textarea id="bio" maxLength={160} value={bio} onChange={(e) => setBio(e.target.value)} />
 * </Field>
 */
function FieldCounter({
  value,
  maxLength,
  threshold = 0.8,
  last,
  className,
  ...props
}: FieldCounterProps) {
  const inField = useContext(FieldScopeContext) !== false;
  const length = value.length;
  const band = counterBand(
    length,
    maxLength,
    last === undefined ? maxLength * threshold : maxLength - last,
  );
  const remaining = Math.max(0, maxLength - length);
  // The polite message changes only when the band does, so a screen reader hears the counter at
  // its thresholds and never per keystroke. The first render announces nothing.
  const [message, setMessage] = useState("");
  const previous = useRef(band);
  useEffect(() => {
    if (previous.current === band) return;
    previous.current = band;
    setMessage(
      band === "limit"
        ? "Character limit reached"
        : band === "near"
          ? `${remaining} ${remaining === 1 ? "character" : "characters"} left`
          : "",
    );
    // `remaining` is read at the crossing only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [band]);
  const counter =
    band === "below" ? null : (
      <>
        <span aria-hidden="true">
          {length}/{maxLength}
        </span>
        <span className="sr-only">
          {length} of {maxLength} characters
        </span>
      </>
    );
  const shared = {
    "data-slot": "field-counter",
    "data-state": band,
    className: cn(
      // LAY-34 (DS-2.31): under a control in a column it ends at the field's end (`self-end`); on
      // the label row it keeps the row's alignment.
      "ms-auto shrink-0 self-end text-xs font-normal text-muted-foreground tabular-nums data-[state=limit]:text-destructive-text [[data-slot=field-header]>&]:self-auto",
      className,
    ),
  };
  return (
    <>
      {counter == null ? null : inField ? (
        <FieldPrimitive.Description
          render={<span />}
          {...shared}
          // Base UI types the part as its default `<p>`; it renders the `<span>` above.
          {...(props as React.ComponentProps<
            typeof FieldPrimitive.Description
          >)}
        >
          {counter}
        </FieldPrimitive.Description>
      ) : (
        <span {...shared} {...props}>
          {counter}
        </span>
      )}
      <span
        data-slot="field-counter-status"
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {message}
      </span>
    </>
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn(
        "flex w-fit items-center gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"p"> & {
  /** `footnote`: a centred 12px muted line with a small gap above, for form and auth-block footers. */
  variant?: "default" | "footnote";
}) {
  const Root = useContext(FieldScopeContext) ? FieldPrimitive.Description : "p";
  return (
    <Root
      data-slot="field-description"
      data-variant={variant}
      className={cn(
        "text-start text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5",
        "last:mt-0 nth-last-2:-mt-1",
        variant === "footnote" && "mt-2 text-center text-xs last:mt-2",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary-text accented:[&>a]:text-link accented:[&>a:hover]:text-link-hover",
        className,
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const Root = useContext(FieldScopeContext) ? FieldPartError : "div";
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className="flex flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>,
        )}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <Root
      role="alert"
      data-slot="field-error"
      className={cn(
        "flex items-start gap-1.5 text-sm font-normal text-destructive-text [&>svg]:mt-0.5 [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <CircleAlertIcon aria-hidden />
      <span className="flex-1">{content}</span>
    </Root>
  );
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
  FieldHeader,
  FieldAction,
  FieldCounter,
  useFieldScope,
};
export type { FieldCounterProps };
