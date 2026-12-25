// @vegastack choice-card@0.205.10 sha256-HCqloyUG+bDCgLi9gQ+SKK3+KJEEDJryOQIvaza7AzE=

"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@vegastack/design";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

/* ------------------------------------------------------------------------------------------------
 * ChoiceCard — a radio option drawn as a card: an icon on top, a title and a line or two about it.
 * The chosen card is filled in blue with a check in its corner; the others rest on
 * `surface`. The radio itself is there for the keyboard and assistive technology and is not drawn,
 * since the fill and the check say it. A wrapper over the Field choice-card pattern (`FieldLabel`
 * around a `Field`), so the press, the hover and the disabled state are Field's and RadioGroup's
 * own. `ChoiceCardGroup` lays the cards out two across, on a phone as well, and stacks them only
 * where a card would be too narrow to read.
 * ----------------------------------------------------------------------------------------------*/

/** Props for `ChoiceCardGroup` — `RadioGroup`'s own, and how many cards stand side by side. */
export type ChoiceCardGroupProps = React.ComponentProps<typeof RadioGroup> & {
  /**
   * Cards side by side: `1` always stacks them (long descriptions), `3` is three where there is room
   * and two on a phone, the third under them at full width.
   * @default 2
   */
  columns?: 1 | 2 | 3;
};

const COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 @min-[18rem]/choice-cards:grid-cols-2",
  3: "grid-cols-1 @min-[18rem]/choice-cards:grid-cols-2 @sm/choice-cards:grid-cols-3",
} as const;

/**
 * `ChoiceCardGroup` — the radio group holding `ChoiceCard`s: two across from 18rem of its own
 * container (a phone's sheet), stacked below. Name it with `aria-label` or `aria-labelledby`.
 *
 * @example
 * <ChoiceCardGroup aria-label="Access" value={access} onValueChange={setAccess}>
 *   <ChoiceCard value="open" title="Open" description="Everyone can find and join" icon={<Globe />} />
 *   <ChoiceCard value="private" title="Private" description="Only members can find and open it" icon={<Lock />} />
 * </ChoiceCardGroup>
 */
export function ChoiceCardGroup({
  className,
  columns = 2,
  ...props
}: ChoiceCardGroupProps) {
  return (
    <div
      data-slot="choice-card-group-container"
      className="@container/choice-cards w-full"
    >
      <RadioGroup
        data-slot="choice-card-group"
        className={cn(
          "gap-2",
          COLUMNS[columns],
          // Two across on a phone: an odd last card takes the whole row.
          columns !== 1 &&
            "@min-[18rem]/choice-cards:@max-sm/choice-cards:[&>:last-child:nth-child(odd)]:col-span-full",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** Props for `ChoiceCard`. */
export interface ChoiceCardProps {
  /** The option's value. */
  value: string;
  /** The option's name. */
  title: React.ReactNode;
  /** One muted line, or two, under the title. @default undefined */
  description?: React.ReactNode;
  /** A leading icon (a lucide icon), drawn at 20px over the title. @default undefined */
  icon?: React.ReactNode;
  /** Shown but not choosable. @default false */
  disabled?: boolean;
  /** The radio's id; one is generated when omitted. @default undefined */
  id?: string;
  /** Classes for the card. @default undefined */
  className?: string;
}

/**
 * `ChoiceCard` — one option in a `ChoiceCardGroup`. The whole card is the radio's label, so a
 * click anywhere chooses it; arrow keys move between cards.
 *
 * @example
 * <ChoiceCard value="open" title="Open" description="Everyone can find and join" icon={<Globe />} />
 */
export function ChoiceCard({
  value,
  title,
  description,
  icon,
  disabled = false,
  id: idProp,
  className,
}: ChoiceCardProps) {
  const generated = React.useId();
  const id = idProp ?? `choice-card-${generated}`;
  return (
    <FieldLabel
      htmlFor={id}
      data-surface=""
      data-slot="choice-card"
      className={cn(
        "relative rounded-card bg-surface has-data-checked:border-transparent has-data-checked:bg-tag-blue-subtle dark:has-data-checked:bg-tag-blue-subtle has-[>[data-slot=field]]:not-has-data-checked:border-transparent dark:has-data-checked:border-transparent",
        className,
      )}
    >
      <Field
        data-disabled={disabled ? "true" : undefined}
        // Not choosable, the card dims as one: icon, title and description.
        className="gap-2.5 data-[slot=field]:p-4 data-[disabled=true]:opacity-50"
      >
        {icon != null ? (
          <span
            aria-hidden
            data-slot="choice-card-icon"
            className="flex shrink-0 text-foreground group-has-data-checked/field-label:text-tag-blue-text [&_svg]:size-5"
          >
            {icon}
          </span>
        ) : null}
        <FieldContent className={icon == null ? "pe-7" : undefined}>
          <FieldTitle className="group-data-[disabled=true]/field:opacity-100">
            {title}
          </FieldTitle>
          {description != null ? (
            <FieldDescription className="text-small">
              {description}
            </FieldDescription>
          ) : null}
        </FieldContent>
        <span
          aria-hidden
          data-slot="choice-card-check"
          // `max-w-5`: a `Field` stretches its children to its width.
          className="absolute end-3 top-3 grid size-5 max-w-5 place-items-center rounded-full bg-tag-blue-text text-background opacity-0 transition-opacity duration-instant group-has-data-checked/field-label:opacity-100"
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
        {/* Not drawn: the fill and the check above are what it looks like. `absolute` because the
            item's own `relative` wins over `sr-only`'s, and a radio in the flow keeps a 16px row. */}
        <RadioGroupItem
          value={value}
          id={id}
          disabled={disabled}
          className="absolute sr-only"
        />
      </Field>
    </FieldLabel>
  );
}
