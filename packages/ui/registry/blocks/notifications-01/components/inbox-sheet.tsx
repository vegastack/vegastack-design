// @vegastack notifications-01@0.176.0 sha256-MtanJvIbclqa5q5/55QHQLocdtDNm/JhnGkzeHfhiDE=

"use client";

import * as React from "react";
import { CheckCheck, CheckSquare, Package, UsersRound } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  Inbox,
  InboxFilters,
  InboxGroup,
  InboxHeaderAction,
  InboxMenuAction,
  InboxRow,
  InboxSkeleton,
  InboxUpdateGroup,
} from "@/components/ui/inbox";
import { Empty } from "@/components/ui/empty";
import { ListError } from "@/components/ui/list-error";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { groupByDay } from "@/lib/date-time";

import type { InboxNotification, InboxUpdate } from "./sample-notifications";

/** Props for {@link InboxSheet}. */
export interface InboxSheetProps {
  /** Whether the sheet is open. */
  open: boolean;
  /** Called when the sheet asks to open or close. */
  onOpenChange: (open: boolean) => void;
  /** The loaded For you and Done items, newest first. */
  notifications: InboxNotification[];
  /**
   * The Updates tab's records, newest first.
   * @default []
   */
  updates?: InboxUpdate[];
  /**
   * The first load is in flight.
   * @default false
   */
  loading?: boolean;
  /**
   * The first load failed: why, shown under "Couldn’t load your inbox." with Retry.
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * Called by Retry after a failed load.
   * @default undefined
   */
  onRetry?: () => void;
  /** Mark every item read. */
  onMarkAllRead: () => void;
  /** Flip one item between read and unread. */
  onToggleRead: (id: string) => void;
  /**
   * Opens an item or a record's updates (a peek beside the Inbox, or a route).
   * @default undefined
   */
  onOpen?: (id: string) => void;
  /**
   * Infinite scroll: loads the next page (15 rows) as the list nears its end.
   * @default undefined
   */
  onLoadMore?: () => void;
  /**
   * Older items exist; `false` ends the list on "You’re all caught up".
   * @default false
   */
  hasMore?: boolean;
  /**
   * A page is loading (three skeleton rows).
   * @default false
   */
  loadingMore?: boolean;
  /**
   * The last page failed (a ghost "Try again").
   * @default false
   */
  loadMoreError?: boolean;
  /**
   * The moment "Today" is measured from, in ms since the epoch.
   * @default now
   */
  now?: number;
}

const RECORD_ICONS = {
  task: <CheckSquare />,
  meeting: <UsersRound />,
  export: <Package />,
};

/**
 * The row menu: Mark read or unread (not on a Done row, which is never unread), then Mute this
 * type.
 */
function rowMenu(unread: boolean, onToggleRead?: () => void) {
  return (
    <>
      {onToggleRead ? (
        <DropdownMenuItem onClick={onToggleRead}>
          {unread ? "Mark read" : "Mark unread"}
        </DropdownMenuItem>
      ) : null}
      <Tooltip>
        <TooltipTrigger
          render={<DropdownMenuItem>Mute this type</DropdownMenuItem>}
        />
        <TooltipContent side="left">
          Stop notifications like this
        </TooltipContent>
      </Tooltip>
    </>
  );
}

/**
 * The Inbox: a side `Sheet` holding the `Inbox` panel — Mark all read and a ⋯ menu in the header,
 * For you · Updates · Done tabs, and rows grouped by day (Today, Yesterday, This week, Last week,
 * Earlier). For you and Done are calm `InboxRow`s (the served kind line, the title, one why line,
 * the unread dot; Mark read or unread in the row menu); Updates is one `InboxUpdateGroup` per
 * record. J / K walk the rows. The list pages 15 rows at a time as it scrolls (skeleton rows while
 * loading, "Try again" on failure) and ends on "You’re all caught up". Loading, a failed load
 * (`ListError`) and the empty tabs have their own states, and "Marked all read" is announced once.
 *
 * @example
 * <InboxSheet open={open} onOpenChange={setOpen} notifications={items} updates={updates}
 *   onMarkAllRead={markAll} onToggleRead={toggle} onOpen={openItem} />
 */
