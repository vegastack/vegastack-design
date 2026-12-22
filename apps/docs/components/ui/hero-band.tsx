// @vegastack hero-band@0.183.0 sha256-IYu/Qi4LMERWf4RxE+8A0A+YsULuXPdE4jrgBK0hFoA=

"use client";

import * as React from "react";
import { ChevronDown, CornerDownLeft, X } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HeroSurface } from "@/components/ui/hero-surface";
import type { TagHue } from "@/components/ui/icon-tile";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";

/* ---
`HeroBand` is how a module's home opens: one line, one field, and what the module holds peeking
over the bottom edge. Library's is the first; a page has one or none.

The band never changes its height. While someone searches, the drawing under the field fades and
the ground stops drifting, so the results that take the page's place start exactly where the page's
own first section did. On a narrow band the drawing keeps its middle tiles.

`HeroBandInput` is its field: it finds as you type and says, in a chip at its start, what Enter
makes when nothing matches.
--- */

/** Props accepted by `HeroBand`. */
export interface HeroBandProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The band's one line ("What are you working on?"). A prompt, so it is set in the UI's own face. */
  title: React.ReactNode;
  /** The heading element, continuing the page's outline. @default "h2" */
  titleAs?: "h1" | "h2" | "h3" | "p";
  /** The field under the line: a `HeroBandInput`. @default undefined */
  input?: React.ReactNode;
  /**
   * What peeks over the bottom edge, 64px high. The default draws the file kinds in their own
   * colours (a page, a table, a slide, a recording, a PDF, a picture); `null` draws nothing.
   * Decorative.
   * @default the file kinds
   */
  art?: React.ReactNode;
  /**
   * Someone is searching: the drawing fades and the ground holds still. The band keeps its height,
   * so nothing under it moves.
   * @default false
   */
  searching?: boolean;
}

const BAND =
  "@container/hero-band relative rounded-bubble px-8 pt-11 pb-20 text-center max-sm:px-4 max-sm:pt-8";

/**
 * `HeroBand` — the opening of a module's home: a soft moving ground, one line, one field, and the
 * kinds of thing the module holds peeking from the bottom edge.
 *
 * @example
 * <HeroBand
 *   title="What are you working on?"
 *   searching={query !== ""}
 *   input={
 *     <HeroBandInput
 *       aria-label="Find or make something in the Library"
 *       value={query}
 *       onValueChange={setQuery}
 *       examples={["Find “Price list v7”", "Write the site visit checklist"]}
 *       onSubmit={openFirstOrCreate}
 *     />
 *   }
 * />
 */
export function HeroBand({
  title,
  titleAs: Title = "h2",
  input,
  art = <HeroBandFiles />,
  searching = false,
  className,
  children,
  ...props
}: HeroBandProps) {
  return (
    <HeroSurface
      render={<section />}
      variant="aurora"
      tone="lilac"
      moving={!searching}
      data-slot="hero-band"
      data-searching={searching ? "" : undefined}
      className={cn(BAND, className)}
      {...(props as React.ComponentProps<"div">)}
    >
      <Title
        data-slot="hero-band-title"
        className="text-page-title text-balance text-foreground"
      >
        {title}
      </Title>
      {input != null ? (
        <div
          data-slot="hero-band-field"
          className="mx-auto mt-6 w-full max-w-160 text-start"
        >
          {input}
        </div>
      ) : null}
      {children}
      {art != null ? (
        <div
          data-slot="hero-band-art"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-16 overflow-hidden transition-opacity duration-state ease-standard",
            searching && "opacity-0",
          )}
        >
          {art}
        </div>
      ) : null}
    </HeroSurface>
  );
}

const SHEET = "absolute rounded-control border border-border/60 bg-raised";
const WAVE = [30, 60, 90, 50, 100, 70, 40, 80, 55, 35];

