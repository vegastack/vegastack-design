// @vegastack responsive-dialog@0.182.1 sha256-6nO98EeA0zP96cp2q0JvxjDwTWqIqQgAh4fuAFd4gYE=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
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
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/* ------------------------------------------------------------------------------------------------
 * ResponsiveDialog — THE dialog (API-50: one component per job): a centred `Dialog` from `sm`
 * (640px) up and a bottom `Sheet` below it: the same header, body and footer, a drag handle, a footer that stays at the bottom and
 * clears the home indicator (safe-area inset). The consumer writes no layout code and no
 * `useMediaQuery` branch. The form follows the viewport while closed and is locked while open. Both are Base UI Dialog, so
 * the focus trap, Escape and focus return are the same in either. Reach for a plain `Dialog` only
 * where a phone must never get a sheet (there is no such case in the apps today).
 *
 * Motion (MOT-16): the dialog scales in on `quick` with `ease-enter` and leaves on `quick-exit`
 * with `ease-exit`; the sheet rises on `layout` and drops on `state-exit`. Exits are faster than
 * entries; reduced motion zeroes the durations (base.css).
 * ----------------------------------------------------------------------------------------------*/

/** MOT-16: the dialog form arrives on `quick` and leaves faster, on `quick-exit`. */
const DIALOG_MOTION =
  "duration-quick ease-enter data-closed:duration-quick-exit data-closed:ease-exit";
/** MOT-16: the sheet form rises on `layout` and drops on `state-exit`. */
const SHEET_MOTION =
  "duration-layout ease-enter data-ending-style:duration-state-exit data-ending-style:ease-exit";

const ResponsiveDialogContext = React.createContext(false);

/**
 * `useResponsiveMobile` — whether the nearest `ResponsiveDialog` is showing its phone (bottom
 * sheet) form: content that differs by form renders the right one, never a hidden copy.
 *
 * @example
 * const mobile = useResponsiveMobile();
 * return mobile ? <PhoneChoices /> : <CommandList>…</CommandList>;
 */
export function useResponsiveMobile(): boolean {
  return React.useContext(ResponsiveDialogContext);
}

/** Props for `ResponsiveDialog` — `Dialog`'s own. */
export type ResponsiveDialogProps = React.ComponentProps<typeof Dialog> & {
  /**
   * Viewport width (px) at and above which it is a Dialog; below it, a bottom Sheet. The default
   * is Tailwind's `sm`, so a phone in either orientation gets the sheet and a tablet the dialog.
   * @default 640
   */
  breakpoint?: number;
};

/**
 * `ResponsiveDialog` — the root: a `Dialog` on wide screens, a bottom `Sheet` on phones. Takes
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
      setOpenState(next);
      onOpenChange?.(next, details);
    }) as ResponsiveDialogProps["onOpenChange"],
  };
  return (
    <ResponsiveDialogContext.Provider value={mobile}>
      {mobile ? <Sheet {...rootProps} /> : <Dialog {...rootProps} />}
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
    <SheetTrigger {...props} />
  ) : (
    <DialogTrigger {...props} />
  );
}

/** Props for `ResponsiveDialogClose` — `DialogClose`'s own. */
export type ResponsiveDialogCloseProps = React.ComponentProps<
  typeof DialogClose
>;

/**
 * `ResponsiveDialogClose` — closes it, in either form.
 *
 * @example
 * <ResponsiveDialogClose render={<Button variant="secondary" />}>Cancel</ResponsiveDialogClose>
 */