export function InboxSheet({
  open,
  onOpenChange,
  notifications,
  updates = [],
  loading = false,
  error,
  onRetry,
  onMarkAllRead,
  onToggleRead,
  onOpen,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
  loadMoreError = false,
  now,
}: InboxSheetProps) {
  const [tab, setTab] = React.useState("for-you");
  const { announce, Announcer } = useAnnouncer();

  const unread =
    notifications.filter((n) => n.unread && !n.done).length +
    updates.filter((u) => u.unread).length;
  const items = notifications.filter((n) => !!n.done === (tab === "done"));
  const empty = tab === "updates" ? updates.length === 0 : items.length === 0;

  let body: React.ReactNode;
  if (loading) {
    body = <InboxSkeleton label="Loading inbox" />;
  } else if (error != null) {
    body = (
      <ListError
        title="Couldn’t load your inbox."
        description={error}
        onRetry={() => onRetry?.()}
      />
    );
  } else if (empty) {
    body =
      tab === "done" ? (
        <Empty tier="page" art="sketch-inbox" title="Nothing done yet" />
      ) : tab === "updates" ? (
        <Empty
          tier="page"
          art="sketch-inbox"
          title="Nothing changed on what you follow."
        />
      ) : (
        <Empty
          tier="page"
          art="sketch-inbox"
          title="Nothing needs you right now."
          description="New asks land here as they come in."
        />
      );
  } else if (tab === "updates") {
    body = groupByDay(updates, (u) => u.at, { now }).map(
      ({ key, label, items: group }) => (
        <InboxGroup key={key} label={label}>
          {group.map((u) => (
            <InboxUpdateGroup
              key={u.id}
              value={u.id}
              recordName={u.recordName}
              icon={RECORD_ICONS[u.kind]}
              unread={u.unread}
              latest={{ line: u.line, at: u.at }}
              more={u.more}
            />
          ))}
        </InboxGroup>
      ),
    );
  } else {
    body = groupByDay(items, (n) => n.at, { now }).map(
      ({ key, label, items: group }) => (
        <InboxGroup key={key} label={label}>
          {group.map((n) => (
            <InboxRow
              key={n.id}
              value={n.id}
              label={n.label}
              kindLine={n.kindLine}
              title={n.title}
              why={n.why}
              at={n.at}
              dueAt={n.dueAt}
              unread={n.unread}
              avatar={n.actor ? { name: n.actor } : undefined}
              result={n.result}
              settledBy={n.settledBy}
              menu={rowMenu(
                n.unread,
                n.done ? undefined : () => onToggleRead(n.id),
              )}
            />
          ))}
        </InboxGroup>
      ),
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        size="default"
        showCloseButton={false}
        className="gap-0 p-0"
      >
        <Inbox
          onOpen={onOpen}
          onLoadMore={
            tab !== "updates" && !empty && !loading && error == null
              ? onLoadMore
              : undefined
          }
          hasMore={hasMore}
          loadingMore={loadingMore}
          loadMoreError={loadMoreError}
          title={<SheetTitle render={<span />}>Inbox</SheetTitle>}
          onClose={() => onOpenChange(false)}
          actions={
            <>
              {unread > 0 && !loading && error == null ? (
                <InboxHeaderAction
                  label="Mark all read"
                  icon={<CheckCheck />}
                  onClick={() => {
                    onMarkAllRead();
                    announce("Marked all read");
                  }}
                />
              ) : null}
              <InboxMenuAction>
                <DropdownMenuItem>Notification settings</DropdownMenuItem>
              </InboxMenuAction>
            </>
          }
          filters={<InboxFilters value={tab} onValueChange={setTab} />}
        >
          {body}
        </Inbox>
        <Announcer />
      </SheetContent>
    </Sheet>
  );
}
