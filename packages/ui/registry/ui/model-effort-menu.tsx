// @vegastack model-effort-menu@0.205.10 sha256-GbvSgeMWJNPBd2/vJV7an3AwTXZ+K3F00u9zBW0WzJ4=

"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  ComposerDisabledContext,
  useComposerMenuOffset,
} from "@/lib/use-composer-menu-offset";
import { brandSource, type Brand } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/ui/logo";

/* ------------------------------------------------------------------------------------------------
 * ModelEffortMenu — the model and its effort in a composer's open row ("Sonnet 5.6 Med ▾", with the
 * provider's logo), opening one menu over the card: the models, each with its logo, a line and the
 * Default tag; More models, by provider; and the effort in one row, only the levels the chosen model
 * has. It draws what it is given: a model someone can't use is left out, not greyed.
 * ----------------------------------------------------------------------------------------------*/

/** How hard the model thinks: higher thinks longer and uses more of the limit. */
export type EffortLevel = "low" | "medium" | "high" | "max";

/** One model in the menu. */
export interface ModelOption {
  /** The model's id, passed to `onModel`. */
  id: string;
  /** Its name: "Sonnet 5.6". */
  name: string;
  /** What it is good for, under the name: "Balanced. Everyday work and writing". @default undefined */
  line?: string;
  /** Who makes it: the logo, and the heading under More models. */
  provider: Brand;
  /** The model a new chat starts on: a Default tag. @default false */
  isDefault?: boolean;
}

/** The menu's words. */
export interface ModelEffortMenuLabels {
  /** The tag on the default model. @default "Default" */
  isDefault?: string;
  /** The More models row. @default "More models" */
  moreModels?: string;
  /** Before the effort levels. @default "Effort" */
  effort?: string;
  /** Each level's name. @default Low, Med, High, Max */
  levels?: Partial<Record<EffortLevel, string>>;
  /** The trigger's accessible name. @default (model, effort) => `Model: ${model}${effort ? `, effort ${effort}` : ""}` */
  trigger?: (model: string, effort: string | undefined) => string;
}

/** Props accepted by `ModelEffortMenu`. */
export interface ModelEffortMenuProps {
  /** The models listed first. */
  models: readonly ModelOption[];
  /** The rest, under More models, grouped by provider in the order given. @default [] */
  moreModels?: readonly ModelOption[];
  /** The chat's model. */
  modelId: string;
  /** A model was picked. @default undefined */
  onModel?: (id: string) => void;
  /** The levels the chosen model has, lowest first; none, no effort row. @default [] */
  efforts?: readonly EffortLevel[];
  /** The chat's level. @default undefined */
  effort?: EffortLevel;
  /** A level was picked; the menu stays open. @default undefined */
  onEffort?: (effort: EffortLevel) => void;
  /** Under the levels while Max is chosen. @default undefined */
  maxNote?: React.ReactNode;
  /**
   * The keys work while the page has focus: ⌘⇧I (Ctrl+Shift+I) opens the menu, ⌘⇧E (Ctrl+Shift+E)
   * opens it with focus on the effort. Turn on for the one composer on screen. @default false
   */
  shortcuts?: boolean;
  /** The person can't choose here: the same words as plain text. @default false */
  readOnly?: boolean;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Called when the menu opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The menu's words. @default undefined */
  labels?: ModelEffortMenuLabels;
  /** Extra classes on the trigger. @default undefined */
  className?: string;
}

const LEVELS: Record<EffortLevel, string> = {
  low: "Low",
  medium: "Med",
  high: "High",
  max: "Max",
};

const TRIGGER =
  "h-9 min-w-0 shrink gap-1.5 px-2.5 text-small font-normal text-muted-foreground";

/** The provider's own name: "Anthropic". */
const providerName = (provider: Brand) => brandSource(provider, 16).name;

/** Is this a Mac (⌘) or everything else (Ctrl)? */
const isMac = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * `ModelEffortMenu` — the model and effort in the composer's open row, after +, opening one menu:
 * the models with their provider's logo, More models by provider, and the effort in one row. With
 * `readOnly`, the same words without a menu. A `disabled` composer turns it off too.
 *
 * @example
 * <ComposerActionsStart>
 *   <ComposerAddButton menu={add} />
 *   <ModelEffortMenu
 *     models={[
 *       { id: "sonnet", name: "Sonnet 5.6", line: "Balanced. Everyday work and writing", provider: "anthropic", isDefault: true },
 *       { id: "opus", name: "Opus 5.6", line: "Most capable. The hardest problems", provider: "anthropic" },
 *     ]}
 *     moreModels={[{ id: "sol", name: "GPT-6.2 Sol", line: "Balanced", provider: "openai" }]}
 *     modelId={model}
 *     onModel={setModel}
 *     efforts={["low", "medium", "high", "max"]}
 *     effort={effort}
 *     onEffort={setEffort}
 *     maxNote="Max thinks longest and uses more of your limit."
 *   />
 * </ComposerActionsStart>
 */
