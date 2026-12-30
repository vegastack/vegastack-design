// @vegastack responsive-dialog@0.231.8 sha256-e8eM60kTz6+7Cnksn4dZkHeqiXiQLwiWHRj4hCMZOM4=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import { addRowButtonProps, addRowHangClasses } from "@/lib/add-row";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  type DrawerDiscard,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { HELD_CLOSE } from "@/components/ui/use-modal-inert";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/* ------------------------------------------------------------------------------------------------
 * ResponsiveDialog — THE dialog (API-50: one component per job): a centred `Dialog` from `sm`
 * (640px) up and a bottom `Drawer` below it: the same header, body and footer, a drag handle, a footer that
 * stays at the bottom and clears the home indicator (safe-area inset). For short choices and
 * confirmations; a form or a record's editor is a side `Drawer` (OVL-33). The consumer writes no
 * layout code and no `useMediaQuery` branch. The form follows the viewport while closed and is
 * locked while open; the focus trap, Escape and focus return are the same in either.
 *
 * Motion (MOT-16): the dialog scales in on `quick` with `ease-enter` and leaves on `quick-exit`
 * with `ease-exit`; the drawer keeps its own motion. Exits are faster than entries; reduced motion
 * keeps the fade without the travel (base.css).
 * ----------------------------------------------------------------------------------------------*/

/** MOT-16: the dialog form arrives on `quick` and leaves faster, on `quick-exit`. */
const DIALOG_MOTION =
  "duration-quick ease-enter data-closed:duration-quick-exit data-closed:ease-exit";

const ResponsiveDialogContext = React.createContext(false);

/**
 * `useResponsiveMobile` — whether the nearest `ResponsiveDialog` is showing its phone (bottom
 * drawer) form: content that differs by form renders the right one, never a hidden copy.
 *
 * @example
 * const mobile = useResponsiveMobile();
 * return mobile ? <PhoneChoices /> : <CommandList>…</CommandList>;
 */
export function useResponsiveMobile(): boolean {
  return React.useContext(ResponsiveDialogContext);
}

/** Props for `ResponsiveDialog` — `Dialog`'s own, and the phone drawer's guard. */
export type ResponsiveDialogProps = React.ComponentProps<typeof Dialog> & {
  /**
   * Viewport width (px) at and above which it is a Dialog; below it, a bottom Drawer. The default
   * is Tailwind's `sm`, so a phone gets the drawer and a tablet the dialog.
   * @default 640
   */
  breakpoint?: number;
  /**
   * There are unsaved changes: on a phone, closing it any way but the host's own asks first
   * (`Drawer dirty`). The centred dialog has no guard. A form that leaves it out closes on a swipe
   * only from the drawer's handle or header.
   * @default undefined
   */
  dirty?: boolean;
  /** The question's words (`Drawer discard`). @default undefined */
  discard?: DrawerDiscard;
};

/**
 * `ResponsiveDialog` — the root: a `Dialog` on wide screens, a bottom `Drawer` on phones. Takes
 * `Dialog`'s props (`open`, `onOpenChange`, `defaultOpen`, `modal`). The form is chosen when it
 * opens and held until it closes, so resizing across the breakpoint never closes it or resets
 * what is inside it.
 *
 * @example
 * <ResponsiveDialog open={open} onOpenChange={setOpen}>
 *   <ResponsiveDialogContent size="md">
 *     <ResponsiveDialogHeader>
 *       <ResponsiveDialogTitle>Members · Product</ResponsiveDialogTitle>
 *     </ResponsiveDialogHeader>
 *     <ResponsiveDialogBody>…</ResponsiveDialogBody>
 *     <ResponsiveDialogFooter>…</ResponsiveDialogFooter>
 *   </ResponsiveDialogContent>
 * </ResponsiveDialog>
 */