/** The file kinds, each a small sheet in its type's colour, cut by the band's bottom edge. */
function HeroBandFiles() {
  return (
    <>
      <span
        className={cn(
          SHEET,
          "start-14 -bottom-3 hidden h-16 w-24 -rotate-6 px-3 pt-2 text-start @2xl/hero-band:block",
        )}
      >
        <span className="font-serif text-lg leading-5">Aa</span>
        <span className="mt-1.5 block h-0.75 w-12 rounded-capsule bg-foreground/20" />
      </span>
      <span
        className={cn(
          SHEET,
          "start-36 -bottom-5 grid h-16 w-28 rotate-3 grid-cols-3 gap-0.5 overflow-hidden p-2 @max-2xl/hero-band:start-4 @max-2xl/hero-band:w-24",
        )}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 rounded-mark",
              i < 3 ? "bg-file-sheet-text/55" : "bg-file-sheet-subtle",
            )}
          />
        ))}
      </span>
      <span
        className={cn(
          SHEET,
          "start-[38%] -bottom-6 h-14 w-24 -rotate-2 overflow-hidden bg-ink p-2 text-start @max-md/hero-band:hidden",
        )}
      >
        <span className="block h-0.75 w-5 rounded-capsule bg-tag-orange" />
        <span className="mt-1.5 block h-0.75 w-14 rounded-capsule bg-background/70" />
        <span className="mt-1 block h-0.75 w-9 rounded-capsule bg-background/40" />
      </span>
      <span
        className={cn(
          SHEET,
          "end-[36%] -bottom-5 flex h-14 w-24 rotate-2 items-center justify-center gap-0.5 px-2",
        )}
      >
        {WAVE.map((height, i) => (
          <span
            key={i}
            className="w-0.75 rounded-capsule bg-file-audio-text/70"
            style={{ height: `${height * 0.3}px` }}
          />
        ))}
      </span>
      <span
        className={cn(
          SHEET,
          "end-40 -bottom-4 hidden h-16 w-20 -rotate-3 overflow-hidden @2xl/hero-band:block",
        )}
      >
        <span className="flex h-5 items-center justify-end bg-file-pdf-subtle px-1.5">
          <span className="h-0.75 w-4 rounded-capsule bg-file-pdf-text" />
        </span>
        <span className="mx-2.5 mt-2 block h-0.75 rounded-capsule bg-foreground/15" />
        <span className="mx-2.5 mt-1 block h-0.75 w-8 rounded-capsule bg-foreground/15" />
      </span>
      <span
        className={cn(
          SHEET,
          "end-14 -bottom-3 flex h-14 w-24 rotate-6 items-end gap-1 overflow-hidden bg-file-image-subtle p-2 @max-2xl/hero-band:end-4",
        )}
      >
        <span className="size-4 rounded-capsule bg-file-image-text/60" />
        <span className="h-6 w-5 rounded-t-capsule bg-file-image-text/35" />
        <span className="h-8 w-6 rounded-t-mark bg-file-image-text/50" />
      </span>
    </>
  );
}

/** One thing Enter can make. */
export interface HeroBandKind {
  /** The value `onKindChange` reports ("page"). */
  value: string;
  /** Its name ("Page"). */
  label: string;
  /** Its glyph. @default undefined */
  icon?: React.ReactNode;
  /** The chip's hue. @default "gray" */
  tone?: TagHue;
}

// Static literals so the class scanner sees every pair.
const KIND_TONE: Record<TagHue, string> = {
  blue: "bg-tag-blue-subtle text-tag-blue-text",
  cyan: "bg-tag-cyan-subtle text-tag-cyan-text",
  green: "bg-tag-green-subtle text-tag-green-text",
  lime: "bg-tag-lime-subtle text-tag-lime-text",
  yellow: "bg-tag-yellow-subtle text-tag-yellow-text",
  orange: "bg-tag-orange-subtle text-tag-orange-text",
  red: "bg-tag-red-subtle text-tag-red-text",
  pink: "bg-tag-pink-subtle text-tag-pink-text",
  magenta: "bg-tag-magenta-subtle text-tag-magenta-text",
  purple: "bg-tag-purple-subtle text-tag-purple-text",
  gray: "bg-tag-gray-subtle text-tag-gray-text",
};

/** Props accepted by `HeroBandInput`. */
export interface HeroBandInputProps extends Omit<
  React.ComponentPropsWithRef<"input">,
  "value" | "defaultValue" | "onChange" | "onSubmit" | "type" | "size"
> {
  /** What is typed (controlled). */
  value: string;
  /** Called on every letter, and with `""` when it is cleared. */
  onValueChange: (value: string) => void;
  /**
   * Enter was pressed, with the trimmed text and the kind it would make (`null` for a plain
   * search). `create` is ⌘ Enter (Ctrl Enter): make it, whatever matches.
   * @default undefined
   */
  onSubmit?: (submit: {
    value: string;
    kind: string | null;
    create: boolean;
  }) => void;
  /**
   * The person's own example asks, typed one after another while the field is empty; reduced motion
   * keeps the first, still.
   * @default undefined
   */
  examples?: readonly string[];
  /** What Enter can make: the chip at the field's start and its menu. @default undefined */
  kinds?: readonly HeroBandKind[];
  /** The kind Enter makes; `null` only searches. @default null */
  kind?: string | null;
  /** Called with the kind picked in the chip's menu, or `null` for "Search only". @default undefined */
  onKindChange?: (kind: string | null) => void;
  /** The menu's heading. @default "Create with Enter" */
  kindsLabel?: string;
  /** The menu's way out of making anything, and the chip's words then. @default "Search only" */
  searchOnlyLabel?: string;
  /** The clear button's name. @default "Clear" */
  clearLabel?: string;
}

