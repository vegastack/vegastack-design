// @vegastack overview-grid@0.173.0 sha256-4zmCC3IgFafuKxLigjkRKD8AB9WkUeaZbiGw3JmqvQg=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check } from "lucide-react";

import type { IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import { IdentityMark } from "@/components/ui/identity-mark";
import {
  OVERVIEW_WORDS,
  type OverviewKind,
} from "@/components/ui/overview-grid";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { toast, UndoToast } from "@/components/ui/toast";

/* ------------------------------------------------------------------------------------------------
 * JoinRow — a space, project or agent you're not in yet, as one compact row (L32): its mark, its
 * name (the row's one link), one muted line, and a ghost Join. Borderless; the row's tone lifts on
 * hover. Join applies at once (L36): the row reads "Joined", `onJoin` runs behind it, and with
 * `onUndo` an Undo toast offers ten seconds (`UNDO_MS`) to take it back — after the join has
 * settled, so a leave never races the join it reverses. A press while one is in flight does nothing,
 * and a failed join puts the row back and says so.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `JoinRow`. */
export interface JoinRowProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** What the row is. Picks its mark and its words ("Join", or "Add" for an agent). */
  kind: OverviewKind;
  /** The item's name; the row's one link when `href` is set. */
  name: string;
  /** Where the row goes. @default undefined */
  href?: string;
  /** The link element to render instead of `<a>` (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** A space's or project's chosen icon, on its `IdentityMark` tile. @default the kind's default */
  icon?: IconValue | null;
  /** The identity tile's hue. @default undefined */
  hue?: AvatarHue | null;
  /** An agent's face. @default picked from `name` */
  face?: AgentFaceSpec | null;
  /** One muted line after the name ("Launch plans and press · 12 people"); hidden on a narrow row. @default undefined */
  description?: React.ReactNode;
  /**
   * Already joined: the row reads "Joined" and offers no Join. It follows the prop: a new value
   * replaces the row's own after a press.
   * @default false
   */
  joined?: boolean;
  /** Join it. Runs after the row already reads "Joined"; a rejection puts the row back. */
  onJoin: () => void | Promise<void>;
  /**
   * Leave it again. With it, the toast after a join offers Undo, which calls it once the join has
   * settled (never while `onJoin` is still running, and not at all when the join failed); without
   * it, the toast only says it joined.
   * @default undefined
   */
  onUndo?: () => void | Promise<void>;
  /** The button's word. @default "Join" ("Add" for an agent) */
  joinLabel?: string;
}

/**
 * `JoinRow` — mark, name, one line and a ghost Join that joins at once, with Undo.
 *
 * @example
 * <JoinRow
 *   kind="space"
 *   name="Marketing"
 *   href="/spaces/marketing"
 *   icon={{ kind: "icon", name: "megaphone" }}
 *   hue="orange"
 *   description="Campaigns, launches and the brand · 12 people"
 *   onJoin={() => joinSpace(id)}
 *   onUndo={() => leaveSpace(id)}
 * />
 */
export function JoinRow({
  kind,
  name,
  href,
  linkRender,
  icon,
  hue,
  face,
  description,
  joined: joinedProp = false,
  onJoin,
  onUndo,
  joinLabel,
  className,
  ...props
}: JoinRowProps) {
  const words = OVERVIEW_WORDS[kind];
  // The row's own answer after a press, kept until the parent's `joined` changes: a new value from
  // the parent always wins, so the row never shows a membership it was told is gone.
  const [seen, setSeen] = React.useState(joinedProp);
  const [own, show] = React.useState<boolean | null>(null);
  if (seen !== joinedProp) {
    setSeen(joinedProp);
    show(null);
  }
  const joined = own ?? joinedProp;
  // Which `joined` from the parent a press started under: when a new one arrives while a join or
  // its undo is in flight, that answer is authoritative, so a late failure never reverts past it.
  const epoch = React.useRef(0);
  React.useLayoutEffect(() => {
    epoch.current++;
  }, [joinedProp]);
  const settle = (at: number, value: boolean) => {
    if (epoch.current === at) show(value);
  };
  // One step at a time: a join, then its undo, each settled before the next press counts.
  const step = React.useRef<Promise<unknown> | null>(null);
  const track = (work: Promise<unknown>) => {
    step.current = work;
    void work.finally(() => {
      if (step.current === work) step.current = null;
    });
  };

  const join = () => {
    // Once per press: a press while a join (or its undo) is in flight does nothing.
    if (step.current || joined) return;
    const at = epoch.current;
    show(true);
    const title = `${words.joined} ${name}`;
    let joining: Promise<boolean> = Promise.resolve(false);
    const id = toast.add(
      onUndo
        ? UndoToast({
            title,
            onUndo: () => {
              const undoAt = epoch.current;
              show(false);
              // The leave waits for the join it reverses; a failed join has nothing to undo.
              track(
                joining
                  .then(async (done) => {
                    if (done) await onUndo();
                  })
                  .catch(() => {
                    settle(undoAt, true);
                    toast.add({
                      title: "Couldn't undo",
                      description: "Nothing changed. Try again in a moment.",
                      type: "error",
                    });
                  }),
              );
            },
          })
        : { title },
    );
    joining = (async () => {
      try {
        await onJoin();
        return true;
      } catch {
        settle(at, false);
        toast.close(id);
        toast.add({
          title: `Couldn't ${words.join.toLowerCase()} ${name}`,
          description: "Nothing changed. Try again in a moment.",
          type: "error",
        });
        return false;
      }
    })();
    track(joining);
  };

  let nameNode: React.ReactNode = (
    <span className="truncate font-medium text-foreground">{name}</span>
  );
  if (href !== undefined) {
    const linkProps = {
      href,
      "data-slot": "join-row-link",
      className:
        "min-w-0 truncate font-medium text-foreground outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
      children: name,
    };
    nameNode = linkRender ? (
      React.cloneElement(linkRender, linkProps)
    ) : (
      <a {...linkProps} />
    );
  }

  return (
    <div
      data-slot="join-row"
      data-kind={kind}
      data-joined={joined ? "" : undefined}
      className={cn(
        "relative flex h-10 min-w-0 items-center gap-3 rounded-item px-2 text-sm",
        href !== undefined &&
          "state-layer has-[[data-slot=join-row-link]:focus-visible]:layer-focus",
        className,
      )}
      {...props}
    >
      {kind === "agent" ? (
        <PersonAvatar person={{ name, kind: "agent", face }} aria-hidden />
      ) : (
        <IdentityMark kind={kind} icon={icon} hue={hue} />
      )}
      <span className="flex max-w-[50%] min-w-0 shrink-0 @md/join-list:max-w-[40%]">
        {nameNode}
      </span>
      {description != null ? (
        <span
          data-slot="join-row-description"
          className="hidden min-w-0 flex-1 truncate text-muted-foreground @md/join-list:block"
        >
          {description}
        </span>
      ) : (
        <span className="flex-1" />
      )}
      <span className="relative z-10 ms-auto flex shrink-0 items-center">
        {joined ? (
          <span
            data-slot="join-row-joined"
            className="inline-flex h-7 items-center gap-1 px-2.5 text-xs text-muted-foreground"
          >
            <Check aria-hidden className="size-3.5 text-check" />
            {words.joined}
          </span>
        ) : (
          <Button
            data-slot="join-row-join"
            variant="ghost"
            size="sm"
            aria-label={`${joinLabel ?? words.join} ${name}`}
            onClick={join}
          >
            {joinLabel ?? words.join}
          </Button>
        )}
      </span>
    </div>
  );
}
