// @vegastack confirm-dialog@0.235.0 sha256-lLRxRi6mYIUr6Erh1ZC0iHa/ylvKNohtBnzGUI4UqWg=

"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { cn } from "@vegastack/design";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogGrabber,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogViewport,
  alertDialogSheet,
  questionFocus,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useModalInert } from "@/components/ui/use-modal-inert";

/* ---
`ConfirmDialog` is the one confirmation (API-50, L14): every "are you sure" in the product is this
part, so they all read and behave the same. The title asks "{Verb} {name}?", one line says what
happens, and the confirm button repeats the verb — "Delete" under "Delete Q3 plan?", never "OK" or
"Yes". Cancel is always there and always says Cancel.

`onConfirm` may be async. While it runs the confirm button shows a spinner in place, the dialog can't
be dismissed, and a second press does nothing. If it throws, the dialog stays open and says what
failed in place, under the consequence line, so the person can try again or cancel; on success it
closes. It keeps alert-dialog semantics at every width: a centred dialog from 640px up (Cancel in grey
before the confirm, OVL-18) and the phone app's sheet below it (`alertDialogSheet`: inset, a grabber,
Cancel in grey above and the confirm last, both full-width capsules), on MOT-16's `state` timings.

`useConfirm()` is the imperative form for a handler that needs a yes before it acts: `await
confirm({ … })` resolves `true` once `onConfirm` (if any) has succeeded, `false` on cancel.
--- */

/** What a confirmation asks. Shared by `ConfirmDialog` and `useConfirm`. */
export interface ConfirmOptions {
  /** The action, capitalised: the title's first word and the confirm button's label ("Delete"). */
  verb: string;
  /**
   * The thing it acts on, as people know it ("Q3 plan", "3 tasks"). The title reads "{verb} {name}?".
   * @default undefined
   */
  name?: string;
  /**
   * Replaces the built title — still a question that names the action.
   * @default `${verb} ${name}?`
   */
  title?: React.ReactNode;
  /**
   * The consequence, one sentence ("It moves to Trash for 30 days.").
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * The confirm button's label when it differs from `verb` ("Move to Trash").
   * @default verb
   */
  confirmLabel?: string;
  /**
   * @default "Cancel"
   */
  cancelLabel?: string;
  /**
   * The action destroys or removes something: the confirm button takes the destructive look.
   * @default false
   */
  destructive?: boolean;
  /**
   * Does the action. A promise keeps the dialog open and busy until it settles; a rejection keeps it
   * open with the error in place.
   * @default undefined
   */
  onConfirm?: () => void | Promise<unknown>;
  /**
   * The in-place line when `onConfirm` fails.
   * @default (error) => `Couldn’t ${verb.toLowerCase()} ${name ?? "it"}. Try again.`
   */
  errorMessage?: (error: unknown) => React.ReactNode;
}

/** Props accepted by `ConfirmDialog`. */
export interface ConfirmDialogProps extends ConfirmOptions {
  /**
   * Open state, controlled.
   * @default undefined
   */
  open?: boolean;
  /**
   * Open on first render, uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when it opens or closes (not while `onConfirm` runs).
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The element that opens it (`<Button variant="ghost">Delete</Button>`).
   * @default undefined
   */
  trigger?: React.ReactElement;
  /**
   * Anything more the person must see before deciding, between the consequence and the buttons.
   * The only part that scrolls when the question is taller than the screen.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * Holds the confirm button while something it needs is still loading or unanswered (`children`).
   * Cancel stays.
   * @default false
   */
  disabled?: boolean;
  /**
   * Extra classes on the popup.
   * @default undefined
   */
  className?: string;
}

function defaultError(verb: string, name?: string) {
  return () => `Couldn’t ${verb.toLowerCase()} ${name ?? "it"}. Try again.`;
}

/**
 * `ConfirmDialog` — "{Verb} {name}?", the consequence, Cancel and a confirm that repeats the verb.
 * Async `onConfirm` with a busy button and the error in place; a bottom sheet on phones.
 *
 * @example
 * <ConfirmDialog
 *   trigger={<Button variant="ghost">Delete</Button>}
 *   verb="Delete"
 *   name="Q3 plan"
 *   description="It moves to Trash for 30 days."
 *   destructive
 *   onConfirm={() => deletePage(id)}
 * />
 */