/**
 * `HeroBandInput` — the band's 48px field: example asks typing themselves out, a chip that says what
 * Enter makes, a clear button once something is typed. Give it an `aria-label`. Escape clears it.
 *
 * @example
 * <HeroBandInput
 *   aria-label="Find or make something in the Library"
 *   value={query}
 *   onValueChange={setQuery}
 *   examples={examples}
 *   kinds={[{ value: "page", label: "Page", icon: <NotebookText /> }]}
 *   kind={kind}
 *   onKindChange={setKind}
 *   onSubmit={({ value, kind }) => openOrCreate(value, kind)}
 * />
 */
export function HeroBandInput({
  value,
  onValueChange,
  onSubmit,
  examples,
  kinds,
  kind = null,
  onKindChange,
  kindsLabel = "Create with Enter",
  searchOnlyLabel = "Search only",
  clearLabel = "Clear",
  onKeyDown,
  className,
  disabled,
  ...props
}: HeroBandInputProps) {
  const chosen = kinds?.find((option) => option.value === kind);
  const root = React.useRef<HTMLDivElement>(null);
  return (
    <InputGroup
      ref={root}
      data-slot="hero-band-input"
      className={cn(
        "h-12 rounded-block border-border/60 px-1.5 shadow-sm dark:bg-background",
        className,
      )}
    >
      {kinds?.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <InputGroupButton
                data-slot="hero-band-kind"
                disabled={disabled}
                aria-label={
                  chosen
                    ? `${kindsLabel}: ${chosen.label}`
                    : `${kindsLabel}: ${searchOnlyLabel}`
                }
                className={cn(
                  "h-9 shrink-0 ps-2 pe-1.5",
                  KIND_TONE[chosen?.tone ?? "gray"],
                )}
              />
            }
          >
            {chosen?.icon}
            <span className="max-sm:sr-only">
              {chosen?.label ?? searchOnlyLabel}
            </span>
            <ChevronDown aria-hidden className="opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{kindsLabel}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={kind ?? ""}
                onValueChange={(next: string) => onKindChange?.(next)}
              >
                {kinds.map((option) => (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                    closeOnClick
                  >
                    {option.icon}
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onKindChange?.(null)}>
              <X />
              {searchOnlyLabel}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <InputGroupInput
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        disabled={disabled}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        typePlaceholder={examples?.length ? { examples } : undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (event.key === "Enter" && value.trim()) {
            event.preventDefault();
            onSubmit?.({
              value: value.trim(),
              kind,
              create: event.metaKey || event.ctrlKey,
            });
          } else if (event.key === "Escape" && value) {
            event.preventDefault();
            onValueChange("");
          }
        }}
        className="text-base"
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {value && !disabled ? (
          <InputGroupButton
            size="icon-sm"
            aria-label={clearLabel}
            onClick={() => {
              onValueChange("");
              // The button goes with the text it cleared: the caret returns to the field.
              root.current?.querySelector("input")?.focus();
            }}
          >
            <X />
          </InputGroupButton>
        ) : null}
        <CornerDownLeft aria-hidden className="me-1 max-sm:hidden" />
      </InputGroupAddon>
    </InputGroup>
  );
}

/** Props accepted by `HeroBandSkeleton`. */
export type HeroBandSkeletonProps = React.ComponentPropsWithRef<"div">;

/**
 * `HeroBandSkeleton` — the band's own shape and height while a page loads.
 *
 * @example
 * <HeroBandSkeleton />
 */
export function HeroBandSkeleton({
  className,
  ...props
}: HeroBandSkeletonProps) {
  return (
    <div
      data-slot="hero-band-skeleton"
      aria-hidden="true"
      className={cn(BAND, "bg-surface", className)}
      {...props}
    >
      <div className="flex h-8 items-center justify-center">
        <Skeleton className="h-6 w-72 max-w-full" />
      </div>
      <Skeleton className="mx-auto mt-6 h-12 w-full max-w-160 rounded-block" />
    </div>
  );
}