export function ResponsiveDialog({
  breakpoint = 640,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  dirty,
  discard,
  ...props
}: ResponsiveDialogProps) {
  const viewportMobile = useMediaQuery(`(max-width: ${breakpoint - 1}px)`);
  // The open state lives here, not in the swapped root, so it survives a swap.
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  // The form is LOCKED while open: crossing the breakpoint with the dialog up would replace the
  // Base UI root and popup — closing an uncontrolled dialog and dropping its children's state
  // (typed text, a scrolled list). The new form applies the next time it opens.
  const [lockedMobile, setLockedMobile] = React.useState(viewportMobile);
  if (!open && lockedMobile !== viewportMobile) setLockedMobile(viewportMobile);
  const mobile = open ? lockedMobile : viewportMobile;
  const rootProps = {
    ...props,
    open,
    onOpenChange: ((next, details) => {
      onOpenChange?.(next, details);
      if (!details.isCanceled) setOpenState(next);
    }) as ResponsiveDialogProps["onOpenChange"],
  };
  return (
    <ResponsiveDialogContext.Provider value={mobile}>
      {mobile ? (
        <Drawer
          showSwipeHandle
          dirty={dirty}
          discard={discard}
          {...(rootProps as unknown as React.ComponentProps<typeof Drawer>)}
        />
      ) : (
        <Dialog {...rootProps} />
      )}
    </ResponsiveDialogContext.Provider>
  );
}

/** Props for `ResponsiveDialogTrigger` — `DialogTrigger`'s own. */
export type ResponsiveDialogTriggerProps = React.ComponentProps<
  typeof DialogTrigger
>;

/**
 * `ResponsiveDialogTrigger` — the element that opens it.
 *
 * @example
 * <ResponsiveDialogTrigger render={<Button variant="outline" />}>Members</ResponsiveDialogTrigger>
 */
export function ResponsiveDialogTrigger(props: ResponsiveDialogTriggerProps) {
  return useResponsiveMobile() ? (
    <DrawerTrigger {...(props as React.ComponentProps<typeof DrawerTrigger>)} />
  ) : (
    <DialogTrigger {...props} />
  );
}

/** Props for `ResponsiveDialogClose` — `DialogClose`'s own. */
export type ResponsiveDialogCloseProps = React.ComponentProps<
  typeof DialogClose
>;

/**
 * `ResponsiveDialogClose` — closes it, in either form. Write every Cancel and Close with it, not as
 * a `Button` that sets `open`: only this asks about unsaved changes, and on a phone gives way to the
 * drawer's × (`DrawerClose`). Its `disabled` and `onClick` then hold for the × too.
 *
 * @example
 * <ResponsiveDialogClose render={<Button variant="secondary" />} disabled={saving}>
 *   Cancel
 * </ResponsiveDialogClose>
 */
export function ResponsiveDialogClose(props: ResponsiveDialogCloseProps) {
  return useResponsiveMobile() ? (
    <DrawerClose {...(props as React.ComponentProps<typeof DrawerClose>)} />
  ) : (
    <DialogClose {...props} />
  );
}

/** Props for `ResponsiveDialogContent`. */
export type ResponsiveDialogContentProps = React.ComponentProps<
  typeof DialogContent
>;

/**
 * `ResponsiveDialogContent` — the popup, on MOT-16's motion. `size` sizes the Dialog (`sm` … `xl`, see Dialog); the
 * phone drawer is always full width, as tall as its content less a strip of the page, with a drag
 * handle at the top.
 *
 * @example
 * <ResponsiveDialogContent size="md">…</ResponsiveDialogContent>
 */
export function ResponsiveDialogContent({
  size,
  over,
  className,
  children,
  ref,
  ...props
}: ResponsiveDialogContentProps) {
  // On a phone the popup takes focus, not the first field: a list's search doesn't raise the
  // keyboard over the list until it is tapped.
  const drawerRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, drawerRef), [ref]);
  if (useResponsiveMobile()) {
    return (
      <DrawerContent
        ref={mergedRef}
        initialFocus={drawerRef}
        data-responsive-dialog=""
        showCloseButton
        className={className as string | undefined}
        {...(props as React.ComponentProps<typeof DrawerContent>)}
      >
        {children}
      </DrawerContent>
    );
  }
  return (
    <DialogContent
      ref={ref}
      size={size}
      over={over}
      data-responsive-dialog=""
      className={cn(DIALOG_MOTION, className)}
      {...props}
    >
      {children}
    </DialogContent>
  );
}

/**
 * `ResponsiveDialogHeader` — the title block.
 *
 * @example
 * <ResponsiveDialogHeader><ResponsiveDialogTitle>Share</ResponsiveDialogTitle></ResponsiveDialogHeader>
 */
export function ResponsiveDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return useResponsiveMobile() ? (
    <DrawerHeader className={className} {...props} />
  ) : (
    <DialogHeader className={className} {...props} />
  );
}

/**
 * `ResponsiveDialogTitle` — the accessible name.
 *
 * @example
 * <ResponsiveDialogTitle>Members</ResponsiveDialogTitle>
 */