export function ConfirmDialog({
  verb,
  name,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  errorMessage,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  children,
  disabled = false,
  className,
}: ConfirmDialogProps) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const [pending, setPending] = React.useState(false);
  // The run guard: a second press in the same frame (before `pending` renders) still runs nothing.
  const running = React.useRef(false);
  const [error, setError] = React.useState<React.ReactNode>(null);
  // Each opening is its own: when it actually opens or closes (its trigger, Cancel, or the host's
  // `open`), the last error and a busy confirm are dropped, and a confirm still running from an
  // earlier opening no longer touches this one (`opening` below).
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setError(null);
    setPending(false);
  }
  const opening = React.useRef(0);
  // A new opening (or a close) ends the last one before paint: a confirm still running from it
  // then leaves this one alone (its success doesn't close it, its failure doesn't show here).
  const openSeen = React.useRef(open);
  React.useLayoutEffect(() => {
    if (openSeen.current === open) return;
    openSeen.current = open;
    opening.current += 1;
    running.current = false;
  }, [open]);
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const popupRef = useModalInert<HTMLDivElement>({ ref: nodeRef });
  const hasBody = React.Children.toArray(children).length > 0;

  const setOpen = (next: boolean) => {
    if (!next && running.current) return;
    setOpenState(next);
    onOpenChange?.(next);
  };

  const confirm = async () => {
    if (running.current) return;
    setError(null);
    if (!onConfirm) {
      setOpen(false);
      return;
    }
    running.current = true;
    setPending(true);
    const mine = opening.current;
    try {
      await onConfirm();
      // Closed (and maybe reopened) while it ran: that opening is gone, leave the new one alone.
      if (mine !== opening.current) return;
      // Closed in this same task: rendered a moment later, a second press could land in between and
      // run it again.
      flushSync(() => {
        setPending(false);
        setOpenState(false);
        onOpenChange?.(false);
      });
      running.current = false;
    } catch (caught) {
      if (mine !== opening.current) return;
      running.current = false;
      setPending(false);
      setError((errorMessage ?? defaultError(verb, name))(caught));
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger ? <AlertDialogTrigger render={trigger} /> : null}
      <AlertDialogPortal>
        <AlertDialogOverlay />
        <AlertDialogViewport>
          <AlertDialogPrimitive.Popup
            ref={popupRef}
            initialFocus={(openedBy) =>
              questionFocus(nodeRef.current, openedBy)
            }
            data-slot="confirm-dialog"
            data-destructive={destructive ? "" : undefined}
            aria-busy={pending || undefined}
            className={cn(
              "fixed z-50 bg-popover wrap-break-word text-popover-foreground outline-none",
              "transition-[translate,scale,opacity] duration-state ease-enter data-ending-style:duration-state-exit data-ending-style:ease-exit data-ending-style:opacity-0 data-starting-style:opacity-0",
              // A phone: the phone app's sheet, rising in.
              alertDialogSheet.popup,
              "max-sm:data-ending-style:translate-y-10 max-sm:data-starting-style:translate-y-10",
              // From 640px: a centred dialog that settles from 95%.
              "sm:start-1/2 sm:w-full sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-overlay sm:border sm:border-border sm:p-4 sm:shadow-lg sm:data-ending-style:scale-95 sm:data-starting-style:scale-95 rtl:sm:translate-x-1/2",
              className,
            )}
          >
            <AlertDialogGrabber />
            <div
              data-slot="confirm-dialog-header"
              className={cn(
                "grid min-w-0 grid-cols-1 gap-1.5 text-start",
                alertDialogSheet.header,
                hasBody
                  ? "shrink-0"
                  : "[[role=alertdialog]:not([data-cramped])_&]:min-h-0",
              )}
            >
              <AlertDialogTitle>
                {title ?? (name ? `${verb} ${name}?` : `${verb}?`)}
              </AlertDialogTitle>
              {description ? (
                <AlertDialogDescription
                  className={cn(
                    "text-pretty",
                    hasBody &&
                      "[[role=alertdialog]:not([data-cramped])_&]:max-h-[30dvh]",
                  )}
                >
                  {description}
                </AlertDialogDescription>
              ) : null}
            </div>
            {hasBody ? (
              <AlertDialogBody data-slot="confirm-dialog-body">
                {children}
              </AlertDialogBody>
            ) : null}
            {error ? (
              <p
                role="alert"
                data-slot="confirm-dialog-error"
                className="motion-enter-up shrink-0 text-sm text-destructive-text"
              >
                {error}
              </p>
            ) : null}
            <div
              data-slot="confirm-dialog-footer"
              className={cn(
                "flex flex-col sm:flex-row sm:justify-end sm:gap-2",
                alertDialogSheet.footer,
              )}
            >
              {/* OVL-18: an overlay's Cancel is the grey `secondary`, as AlertDialogCancel's default. */}
              <AlertDialogCancel
                disabled={pending}
                data-slot="confirm-dialog-cancel"
              >
                {cancelLabel}
              </AlertDialogCancel>
              <Button
                data-slot="confirm-dialog-confirm"
                variant={destructive ? "destructive" : "default"}
                loading={pending}
                disabled={disabled}
                onClick={confirm}
              >
                {confirmLabel ?? verb}
              </Button>
            </div>
          </AlertDialogPrimitive.Popup>
        </AlertDialogViewport>
      </AlertDialogPortal>
    </AlertDialog>
  );
}

