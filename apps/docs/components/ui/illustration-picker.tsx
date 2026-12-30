// @vegastack illustration-picker@0.235.0 sha256-Zq4ZWXsEpbhhAYNWJ1wheF8aNz2o2rny4OFPSb+d30g=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  Illustration,
  type IllustrationName,
} from "@/components/ui/illustration";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useRovingFocus } from "@/components/ui/use-roving-focus";

/* ------------------------------------------------------------------------------------------------
 * IllustrationPicker — choose one drawing of the set for a page somebody makes (what a form says
 * after it is sent). The drawing on the page is the trigger: press it where it stands, and pick
 * another in a panel of tiles. It offers the drawings that suit a friendly page; the ones that say
 * something went wrong (offline, expired, no access) are the product's own words, so they are only
 * offered to a host that names them in `names`.
 * ----------------------------------------------------------------------------------------------*/

/** What each drawing shows, for its tooltip and a screen reader. */
const LABELS = {
  "sketch-done": "Flag on a hill",
  "sketch-invite": "Letter with a heart",
  "sketch-inbox": "Paper plane and tray",
  "sketch-morning": "Morning coffee",
  "sketch-people": "Two people",
  "sketch-tasks": "Checklist",
  "sketch-projects": "Map",
  "sketch-products": "Open box",
  "sketch-space-home": "House",
  "sketch-library": "Pages",
  "sketch-recordings": "Microphone",
  "sketch-search": "Magnifier",
  "sketch-phone": "Phone",
  "sketch-sales": "Rising line",
  "sketch-spaces": "Shapes",
} satisfies Partial<Record<IllustrationName, string>>;

/** The drawings offered unless the host names its own: each suits a page somebody writes. */
export const PICKABLE_ILLUSTRATIONS = Object.keys(
  LABELS,
) as (keyof typeof LABELS)[];

const labelOf = (name: IllustrationName) =>
  (LABELS as Partial<Record<IllustrationName, string>>)[name] ??
  name.slice(name.indexOf("-") + 1).replaceAll("-", " ");

/** Tiles side by side: arrow keys move by the same number. */
const COLUMNS = 3;

/** Props for `IllustrationPicker`. */
export interface IllustrationPickerProps {
  /** The chosen drawing; `null` is none. */
  value: IllustrationName | null;
  /** Called with the picked drawing, or `null` for none; the panel closes. */
  onValueChange: (value: IllustrationName | null) => void;
  /**
   * The drawings offered, in this order.
   * @default PICKABLE_ILLUSTRATIONS
   */
  names?: readonly IllustrationName[];
  /**
   * Offer a page without a drawing, under the tiles.
   * @default true
   */
  allowNone?: boolean;
  /**
   * The drawing's width on the page, in px.
   * @default 150
   */
  size?: number;
  /**
   * Names the trigger and the panel.
   * @default "Choose an illustration"
   */
  label?: string;
  /** @default "No illustration" */
  noneLabel?: string;
  /** @default "Add an illustration" */
  addLabel?: string;
  /** @default false */
  disabled?: boolean;
  /** Classes for the trigger. @default undefined */
  className?: string;
  /** Ref to the trigger. @default undefined */
  ref?: React.Ref<HTMLButtonElement>;
}

/**
 * `IllustrationPicker` — the drawing itself, pressed to choose another: a panel of tiles three
 * across, the current one marked, arrow keys between them, and "No illustration" under them. With
 * none chosen the trigger is a quiet "Add an illustration".
 *
 * @example
 * <IllustrationPicker value={art} onValueChange={setArt} />
 */
export function IllustrationPicker({
  value,
  onValueChange,
  names = PICKABLE_ILLUSTRATIONS,
  allowNone = true,
  size = 150,
  label = "Choose an illustration",
  noneLabel = "No illustration",
  addLabel = "Add an illustration",
  disabled = false,
  className,
  ref,
}: IllustrationPickerProps) {
  const [open, setOpen] = React.useState(false);
  const pick = (next: IllustrationName | null) => {
    setOpen(false);
    if (next !== value) onValueChange(next);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={ref}
        disabled={disabled}
        render={
          value ? (
            <Button
              type="button"
              variant="ghost"
              data-slot="illustration-picker"
              aria-label={`${label}: ${labelOf(value)}`}
              className={cn("h-auto rounded-block p-2", className)}
            >
              <Art name={value} size={size} />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-slot="illustration-picker"
              className={cn("text-muted-foreground", className)}
            >
              {addLabel}
            </Button>
          )
        }
      />
      <PopoverContent
        size="md"
        aria-label={label}
        className="flex flex-col gap-0 overflow-hidden p-0"
      >
        <Tiles names={names} value={value} label={label} onPick={pick} />
        {allowNone && value ? (
          <div className="shrink-0 border-t border-border p-1.25">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-start rounded-item px-2 text-sm font-normal"
              onClick={() => pick(null)}
            >
              {noneLabel}
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

/** A drawing in a button, in a box of its own: a button sizes a bare glyph to 16px. */
function Art({ name, size }: { name: IllustrationName; size: number }) {
  return (
    <span className="flex aspect-4/3 max-w-full" style={{ width: size }}>
      <Illustration name={name} size={size} className="size-full" still />
    </span>
  );
}

/** The panel's tiles, mounted while it is open: a page that shows one drawing loads only that one. */
function Tiles({
  names,
  value,
  label,
  onPick,
}: {
  names: readonly IllustrationName[];
  value: IllustrationName | null;
  label: string;
  onPick: (name: IllustrationName) => void;
}) {
  const current = value ? names.indexOf(value) : -1;
  const nav = useRovingFocus({
    count: names.length,
    columns: COLUMNS,
    defaultActiveIndex: Math.max(0, current),
  });
  // Three rows and about half the fourth: a cut-off row (under the edge fade) says the panel
  // scrolls; four whole rows ended exactly at the edge and read as all there is.
  return (
    <div
      role="group"
      aria-label={label}
      onKeyDown={nav.handleKeyDown}
      className="relative grid min-h-0 grid-cols-3 gap-1 overflow-y-auto overscroll-contain scroll-fade-y p-1.25 max-h-70"
    >
      {names.map((name, index) => (
        <Button
          key={name}
          type="button"
          variant="ghost"
          data-slot="illustration-picker-item"
          aria-label={labelOf(name)}
          aria-pressed={index === current}
          title={labelOf(name)}
          {...nav.getItemProps(index)}
          onClick={() => onPick(name)}
          className="h-auto rounded-item p-1.5 aria-pressed:border-ink"
        >
          <Art name={name} size={80} />
        </Button>
      ))}
    </div>
  );
}
