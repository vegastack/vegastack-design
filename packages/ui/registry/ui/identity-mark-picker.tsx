// @vegastack identity-mark-picker@0.176.0 sha256-XFPSXQNm5hym9T8fsQ7U3GtlXqKcH/AX08BGq+6N++w=

"use client";
import * as React from "react";
import { Ban, Sparkles, Trash2 } from "lucide-react";
import { cn, FLOATING } from "@vegastack/design";
import type { IconName, IconValue } from "@/lib/icon-data";
import {
  readPickerPreference,
  readPickerRecents,
  rememberPickerRecent,
  writePickerPreference,
} from "@/lib/picker-preferences";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { HUE_COLORS } from "@/components/ui/color-picker";
import type { AvatarHue } from "@/components/ui/avatar";
import { PlaceIcon } from "@/components/ui/place-icon";
import {
  IdentityMark,
  identityMarkOf,
  type IdentityMarkKind,
} from "@/components/ui/identity-mark";
import { PickerPanel } from "@/components/ui/picker-panel";

/** The hues an icon takes: `AvatarHue`s, so every tag hue except gray (a `ChipHue` only, COL-29). */
const ICON_HUES = HUE_COLORS.filter((colour) => colour.name !== "gray");

/**
 * A proposed mark for an item with none chosen yet (R13): from the app's AI (`source: "ai"`), or
 * `suggestMark(name, kind)` when no AI is available (`source: "name"`). The picker never calls a
 * model itself.
 */
export interface IdentityMarkSuggestion {
  /** The proposed icon. */
  icon: IconName;
  /** The proposed hue; `null` is the muted tile. */
  hue: AvatarHue | null;
  /** Where it came from: the app's AI, or the deterministic guess from the name. */
  source: "ai" | "name";
}

/** Props for `IdentityMarkPicker`. */
export interface IdentityMarkPickerProps {
  /**
   * What the mark identifies: picks the default icon a mark shows with nothing chosen (space:
   * layers, project: flag, group: people). @default "space"
   */
  kind?: IdentityMarkKind;
  /** The item's name, beside the live preview. @default undefined */
  name?: string;
  /**
   * The chosen icon. A stored emoji (from before identity marks) shows as its mapped icon and
   * hue; picking always emits an icon. @default null
   */
  value?: IconValue | null;
  /**
   * A proposed mark, shown while nothing is chosen (`value` empty): the trigger and the preview
   * draw it in a quiet "Suggested" state, with Accept (commits its icon and hue) and Pick another.
   * Once a value is chosen it is ignored. @default undefined
   */
  suggestion?: IdentityMarkSuggestion | null;
  /** Called after choosing an icon; always `{ kind: "icon", name }`. */
  onValueChange: (value: Extract<IconValue, { kind: "icon" }>) => void;
  /** Explicit saved hue. Undefined permits a remembered default; null is explicit No colour. @default undefined */
  hue?: AvatarHue | null;
  /** Called on explicit hue selection or committing a remembered hue with a new icon. @default undefined */
  onHueChange?: (hue: AvatarHue | null) => void;
  /** Namespace for account/workspace-scoped convenience preferences. @default undefined */
  preferenceKey?: string;
  /** Display recent choices. @default true */
  showRecents?: boolean;
  /** Close after choosing a glyph. @default true */
  closeOnSelect?: boolean;
  /** Optional Remove action. @default undefined */
  onRemove?: () => void;
  /** Custom trigger composed through Base UI. @default undefined */
  trigger?: React.ReactElement;
  /** Accessible trigger name. @default "Choose an icon" */
  triggerLabel?: string;
  /** Controlled popup state. @default undefined */
  open?: boolean;
  /** Popup state callback. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** Grid density. @default "default" */
  size?: "default" | "sm";
  /** Disable the trigger. @default false */
  disabled?: boolean;
  /** Additional panel classes. @default undefined */
  className?: string;
  /** Ref to the trigger. @default undefined */
  ref?: React.Ref<HTMLButtonElement>;
}
/** The smaller sizes a mark shows at, previewed beside the header-size one: a list row, a chip or nav row. */
const PREVIEW_SIZES = ["sm", "2xs"] as const;

