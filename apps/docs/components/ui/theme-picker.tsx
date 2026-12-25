// @vegastack theme-picker@0.205.10 sha256-ZV+c/AiXkp1F6tp9aVh7FoWVEQN5EAp9KyODGvfV1ik=

"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { Check } from "lucide-react";
import { cn } from "@vegastack/design";
import { RadioGroup } from "@/components/ui/radio-group";

/** A theme a person can pick; `system` follows the device. */
export type ThemeChoice = "system" | "light" | "dark";

const CARDS: readonly { value: ThemeChoice; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** Props accepted by `ThemePicker`. */
export interface ThemePickerProps extends Omit<
  React.ComponentProps<typeof RadioGroup>,
  "value" | "defaultValue" | "onValueChange" | "children"
> {
  /** The chosen theme; `null` until it is known, when nothing is marked and nothing moves later. */
  value: ThemeChoice | null;
  /** Called with the new theme. */
  onValueChange: (value: ThemeChoice) => void;
}

/**
 * A small picture of the app in one theme, whatever theme the page is in: the light one takes a
 * dark page's ink for its ground; the dark one carries the dark tokens itself.
 */
function Pane({ dark }: { dark: boolean }) {
  const bar = dark
    ? "bg-foreground/25"
    : "bg-foreground/15 dark:bg-background/15";
  const faint = dark
    ? "bg-foreground/15"
    : "bg-foreground/10 dark:bg-background/10";
  return (
    <span
      className={cn(
        "flex h-full min-w-0 flex-1 flex-col gap-1.5 overflow-hidden p-2.5",
        dark ? "dark bg-background" : "bg-background dark:bg-foreground",
      )}
    >
      <span className={cn("h-2 w-10 max-w-full shrink-0 rounded-full", bar)} />
      <span
        className={cn("h-1.5 w-16 max-w-full shrink-0 rounded-full", faint)}
      />
      <span className={cn("mt-auto h-5 rounded-mark", faint)} />
    </span>
  );
}

/**
 * `ThemePicker` — System, Light and Dark as three small pictures of the app, a radio group: the
 * chosen one has a blue edge and a check. The three share a phone's width, and stand 136px wide each
 * on a wide row. It applies nothing itself: set the theme in `onValueChange`. Give it a label; on
 * its own it is named "Theme".
 *
 * @example
 * const { theme, setTheme } = useVegaStackTheme();
 * <ThemePicker value={hydrated ? (theme as ThemeChoice) : null} onValueChange={setTheme} />
 */
export function ThemePicker({
  value,
  onValueChange,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: ThemePickerProps) {
  return (
    <RadioGroup
      {...props}
      data-slot="theme-picker"
      aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "Theme")}
      // Left out when not given: passed as undefined it would erase a `Field`'s own label.
      {...(ariaLabelledby ? { "aria-labelledby": ariaLabelledby } : {})}
      value={value}
      onValueChange={(next) => onValueChange(next as ThemeChoice)}
      className={cn(
        "max-w-110 grid-cols-3 gap-3 @sm/settings-row:gap-4",
        className,
      )}
    >
      {CARDS.map((card) => (
        <RadioPrimitive.Root
          key={card.value}
          value={card.value}
          data-slot="theme-picker-option"
          // Inside a `Field` Base UI would name every card after the field.
          render={(cardProps: React.ComponentProps<"span">) => (
            <span
              {...cardProps}
              aria-label={card.label}
              aria-labelledby={undefined}
            />
          )}
          // Six pixels show round the picture, so the hover and focus tint is seen on every side.
          className="group/theme-card -m-1.5 flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-card p-1.5 select-none state-layer data-disabled:cursor-not-allowed data-disabled:opacity-50"
        >
          <span
            aria-hidden="true"
            // The chosen edge is 2px, half of it outside, so choosing one moves nothing in it.
            className="relative flex h-23 w-full overflow-hidden rounded-block border forced-color-adjust-none outline-info group-data-checked/theme-card:border-info group-data-checked/theme-card:outline-1"
          >
            {card.value !== "dark" ? <Pane dark={false} /> : null}
            {card.value !== "light" ? <Pane dark /> : null}
            <span
              data-slot="theme-picker-check"
              className="absolute end-2 top-2 hidden size-5 place-items-center rounded-full bg-info text-info-foreground group-data-checked/theme-card:grid"
            >
              <Check strokeWidth={3} className="size-3" />
            </span>
          </span>
          <span
            aria-hidden="true"
            className="text-small text-muted-foreground group-data-checked/theme-card:font-medium group-data-checked/theme-card:text-foreground"
          >
            {card.label}
          </span>
        </RadioPrimitive.Root>
      ))}
    </RadioGroup>
  );
}
