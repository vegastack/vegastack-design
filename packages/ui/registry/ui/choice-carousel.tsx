// @vegastack choice-carousel@0.205.10 sha256-fIwLPyD0LnDznAaaH/sR8wxRZYTVsJCRFjm28qPDqFU=

"use client";

import * as React from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * ChoiceCarousel — a few looks to choose between, each shown as a small picture with its name under
 * it (DS-3.7): the theme (System, Light, Dark), a density, a layout. It is one radio group: the
 * arrow keys move the choice, and the row scrolls with a snap when the cards don't fit. For options
 * that are words use `ChoiceCard`.
 * ----------------------------------------------------------------------------------------------*/

/** One option of a `ChoiceCarousel`. */
export interface ChoiceCarouselOption<Value extends string = string> {
  /** The option's value. */
  value: Value;
  /** Its name, under the picture. */
  label: string;
  /** Its picture, filling the 136 by 92 frame; decorative (`ThemePreview`, a small drawing). */
  preview: React.ReactNode;
  /** Shown but not choosable. @default false */
  disabled?: boolean;
}

/** Props accepted by `ChoiceCarousel`. */
export interface ChoiceCarouselProps<
  Value extends string = string,
> extends Omit<
  React.ComponentProps<"div">,
  "children" | "onChange" | "defaultValue"
> {
  /** The options, in order. */
  options: readonly ChoiceCarouselOption<Value>[];
  /** The chosen value. */
  value: Value;
  /** Called with the newly chosen value. */
  onValueChange: (value: Value) => void;
}

/**
 * `ChoiceCarousel` — pick a look from small pictures. Name it with `aria-label` or
 * `aria-labelledby`.
 *
 * @example
 * <ChoiceCarousel
 *   aria-label="Theme"
 *   value={theme}
 *   onValueChange={setTheme}
 *   options={[
 *     { value: "system", label: "System", preview: <ThemePreview theme="system" /> },
 *     { value: "light", label: "Light", preview: <ThemePreview theme="light" /> },
 *     { value: "dark", label: "Dark", preview: <ThemePreview theme="dark" /> },
 *   ]}
 * />
 */
export function ChoiceCarousel<Value extends string = string>({
  options,
  value,
  onValueChange,
  className,
  ...props
}: ChoiceCarouselProps<Value>) {
  return (
    <RadioGroup
      data-slot="choice-carousel"
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      className={cn(
        "relative -mx-1.5 no-scrollbar scroll-fade-x flex snap-x snap-proximity gap-1 overflow-x-auto overscroll-x-contain",
        className,
      )}
      {...props}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          aria-label={option.label}
          data-slot="choice-carousel-option"
          className="group/choice relative flex shrink-0 cursor-default snap-start flex-col items-center gap-2 rounded-block p-1.5 transition-colors duration-instant outline-none state-layer data-disabled:opacity-50"
        >
          <span
            aria-hidden
            data-slot="choice-carousel-preview"
            className="relative flex h-23 w-34 overflow-hidden rounded-item border border-border group-data-checked/choice:border-check"
          >
            {option.preview}
            {/* The chosen frame: an inner line, so nothing moves when the choice does. */}
            <span className="absolute inset-0 rounded-[inherit] border border-transparent group-data-checked/choice:border-check" />
            <Radio.Indicator
              data-slot="choice-carousel-check"
              className="absolute end-2 top-2 flex size-5 items-center justify-center rounded-capsule bg-check text-background"
            >
              <Check className="size-3" strokeWidth={3} />
            </Radio.Indicator>
          </span>
          <span
            aria-hidden
            className="text-small text-muted-foreground group-data-checked/choice:font-medium group-data-checked/choice:text-foreground"
          >
            {option.label}
          </span>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

/** Props accepted by `ThemePreview`. */
export interface ThemePreviewProps {
  /** Which theme the picture shows; `system` is half light, half dark. */
  theme: "system" | "light" | "dark";
}

/** One pane: a page in that theme, whatever theme the picture is shown in. */
function Pane({ dark }: { dark: boolean }) {
  return (
    <span
      className={cn(
        "flex h-full flex-1 flex-col gap-1.5 p-2.5",
        dark ? "bg-black text-white" : "bg-white text-black",
      )}
    >
      <span className="h-2 w-10 max-w-full rounded-capsule bg-current opacity-20" />
      <span className="h-1.5 w-16 max-w-full rounded-capsule bg-current opacity-10" />
      <span className="mt-auto h-5 rounded-segment bg-current opacity-10" />
    </span>
  );
}

/**
 * `ThemePreview` — a tiny page in light, in dark, or half of each, for a theme `ChoiceCarousel`.
 *
 * @example
 * <ThemePreview theme="system" />
 */
export function ThemePreview({ theme }: ThemePreviewProps) {
  return (
    <>
      {theme !== "dark" ? <Pane dark={false} /> : null}
      {theme !== "light" ? <Pane dark /> : null}
    </>
  );
}
