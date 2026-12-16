// @vegastack record-menu@0.174.0 sha256-2Bb95JmbHtsj7XLGKP41PqLaBdbAy91GDUTHtkFz4vo=

"use client";

import * as React from "react";
import { Ellipsis } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  ConfirmDialog,
  type ConfirmOptions,
} from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppLink, useOpenLink } from "@/components/ui/link-provider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
`RecordMenu` is the ⋯ on a row or a record (API-50, UI ground rules P3): one builder, so every row's
actions open, read and confirm the same way. Hand it the actions; it draws the trigger and the menu.

The ⋯ rule is built in: no actions renders nothing, one action renders that action as its own icon
button (with its name in a tooltip), and only two or more open a ⋯ menu. Groups are split by
`"separator"`; a destructive action is last, in the destructive ink, and asks first through
`ConfirmDialog` ("Delete Q3 plan?" · its consequence · Delete) — the menu closes, the dialog opens,
and the action runs only on the confirm. On a fine pointer the trigger stays out of sight until the
row is hovered or holds focus (the row carries `group/record-row`, or is an `Item` or a table row);
on touch it is always visible.
--- */

/** One action in a `RecordMenu`. */
export interface RecordMenuItem {
  /** Stable id. */
  id: string;
  /** The action, a verb first ("Rename", "Copy link", "Move to Trash"). */
  label: string;
  /**
   * A 16px icon. Needed when it could be the menu's only item (it becomes the icon button).
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Runs the action. Give this or `href`.
   * @default undefined
   */
  onSelect?: () => void | Promise<unknown>;
  /**
   * Opens a page instead (rendered through `linkRender`). An item that confirms (destructive, or
   * with `confirm`) is a button instead of a link: it opens the page only after the yes, once
   * `onSelect` (if any) has succeeded.
   * @default undefined
   */
  href?: string;
  /**
   * The action removes or destroys: the destructive ink and, unless `confirm` is `false`, a
   * `ConfirmDialog` first.
   * @default false
   */
  destructive?: boolean;
  /**
   * The confirmation's words ("It moves to Trash for 30 days."), or `false` to skip it. A
   * destructive item asks by default with its own label as the verb.
   * @default destructive ? {} : false
   */
  confirm?: Partial<Omit<ConfirmOptions, "onConfirm">> | false;
  /**
   * The shortcut, flush right ("⌘⌫").
   * @default undefined
   */
  shortcut?: string;
  /**
   * Shown, but can't run now.
   * @default false
   */
  disabled?: boolean;
}

/** Props accepted by `RecordMenu`. */
export interface RecordMenuProps {
  /** The actions, in order; `"separator"` splits groups. */
  items: readonly (RecordMenuItem | "separator")[];
  /**
   * The record's name, for the trigger's name and the confirmation's title ("Delete Q3 plan?").
   * @default undefined
   */
  name?: string;
  /**
   * The ⋯ trigger's accessible name.
   * @default name ? `${name} actions` : "More actions"
   */
  label?: string;
  /**
   * `hover` hides the trigger on a fine pointer until its row is hovered or focused; `always` shows
   * it (a record's own page, a card).
   * @default "hover"
   */
  reveal?: "hover" | "always";
  /**
   * The element a link item renders as — your router's `Link`.
   * @default the provider's link, else <a />
   */
  linkRender?: React.ReactElement;
  /**
   * Which edge of the trigger the menu lines up with.
   * @default "end"
   */
  align?: "start" | "end";
  /**
   * Extra classes on the trigger.
   * @default undefined
   */
  className?: string;
}

/** Classes that keep a trigger hidden on a fine pointer until its row is hovered or focused. */
const HOVER_REVEAL =
  "pointer-fine:opacity-0 transition-opacity duration-quick ease-standard focus-visible:opacity-100 aria-expanded:opacity-100 pointer-fine:group-hover/record-row:opacity-100 pointer-fine:group-focus-within/record-row:opacity-100 pointer-fine:[[data-slot=item]:hover_&]:opacity-100 pointer-fine:[[data-slot=item]:focus-within_&]:opacity-100 pointer-fine:[tr:hover_&]:opacity-100 pointer-fine:[tr:focus-within_&]:opacity-100";

/** The item asks first: its `confirm`, else a destructive item's default ask. */
function asks(item: RecordMenuItem) {
  return (item.confirm ?? (item.destructive ? {} : false)) !== false;
}