export function ResponsiveDialogTitle(
  props: React.ComponentProps<typeof DialogTitle>,
) {
  return useResponsiveMobile() ? (
    <DrawerTitle {...(props as React.ComponentProps<typeof DrawerTitle>)} />
  ) : (
    <DialogTitle {...props} />
  );
}

/**
 * `ResponsiveDialogDescription` — the muted line under the title.
 *
 * @example
 * <ResponsiveDialogDescription>Everyone in the workspace is a member.</ResponsiveDialogDescription>
 */
export function ResponsiveDialogDescription(
  props: React.ComponentProps<typeof DialogDescription>,
) {
  return useResponsiveMobile() ? (
    <DrawerDescription
      {...(props as React.ComponentProps<typeof DrawerDescription>)}
    />
  ) : (
    <DialogDescription {...props} />
  );
}

/**
 * `ResponsiveDialogBody` — the scrolling middle, between the header and the footer.
 *
 * @example
 * <ResponsiveDialogBody>…long list…</ResponsiveDialogBody>
 */
export function ResponsiveDialogBody({
  gap = 4,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * The space between the children, in spacing steps (LAY-34, DS-2.31): the body is a column,
   * 16px apart by default, on the phone drawer and the desktop dialog alike. @default 4
   */
  gap?: 0 | 2 | 3 | 4 | 6;
}) {
  return useResponsiveMobile() ? (
    <DrawerBody gap={gap} className={className} {...props} />
  ) : (
    <DialogBody
      className={cn("flex flex-col", DIALOG_BODY_GAP[gap], className)}
      {...props}
    />
  );
}

/** The desktop body's column gap, literal so a consumer's Tailwind scanner sees it. */
const DIALOG_BODY_GAP = {
  0: "gap-0",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

/**
 * `ResponsiveDialogFooter` — the actions. On a phone it stays at the drawer's bottom and clears
 * the home indicator, in the drawer's one phone anatomy (L14), full-width capsules, the primary last
 * (OVL-31). A quiet `ResponsiveDialogClose` that says "Cancel" or "Close" gives way to the drawer's
 * × there while another button stands beside it; one that says more ("Not now", "Done") stays, in
 * quiet grey above. The field above sits one header-step (12px) away.
 *
 * @example
 * <ResponsiveDialogFooter><Button>Add</Button></ResponsiveDialogFooter>
 */
export function ResponsiveDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return useResponsiveMobile() ? (
    <DrawerFooter className={className} {...props} />
  ) : (
    <DialogFooter className={className} {...props} />
  );
}

/* ------------------------------------------------------------------------------------------------
 * FormDialog — the create or edit form's anatomy, in a side `Drawer` (polish Sales feedback,
 * 2026-12-15: "very thick modals, with long scrolls … modals can be slightly wider"):
 *
 *   Title                                        ×
 *   [Name ─────────────] [Type ──────]          two columns from 640px (`FormDialogFields`)
 *   [domain ──── Work ▾ · Primary] [⋯]           one row per repeating value (`MultiValueField`)
 *   + Add address                               optional groups folded (`FormDialogOptional`)
 *   ───────────────────────────── Cancel  Create   a sticky footer, the primary on the right
 *
 * It opens in the side drawer (OVL-33): inset on the right, a sticky header and footer, its own
 * scroll, a bottom drawer with a handle on a phone, and `dirty` asks before typed input is lost.
 * `layout="dialog"` centres it instead, for a form of one or two fields.
 *
 * `lg` (672px) wide by default. A common create needs no body scroll: what isn't needed to create
 * the record goes to the record page, and what is optional folds behind a one-line "Add …".
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `FormDialog`. */
export interface FormDialogProps extends Omit<
  ResponsiveDialogProps,
  "children" | "breakpoint"