/** What `useConfirm` returns. */
export interface UseConfirmResult {
  /** Opens the confirmation; resolves `true` once confirmed (and `onConfirm` succeeded), else `false`. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** The dialog element: render it once, anywhere in the component. */
  dialog: React.ReactNode;
}

interface ConfirmRequest {
  id: number;
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
  /** `onConfirm` succeeded for this request. */
  confirmed: boolean;
  /** Its promise has resolved: it never resolves twice. */
  settled: boolean;
}

function settle(request: ConfirmRequest | null, confirmed: boolean) {
  if (!request || request.settled) return;
  request.settled = true;
  request.resolve(confirmed);
}

/**
 * `useConfirm` — the imperative `ConfirmDialog`, for a handler that needs a yes before it acts.
 * Render `dialog` once; `await confirm({ … })`.
 *
 * @example
 * const { confirm, dialog } = useConfirm();
 * async function remove() {
 *   if (await confirm({ verb: "Remove", name: person.name, description: "They lose access to this space." }))
 *     toast("Removed");
 * }
 * return <>{dialog}<Button onClick={remove}>Remove</Button></>;
 */
export function useConfirm(): UseConfirmResult {
  const [request, setRequest] = React.useState<ConfirmRequest | null>(null);
  const [open, setOpen] = React.useState(false);
  // The live request, read by a later `confirm()` and the unmount cleanup.
  const current = React.useRef<ConfirmRequest | null>(null);
  const nextId = React.useRef(0);

  const confirm = React.useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        // A new ask replaces one still open: the displaced caller hears "no", never silence.
        settle(current.current, false);
        nextId.current += 1;
        const next: ConfirmRequest = {
          id: nextId.current,
          options,
          resolve,
          confirmed: false,
          settled: false,
        };
        current.current = next;
        setRequest(next);
        setOpen(true);
      }),
    [],
  );

  // An owner that unmounts mid-ask resolves its caller with `false`.
  React.useEffect(
    () => () => {
      settle(current.current, false);
      current.current = null;
    },
    [],
  );

  const dialog = request ? (
    <ConfirmDialog
      key={request.id}
      {...request.options}
      open={open}
      onConfirm={async () => {
        await request.options.onConfirm?.();
        request.confirmed = true;
      }}
      onOpenChange={(next) => {
        if (current.current !== request) return;
        setOpen(next);
        if (!next) settle(request, request.confirmed);
      }}
    />
  ) : null;

  return { confirm, dialog };
}
