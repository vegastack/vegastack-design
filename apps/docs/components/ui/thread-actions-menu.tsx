// @vegastack thread-actions-menu@0.205.10 sha256-I+cdT42o/aHemexYPD7W/YehRX1aAZL6KiI4MLuNoLY=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  CircleCheck,
  Clock3,
  Download,
  Ellipsis,
  ExternalLink,
  FilePlus2,
  LogOut,
  MailOpen,
  Pencil,
  RotateCcw,
  Share2,
  Square,
  Star,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ---
`ThreadActionsMenu` is a thread page's one ⋯ (web and phone, the same order): Rename · Add to
favourites · Notify me when done · Share · ― · Export thread · Save to… · Thread details · the host's
own rows · Mark as unread · ― · Stop · Resolve (Reopen on a resolved thread) · ― · Delete, or Leave
on a thread shared with you. A temporary thread is in no list and never saved, so
it has no Rename, favourites, Share, Export thread or Save to…. An item shows only when its callback
is given, so a host that may not offer an action leaves its callback out. Delete has no confirm: the
host deletes and shows a 10 s Undo toast ("Thread deleted"). There are no Mute items (decision 82).
--- */

/** Props accepted by `ThreadActionsMenu`. */
export interface ThreadActionsMenuProps {
  /** The thread was shared with you: the last item is Leave, not Delete. @default false */
  shared?: boolean;
  /**
   * A temporary thread: no Rename, Add to favourites, Share, Export thread or Save to….
   * @default false
   */
  temporary?: boolean;
  /** The thread is a favourite: the item reads "Remove from favourites". @default false */
  favourite?: boolean;
  /** How many people it is shared with; Share reads "Shared with {n} people". @default undefined */
  sharedWith?: number;
  /** Notify me when done is on (checked). @default false */
  notify?: boolean;
  /** Rename. @default undefined */
  onRename?: () => void;
  /** Add to (or remove from) favourites, with the next value. @default undefined */
  onFavouriteChange?: (next: boolean) => void;
  /** Turn Notify me when done on or off, with the next value. @default undefined */
  onNotifyChange?: (next: boolean) => void;
  /** Share. @default undefined */
  onShare?: () => void;
  /** Export thread. @default undefined */
  onExport?: () => void;
  /** Save to…: keep the thread on a page or in a space. @default undefined */
  onSaveTo?: () => void;
  /** Thread details. @default undefined */
  onDetails?: () => void;
  /**
   * The host's own rows after Thread details ("View run", as `DropdownMenuItem`s). Keep it to what
   * only that host has; everything else has its place in the order.
   * @default undefined
   */
  extra?: React.ReactNode;
  /** Mark as unread. @default undefined */
  onMarkUnread?: () => void;
  /** Stop the agent: pass it only while the agent works. @default undefined */
  onStop?: () => void;
  /** The thread is resolved: the item reads "Reopen". @default false */
  resolved?: boolean;
  /**
   * Resolve (or reopen) the thread, with the next value. Leave it out while the agent works.
   * @default undefined
   */
  onResolvedChange?: (next: boolean) => void;
  /**
   * Delete, or Leave when `shared`. No confirm: the host deletes and shows the 10 s Undo toast
   * ("Thread deleted").
   * @default undefined
   */
  onDelete?: () => void;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Called when the menu opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /**
   * The element that opens the menu.
   * @default a ghost `icon-sm` ⋯ named "Thread actions"
   */
  trigger?: React.ReactElement;
  /** Extra classes on the popup. @default undefined */
  className?: string;
}

/** One menu entry, or the line between two groups. */
type Entry = React.ReactElement | "separator";

/** Drops leading, trailing and doubled separators, so a hidden group leaves no stray line. */
function withSeparators(entries: readonly (Entry | null)[]) {
  const shown = entries.filter((entry): entry is Entry => entry !== null);
  const out: React.ReactNode[] = [];
  shown.forEach((entry, index) => {
    if (entry === "separator") {
      const last = out[out.length - 1];
      const rest = shown.slice(index + 1).some((next) => next !== "separator");
      if (out.length > 0 && last !== "separator" && rest) out.push(entry);
      return;
    }
    out.push(entry);
  });
  return out.map((entry, index) =>
    entry === "separator" ? (
      <DropdownMenuSeparator key={`separator-${index}`} />
    ) : (
      entry
    ),
  );
}

/**
 * The thread page's ⋯: Rename · Add to favourites · Notify me when done · Share · Export thread ·
 * Save to… · Thread details · Mark as unread · Stop · Resolve · Delete (Leave when `shared`), in that
 * order. `temporary` hides what a
 * thread that is never saved can't do; an item without its callback is not shown.
 *
 * @example
 * <ThreadActionsMenu
 *   favourite={thread.favourite}
 *   sharedWith={thread.members.length}
 *   notify={thread.notify}
 *   onRename={rename}
 *   onFavouriteChange={setFavourite}
 *   onNotifyChange={setNotify}
 *   onShare={share}
 *   onExport={exportThread}
 *   onSaveTo={saveTo}
 *   onDetails={openDetails}
 *   onMarkUnread={markUnread}
 *   onStop={working ? stop : undefined}
 *   resolved={thread.resolved}
 *   onResolvedChange={working ? undefined : setResolved}
 *   onDelete={remove}
 * />
 */