export function ResponsiveDialogClose(props: ResponsiveDialogCloseProps) {
  return useResponsiveMobile() ? (
    <SheetClose {...props} />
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
 * phone sheet is always full width, as tall as its content up to 85% of the viewport, with a drag
 * handle at the top.
 *
 * @example
 * <ResponsiveDialogContent size="md">…</ResponsiveDialogContent>
 */
export function ResponsiveDialogContent({
  size,
  className,
  children,
  ...props
}: ResponsiveDialogContentProps) {
  if (useResponsiveMobile()) {
    return (
      <SheetContent
        side="bottom"
        data-responsive-dialog=""
        className={cn(SHEET_MOTION, "rounded-t-overlay", className)}
        {...props}
      >
        <div
          aria-hidden
          data-slot="responsive-dialog-handle"
          className="mx-auto mt-2 -mb-2 h-1 w-10 shrink-0 rounded-full bg-muted"
        />
        {children}
      </SheetContent>
    );
  }
  return (
    <DialogContent
      size={size}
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
    <SheetHeader className={cn("pb-0", className)} {...props} />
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
    <SheetTitle {...props} />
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
    <SheetDescription {...props} />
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
   * 16px apart by default, on the phone sheet and the desktop dialog alike. @default 4
   */
  gap?: 0 | 2 | 3 | 4 | 6;
}) {
  return useResponsiveMobile() ? (
    <SheetBody gap={gap} className={className} {...props} />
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
 * `ResponsiveDialogFooter` — the actions. On a phone it stays at the sheet's bottom and clears
 * the home indicator, in the phone sheet's one anatomy (L14): the close a quiet text action
 * ("Cancel", "Not now") on top, whatever variant it was given for the dialog, and the primary a
 * full-width pill last (OVL-31). The field above sits one header-step (12px) away.
 *
 * @example
 * <ResponsiveDialogFooter><Button>Add</Button></ResponsiveDialogFooter>
 */
export function ResponsiveDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return useResponsiveMobile() ? (
    <SheetFooter
      className={cn(
        "flex-col flex-nowrap items-stretch gap-1 pt-3 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] *:h-10 *:w-full",
        "*:data-[slot=sheet-close]:border-transparent *:data-[slot=sheet-close]:bg-transparent *:data-[slot=sheet-close]:text-muted-foreground *:data-[slot=sheet-close]:shadow-none dark:*:data-[slot=sheet-close]:border-transparent dark:*:data-[slot=sheet-close]:bg-transparent",
        className,
      )}
      {...props}
    />
  ) : (
    <DialogFooter className={className} {...props} />
  );
}

/* ------------------------------------------------------------------------------------------------
 * FormDialog — the create form's anatomy on `ResponsiveDialog` (polish Sales feedback,
 * 2026-12-15: "very thick modals, with long scrolls … modals can be slightly wider"):
 *
 *   Title                                        ×
 *   [Name ─────────────] [Type ──────]          two columns from 640px (`FormDialogFields`)
 *   [domain ──── Work ▾ · Primary] [⋯]           one row per repeating value (`MultiValueField`)
 *   + Add address                               optional groups folded (`FormDialogOptional`)
 *   ───────────────────────────── Cancel  Create   a sticky footer, the primary on the right
 *
 * `layout="drawer"` puts the same form in the side drawer instead (L26, OVL-33): inset on the right,
 * a sticky header and footer, its own scroll, and a bottom drawer with a handle on a phone.
 *
 * `lg` (672px) wide by default. A common create needs no body scroll: what isn't needed to create
 * the record goes to the record page, and what is optional folds behind a one-line "Add …".
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `FormDialog`. */
export interface FormDialogProps extends Omit<
  ResponsiveDialogProps,
  "children"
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
   * and closes.
   */
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  /** While saving: the primary is disabled and busy. @default false */
  pending?: boolean;
  /** The primary can't submit yet (a required field is empty). @default false */
  submitDisabled?: boolean;
  /** Something at the footer's start, such as "Open full form". @default undefined */
  footerStart?: React.ReactNode;
  /**
   * The popup's width. In the drawer layout `sm` is the drawer's `sm`, `default` its `md`, and
   * anything wider its `lg` (40rem). @default "lg"
   */
  size?: React.ComponentProps<typeof DialogContent>["size"];
  /**
   * Where the form opens: a centred dialog (a bottom sheet on a phone), or the side drawer (a bottom
   * drawer on a phone). A form over a page that people work in beside it takes `"drawer"` (L26).
   * @default "dialog"
   */
  layout?: "dialog" | "drawer";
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
 * `FormDialog` — a create or edit form in a `ResponsiveDialog`: the title, a body that scrolls only
 * if it must, and a sticky footer with Cancel and the primary on the right. It renders the `form`,
 * so Enter submits and the primary is a real submit button.
 *
 * @example
 * <FormDialog open={open} onOpenChange={setOpen} title="New company" onSubmit={create}>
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
  submitDisabled = false,
  footerStart,
  size = "lg",
  layout = "dialog",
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
      onSubmit={(event) => {
        event.preventDefault();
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
      <parts.Footer data-slot="form-dialog-footer">
        {footerStart ? (
          <div className="flex min-w-0 items-center sm:me-auto">
            {footerStart}
          </div>
        ) : null}
        <parts.Close render={<Button variant="secondary" />}>
          {cancelLabel}
        </parts.Close>
        <Button
          type="submit"
          disabled={pending || submitDisabled}
          aria-busy={pending || undefined}
        >
          {submitLabel}
        </Button>
      </parts.Footer>
    </form>
  );

  if (layout === "drawer") {
    const { open, defaultOpen, onOpenChange, modal } = props;
    return (
      <Drawer
        swipeDirection="right"
        open={open}
        defaultOpen={defaultOpen}
        modal={modal}
        onOpenChange={
          onOpenChange as React.ComponentProps<typeof Drawer>["onOpenChange"]
        }
      >
        {trigger ? (
          <DrawerTrigger render={trigger}>{triggerChildren}</DrawerTrigger>
        ) : null}
        <DrawerContent
          size={size === "sm" ? "sm" : size === "default" ? "md" : "lg"}
          finalFocus={finalFocus}
          data-slot="form-dialog"
        >
          {form(DRAWER_PARTS)}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <ResponsiveDialog {...props}>
      {trigger ? (
        <ResponsiveDialogTrigger render={trigger}>
          {triggerChildren}
        </ResponsiveDialogTrigger>
      ) : null}
      <ResponsiveDialogContent
        size={size}
        finalFocus={finalFocus}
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
