// @vegastack input-group@0.183.0 sha256-jIhloAc99mdKSI8g7P1NFhqQDh+ovDhO/fqAbAghGos=

"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useTypingPlaceholder,
  type TypingExamples,
} from "@/components/ui/typing-placeholder";

function InputGroup({
  className,
  shape = "rect",
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * BRD-12 (corner shapes round 2): `rect` is the in-page field (`control`, its buttons `segment`);
   * `pill` is a single-line field in the app's frame or in a row of pills — the group becomes a
   * capsule and `capsule-scope` makes its buttons circles and pills, concentric with it.
   * @default 'rect'
   */
  shape?: "rect" | "pill";
}) {
  return (
    <div
      data-slot="input-group"
      data-field-group=""
      data-shape={shape === "pill" ? "pill" : undefined}
      role="group"
      className={cn(
        "group/input-group relative flex h-8 w-full min-w-0 items-center rounded-control border border-border bg-background transition-[color,background-color,border-color,box-shadow] duration-quick ease-standard outline-none hover:border-input-hover has-[[data-slot=input-group-control]:read-only]:border-transparent has-[[data-slot=input-group-control]:read-only]:bg-readonly has-[input:focus,textarea:focus]:not-has-aria-invalid:border-input-focus has-[input:focus,textarea:focus]:not-has-aria-invalid:field-shadow has-disabled:bg-input/50 has-disabled:opacity-50 has-[[data-slot][aria-invalid=true]]:border-destructive has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto has-[>textarea]:rounded-card has-[>[data-align=block-start]]:rounded-card has-[>[data-align=block-end]]:rounded-card dark:bg-input/30 dark:has-disabled:bg-input/80 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pe-1.5 has-[>[data-align=inline-start]]:[&>input]:ps-1.5",
        shape === "pill" && "rounded-capsule capsule-scope",
        className,
      )}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-inline [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first ps-2 has-[>button]:ms-[-0.3rem] has-[>kbd]:ms-[-0.15rem] group-has-[>textarea]/input-group:self-start group-has-[>textarea]/input-group:pt-2.5",
        "inline-end":
          "order-last pe-2 has-[>button]:me-[-0.3rem] has-[>kbd]:me-[-0.15rem] group-has-[>textarea]/input-group:self-start group-has-[>textarea]/input-group:pt-2.5",
        "block-start":
          "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return;
        }
        // INT-14: a click that bubbled (through React) from a portalled popup
        // opened from this addon did not start inside the addon's own DOM.
        if (!e.currentTarget.contains(e.target as Node)) return;
        e.currentTarget.parentElement?.querySelector("input")?.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none aria-invalid:border-transparent dark:aria-invalid:border-transparent",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-segment px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "",
        "icon-xs": "size-6 rounded-segment p-0 has-[>svg]:p-0",
        "icon-sm": "size-7 rounded-segment p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  },
);

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "type"> &
  VariantProps<typeof inputGroupButtonVariants> & {
    type?: "button" | "submit" | "reset";
  }) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

const NO_EXAMPLES: readonly string[] = [];

function InputGroupInput({
  className,
  typePlaceholder,
  placeholder,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<typeof Input> & {
  /**
   * The person's own example asks, typed one after another while the field is empty and
   * unfocused (`TypingPlaceholder`): each types in, holds, then clears. It starts on the first
   * whole; reduced motion keeps that one, still; focus holds the whole current ask. No examples,
   * `placeholder`. @default undefined
   */
  typePlaceholder?: TypingExamples;
}) {
  const [focused, setFocused] = React.useState(false);
  const examples = typePlaceholder?.examples ?? NO_EXAMPLES;
  const typed = useTypingPlaceholder(examples, { paused: focused });
  return (
    <Input
      data-slot="input-group-control"
      placeholder={examples.length ? typed : placeholder}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none focus:not-aria-invalid:not-read-only:not-[[type=file]]:shadow-none not-[[type=file]]:read-only:bg-transparent disabled:bg-transparent dark:bg-transparent dark:not-[[type=file]]:read-only:bg-transparent dark:disabled:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  typePlaceholder,
  placeholder,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<"textarea"> & {
  /**
   * The person's own example asks, typed one after another while the field is empty and unfocused,
   * as `InputGroupInput` does. No examples, `placeholder`. @default undefined
   */
  typePlaceholder?: TypingExamples;
}) {
  const [focused, setFocused] = React.useState(false);
  const examples = typePlaceholder?.examples ?? NO_EXAMPLES;
  const typed = useTypingPlaceholder(examples, { paused: focused });
  return (
    <Textarea
      data-slot="input-group-control"
      placeholder={examples.length ? typed : placeholder}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none focus:not-aria-invalid:not-read-only:shadow-none field-sizing-content disabled:bg-transparent dark:bg-transparent dark:disabled:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
};