function ThreadActionsMenu({
  shared = false,
  temporary = false,
  favourite = false,
  sharedWith,
  notify = false,
  onRename,
  onFavouriteChange,
  onNotifyChange,
  onShare,
  onExport,
  onSaveTo,
  onDetails,
  extra,
  onMarkUnread,
  onStop,
  resolved = false,
  onResolvedChange,
  onDelete,
  open,
  onOpenChange,
  trigger,
  className,
}: ThreadActionsMenuProps) {
  const saved = !temporary;
  const shareLabel =
    sharedWith && sharedWith > 0
      ? `Shared with ${sharedWith} ${sharedWith === 1 ? "person" : "people"}`
      : "Share";
  const entries = withSeparators([
    saved && onRename ? (
      <DropdownMenuItem key="rename" onClick={onRename}>
        <Pencil aria-hidden="true" strokeWidth={1.5} />
        Rename
      </DropdownMenuItem>
    ) : null,
    saved && onFavouriteChange ? (
      <DropdownMenuItem
        key="favourite"
        onClick={() => onFavouriteChange(!favourite)}
      >
        <Star aria-hidden="true" strokeWidth={1.5} />
        {favourite ? "Remove from favourites" : "Add to favourites"}
      </DropdownMenuItem>
    ) : null,
    onNotifyChange ? (
      <DropdownMenuCheckboxItem
        key="notify"
        checked={notify}
        onCheckedChange={(next) => onNotifyChange(next)}
      >
        <Clock3 aria-hidden="true" strokeWidth={1.5} />
        Notify me when done
      </DropdownMenuCheckboxItem>
    ) : null,
    saved && onShare ? (
      <DropdownMenuItem key="share" onClick={onShare}>
        <Share2 aria-hidden="true" strokeWidth={1.5} />
        {shareLabel}
      </DropdownMenuItem>
    ) : null,
    "separator",
    saved && onExport ? (
      <DropdownMenuItem key="export" onClick={onExport}>
        <Download aria-hidden="true" strokeWidth={1.5} />
        Export thread
      </DropdownMenuItem>
    ) : null,
    saved && onSaveTo ? (
      <DropdownMenuItem key="save-to" onClick={onSaveTo}>
        <FilePlus2 aria-hidden="true" strokeWidth={1.5} />
        Save to…
      </DropdownMenuItem>
    ) : null,
    onDetails ? (
      <DropdownMenuItem key="details" onClick={onDetails}>
        <ExternalLink aria-hidden="true" strokeWidth={1.5} />
        Thread details
      </DropdownMenuItem>
    ) : null,
    extra ? <React.Fragment key="extra">{extra}</React.Fragment> : null,
    onMarkUnread ? (
      <DropdownMenuItem key="unread" onClick={onMarkUnread}>
        <MailOpen aria-hidden="true" strokeWidth={1.5} />
        Mark as unread
      </DropdownMenuItem>
    ) : null,
    "separator",
    onStop ? (
      <DropdownMenuItem key="stop" onClick={onStop}>
        <Square aria-hidden="true" strokeWidth={1.5} />
        Stop
      </DropdownMenuItem>
    ) : null,
    onResolvedChange ? (
      <DropdownMenuItem
        key="resolve"
        onClick={() => onResolvedChange(!resolved)}
      >
        {resolved ? (
          <RotateCcw aria-hidden="true" strokeWidth={1.5} />
        ) : (
          <CircleCheck aria-hidden="true" strokeWidth={1.5} />
        )}
        {resolved ? "Reopen" : "Resolve"}
      </DropdownMenuItem>
    ) : null,
    "separator",
    onDelete ? (
      <DropdownMenuItem key="delete" variant="destructive" onClick={onDelete}>
        {shared ? (
          <LogOut aria-hidden="true" strokeWidth={1.5} />
        ) : (
          <Trash2 aria-hidden="true" strokeWidth={1.5} />
        )}
        {shared ? "Leave" : "Delete"}
      </DropdownMenuItem>
    ) : null,
  ]);
  if (entries.length === 0) return null;
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        data-slot="thread-actions-menu-trigger"
        render={
          trigger ?? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Thread actions"
            />
          )
        }
      >
        {trigger ? undefined : (
          <Ellipsis aria-hidden="true" strokeWidth={1.5} />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        data-slot="thread-actions-menu"
        align="end"
        className={cn("w-60", className)}
      >
        {entries}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { ThreadActionsMenu };