export function ModelEffortMenu({
  models,
  moreModels = [],
  modelId,
  onModel,
  efforts = [],
  effort: effortProp,
  onEffort,
  maxNote,
  shortcuts = false,
  readOnly = false,
  open: openProp,
  onOpenChange,
  labels,
  className,
}: ModelEffortMenuProps) {
  const [ownOpen, setOwnOpen] = React.useState(false);
  // Turned off with the composer it stands in.
  const disabled = React.useContext(ComposerDisabledContext);
  const open = !disabled && (openProp ?? ownOpen);
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const trigger = React.useRef<HTMLButtonElement>(null);
  const levels = React.useRef<HTMLDivElement>(null);
  const toEffort = React.useRef(false);
  const offset = useComposerMenuOffset(open, trigger);

  const model =
    models.find((m) => m.id === modelId) ??
    moreModels.find((m) => m.id === modelId);
  const effort =
    effortProp && efforts.includes(effortProp) ? effortProp : undefined;
  const levelName = (level: EffortLevel) =>
    labels?.levels?.[level] ?? LEVELS[level];
  const modelName = model?.name ?? modelId;
  const effortName = effort ? levelName(effort) : undefined;
  const name =
    labels?.trigger?.(modelName, effortName) ??
    `Model: ${modelName}${effortName ? `, effort ${effortName}` : ""}`;

  const words = (
    <>
      {model ? (
        <Logo
          provider={model.provider}
          name={providerName(model.provider)}
          size={16}
          aria-hidden
        />
      ) : null}
      {/* One line high and wrapping: an effort with no room for all of it goes, never "Me…". */}
      <span className="flex h-lh min-w-0 flex-wrap gap-x-1.5 overflow-hidden">
        <span
          data-slot="model-effort-menu-model"
          className="min-w-0 truncate font-medium text-foreground"
        >
          {modelName}
        </span>
        {effortName ? (
          <span
            data-slot="model-effort-menu-effort"
            className={cn(
              "shrink-0",
              effort === "max" && "font-medium text-tag-purple-text",
            )}
          >
            {effortName}
          </span>
        ) : null}
      </span>
    </>
  );

  const focusLevel = () => {
    const row = levels.current;
    (
      row?.querySelector<HTMLElement>("[data-checked]") ??
      row?.querySelector<HTMLElement>("[role=menuitemradio]")
    )?.focus();
  };

  // ⌘⇧I opens the menu; ⌘⇧E opens it with focus on the chat's level.
  const hasEffort = efforts.length > 0;
  React.useEffect(() => {
    if (!shortcuts || readOnly || disabled) return;
    const onKey = (event: KeyboardEvent) => {
      const mod = isMac() ? event.metaKey : event.ctrlKey;
      if (!mod || !event.shiftKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "i") {
        event.preventDefault();
        setOpen(!open);
      } else if (key === "e" && hasEffort) {
        event.preventDefault();
        if (open) focusLevel();
        else {
          toEffort.current = true;
          setOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts, readOnly, disabled, open, setOpen, hasEffort]);
  React.useEffect(() => {
    if (!open || !toEffort.current) return;
    toEffort.current = false;
    const frame = requestAnimationFrame(focusLevel);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  if (readOnly) {
    return (
      <span
        data-slot="model-effort-menu"
        data-readonly=""
        className={cn("inline-flex items-center", TRIGGER, className)}
      >
        {words}
      </span>
    );
  }

  const pick = (id: string) => onModel?.(id);

  return (
    <DropdownMenu density="compact" open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        ref={trigger}
        render={
          <Button
            variant="ghost"
            shape="pill"
            disabled={disabled}
            aria-label={name}
            aria-keyshortcuts={
              shortcuts
                ? isMac()
                  ? "Meta+Shift+I"
                  : "Control+Shift+I"
                : undefined
            }
            data-slot="model-effort-menu"
            className={cn(TRIGGER, className)}
          />
        }
      >
        {words}
        <ChevronDown aria-hidden className="size-3.5 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={offset.side}
        className="w-78"
      >
        <DropdownMenuRadioGroup value={modelId} onValueChange={pick}>
          {models.map((option) => (
            <ModelRow
              key={option.id}
              option={option}
              defaultTag={labels?.isDefault}
            />
          ))}
        </DropdownMenuRadioGroup>
        {moreModels.length > 0 ? (
          <MoreModels
            models={moreModels}
            modelId={modelId}
            onPick={pick}
            label={labels?.moreModels ?? "More models"}
            defaultTag={labels?.isDefault}
          />
        ) : null}
        {hasEffort ? (
          <>
            <DropdownMenuSeparator />
            <div className="flex items-center gap-3 px-2 py-1">
              <span aria-hidden className="shrink-0 text-small">
                {labels?.effort ?? "Effort"}
              </span>
              <DropdownMenuRadioGroup
                ref={levels}
                aria-label={labels?.effort ?? "Effort"}
                value={effort ?? null}
                onValueChange={(level: EffortLevel) => onEffort?.(level)}
                // The levels stand side by side, so ← and → step between them too.
                onKeyDown={(event) => {
                  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
                  if (!step) return;
                  event.preventDefault();
                  event.stopPropagation();
                  const items = [
                    ...event.currentTarget.querySelectorAll<HTMLElement>(
                      "[role=menuitemradio]",
                    ),
                  ];
                  const rtl =
                    getComputedStyle(event.currentTarget).direction === "rtl";
                  const at = items.indexOf(
                    document.activeElement as HTMLElement,
                  );
                  items[at + (rtl ? -step : step)]?.focus();
                }}
                className="ms-auto flex min-w-0 rounded-capsule bg-state-selected p-0.75"
              >
                {efforts.map((level) => (
                  <DropdownMenuRadioItem
                    key={level}
                    value={level}
                    closeOnClick={false}
                    className={cn(
                      "min-h-7 justify-center rounded-capsule ps-3 pe-3 text-small data-checked:bg-background data-checked:font-medium data-checked:shadow-xs pointer-coarse:ps-3 pointer-coarse:pe-3 dark:data-checked:bg-state-selected *:data-[slot=dropdown-menu-radio-item-indicator]:hidden",
                      level === "max"
                        ? "text-tag-purple-text focus:text-tag-purple-text"
                        : "not-data-checked:text-muted-foreground",
                    )}
                  >
                    {levelName(level)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </div>
            {maxNote && effort === "max" ? (
              <p
                data-slot="model-effort-menu-note"
                className="px-2 pt-0.5 pb-1.5 text-xs text-tag-purple-text"
              >
                {maxNote}
              </p>
            ) : null}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The width of the More models list (`w-62`) and the gap to the menu. */
const MORE_WIDTH = 248;
const MORE_GAP = 12;

/**
 * More models: a row under the first ones, its list beside the menu with their feet level. With no
 * room on either side (a phone) it stands above its row, clear of the composer.
 */
function MoreModels({
  models,
  modelId,
  onPick,
  label,
  defaultTag,
}: {
  models: readonly ModelOption[];
  modelId: string;
  onPick: (id: string) => void;
  label: string;
  defaultTag: string | undefined;
}) {
  const row = React.useRef<HTMLDivElement>(null);
  const [drop, setDrop] = React.useState(0);
  const [beside, setBeside] = React.useState(true);
  const providers = [...new Set(models.map((m) => m.provider))];
  return (
    <DropdownMenuSub
      onOpenChange={(open) => {
        const menu = row.current?.closest("[data-slot=dropdown-menu-content]");
        if (!open || !row.current || !menu) return;
        const box = menu.getBoundingClientRect();
        setDrop(
          Math.round(box.bottom - row.current.getBoundingClientRect().bottom),
        );
        const { clientWidth } = menu.ownerDocument.documentElement;
        setBeside(
          Math.max(box.left, clientWidth - box.right) >= MORE_WIDTH + MORE_GAP,
        );
      }}
    >
      {/* Under the names, past the logos. */}
      <DropdownMenuSubTrigger ref={row} className="min-h-9 ps-10.5">
        <span className="min-w-0 flex-1 truncate">{label}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        side={beside ? "inline-end" : "top"}
        align="end"
        alignOffset={beside ? -drop : 0}
        sideOffset={MORE_GAP}
        className="w-62"
      >
        <DropdownMenuRadioGroup value={modelId} onValueChange={onPick}>
          {providers.map((provider) => (
            <DropdownMenuGroup key={provider}>
              <DropdownMenuLabel>{providerName(provider)}</DropdownMenuLabel>
              {models
                .filter((option) => option.provider === provider)
                .map((option) => (
                  <ModelRow
                    key={option.id}
                    option={option}
                    defaultTag={defaultTag}
                  />
                ))}
            </DropdownMenuGroup>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

/** One model: its provider's logo, its name (and Default), its line, and ✓ when it is the chat's. */
function ModelRow({
  option,
  defaultTag = "Default",
}: {
  option: ModelOption;
  defaultTag?: string;
}) {
  return (
    <DropdownMenuRadioItem
      value={option.id}
      className="min-h-10.5 gap-2.5 *:data-[slot=dropdown-menu-radio-item-indicator]:inset-y-0"
    >
      <Logo
        provider={option.provider}
        name={providerName(option.provider)}
        size={24}
        aria-hidden
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="min-w-0 truncate">{option.name}</span>
          {option.isDefault ? (
            <span
              data-slot="model-effort-menu-default"
              className="shrink-0 rounded-chip bg-state-selected px-1.5 text-xs leading-4.5 text-muted-foreground"
            >
              {defaultTag}
            </span>
          ) : null}
        </span>
        {option.line ? (
          <span className="truncate text-xs text-muted-foreground">
            {option.line}
          </span>
        ) : null}
      </span>
    </DropdownMenuRadioItem>
  );
}
