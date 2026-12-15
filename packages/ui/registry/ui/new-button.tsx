// @vegastack new-button@0.166.1 sha256-qJvFd/Tc/LZ6ndlFI5pg0Ip/Y73f0D8Q4qL/CXVkz+8=

"use client";

import * as React from "react";
import { ChevronDown, Plus } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppLink } from "@/components/ui/link-provider";

/* ---
`NewButton` is a page's one way to create (UI ground rules P1a, P2, C2; API-50): a filled button that
always reads "New {thing}" — never a bare "+", never "Add" or "Create". It is the `ListToolbar`'s
`primary`, so it sits rightmost in the toolbar row.

A page that creates one kind gets one button. A page that creates more than one kind passes `kinds`:
with an `onClick` (or `href`) for the main kind it becomes a split button — "New page" does the main
thing, ▾ lists every kind — and without one it is a single "New ▾" menu (the Library's page, table,
folder, skill and upload). `compact` is the phone's pill: the same label at 28px, and a split folds
into the one menu so the pill stays one target.
--- */

/** One kind of thing the page can create, in the menu. */
export interface NewButtonKind {
  /** Stable id. */
  value: string;
  /** The menu row's text — the kind, in sentence case ("Page", "Upload files"). */
  label: string;
  /**
   * A 16px icon for the kind.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * One muted line under the label, when the kind needs explaining.
   * @default undefined
   */
  description?: string;
  /**
   * Creates it. Give this or `href`.
   * @default undefined
   */
  onSelect?: () => void;
  /**
   * Opens the page that creates it (rendered through `linkRender`).
   * @default undefined
   */
  href?: string;
  /**
   * The kind's shortcut, shown flush right ("⌘N").
   * @default undefined
   */
  shortcut?: string;
  /**
   * The kind can't be created here.
   * @default false
   */
  disabled?: boolean;
}

/** Props accepted by `NewButton`. */
export interface NewButtonProps {
  /**
   * The thing it creates, lowercase ("task", "page") — the label reads "New {thing}". Omit it for a
   * mixed menu, which reads "New".
   * @default undefined
   */
  thing?: string;
  /**
   * Replaces the built label ("New page in Sales") — still a verb and a noun.
   * @default `New ${thing}`
   */
  label?: string;
  /**
   * Creates the main kind.
   * @default undefined
   */
  onClick?: () => void;
  /**
   * Opens the page that creates the main kind.
   * @default undefined
   */
  href?: string;
  /**
   * The element a link renders as — your router's `Link`.
   * @default the provider's link, else <a />
   */
  linkRender?: React.ReactElement;
  /**
   * Every kind the page creates. Two or more make a menu: split beside the main button when
   * `onClick`/`href` is given, else one "New ▾" menu.
   * @default undefined
   */
  kinds?: readonly NewButtonKind[];
  /**
   * The phone's pill: 28px, fully round; a split becomes the one menu.
   * @default false
   */
  compact?: boolean;
  /**
   * Can't create now.
   * @default false
   */
  disabled?: boolean;
  /**
   * Creating: a spinner in place, the label kept for its width and name.
   * @default false
   */
  loading?: boolean;
  /**
   * The ▾ half's accessible name in a split button.
   * @default "More to create"
   */
  menuLabel?: string;
  /**
   * Extra classes on the root.
   * @default undefined
   */
  className?: string;
  /**
   * Ref to the main button (or the menu trigger).
   * @default undefined
   */
  ref?: React.Ref<HTMLButtonElement>;
}

function KindItem({
  kind,
  linkRender,
}: {
  kind: NewButtonKind;
  linkRender?: React.ReactElement;
}) {
  const link = kind.href
    ? React.cloneElement(
        (linkRender ?? <AppLink />) as React.ReactElement<{ href?: string }>,
        { href: kind.href },
      )
    : undefined;
  return (
    <DropdownMenuItem
      data-slot="new-button-kind"
      disabled={kind.disabled}
      onClick={kind.onSelect}
      render={link}
      className={kind.description ? "items-start" : undefined}
    >
      {kind.icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{kind.label}</span>
        {kind.description ? (
          <span className="text-xs text-muted-foreground">
            {kind.description}
          </span>
        ) : null}
      </span>
      {kind.shortcut ? (
        <DropdownMenuShortcut>{kind.shortcut}</DropdownMenuShortcut>
      ) : null}
    </DropdownMenuItem>
  );
}

/**
 * `NewButton` — "New {thing}", the page's one create button; a split button (or one "New ▾" menu)
 * only when the page creates more than one kind; a compact pill on phones.
 *
 * @example
 * <NewButton thing="task" onClick={createTask} />
 *
 * @example
 * // The Library: a mixed menu
 * <NewButton
 *   kinds={[
 *     { value: "page", label: "Page", icon: <FileText />, onSelect: newPage },
 *     { value: "table", label: "Table", icon: <Table2 />, onSelect: newTable },
 *     { value: "upload", label: "Upload files", icon: <Upload />, onSelect: upload },
 *   ]}
 * />
 */
export function NewButton({
  thing,
  label,
  onClick,
  href,
  linkRender,
  kinds,
  compact = false,
  disabled = false,
  loading = false,
  menuLabel = "More to create",
  className,
  ref,
}: NewButtonProps) {
  const text = label ?? (thing ? `New ${thing}` : "New");
  const size = compact ? "sm" : "default";
  const shape = compact ? "pill" : "rect";
  const menu = kinds != null && kinds.length > 1;
  const hasMain = onClick != null || href != null;

  const content = (
    <>
      <Plus aria-hidden data-icon="inline-start" />
      {text}
    </>
  );

  const items = menu ? (
    <DropdownMenuContent align="end" className="min-w-48">
      {kinds.map((kind) => (
        <KindItem key={kind.value} kind={kind} linkRender={linkRender} />
      ))}
    </DropdownMenuContent>
  ) : null;

  // One "New ▾" menu: a mixed page, or a split folded into the phone's pill.
  if (menu && (!hasMain || compact))
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              ref={ref}
              size={size}
              shape={shape}
              disabled={disabled}
              loading={loading}
              data-slot="new-button"
              data-kind="menu"
              className={className}
            />
          }
        >
          {content}
          <ChevronDown aria-hidden data-icon="inline-end" />
        </DropdownMenuTrigger>
        {items}
      </DropdownMenu>
    );

  const linkElement =
    href != null
      ? React.cloneElement(
          (linkRender ?? <AppLink />) as React.ReactElement<{ href?: string }>,
          { href },
        )
      : undefined;
  const main = (
    <Button
      ref={ref}
      size={size}
      shape={shape}
      disabled={disabled}
      loading={loading}
      onClick={onClick}
      render={linkElement}
      nativeButton={linkElement == null}
      data-slot={menu ? "new-button-main" : "new-button"}
      data-kind={menu ? undefined : "single"}
      className={menu ? undefined : className}
    >
      {content}
    </Button>
  );
  if (!menu) return main;

  return (
    <ButtonGroup
      data-slot="new-button"
      data-kind="split"
      className={cn("gap-px", className)}
    >
      {main}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              size="icon"
              disabled={disabled}
              aria-label={menuLabel}
              className="w-7"
              data-slot="new-button-menu"
            />
          }
        >
          <ChevronDown aria-hidden />
        </DropdownMenuTrigger>
        {items}
      </DropdownMenu>
    </ButtonGroup>
  );
}