/** The link an item renders as — none for an item that asks first, which navigates after the yes. */
function linkFor(item: RecordMenuItem, linkRender?: React.ReactElement) {
  const href = asks(item) ? undefined : item.href;
  return href
    ? React.cloneElement(
        (linkRender ?? <AppLink />) as React.ReactElement<{ href?: string }>,
        { href },
      )
    : undefined;
}

/** Remove leading, trailing and doubled separators. */
function clean(items: readonly (RecordMenuItem | "separator")[]) {
  return items.filter(
    (item, index) =>
      item !== "separator" ||
      (index > 0 &&
        index < items.length - 1 &&
        items[index - 1] !== "separator"),
  );
}

/**
 * `RecordMenu` — a row's or record's ⋯: nothing with no actions, an icon button with one, a menu
 * with two or more; destructive actions confirm through `ConfirmDialog`; hover-revealed on fine
 * pointers, always visible on touch.
 *
 * @example
 * <li className="group/record-row flex items-center">
 *   …
 *   <RecordMenu
 *     name="Q3 plan"
 *     items={[
 *       { id: "rename", label: "Rename", icon: <Pencil />, onSelect: rename },
 *       { id: "copy", label: "Copy link", icon: <Link2 />, onSelect: copyLink },
 *       "separator",
 *       { id: "delete", label: "Delete", icon: <Trash2 />, destructive: true,
 *         confirm: { description: "It moves to Trash for 30 days." }, onSelect: remove },
 *     ]}
 *   />
 * </li>
 */
export function RecordMenu({
  items,
  name,
  label,
  reveal = "hover",
  linkRender,
  align = "end",
  className,
}: RecordMenuProps) {
  const [asking, setAsking] = React.useState<RecordMenuItem | null>(null);
  // The dialog opens after the menu has closed, so the menu's own focus return lands before it;
  // when the dialog closes, focus goes back to the ⋯ (or the single button) if the row is still there.
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const actions = clean(items);
  const only = actions.filter(
    (item): item is RecordMenuItem => item !== "separator",
  );
  const triggerClass = cn(reveal === "hover" && HOVER_REVEAL, className);

  const openLink = useOpenLink();
  const run = (item: RecordMenuItem) => {
    if (asks(item)) {
      setAsking(item);
      return;
    }
    void item.onSelect?.();
  };

  const confirmation = asking ? (
    <ConfirmDialog
      open
      onOpenChange={(open) => {
        if (open) return;
        setAsking(null);
        requestAnimationFrame(() => {
          const trigger = triggerRef.current;
          if (trigger?.isConnected) trigger.focus();
        });
      }}
      verb={asking.label}
      name={name}
      destructive={asking.destructive}
      {...(asking.confirm || {})}
      onConfirm={async () => {
        await asking.onSelect?.();
        if (asking.href) openLink(asking.href);
      }}
    />
  ) : null;

  if (only.length === 0) return null;

  if (only.length === 1) {
    const item = only[0] as RecordMenuItem;
    const link = linkFor(item, linkRender);
    return (
      <>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={item.label}
                disabled={item.disabled}
                ref={triggerRef}
                data-slot="record-menu"
                data-single=""
                render={link}
                nativeButton={link == null}
                onClick={() => (link ? undefined : run(item))}
                className={cn(
                  item.destructive &&
                    "[&_svg:not([data-icon-tone])]:text-destructive",
                  triggerClass,
                )}
              />
            }
          >
            {item.icon ?? <Ellipsis aria-hidden />}
          </TooltipTrigger>
          <TooltipContent>{item.label}</TooltipContent>
        </Tooltip>
        {confirmation}
      </>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              ref={triggerRef}
              aria-label={label ?? (name ? `${name} actions` : "More actions")}
              data-slot="record-menu"
              className={triggerClass}
            />
          }
        >
          <Ellipsis aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="min-w-48">
          {actions.map((item, index) =>
            item === "separator" ? (
              <DropdownMenuSeparator key={`separator-${index}`} />
            ) : (
              <DropdownMenuItem
                key={item.id}
                data-slot="record-menu-item"
                variant={item.destructive ? "destructive" : "default"}
                disabled={item.disabled}
                render={linkFor(item, linkRender)}
                onClick={item.href && !asks(item) ? undefined : () => run(item)}
              >
                {item.icon}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.shortcut ? (
                  <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>
                ) : null}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {confirmation}
    </>
  );
}
