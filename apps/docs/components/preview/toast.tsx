"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarPlus, UserRound } from "lucide-react";
import { ContextRow, Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/toast` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import {
  Toast,
  ToastArrow,
  ToastContent,
  ToastPortal,
  ToastPositioner,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  Toaster,
  ProgressToast,
  UndoToast,
  createToastManager,
  useToastManager,
  type ToastData,
  type ToastPosition,
} from "@/components/ui/toast";

/*
 * An app mounts ONE `<Toaster />` at its root and fires into the module-scope `toast` manager. A
 * docs page stacks several fixtures on one screen, so each one gets its own manager and its own
 * toaster instead — otherwise every viewport on the page would render every toast. In your app,
 * import `toast` from `@/components/ui/toast` and drop the `toastManager` prop.
 */
const demoToast = createToastManager();
const typesToast = createToastManager();
const actionToast = createToastManager();
const actionsToast = createToastManager();
const promiseToast = createToastManager();
const positionToast = createToastManager();
const anchoredToast = createToastManager();
const customToast = createToastManager();
const updateToast = createToastManager();
const undoToast = createToastManager();
const undoKeyToast = createToastManager();
const progressToast = createToastManager();
const kindsToast = createToastManager();
const stackToast = createToastManager();

export function toast(): ReactNode {
  function showToast() {
    const id = demoToast.add({
      title: "Event created",
      description: "Sunday, December 3 at 9:00 AM",
      actionProps: {
        children: "Undo",
        onClick() {
          demoToast.close(id);
        },
      },
    });
  }

  return (
    <Wrapper>
      <Toaster toastManager={demoToast}>
        <ContextRow
          icon={<CalendarPlus />}
          title="Design review"
          meta="Sun, Dec 3, 9:00 AM"
        >
          <Button size="sm" onClick={showToast}>
            Create event
          </Button>
        </ContextRow>
      </Toaster>
    </Wrapper>
  );
}

export function toastTypes(): ReactNode {
  return (
    <Wrapper>
      <Toaster toastManager={typesToast}>
        <Button
          variant="outline"
          onClick={() =>
            typesToast.add({ description: "Event has been created." })
          }
        >
          Default
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesToast.add({
              type: "success",
              description: "Event has been created.",
            })
          }
        >
          Success
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesToast.add({
              type: "info",
              description: "Arrive 10 minutes before the event.",
            })
          }
        >
          Info
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesToast.add({
              type: "warning",
              description: "The event cannot start before 8:00 AM.",
            })
          }
        >
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesToast.add({
              type: "error",
              description: "The event could not be created.",
              priority: "high",
            })
          }
        >
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            typesToast.add({
              type: "agent",
              title: "Scout drafted 3 follow-ups",
              description: "Review them before they go.",
            })
          }
        >
          Agent
        </Button>
      </Toaster>
    </Wrapper>
  );
}

export function toastAction(): ReactNode {
  function showToast() {
    // The action closes its toast once taken; no `close` call needed.
    actionToast.add({
      title: "Event created",
      description: "Sunday, December 3 at 9:00 AM",
      actionProps: { children: "Undo", onClick() {} },
    });
  }

  return (
    <Wrapper>
      <Toaster toastManager={actionToast}>
        <Button variant="outline" onClick={showToast}>
          Create event
        </Button>
      </Toaster>
    </Wrapper>
  );
}

/** Two actions, with the type's own icon: `data.actions` (at most two). */
export function toastActions(): ReactNode {
  function showToast() {
    actionsToast.add<ToastData>({
      type: "success",
      title: "Created in General",
      data: {
        actions: [
          { label: "View", onClick() {} },
          { label: "Move", onClick() {} },
        ],
      },
    });
  }

  return (
    <Wrapper>
      <Toaster toastManager={actionsToast}>
        <Button variant="outline" onClick={showToast}>
          Create task
        </Button>
      </Toaster>
    </Wrapper>
  );
}

export function toastPromise(): ReactNode {
  function showToast() {
    promiseToast.promise(
      new Promise<{ name: string }>((resolve) => {
        window.setTimeout(() => resolve({ name: "Event" }), 2000);
      }),
      {
        loading: "Creating event…",
        success: (data) => `${data.name} created.`,
        error: "Could not create event.",
      },
    );
  }

  return (
    <Wrapper>
      <Toaster toastManager={promiseToast}>
        <Button variant="outline" onClick={showToast}>
          Create event
        </Button>
      </Toaster>
    </Wrapper>
  );
}

const POSITIONS = [
  "top-start",
  "top-center",
  "top-end",
  "bottom-start",
  "bottom-center",
  "bottom-end",
] as const satisfies readonly ToastPosition[];

export function toastPosition(): ReactNode {
  function Demo() {
    const [position, setPosition] = useState<ToastPosition>("bottom-end");

    return (
      <Toaster toastManager={positionToast} position={position}>
        {POSITIONS.map((corner) => (
          <Button
            key={corner}
            variant={corner === position ? "default" : "outline"}
            onClick={() => {
              setPosition(corner);
              positionToast.add({
                title: "Event created",
                description: `Pinned to ${corner}.`,
              });
            }}
          >
            {corner}
          </Button>
        ))}
      </Toaster>
    );
  }

  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function toastAnchored(): ReactNode {
  function AnchoredList({ anchor }: { anchor: Element | null }) {
    const { toasts } = useToastManager();

    return toasts.map((item) => (
      // An anchored toast is not in the corner stack, so it sizes itself rather than filling a
      // viewport — the width lives on the positioner. The root needs nothing: `Toast` reads the
      // positioner from context and drops the stack recipe itself (OVL-15).
      <ToastPositioner
        key={item.id}
        toast={item}
        anchor={anchor}
        side="top"
        sideOffset={8}
        className="w-56"
      >
        <Toast toast={item}>
          <ToastContent>
            <ToastTitle />
          </ToastContent>
          <ToastArrow />
        </Toast>
      </ToastPositioner>
    ));
  }

  function Demo() {
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

    return (
      <ToastProvider toastManager={anchoredToast}>
        <Button
          ref={setAnchor}
          variant="outline"
          onClick={() => anchoredToast.add({ title: "Copied to clipboard" })}
        >
          Copy link
        </Button>
        <ToastPortal>
          <ToastViewport>
            <AnchoredList anchor={anchor} />
          </ToastViewport>
        </ToastPortal>
      </ToastProvider>
    );
  }

  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function toastCustom(): ReactNode {
  function showToast() {
    const id = customToast.add({
      data: {
        render: () => (
          <div className="flex w-full items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
              AL
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">Ada Lovelace</span>
              <span className="truncate text-sm text-muted-foreground">
                Mentioned you in Analytics
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => customToast.close(id)}
            >
              Reply
            </Button>
          </div>
        ),
      },
    });
  }

  return (
    <Wrapper>
      <Toaster toastManager={customToast}>
        <Button variant="outline" onClick={showToast}>
          Show notification
        </Button>
      </Toaster>
    </Wrapper>
  );
}

export function toastUpdate(): ReactNode {
  function showToast() {
    const id = updateToast.add({
      type: "loading",
      title: "Uploading report.pdf",
      timeout: 0,
    });
    window.setTimeout(() => {
      updateToast.update(id, {
        type: "success",
        title: "report.pdf uploaded",
        description: "2.4 MB · Analytics",
        timeout: 5000,
      });
    }, 1600);
  }

  return (
    <Wrapper>
      <Toaster toastManager={updateToast}>
        <Button variant="outline" onClick={showToast}>
          Upload file
        </Button>
      </Toaster>
    </Wrapper>
  );
}

/**
 * `UndoToast`: an action that applied at once, with Undo for ten seconds (`UNDO_MS`). Undo calls
 * `onUndo` and closes the toast; left alone, it closes by itself.
 */
export function toastUndo(): ReactNode {
  const [done, setDone] = useState(false);
  return (
    <Wrapper className="flex-col">
      <Toaster toastManager={undoToast}>
        <Button
          variant="outline"
          disabled={done}
          onClick={() => {
            setDone(true);
            undoToast.add(
              UndoToast({ title: "Marked done", onUndo: () => setDone(false) }),
            );
          }}
        >
          Mark done
        </Button>
      </Toaster>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {done ? "Done." : "Not done."}
      </p>
    </Wrapper>
  );
}

/**
 * With `shortcut="Z"`, Undo's tooltip shows the key. The caller binds the key: here Z undoes the
 * last change while its toast is up.
 */
export function toastUndoShortcut(): ReactNode {
  const [done, setDone] = useState(false);
  const live = useRef<{ id: string; undo: () => void } | null>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        event.key.toLowerCase() !== "z" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        target?.closest("input, textarea, [contenteditable=true]") ||
        !live.current
      )
        return;
      event.preventDefault();
      const { id, undo } = live.current;
      undo();
      undoKeyToast.close(id);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <Wrapper className="flex-col">
      <Toaster toastManager={undoKeyToast}>
        <Button
          variant="outline"
          disabled={done}
          onClick={() => {
            setDone(true);
            const undo = () => {
              live.current = null;
              setDone(false);
            };
            const id = undoKeyToast.add({
              ...UndoToast({
                title: "Marked done",
                onUndo: undo,
                shortcut: "Z",
              }),
              onRemove: () => {
                live.current = null;
              },
            });
            live.current = { id, undo };
          }}
        >
          Mark done
        </Button>
      </Toaster>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {done ? "Done. Press Z to undo." : "Not done."}
      </p>
    </Wrapper>
  );
}

/**
 * `ProgressToast`: work under way. The ring fills and the title counts ("Filling 3 of 14"); Stop is
 * how it ends, so there is no close. When the work is done, update the same toast to the result.
 */
export function toastProgress(): ReactNode {
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearInterval(timer.current);
    },
    [],
  );
  function start() {
    if (timer.current) return;
    let value = 0;
    const max = 14;
    const stop = () => {
      if (timer.current) window.clearInterval(timer.current);
      timer.current = null;
    };
    // A swipe or Escape ends the work too, not only Stop.
    const id = progressToast.add({
      ...ProgressToast({ label: "Filling", value, max, onStop: stop }),
      onClose: stop,
    });
    timer.current = window.setInterval(() => {
      value += 1;
      if (value <= max) {
        progressToast.update(
          id,
          ProgressToast({ label: "Filling", value, max, onStop: stop }),
        );
        return;
      }
      stop();
      progressToast.update(id, {
        type: "success",
        title: `${max} rows filled`,
        timeout: 5000,
        data: { actions: [{ label: "Undo", onClick() {} }] },
      });
    }, 450);
  }

  return (
    <Wrapper>
      <Toaster toastManager={progressToast}>
        <Button variant="outline" onClick={start}>
          Fill 14 rows
        </Button>
      </Toaster>
    </Wrapper>
  );
}

/** Every layout a toast takes, one at a time: one action in the row, two under the text, a long label. */
const KINDS: Record<string, () => Parameters<typeof kindsToast.add>[0]> = {
  Progress: () =>
    ProgressToast({ label: "Filling", value: 5, max: 14, onStop() {} }),
  Done: () => ({
    type: "success",
    title: "14 rows filled",
    data: { actions: [{ label: "Undo", onClick() {} }] },
  }),
  Failed: () => ({
    type: "error",
    title: "Couldn't fill 2 rows",
    description: "Autofill isn't available right now.",
    data: { actions: [{ label: "Try again", onClick() {} }] },
  }),
  "Two actions": () => ({
    title: "Dev Patel changed this cell",
    description: "Your text wasn't saved.",
    data: {
      icon: <UserRound strokeWidth={1.75} aria-hidden="true" />,
      actions: [
        { label: "Use mine", onClick() {} },
        { label: "Keep theirs", onClick() {} },
      ],
    },
  }),
  "Long text": () => ({
    type: "error",
    title: "Couldn't import “Fixture schedule, level 4”",
    description:
      "Three dates don't fit the Due field. Correct them in the file, then import it again.",
  }),
  "Text only": () => ({ type: "success", title: "Link copied" }),
  "Two actions, long text": () => ({
    title: "Dev Patel changed this cell while you were writing in it",
    description:
      "Your text wasn't saved. Choose which version stays in the Notes field.",
    data: {
      icon: <UserRound strokeWidth={1.75} aria-hidden="true" />,
      actions: [
        { label: "Use mine", onClick() {} },
        { label: "Keep theirs", onClick() {} },
      ],
    },
  }),
  "Long action, long text": () => ({
    type: "success",
    title: "Import finished with 3 rows skipped",
    description: "Their Due dates didn't fit the field.",
    data: { actions: [{ label: "Open import report", onClick() {} }] },
  }),
  "Long action": () => ({
    type: "success",
    title: "Import finished",
    data: { actions: [{ label: "Open import report", onClick() {} }] },
  }),
};

export function toastKinds(): ReactNode {
  return (
    <Wrapper>
      <Toaster toastManager={kindsToast}>
        {Object.entries(KINDS).map(([name, make]) => (
          <Button
            key={name}
            variant="outline"
            onClick={() => {
              kindsToast.close();
              kindsToast.add({ ...make(), timeout: 0 });
            }}
          >
            {name}
          </Button>
        ))}
      </Toaster>
    </Wrapper>
  );
}

/**
 * Several at once: they stack, the newest in front, and open on hover or focus. Work under way
 * keeps its place even with three newer toasts in front of it.
 */
export function toastStack(): ReactNode {
  const three = () => {
    stackToast.add({ type: "success", title: "Link copied", timeout: 0 });
    stackToast.add({
      type: "error",
      title: "Couldn't fill 2 rows",
      description: "Autofill isn't available right now.",
      timeout: 0,
    });
    stackToast.add({
      type: "error",
      title: "Couldn't import “Fixture schedule, level 4”",
      description:
        "Three dates don't fit the Due field. Correct them in the file, then import it again.",
      timeout: 0,
    });
  };
  return (
    <Wrapper>
      <Toaster toastManager={stackToast}>
        <Button
          variant="outline"
          onClick={() => {
            stackToast.close();
            three();
          }}
        >
          Show three
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            stackToast.add(
              ProgressToast({
                label: "Filling",
                value: 5,
                max: 14,
                onStop() {},
              }),
            );
            three();
          }}
        >
          Work beside three
        </Button>
      </Toaster>
    </Wrapper>
  );
}
