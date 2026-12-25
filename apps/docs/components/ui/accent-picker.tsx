// @vegastack accent-scope@0.205.10 sha256-AKezKk22YqlM+RggtgKw1kFqA8HiIY2S6I7s9HJnaYk=

"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { Building2, Check } from "lucide-react";
import { cn } from "@vegastack/design";
import {
  ACCENTS,
  isAccentId,
  type AccentId,
} from "@vegastack/design-tokens/accents";
import { RadioGroup } from "@/components/ui/radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** The radio value of the option that follows the workspace, whose `value` is `null`. */
const FOLLOW = "workspace";

/** Props accepted by `AccentPicker`. */
export interface AccentPickerProps extends Omit<
  React.ComponentProps<typeof RadioGroup>,
  "value" | "defaultValue" | "onValueChange" | "children"
> {
  /** The chosen accent; `null` follows the workspace (only with `workspaceAccent`). */
  value: AccentId | null;
  /** Called with the new choice; `null` when the workspace's is chosen. */
  onValueChange: (value: AccentId | null) => void;
  /**
   * The workspace's own accent. Given, a first dot follows it; left out, only the colours show.
   * @default undefined
   */
  workspaceAccent?: AccentId;
  /**
   * The words on the dot that follows the workspace.
   * @default "Workspace theme"
   */
  workspaceLabel?: string;
  /**
   * Other names for the colours, by id.
   * @default undefined
   */
  labels?: Partial<Record<AccentId, string>>;
}

/**
 * One line at every width: spread over a phone's row, side by side at the end of a wide settings
 * row. Each dot stands in a 32px box, which hangs 4px past the line, so the dots keep its edges.
 */
const LINE =
  "-ms-1 flex w-full max-w-72 items-center justify-between gap-0 @sm/settings-row:ms-0 @sm/settings-row:-me-1 @sm/settings-row:w-auto @sm/settings-row:justify-end";
const BOX = "grid h-8 w-8 min-w-6 place-items-center";
const SWATCH =
  "size-6 shrink-0 rounded-full bg-primary forced-color-adjust-none";

function Dot({
  value,
  accent,
  name,
}: {
  value: string;
  accent: AccentId;
  name: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <RadioPrimitive.Root
            value={value}
            data-slot="accent-picker-option"
            // Inside a `Field` Base UI would name every dot after the field; a dot is its colour.
            render={(dotProps: React.ComponentProps<"span">) => (
              <span
                {...dotProps}
                aria-label={name}
                aria-labelledby={undefined}
              />
            )}
            // The box takes the focus tint in the page's colour. The press area is 44px tall.
            className={cn(
              BOX,
              "group/accent-option relative cursor-pointer rounded-item select-none state-layer after:absolute after:inset-x-0 after:-inset-y-1.5 data-disabled:cursor-not-allowed data-disabled:opacity-50",
            )}
          />
        }
      >
        <span
          data-slot="accent-picker-swatch"
          // Only the dot wears the colour. Chosen is its mark and an outline with a clear gap.
          data-accent={accent}
          className={cn(
            SWATCH,
            "grid place-items-center text-primary-foreground outline-offset-2 outline-primary group-data-checked/accent-option:outline-2",
          )}
        >
          {value === FOLLOW ? (
            // The building stays when it is chosen: the same colour may be a dot of its own.
            <Building2 aria-hidden="true" className="size-3" />
          ) : (
            <Check
              data-slot="accent-picker-check"
              aria-hidden="true"
              strokeWidth={3}
              className="hidden size-3 group-data-checked/accent-option:block"
            />
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent>{name}</TooltipContent>
    </Tooltip>
  );
}

/**
 * `AccentPicker` — the seven colours as one line of small dots, a radio group, each named by its
 * tooltip. With `workspaceAccent` a first dot, marked with a building, follows the workspace (its
 * value is `null`). The chosen dot has a check and an outline; arrow keys move the choice. In a
 * `SettingsRow` the line sits at the row's end, and under its words on a phone. It applies nothing
 * itself: call `setAccent` and save in `onValueChange`. Give it a label; on its own it is named
 * "Colour".
 *
 * @example
 * <AccentPicker
 *   value={own}
 *   workspaceAccent={workspace.accent}
 *   onValueChange={(next) => {
 *     setAccent(next ?? workspace.accent);
 *     void save(next);
 *   }}
 * />
 */
export function AccentPicker({
  value,
  onValueChange,
  workspaceAccent,
  workspaceLabel = "Workspace theme",
  labels,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: AccentPickerProps) {
  const name = (id: AccentId) =>
    labels?.[id] ?? ACCENTS.find((accent) => accent.id === id)!.label;
  return (
    <RadioGroup
      {...props}
      data-slot="accent-picker"
      aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "Colour")}
      // Left out when not given: passed as undefined it would erase a `Field`'s own label.
      {...(ariaLabelledby ? { "aria-labelledby": ariaLabelledby } : {})}
      value={value ?? FOLLOW}
      onValueChange={(next) => onValueChange(isAccentId(next) ? next : null)}
      className={cn(LINE, className)}
    >
      {workspaceAccent ? (
        <Dot
          value={FOLLOW}
          accent={workspaceAccent}
          name={`${workspaceLabel}, ${name(workspaceAccent)}`}
        />
      ) : null}
      {ACCENTS.map(({ id }) => (
        <Dot key={id} value={id} accent={id} name={name(id)} />
      ))}
    </RadioGroup>
  );
}

/** Props accepted by `AccentPickerSkeleton`. */
export interface AccentPickerSkeletonProps {
  /** Leave the first place for the dot that follows the workspace. @default false */
  follow?: boolean;
}

/**
 * `AccentPickerSkeleton` — the line while the choice loads: the colours are known, only which one is
 * chosen isn't, so nothing moves when it is.
 *
 * @example
 * <AccentPickerSkeleton follow />
 */
export function AccentPickerSkeleton({
  follow = false,
}: AccentPickerSkeletonProps) {
  return (
    <div aria-hidden="true" data-slot="accent-picker-skeleton" className={LINE}>
      {follow ? (
        <span className={BOX}>
          <span className="size-6 shrink-0 rounded-full bg-muted" />
        </span>
      ) : null}
      {ACCENTS.map(({ id }) => (
        <span key={id} className={BOX}>
          <span data-accent={id} className={SWATCH} />
        </span>
      ))}
    </div>
  );
}
