// @vegastack composer-chip@0.176.0 sha256-iAfLRl9svw8AcLRREON8WUZqbGtWCW3QzkfqmzaChRY=

"use client";

import * as React from "react";
import { ChevronDown, ClipboardPaste, X } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * ComposerChip — a small round chip for the chat composer: Plan after the agent in its actions row
 * while it is on, or another mode or choice the composer shows. Three forms from one look:
 *
 * - a toggle (pass `pressed` or `defaultPressed`): a mode such as Plan. Off it is a quiet outline,
 *   on it fills with the primary tint and says so with `aria-pressed`;
 * - a menu trigger (`menu`): a picker such as the model, "Haiku 5.5 ▾". It spreads every prop onto
 *   its button, so a menu's trigger can render it (`render={<ComposerChip menu … />}`);
 * - read-only (`readOnly`): the same words with no control, when the reader may not change them.
 *
 * And one look of its own, `pasted`: a long paste the composer keeps as an attachment instead of
 * filling the box — "Pasted · 289 lines" in the attachments row, the size of a file chip. A click
 * previews it (`onClick`), × takes it off (`onRemove`).
 * ----------------------------------------------------------------------------------------------*/

const CHIP =
  "h-6 min-w-0 gap-1 border border-input bg-transparent px-2 text-xs font-normal text-muted-foreground hover:text-foreground [&_svg:not([class*='size-'])]:size-3.5";

/** Props accepted by `ComposerChip`. */
export interface ComposerChipProps extends Omit<
  React.ComponentPropsWithRef<"button">,
  "children" | "onChange"
> {
  /**
   * The chip's words: "Plan", "Haiku 5.5". With `pasted`, they replace "Pasted · 289 lines". The
   * chip never shows the pasted text itself; a host preview of it goes through `MarkdownView` or
   * `useShownText` (Text Edit › Restricted mentions, rule (f)). Required for every look but
   * `pasted`. @default undefined
   */
  children?: React.ReactNode;
  /** Leads the words. @default undefined */
  icon?: React.ReactNode;
  /** Makes the chip a toggle, controlled: on or off. @default undefined */
  pressed?: boolean;
  /** Makes the chip a toggle, uncontrolled: its first state. @default undefined */
  defaultPressed?: boolean;
  /** Called when the toggle flips. @default undefined */
  onPressedChange?: (pressed: boolean) => void;
  /** A menu trigger: a chevron follows the words. @default false */
  menu?: boolean;
  /** Shown, not changeable: no control, the words only. @default false */
  readOnly?: boolean;
  /** Explains the chip on hover and focus: "Plan first: it reads and proposes, and changes nothing until you accept". @default undefined */
  tooltip?: React.ReactNode;
  /**
   * The pasted look: a long paste kept as an attachment, sized by its lines ("Pasted · 289 lines")
   * or, for one long line, its characters ("Pasted · 6,166 characters"). `onClick` previews it.
   * @default undefined
   */
  pasted?: { lines: number } | { characters: number };
  /** Takes the pasted text off: the × after the words (the pasted look). @default undefined */
  onRemove?: () => void;
  /** The ×'s name. @default "Remove pasted text" */
  removeLabel?: string;
}

