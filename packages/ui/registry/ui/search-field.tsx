// @vegastack search-field@0.205.10 sha256-XvVH2KWHC4lIqBb43s4B/E3KlTvt8MxVlh3SUsYxEKE=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  SearchInput,
  type SearchInputProps,
} from "@/components/ui/search-input";

/* ---
`SearchField` is the one search field (DS-2.35): a list's filter, a panel's search, the palette's
input and the top bar's capsule are the same part at three sizes and three looks. It keeps
`SearchInput`'s behaviour whole: instant `onValueChange`, the settled `onValueCommitted` after
`debounceMs` (the behaviour token, at once on Enter and on clear), Escape clears, and the
`collapsible` fold to a Search button. `search-input` and `panel-search`'s field retire into it in R2.
--- */

const SIZE = {
  sm: "h-7 text-sm",
  default: "h-8",
  // The Search page's field (design `screens/search.tsx` Field): 48px, 16px text.
  lg: "h-12 text-base [&_[data-slot=input-group-addon]:first-child]:ps-3.5",
} as const;

const VARIANT = {
  default: "",
  // A tonal capsule with no edge (the top bar's Search, a hero's field).
  capsule:
    "rounded-capsule border-transparent bg-foreground/4 shadow-[inset_0_0_0_0.5px_var(--border)] hover:border-transparent dark:bg-foreground/8",
  // The palette's input: no box of its own, the palette's surface is the field.
  command:
    "rounded-none border-0 bg-transparent hover:border-transparent dark:bg-transparent",
} as const;

/** Props accepted by `SearchField`. */
export interface SearchFieldProps extends SearchInputProps {
  /** `sm` 28px in a dense toolbar, `default` 32px, `lg` 48px for the palette or a page's search. @default "default" */
  size?: keyof typeof SIZE;
  /** `default` the bordered field, `capsule` a tonal pill, `command` the palette's borderless input. @default "default" */
  variant?: keyof typeof VARIANT;
}

/**
 * `SearchField` — the one search field: sizes `sm`, `default`, `lg`; looks `default`, `capsule`,
 * `command`.
 *
 * @example
 * <SearchField value={query} onValueChange={setQuery} onValueCommitted={search} aria-label="Search tasks" />
 *
 * @example
 * <SearchField variant="capsule" size="lg" placeholder="Search" aria-label="Search" />
 */
export function SearchField({
  size = "default",
  variant = "default",
  className,
  "data-slot": dataSlot = "search-field",
  clearLabel = "Clear search",
  ...props
}: SearchFieldProps) {
  return (
    <SearchInput
      data-slot={dataSlot}
      data-size={size}
      data-variant={variant}
      clearLabel={clearLabel}
      {...props}
      className={cn(SIZE[size], VARIANT[variant], className)}
    />
  );
}
