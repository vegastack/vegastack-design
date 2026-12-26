// @vegastack data-table-parts@0.205.14 sha256-KUjUGQzBzYbZPAIhZLnBfmE8AFAvmkFpy+0OIdxG96w=

"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@vegastack/design";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { PanelActions } from "@/components/ui/panel-search";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
A row's actions as menu items (`RowAction`, `RowActionMenuItems`): the part a host that owns its
own menu needs (a page's ⋯, Board's card menu), apart from the data table, so it doesn't ship
the table. `data-table-parts.tsx` re-exports everything here.
--- */

/** One item of a row's actions menu. */
export interface RowActionItem {
  /**
   * An item (the default). `{ type: "separator" }` is the other kind of entry.
   * @default "item"
   */
  type?: "item";
  /** The item's text, and its accessible name. */
  label: string;
  /**
   * Run the action. Omit for a link action that passes `render`.
   * @default undefined
   */
  onSelect?: () => void;
  /**
   * Render the item as another element — `<a href="…" />` or a router `Link` — so the action
   * is a real link that opens in a new tab on ⌘-click.
   * @default undefined
   */
  render?: React.ReactElement;
  /**
   * Paint the item in the destructive ink (delete, archive).
   * @default false
   */
  destructive?: boolean;
  /**
   * Keep the item in the menu but unavailable. It stays reachable by arrow keys.
   * @default false
   */
  disabled?: boolean;
  /**
   * Why a disabled item is unavailable — a tooltip on the item, read as its description.
   * @default undefined
   */
  disabledReason?: string;
  /**
   * A leading icon. A row with exactly one action that has an icon shows it as an icon button
   * with a tooltip instead of a menu.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Tick the item as the current choice (the current status in "Change status ›"). A ticked item
   * still runs `onSelect`.
   * @default undefined
   */
  checked?: boolean;
  /**
   * A one-key shortcut shown at the item's end. Pressing the key while its menu is open picks it
   * (the Status menu's 1–7 and 0).
   * @default undefined
   */
  shortcut?: string;
  /**
   * Draw a separator above this item — to set a destructive action apart from the rest.
   * @default false
   */
  separatorBefore?: boolean;
  /**
   * Nested actions: the item opens a submenu ("Change status ›", "Assign ›") listing these
   * entries instead of running `onSelect`. Separators and further nesting work the same way.
   * @default undefined
   */
  items?: RowAction[];
  /**
   * Custom submenu content (a searched, paged list such as "Assign › people"): compose it from a
   * `PanelSearch` row and a `PanelList` of `DropdownMenuItem`s. Alongside it, `items` are the
   * list's static actions ("Assign to me", "Unassign") and render in a `PanelActions` footer
   * below it — give each an `icon`.
   * @default undefined
   */
  submenu?: React.ReactNode;
}

/** A divider between groups of row actions: `{ type: "separator" }`. */
export interface RowActionSeparator {
  /** Marks the entry as a separator. */
  type: "separator";
}

/**
 * One entry of a row's actions menu — an item, or `{ type: "separator" }` between groups.
 * Leading, trailing and doubled separators are dropped.
 */
export type RowAction = RowActionItem | RowActionSeparator;

/** True for a real item (not a separator). */
export function isRowActionItem(action: RowAction): action is RowActionItem {
  return action.type !== "separator";
}

/**
 * The entries as items, each marked when a separator (or `separatorBefore`) precedes it — with
 * leading, trailing and doubled separators dropped.
 */
function withSeparators(actions: RowAction[]) {
  const out: { action: RowActionItem; separated: boolean }[] = [];
  let pending = false;
  for (const action of actions) {
    if (!isRowActionItem(action)) {
      pending = true;
      continue;
    }
    out.push({
      action,
      separated: out.length > 0 && (pending || !!action.separatorBefore),
    });
    pending = false;
  }
  return out;
}

/**
 * A menu's one-key shortcuts: pressing an item's `shortcut` clicks that item (which also closes
 * the menu), ahead of the menu's typeahead.
 */