/** "289 lines", "1 line", "6,166 characters": the size a pasted chip shows. */
export function pastedSize(pasted: NonNullable<ComposerChipProps["pasted"]>) {
  const [count, one, many] =
    "lines" in pasted
      ? [pasted.lines, "line", "lines"]
      : [pasted.characters, "character", "characters"];
  // A fixed locale, so the server's and the browser's digits agree.
  return `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;
}

/**
 * `ComposerChip` — a mode or a choice in the composer: Plan while it is on (after `ChatComposerAgent`), a
 * picker's trigger, or a choice shown read-only.
 *
 * @example
 * <ComposerChip icon={<ListChecks />} pressed={plan} onPressedChange={setPlan} tooltip="Plan first">Plan</ComposerChip>
 * <DropdownMenuTrigger render={<ComposerChip menu aria-label="Model: Haiku 5.5">Haiku 5.5</ComposerChip>} />
 * <ComposerChip readOnly>Sonnet 5.5</ComposerChip>
 */
export function ComposerChip({
  children,
  icon,
  pressed,
  defaultPressed,
  onPressedChange,
  menu = false,
  readOnly = false,
  tooltip,
  pasted,
  onRemove,
  removeLabel = "Remove pasted text",
  className,
  ref,
  ...props
}: ComposerChipProps) {
  if (pasted) {
    // C31: the one glyph box, sized by the 12px words.
    const pastedWords = (
      <>
        <span
          aria-hidden
          data-slot="composer-chip-glyph"
          className="glyph-box text-muted-foreground"
        >
          {icon ?? <ClipboardPaste />}
        </span>
        <span className="min-w-0 truncate">
          {children ?? (
            <>
              <span className="text-foreground">Pasted</span>
              <span className="text-muted-foreground tabular-nums">
                {" · "}
                {pastedSize(pasted)}
              </span>
            </>
          )}
        </span>
      </>
    );
    return (
      <span
        data-slot="composer-chip"
        data-kind="pasted"
        data-readonly={readOnly ? "" : undefined}
        className={cn(
          "inline-flex h-8 max-w-64 min-w-0 shrink-0 items-center rounded-capsule border border-chat-hairline bg-chat-card text-xs",
          // Read-only: the same words with no control (no preview, no ×).
          readOnly && "gap-1.5 ps-2.5 pe-3",
          className,
        )}
      >
        {readOnly ? (
          pastedWords
        ) : (
          <>
            <Button
              ref={ref}
              variant="ghost"
              size="xs"
              data-slot="composer-chip-preview"
              className={cn(
                "h-full min-w-0 justify-start gap-1.5 rounded-capsule border-0 ps-2.5 text-xs font-normal",
                onRemove ? "pe-1" : "pe-3",
              )}
              {...props}
            >
              {pastedWords}
            </Button>
            {onRemove ? (
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label={removeLabel}
                data-slot="composer-chip-remove"
                disabled={props.disabled}
                onClick={onRemove}
                className="me-1 size-6 rounded-capsule text-muted-foreground hover:text-foreground [&_svg:not([class*='size-'])]:size-3"
              >
                <X aria-hidden />
              </Button>
            ) : null}
          </>
        )}
      </span>
    );
  }

  const words = (
    <>
      {icon ? (
        // The one glyph box (`glyph-box`): its size steps with the text, an icon fills it.
        <span aria-hidden data-slot="composer-chip-glyph" className="glyph-box">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 truncate">{children}</span>
      {menu && !readOnly ? <ChevronDown aria-hidden /> : null}
    </>
  );

  if (readOnly) {
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        data-slot="composer-chip"
        data-read-only=""
        id={props.id}
        aria-label={props["aria-label"]}
        title={typeof tooltip === "string" ? tooltip : undefined}
        className={cn(
          "inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-capsule bg-muted px-2 text-xs text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5",
          className,
        )}
      >
        {words}
      </span>
    );
  }

  const toggle =
    pressed !== undefined ||
    defaultPressed !== undefined ||
    onPressedChange !== undefined;

  const control = toggle ? (
    <Toggle
      ref={ref}
      data-slot="composer-chip"
      data-kind="toggle"
      pressed={pressed}
      defaultPressed={defaultPressed}
      onPressedChange={(next) => onPressedChange?.(next)}
      className={cn(
        CHIP,
        "aria-pressed:border-ink/30 aria-pressed:bg-ink/10 aria-pressed:text-ink aria-pressed:**:[svg]:text-ink",
        className,
      )}
      {...(props as React.ComponentProps<typeof Toggle>)}
    >
      {words}
    </Toggle>
  ) : (
    <Button
      ref={ref}
      variant="ghost"
      size="xs"
      data-slot="composer-chip"
      data-kind={menu ? "menu" : "button"}
      className={cn(CHIP, "max-w-full", className)}
      {...props}
    >
      {words}
    </Button>
  );

  if (!tooltip) return control;
  return (
    <Tooltip>
      <TooltipTrigger render={control} />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}