> {
  /** The dialog's title ("New company"). */
  title: React.ReactNode;
  /** One muted line under the title. @default undefined */
  description?: React.ReactNode;
  /** The element that opens it, as `ResponsiveDialogTrigger`'s `render`. @default undefined */
  trigger?: React.ReactElement;
  /** The trigger's content (its label). @default undefined */
  triggerChildren?: React.ReactNode;
  /** The submit button's words ("Create", "Save"). @default "Create" */
  submitLabel?: React.ReactNode;
  /** The close button's words. @default "Cancel" */
  cancelLabel?: React.ReactNode;
  /**
   * Called on submit (Enter in a field, or the primary). The default is prevented; the host saves
   * closes it once the save landed: a failed save leaves it open with everything typed.
   */
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  /**
   * While saving: the primary spins in place, and neither it nor Enter submits again. The ways out
   * work as ever (`dirty` asks first), so a save that never answers traps nobody. @default false
   */
  pending?: boolean;
  /**
   * Holds the ways out it draws, its ✕ and its Cancel, for the moment a save may not be left: they
   * look and read as unavailable, keep the focus and do nothing when pressed. Escape, a press outside
   * and a swipe are yours to hold, in `onOpenChange`.
   * @default false
   */
  closeDisabled?: boolean;
  /**
   * Why the save failed, one line above the buttons, so it shows however far the body is scrolled.
   * What was typed stays. A field's own error goes on the field. @default undefined
   */
  error?: React.ReactNode;
  /** The primary can't submit yet (a required field is empty). @default false */
  submitDisabled?: boolean;
  /** Leaves checking to the host: the browser shows no messages of its own. @default false */
  noValidate?: boolean;
  /** Something at the footer's start, such as "Open full form". @default undefined */
  footerStart?: React.ReactNode;
  /**
   * The popup's width. In the drawer layout `sm` is the drawer's `sm`, `default` its `md`, and
   * anything wider its `lg` (40rem). @default "lg"
   */
  size?: React.ComponentProps<typeof DialogContent>["size"];
  /**
   * Where the form opens: the side drawer, or a centred dialog for a form of one or two fields.
   * Both are a bottom drawer on a phone (OVL-33).
   * @default "drawer"
   */
  layout?: "dialog" | "drawer";
  /**
   * There are unsaved changes: closing the drawer asks first (`Drawer dirty`), as does the dialog
   * layout's phone form. The centred dialog has no guard. @default undefined
   */
  dirty?: boolean;
  /** The question's words (`Drawer discard`). @default undefined */
  discard?: DrawerDiscard;
  /**
   * Where focus goes when it closes: the dialog's own (Base UI `finalFocus`). A dialog opened
   * without a trigger (`open` from a toolbar's "New" button or a shortcut) passes that button, so
   * focus returns to it. `false` leaves focus where it is.
   * @default the trigger, else the element focused before it opened
   */
  finalFocus?: ResponsiveDialogContentProps["finalFocus"];
  /** The body: `FormDialogFields`, `MultiValueField`s, `FormDialogOptional`s. @default undefined */
  children?: React.ReactNode;
}

/**
 * `FormDialog` — a create or edit form in a side `Drawer`: the title, a body that scrolls only
 * if it must, and a sticky footer with Cancel and the primary on the right. It renders the `form`,
 * so Enter submits and the primary is a real submit button.
 *
 * @example
 * <FormDialog open={open} onOpenChange={setOpen} dirty={dirty} title="New company" onSubmit={create}>
 *   <FormDialogFields>…</FormDialogFields>
 * </FormDialog>
 */