export function pickShortcut(event: React.KeyboardEvent<HTMLElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1)
    return;
  const item = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      "[data-row-action-shortcut]",
    ),
  ).find(
    (node) =>
      node.dataset.rowActionShortcut === event.key.toUpperCase() &&
      !node.hasAttribute("data-disabled"),
  );
  if (!item) return;
  event.preventDefault();
  event.stopPropagation();
  item.click();
}

/**
 * `RowActionMenuItems` — a `RowAction[]` as dropdown menu items, for a host that already owns
 * a menu (Board's card menu, SortableList's row menu) and merges its own items after them.
 * `onAction` runs before each action's `onSelect` — the host's hook to keep focus in the list
 * when the action removes the row.
 *
 * @example
 * <DropdownMenuContent>
 *   <RowActionMenuItems actions={actions} />
 *   <DropdownMenuSeparator />
 *   {moveItems}
 * </DropdownMenuContent>
 */
export function RowActionMenuItems({
  actions,
  onAction,
}: {
  actions: RowAction[];
  onAction?: () => void;
}) {
  return (
    <>
      {withSeparators(actions).map(({ action, separated }) => (
        <React.Fragment key={action.label}>
          {separated ? <DropdownMenuSeparator /> : null}
          {action.submenu ||
          (action.items && action.items.some(isRowActionItem)) ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                data-slot="row-action-submenu-trigger"
                disabled={action.disabled}
                className={cn(action.destructive && "text-destructive-text")}
              >
                {action.icon}
                {action.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                // A person list (the `submenu` slot) gets room for a name over an email.
                className={action.submenu ? "min-w-72" : "min-w-48"}
                onKeyDown={pickShortcut}
              >
                {action.submenu ? (
                  <>
                    {action.submenu}
                    {action.items?.some(isRowActionItem) ? (
                      // Beside a searched list, `items` are its static actions ("Assign to
                      // me", "Unassign"): a footer under the list, not rows above the search.
                      <PanelActions>
                        <RowActionMenuItems
                          actions={action.items}
                          onAction={onAction}
                        />
                      </PanelActions>
                    ) : null}
                  </>
                ) : (
                  <RowActionMenuItems
                    actions={action.items ?? []}
                    onAction={onAction}
                  />
                )}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : (
            <RowActionMenuItem action={action} onAction={onAction} />
          )}
        </React.Fragment>
      ))}
    </>
  );
}

/**
 * One plain row action. A disabled item's `disabledReason` is a tooltip on the item (and its
 * accessible description), never a wrapped second line inside the menu.
 */
function RowActionMenuItem({
  action,
  onAction,
}: {
  action: RowActionItem;
  onAction?: () => void;
}) {
  const reasonId = React.useId();
  const reason = action.disabled ? action.disabledReason : undefined;
  const item = (
    <DropdownMenuItem
      variant={action.destructive ? "destructive" : "default"}
      disabled={action.disabled}
      render={action.render}
      aria-describedby={reason ? reasonId : undefined}
      data-row-action-shortcut={action.shortcut?.toUpperCase()}
      onClick={
        action.disabled || !action.onSelect
          ? undefined
          : () => {
              onAction?.();
              action.onSelect?.();
            }
      }
    >
      {action.icon}
      {action.label}
      {action.checked ? <span className="sr-only">(current)</span> : null}
      {action.checked ? (
        <Check
          data-slot="row-action-check"
          aria-hidden="true"
          className={cn(!action.shortcut && "ms-auto")}
        />
      ) : null}
      {action.shortcut ? (
        <DropdownMenuShortcut>{action.shortcut}</DropdownMenuShortcut>
      ) : null}
      {reason ? (
        <span id={reasonId} hidden>
          {reason}
        </span>
      ) : null}
    </DropdownMenuItem>
  );
  if (!reason) return item;
  return (
    <Tooltip>
      <TooltipTrigger render={item} />
      <TooltipContent side="left">{reason}</TooltipContent>
    </Tooltip>
  );
}

/** The default name of a row's ⋯ trigger — shared by DataList, SortableList and Board. */
export const defaultActionsLabel = (label: string) => `Actions for ${label}`;
