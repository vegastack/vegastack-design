"use client";

import { useState, type ReactNode } from "react";
import { Activity } from "lucide-react";
import { Wrapper } from "./wrapper";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  ThreadActionsMenu,
  type ThreadActionsMenuProps,
} from "@/components/ui/thread-actions-menu";

/** A thread page's header: the title and, at its end, the one ⋯. */
function Header({
  title,
  startOpen = false,
  ...props
}: { title: string; startOpen?: boolean } & ThreadActionsMenuProps): ReactNode {
  const [open, setOpen] = useState(startOpen);
  const [favourite, setFavourite] = useState(props.favourite ?? false);
  const [notify, setNotify] = useState(props.notify ?? false);
  const [resolved, setResolved] = useState(props.resolved ?? false);
  const [said, setSaid] = useState<string | null>(null);
  return (
    <Wrapper className="min-h-96 flex-col flex-nowrap items-stretch justify-start">
      <div className="flex h-12 w-full max-w-170 items-center gap-2 self-end border-b border-border ps-3 pe-2">
        <span className="min-w-0 flex-1 truncate text-sm font-medium">
          {title}
        </span>
        <ThreadActionsMenu
          {...props}
          open={open}
          onOpenChange={setOpen}
          favourite={favourite}
          notify={notify}
          onRename={() => setSaid("Rename")}
          onFavouriteChange={setFavourite}
          onNotifyChange={setNotify}
          onShare={() => setSaid("Share")}
          onExport={() => setSaid("Export thread")}
          onSaveTo={() => setSaid("Save to…")}
          onDetails={() => setSaid("Thread details")}
          onMarkUnread={
            props.temporary ? undefined : () => setSaid("Marked as unread")
          }
          resolved={resolved}
          onResolvedChange={props.onStop ? undefined : setResolved}
          onDelete={() =>
            setSaid(props.shared ? "Left the thread" : "Thread deleted · Undo")
          }
        />
      </div>
      {said ? (
        <p className="w-full max-w-170 self-end ps-3 pt-3 text-sm text-muted-foreground">
          {said}
        </p>
      ) : null}
    </Wrapper>
  );
}

/** The thread's ⋯: Rename · Add to favourites · Notify me when done · Share · Export thread · Save to… · Thread details · Mark as unread · Resolve · Delete. */
export function threadActionsMenu(): ReactNode {
  return <Header title="Check Halo quote Q-212" />;
}

/** Open, as the thread page draws it. */
export function threadActionsMenuOpen(): ReactNode {
  return <Header title="Check Halo quote Q-212" startOpen />;
}

/** While the agent works: Stop takes Resolve's place, and the host adds its own "View run". */
export function threadActionsMenuWorking(): ReactNode {
  return (
    <Header
      title="Check Halo quote Q-212"
      onStop={() => {}}
      extra={
        <DropdownMenuItem>
          <Activity aria-hidden strokeWidth={1.5} />
          View run
        </DropdownMenuItem>
      }
      startOpen
    />
  );
}

/** A temporary thread: no Rename, favourites, Share, Export thread or Save to…. */
export function threadActionsMenuTemporary(): ReactNode {
  return <Header title="Temporary thread" temporary />;
}

/** The temporary thread's ⋯, open. */
export function threadActionsMenuTemporaryOpen(): ReactNode {
  return <Header title="Temporary thread" temporary startOpen />;
}

/** Shared with you, a favourite, shared with two people and notifying: Leave, not Delete. */
export function threadActionsMenuShared(): ReactNode {
  return (
    <Header
      title="Pune site downlights"
      shared
      favourite
      sharedWith={2}
      notify
    />
  );
}

/** The shared thread's ⋯, open: Remove from favourites, Shared with 2 people, Leave. */
export function threadActionsMenuSharedOpen(): ReactNode {
  return (
    <Header
      title="Pune site downlights"
      shared
      favourite
      sharedWith={2}
      notify
      startOpen
    />
  );
}
