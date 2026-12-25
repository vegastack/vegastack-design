// @vegastack fill-from-text@0.205.10 sha256-cG29C7bVJYXG2FVp/rirqvilPgy6Ud58qWMcN0wmfJY=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Sparkles } from "lucide-react";

/* ---
`FillFromText` is the optional sentence above a form (smart-input.md › Fill from text): write it in
your words and smart input fills the form's empty fields from it; a field already filled, by you
or by it, is left as it is. Enter fills; Shift+Enter breaks the line.
--- */

/** Props accepted by `FillFromText`. */
export interface FillFromTextProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "onChange"
> {
  /** Fill the empty fields from the sentence. */
  onFill: (text: string) => void;
  /** The field's hint. @default "Describe it in a sentence" */
  placeholder?: string;
  /** A line under the field, in the caller's words; none, no line. @default undefined */
  helper?: React.ReactNode;
  /** Filling is in flight: the field holds still. @default false */
  pending?: boolean;
}

/**
 * `FillFromText` — a sentence that fills only the empty fields.
 *
 * @example
 * <FillFromText onFill={(text) => smart.fill(text)} placeholder="Halo wants 40 downlights by Friday" />
 */
export function FillFromText({
  onFill,
  placeholder = "Describe it in a sentence",
  helper,
  pending = false,
  className,
  ...props
}: FillFromTextProps) {
  const [text, setText] = React.useState("");
  const id = React.useId();
  return (
    <div
      data-slot="fill-from-text"
      data-pending={pending || undefined}
      {...props}
      className={cn(
        "flex items-start gap-2.5 rounded-block bg-foreground/4 px-3 py-2.5",
        className,
      )}
    >
      <Sparkles
        aria-hidden
        className="mt-1.25 size-3.5 shrink-0 text-tag-purple-text"
      />
      <div className="min-w-0 flex-1">
        <textarea
          aria-describedby={helper != null ? id : undefined}
          rows={1}
          value={text}
          readOnly={pending}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && text.trim()) {
              e.preventDefault();
              onFill(text.trim());
            }
          }}
          className="block w-full resize-none bg-transparent text-base leading-6 outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />
        {helper != null ? (
          <div
            id={id}
            data-slot="fill-from-text-helper"
            className="mt-0.5 text-xs text-muted-foreground"
          >
            {helper}
          </div>
        ) : null}
      </div>
    </div>
  );
}
