// @vegastack strength-bars@0.173.2 sha256-IWTw7TzemHVw/MTDS/XEQXJm7OlbvHSk2OnQDpXSwpY=

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * StrengthBars — how strong a relationship is, as a phone's signal bars (R16, operator 15-12-2026:
 * "signals for people can be shown in mobile network signal bars kind of type … that's more
 * evident"). Four ascending bars, `level` of them filled in the ink, the rest a faint track. The one
 * strength mark: people cards, contact rows, connections, deal contacts and pickers, on web, phone
 * and desktop. The words are for a screen reader and the hover ("Strong · last touch 1d ago"), never
 * printed beside the bars, and never a traffic-light colour. Server-safe.
 * ----------------------------------------------------------------------------------------------*/

/** A strength level: how many of the four bars fill. */
export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

/** The app's strength bands, plus `none` for nobody in touch yet. */
export type StrengthBand =
  "none" | "Very weak" | "Weak" | "Moderate" | "Strong" | "Very strong";

const BAND_LEVEL: Record<StrengthBand, StrengthLevel> = {
  none: 0,
  "Very weak": 1,
  Weak: 2,
  Moderate: 3,
  Strong: 4,
  "Very strong": 4,
};

/**
 * The one mapping from a band to the bars, shared by web and phone: none → 0, Very weak → 1, Weak →
 * 2, Moderate → 3, Strong and Very strong → 4. An unknown or missing band is 0.
 *
 * @example
 * strengthLevelFromBand("Moderate"); // 3
 */
export function strengthLevelFromBand(
  band: StrengthBand | null | undefined,
): StrengthLevel {
  return band ? (BAND_LEVEL[band] ?? 0) : 0;
}

/** The words when no band is given, by level. */
const LEVEL_WORDS = [
  "No touch",
  "Very weak",
  "Weak",
  "Moderate",
  "Strong",
] as const;

export const strengthBarsVariants = cva(
  "inline-flex shrink-0 items-end gap-px",
  {
    variants: {
      size: {
        sm: "h-2.25",
        default: "h-3.25 gap-0.5",
      },
    },
    defaultVariants: { size: "default" },
  },
);

/** Each bar's height, shortest first, per size. Static literals for the Tailwind scanner. */
const BAR_HEIGHTS = {
  sm: ["h-0.75", "h-1.25", "h-1.75", "h-2.25"],
  default: ["h-1", "h-1.75", "h-2.5", "h-3.25"],
} as const;

/** Props accepted by `StrengthBars`. */
export interface StrengthBarsProps
  extends
    Omit<React.ComponentPropsWithRef<"span">, "children">,
    VariantProps<typeof strengthBarsVariants> {
  /** How many bars fill, 0–4 (`strengthLevelFromBand` maps a band). */
  level: StrengthLevel;
  /** The band the level came from: its words lead the accessible name. @default the level's words */
  band?: StrengthBand;
  /** The strength in the reader's language, in place of the band's words. @default undefined */
  label?: string;
  /** When you last touched base, already worded ("1d ago"). @default undefined */
  lastTouch?: string;
  /** The words before `lastTouch`. @default "last touch" */
  lastTouchLabel?: string;
}

/**
 * `StrengthBars` — four ascending bars, `level` filled in the ink, the rest a faint track, named
 * for a screen reader and the hover ("Very strong · last touch 1d ago").
 *
 * @example
 * <StrengthBars level={strengthLevelFromBand("Very strong")} band="Very strong" lastTouch="1d ago" />
 */
export function StrengthBars({
  level,
  band,
  label,
  lastTouch,
  lastTouchLabel = "last touch",
  size,
  className,
  ...props
}: StrengthBarsProps) {
  const at = Math.min(Math.max(Math.trunc(level), 0), 4) as StrengthLevel;
  const word =
    label ?? (band === "none" ? LEVEL_WORDS[0] : band) ?? LEVEL_WORDS[at];
  const name = lastTouch ? `${word} · ${lastTouchLabel} ${lastTouch}` : word;
  const heights = BAR_HEIGHTS[size ?? "default"];
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      data-slot="strength-bars"
      data-level={at}
      data-size={size ?? "default"}
      className={cn(strengthBarsVariants({ size }), className)}
      {...props}
    >
      {heights.map((height, index) => (
        <span
          key={height}
          aria-hidden
          data-filled={index < at ? "" : undefined}
          className={cn(
            "w-0.75 rounded-full bg-strength-track data-filled:bg-foreground",
            height,
          )}
        />
      ))}
    </span>
  );
}
