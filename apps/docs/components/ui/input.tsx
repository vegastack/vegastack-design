// @vegastack input@0.185.0 sha256-5jsXDp697NyWTU7w5hWE+wF0xTJGcKfQiY1HngGgSqM=

"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

import { useServerLabel } from "@/lib/server-label";

const inputVariants = cva(
  [
    "w-full min-w-0 transition-[color,background-color,border-color,box-shadow] duration-quick ease-standard outline-hidden file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
    // FRM-19: a file input is one of our fields. A browser treats it as `:read-only`, so the
    // read-only styles above skip it, and its hover (the border, its one hover cue: the chooser
    // is a pseudo-element and takes no state layer) is restated here. The chooser is a small
    // secondary button inset in the box (a control in a control: `segment`); the browser's
    // file-name text beside it is muted, like a placeholder.
    "[&[type=file]]:ps-1 [&[type=file]]:text-muted-foreground [&[type=file]]:hover:not-aria-invalid:not-disabled:border-input-hover file:me-2 file:rounded-segment file:bg-secondary file:px-2 file:text-secondary-foreground",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "rounded-control border border-border bg-transparent hover:not-read-only:not-aria-invalid:border-input-hover focus:not-aria-invalid:not-read-only:not-[[type=file]]:border-input-focus focus:not-aria-invalid:not-read-only:not-[[type=file]]:field-shadow not-[[type=file]]:read-only:border-transparent not-[[type=file]]:read-only:bg-readonly disabled:bg-input/50 aria-invalid:border-destructive dark:bg-input/30 dark:not-[[type=file]]:read-only:bg-readonly dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50",
        // A borderless, transparent field for a big title (Linear's issue title). No box and no fill
        // in any state — rest, hover, focus (text entry takes no tint, FOC-3): the text cursor marks
        // it editable and the caret is the focus cue. An invalid title turns its placeholder
        // destructive.
        ghost:
          "rounded-item border-0 bg-transparent px-0 aria-invalid:placeholder:text-destructive-text",
      },
      size: {
        sm: "h-7 px-2 py-0.5 text-sm",
        default: "h-8 px-2.5 py-1 text-base md:text-sm",
        lg: "h-auto py-1 font-heading text-xl font-semibold md:text-xl",
      },
      /**
       * BRD-12 (corner shapes round 2): `rect` is the in-page field (`control`); `pill` is a
       * field in the app's frame or in a row of pills (the top bar's search). Never per taste.
       */
      shape: {
        rect: "",
        pill: "rounded-capsule",
      },
    },
    compoundVariants: [
      { variant: "ghost", size: "sm", className: "px-0" },
      { variant: "ghost", size: "default", className: "px-0" },
      { variant: "default", size: "lg", className: "px-2.5" },
    ],
    defaultVariants: { variant: "default", size: "default", shape: "rect" },
  },
);

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    /**
     * `false` (FRM-17) marks a name-like field that is not a credential — a record, table or field
     * name — so browsers and password managers stop offering to fill it: `autoComplete="off"`,
     * `data-1p-ignore`, `data-lpignore="true"`, `data-bwignore`. An explicit `autoComplete` wins.
     * @default true
     */
    credential?: boolean;
  };

/**
 * `Input` — a single-line text field.
 *
 * - `variant="default"`: the bordered field; focus darkens the border subtly (`border-input-focus`,
 *   150ms ease-out) and paints no fill; an invalid field keeps its destructive border focused or not.
 * - `variant="ghost"`: borderless and transparent, for a title you type straight onto the page.
 * - `size`: `sm` (28px), `default` (32px), `lg` (heading size — pair with `ghost` for a big title).
 * - `credential={false}`: a name that is not a login — password managers leave it alone.
 *
 * @example
 * <Input variant="ghost" size="lg" placeholder="Issue title" aria-label="Title" />
 */
function Input({
  className,
  type,
  variant,
  size,
  shape,
  credential = true,
  ...props
}: InputProps) {
  return (
    <InputPrimitive
      {...(credential
        ? null
        : {
            autoComplete: "off",
            "data-1p-ignore": "",
            "data-lpignore": "true",
            "data-bwignore": "",
          })}
      // A11Y-16: named on the server too, before Base UI reads the label.
      {...useServerLabel(props)}
      type={type}
      data-slot="input"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      className={cn(inputVariants({ variant, size, shape }), className)}
      {...props}
    />
  );
}

export { Input };