/**
 * `IdentityMarkPicker` — choose a space's, project's or group's mark (L33): an icon from the
 * identity catalogue, searched by name and keywords, and a hue from the tag hues, with a live
 * preview of the resulting `IdentityMark` at the sizes it shows at. Never emoji: a stored emoji
 * shows as its mapped icon, and the next pick replaces it.
 *
 * @example <IdentityMarkPicker kind="space" name="Launch" value={icon} onValueChange={setIcon} hue={hue} onHueChange={setHue} />
 */
export function IdentityMarkPicker({
  kind = "space",
  name,
  value,
  suggestion,
  onValueChange,
  hue,
  onHueChange,
  preferenceKey,
  showRecents = true,
  closeOnSelect = true,
  onRemove,
  trigger,
  triggerLabel = "Choose an icon",
  open,
  onOpenChange,
  size = "default",
  disabled,
  className,
  ref,
}: IdentityMarkPickerProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [catalogue, setCatalogue] =
    React.useState<typeof import("@/lib/icon-data")>();
  // A stored emoji reads as its mapped icon and hue (its own hue only when none was chosen).
  const mark = value ? identityMarkOf(value, hue, kind) : null;
  // The suggested state: nothing chosen yet, a proposal given, and not dismissed in this popup.
  const [dismissed, setDismissed] = React.useState(false);
  const suggested = !value && suggestion ? suggestion : null;
  const showSuggestion = suggested && !dismissed;
  const shownValue: IconValue | null | undefined = suggested
    ? { kind: "icon", name: suggested.icon }
    : value;
  const namespace = preferenceKey ?? "vegastack:icon-picker";
  const [recents, setRecents] = React.useState<string[]>([]);
  const [preferredHue, setPreferredHue] = React.useState<AvatarHue | null>(
    null,
  );
  // A stored emoji with no hue of its own takes its mapped hue, everywhere the picker shows it.
  const effectiveHue =
    suggested && !dismissed && hue == null
      ? suggested.hue
      : value?.kind === "emoji" && hue == null
        ? (mark?.hue ?? null)
        : hue !== undefined
          ? hue
          : preferredHue;
  React.useEffect(() => {
    if (!isOpen) return;
    setDismissed(false);
    const stored = readPickerPreference(`${namespace}:hue`);
    setPreferredHue(
      typeof stored === "string" &&
        ICON_HUES.some((colour) => colour.name === stored)
        ? (stored as AvatarHue)
        : null,
    );
  }, [isOpen, namespace]);
  React.useEffect(() => {
    if (!isOpen) return;
    if (!catalogue) {
      let live = true;
      void import("@/lib/icon-data").then((data) => {
        if (live) setCatalogue(data);
      });
      return () => {
        live = false;
      };
    }
  }, [isOpen, catalogue]);
  React.useEffect(() => {
    if (isOpen && showRecents)
      setRecents(readPickerRecents(`${namespace}:icon-recents`));
  }, [isOpen, showRecents, namespace]);
  const entries = React.useMemo(
    () =>
      catalogue?.ICON_CATALOGUE.map((entry) => ({
        key: entry.name,
        label: entry.label,
        category: entry.category,
        keywords: [entry.name, ...entry.tags, ...entry.aliases],
        glyph: (
          <PlaceIcon
            kind={"space"}
            variant="glyph"
            size="2xs"
            icon={{ kind: "icon", name: entry.name }}
            hue={effectiveHue}
          />
        ),
      })),
    [catalogue, effectiveHue],
  );
  const select = (key: string) => {
    if (!catalogue?.isIconName(key)) return;
    if (hue === undefined) onHueChange?.(effectiveHue);
    onValueChange({ kind: "icon", name: key });
    if (showRecents)
      setRecents(rememberPickerRecent(`${namespace}:icon-recents`, key));
    if (closeOnSelect) setOpen(false);
  };
  const chooseHue = (next: AvatarHue | null) => {
    setPreferredHue(next);
    writePickerPreference(`${namespace}:hue`, next);
    onHueChange?.(next);
  };
  const hueOptions: readonly { name: AvatarHue | null; label: string }[] = [
    { name: null, label: "No colour" },
    ...ICON_HUES.map((colour) => ({
      name: colour.name as AvatarHue,
      label: colour.label,
    })),
  ];
  const checkedHueIndex = Math.max(
    0,
    hueOptions.findIndex((option) => option.name === (effectiveHue ?? null)),
  );
  const swatchRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  // APG radio group: the checked swatch is the one tab stop, and arrows move AND select, wrapping.
  const onSwatchKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step =
      event.key === "ArrowDown" ||
      event.key === (rtl ? "ArrowLeft" : "ArrowRight")
        ? 1
        : event.key === "ArrowUp" ||
            event.key === (rtl ? "ArrowRight" : "ArrowLeft")
          ? -1
          : 0;
    const count = hueOptions.length;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : step
            ? (checkedHueIndex + step + count) % count
            : -1;
    if (next < 0) return;
    event.preventDefault();
    chooseHue(hueOptions[next]!.name);
    swatchRefs.current[next]?.focus();
  };
  const swatches = (
    <div
      role="radiogroup"
      aria-label="Colour"
      data-slot="identity-mark-picker-colours"
      onKeyDown={onSwatchKeyDown}
      // One row, always: at the default width every swatch fits; the compact size scrolls.
      className="relative flex min-w-0 flex-nowrap items-center overflow-x-auto"
    >
      {hueOptions.map((option, index) => {
        const checked = option.name === (effectiveHue ?? null);
        const swatch = ICON_HUES.find((colour) => colour.name === option.name);
        return (
          <Button
            key={option.name ?? "default"}
            type="button"
            variant="ghost"
            size="icon-xs"
            role="radio"
            aria-checked={checked}
            aria-label={option.label}
            title={option.label}
            tabIndex={index === checkedHueIndex ? 0 : -1}
            // The selected picker cell's own cue — the button's 1px border in `ink` — not a ring.
            className="shrink-0 rounded-capsule aria-checked:border-ink"
            ref={(node) => {
              swatchRefs.current[index] = node;
            }}
            onClick={() => chooseHue(option.name)}
          >
            {swatch ? (
              <span
                data-slot="identity-mark-picker-swatch"
                data-checked={checked || undefined}
                className="size-3.5 rounded-full border border-border bg-clip-padding"
                // Preset token colour — the colour picker's sanctioned inline-style exception.
                style={{ backgroundColor: swatch.color }}
              />
            ) : (
              <Ban
                aria-hidden
                data-checked={checked || undefined}
                className="size-3.5 rounded-full text-muted-foreground data-checked:text-foreground"
              />
            )}
          </Button>
        );
      })}
    </div>
  );
  const categoryIcons = React.useMemo(
    () =>
      catalogue
        ? Object.fromEntries(
            catalogue.ICON_CATEGORIES.map((category) => {
              const entry = catalogue.ICON_CATALOGUE.find(
                (item) => item.category === category,
              )!;
              return [
                category,
                <PlaceIcon
                  key={category}
                  kind={"space"}
                  variant="glyph"
                  size="2xs"
                  className="text-muted-foreground"
                  icon={{ kind: "icon", name: entry.name }}
                />,
              ];
            }),
          )
        : undefined,
    [catalogue],
  );
  const content = (
    <PickerPanel
      key={String(isOpen)}
      entries={entries}
      categoryIcons={categoryIcons}
      value={mark?.icon}
      onSelect={select}
      recents={showRecents ? recents : []}
      size={size}
      searchPlaceholder="Search icons…"
      emptyText="No icons found"
      resultLabel="icon"
    />
  );
  const popupRef = React.useRef<HTMLDivElement>(null);
  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={ref}
        disabled={disabled}
        render={
          trigger ?? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={
                suggested ? `${triggerLabel} (one is suggested)` : triggerLabel
              }
            >
              <IdentityMark
                kind={kind}
                icon={shownValue}
                hue={suggested ? suggested.hue : hue}
                size="xs"
                data-suggested={suggested ? "" : undefined}
              />
            </Button>
          )
        }
      />
      <PopoverContent
        data-slot="identity-mark-picker"
        data-size={size}
        sideOffset={FLOATING.sideOffsetAttached}
        ref={popupRef}
        // Search first, so typing filters at once. Touch focuses the popup itself (`true` would pick
        // the first tabbable — the search — and summon the keyboard).
        // A suggestion's Accept first (one Enter keeps it), else the search.
        initialFocus={(type) =>
          type === "touch"
            ? popupRef.current
            : (popupRef.current?.querySelector<HTMLElement>(
                showSuggestion
                  ? '[data-slot="identity-mark-picker-accept"]'
                  : '[data-slot="picker-panel"] input[type="search"]',
              ) ?? true)
        }
        // A portal still bubbles React events to the trigger's ancestors: an `InputGroupAddon`
        // around the trigger would take this click and focus its input. Clicks stay in the popup.
        onClick={(event) => event.stopPropagation()}
        className={cn(
          // One width, sized to the grid: 8 × 32px cells + 7 × 6px gaps + 16px padding
          // + the 2px frame (compact: 7 × 28px + 6 × 6px + 18px). The footer's swatch row fits inside.
          "max-w-[calc(100vw-var(--spacing)*8)] max-h-(--available-height) overflow-hidden gap-0 p-0",
          size === "sm" ? "w-62.5" : "w-79",
          className,
        )}
      >
        <div
          data-slot="identity-mark-picker-preview"
          data-suggested={showSuggestion ? "" : undefined}
          className="flex shrink-0 items-center gap-3 px-3 pt-3 pb-1"
        >
          <IdentityMark
            kind={kind}
            icon={showSuggestion ? shownValue : value}
            hue={effectiveHue}
            size="lg"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">
              {name || "Preview"}
            </span>
            {showSuggestion ? (
              <span
                data-slot="identity-mark-picker-suggested"
                className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground"
              >
                {suggested.source === "ai" ? (
                  <Sparkles aria-hidden className="size-3 shrink-0" />
                ) : null}
                <span className="truncate">
                  {suggested.source === "ai"
                    ? "Suggested"
                    : "Suggested from the name"}
                </span>
              </span>
            ) : null}
          </div>
          <span aria-hidden className="flex shrink-0 items-center gap-2">
            {PREVIEW_SIZES.map((step) => (
              <IdentityMark
                key={step}
                kind={kind}
                icon={showSuggestion ? shownValue : value}
                hue={effectiveHue}
                size={step}
              />
            ))}
          </span>
        </div>
        {showSuggestion ? (
          <div
            data-slot="identity-mark-picker-suggestion-actions"
            className="flex shrink-0 items-center justify-end gap-1 px-3 pt-1 pb-2"
          >
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                setDismissed(true);
                popupRef.current
                  ?.querySelector<HTMLElement>(
                    '[data-slot="picker-panel"] input[type="search"]',
                  )
                  ?.focus();
              }}
            >
              Pick another
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              data-slot="identity-mark-picker-accept"
              onClick={() => {
                onHueChange?.(suggested.hue);
                onValueChange({ kind: "icon", name: suggested.icon });
                if (closeOnSelect) setOpen(false);
              }}
            >
              Accept
            </Button>
          </div>
        ) : null}
        {content}
        {
          <div
            data-slot="identity-mark-picker-footer"
            className="flex shrink-0 flex-nowrap items-center gap-1 border-t border-border bg-popover p-1.5"
          >
            {swatches}
            {onRemove ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Remove icon"
                      className="ms-auto shrink-0"
                      onClick={() => {
                        onRemove();
                        setOpen(false);
                      }}
                    />
                  }
                >
                  <Trash2 aria-hidden />
                </TooltipTrigger>
                <TooltipContent>Remove</TooltipContent>
              </Tooltip>
            ) : null}
          </div>
        }
      </PopoverContent>
    </Popover>
  );
}