export function FormDialog({
  title,
  description,
  trigger,
  triggerChildren,
  submitLabel = "Create",
  cancelLabel = "Cancel",
  onSubmit,
  pending = false,
  closeDisabled = false,
  error,
  submitDisabled = false,
  noValidate = false,
  footerStart,
  size = "lg",
  layout = "drawer",
  dirty,
  discard,
  finalFocus,
  children,
  ...props
}: FormDialogProps) {
  const form = (
    parts: Pick<
      typeof DIALOG_PARTS,
      "Header" | "Title" | "Description" | "Body" | "Footer" | "Close"
    >,
  ) => (
    <form
      data-slot="form-dialog-form"
      // `contents`: the header, body and footer stay the popup's own flex children, so the
      // body scrolls between a fixed header and footer.
      className="contents"
      aria-busy={pending || undefined}
      noValidate={noValidate}
      onSubmit={(event) => {
        event.preventDefault();
        // React's events cross portals: a form opened from inside another submits only itself.
        event.stopPropagation();
        if (!pending) onSubmit(event);
      }}
    >
      <parts.Header>
        <parts.Title>{title}</parts.Title>
        {description ? (
          <parts.Description>{description}</parts.Description>
        ) : null}
      </parts.Header>
      <parts.Body
        data-slot="form-dialog-body"
        // L17: while there is more below, the body's own bottom edge fades (the one scroll-edge
        // utility, CSS scroll-driven), so nothing reads as sitting under the footer. The drawer's
        // body fades both edges on its own (OVL-33).
        className={cn(
          "flex flex-col gap-5 py-1",
          layout === "dialog" && "scroll-fade-b",
        )}
      >
        {children}
      </parts.Body>
      <parts.Footer
        data-slot="form-dialog-footer"
        className={error ? "sm:flex-wrap" : undefined}
      >
        {error ? (
          <p
            role="alert"
            data-slot="form-dialog-error"
            className="motion-enter-up w-full text-sm text-pretty text-destructive-text"
          >
            {error}
          </p>
        ) : null}
        {footerStart ? (
          <div className="flex min-w-0 items-center sm:me-auto">
            {footerStart}
          </div>
        ) : null}
        <parts.Close
          {...(closeDisabled ? HELD_CLOSE : undefined)}
          render={<Button variant="secondary" />}
        >
          {cancelLabel}
        </parts.Close>
        <Button type="submit" loading={pending} disabled={submitDisabled}>
          {submitLabel}
        </Button>
      </parts.Footer>
    </form>
  );

  if (layout === "drawer") {
    return (
      <Drawer
        // Both roots are Base UI's dialog root; only the change reasons are typed apart.
        {...(props as React.ComponentProps<typeof Drawer>)}
        swipeDirection="right"
        dirty={dirty}
        discard={discard}
      >
        {trigger ? (
          <DrawerTrigger render={trigger}>{triggerChildren}</DrawerTrigger>
        ) : null}
        <DrawerContent
          size={size === "sm" ? "sm" : size === "default" ? "md" : "lg"}
          finalFocus={finalFocus}
          closeDisabled={closeDisabled}
          data-slot="form-dialog"
        >
          {form(DRAWER_PARTS)}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <ResponsiveDialog {...props} dirty={dirty} discard={discard}>
      {trigger ? (
        <ResponsiveDialogTrigger render={trigger}>
          {triggerChildren}
        </ResponsiveDialogTrigger>
      ) : null}
      <ResponsiveDialogContent
        size={size}
        finalFocus={finalFocus}
        closeDisabled={closeDisabled}
        data-slot="form-dialog"
      >
        {form(DIALOG_PARTS)}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

/** The form's parts in each layout; both take the same props where FormDialog uses them. */
const DIALOG_PARTS = {
  Header: ResponsiveDialogHeader,
  Title: ResponsiveDialogTitle,
  Description: ResponsiveDialogDescription,
  Body: ResponsiveDialogBody,
  Footer: ResponsiveDialogFooter,
  Close: ResponsiveDialogClose,
};
const DRAWER_PARTS = {
  Header: DrawerHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Close: DrawerClose,
} as unknown as typeof DIALOG_PARTS;

/**
 * `FormDialogFields` — the body's field grid: one column on a phone, two from 640px. A field that
 * needs the full width (a name, an address line) takes `className="sm:col-span-2"`.
 *
 * @example
 * <FormDialogFields>
 *   <Field className="sm:col-span-2">…Name…</Field>
 *   <Field>…Type…</Field>
 *   <Field>…Owner…</Field>
 * </FormDialogFields>
 */
export function FormDialogFields({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="form-dialog-fields"
      className={cn(
        "grid min-w-0 grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `FormDialogOptional`. */
export interface FormDialogOptionalProps extends Omit<
  React.ComponentProps<typeof Collapsible>,
  "children" | "title"
> {
  /** The closed line's words ("Add address"). */
  label: React.ReactNode;
  /** The open group's title ("Address"). */
  title: React.ReactNode;
  /** The group's fields, usually a `FormDialogFields`. @default undefined */
  children?: React.ReactNode;
}

/**
 * `FormDialogOptional` — an optional group of fields folded behind one quiet line ("+ Add
 * address") until it is opened; open, its title sits over its fields. Folded fields keep their
 * values. Start it open (`defaultOpen`) when the record already has them.
 *
 * @example
 * <FormDialogOptional label="Add address" title="Address">
 *   <FormDialogFields>…</FormDialogFields>
 * </FormDialogOptional>
 */
export function FormDialogOptional({
  label,
  title,
  className,
  children,
  ...props
}: FormDialogOptionalProps) {
  return (
    <Collapsible
      data-slot="form-dialog-optional"
      className={cn("group/optional flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <CollapsibleTrigger
        render={
          <Button
            {...addRowButtonProps}
            // The one add-row action, in ink like the fields' own "Add …" (add-row).
            className={cn(addRowHangClasses, "group-data-open/optional:hidden")}
          />
        }
      >
        <Plus aria-hidden />
        {label}
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted className="flex min-w-0 flex-col gap-3">
        <p
          data-slot="form-dialog-optional-title"
          className="text-sm font-medium text-foreground"
        >
          {title}
        </p>
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
