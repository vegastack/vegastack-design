// @vegastack combobox@0.226.0 sha256-xsvYxJg+Yk9vm/U1kpiptV8zDC/3kD6o32b01Ib4DVA=

"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";

import { useQuietFocus } from "@/lib/quiet-focus";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ChevronDownIcon, XIcon, CheckIcon } from "lucide-react";

import {
  ItemDescriptionContext,
  useItemDescriptionId,
} from "@/components/ui/item";

const Combobox = ComboboxPrimitive.Root;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  onFocus,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      onFocus={useQuietFocus(onFocus)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({
  className,
  "aria-label": ariaLabel = "Clear selection",
  ...props
}: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      /*
       * API-34: the × is muted until hovered, and it is a keyboard stop while the list is closed —
       * Base UI ships it at `tabIndex={-1}`, which left a keyboard user no way to clear. While the
       * list is open Base UI hides everything outside it from assistive technology, so it drops
       * back out of the tab order then (A11Y-9); the input's own keys still work there.
       */
      render={(renderProps, state) => (
        <InputGroupButton
          {...renderProps}
          variant="ghost"
          size="icon-xs"
          aria-label={ariaLabel}
          tabIndex={state.open ? -1 : 0}
          className={cn(
            "text-muted-foreground hover:text-foreground",
            renderProps.className,
          )}
        />
      )}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

/**
 * API-34: Escape never clears. Base UI's closed field answers it by dropping the value (every chip
 * of a multiple one) and swallowing the key, so a dialog around it never heard it. With the list
 * open Escape closes the list and drops typed, unpicked text; closed, it belongs to what is around.
 */
function keepOnEscape(
  event: Parameters<NonNullable<ComboboxPrimitive.Input.Props["onKeyDown"]>>[0],
) {
  if (
    event.key === "Escape" &&
    event.currentTarget.getAttribute("aria-expanded") !== "true"
  )
    event.preventBaseUIHandler();
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  onKeyDown,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean;
  showClear?: boolean;
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          keepOnEscape(event);
        }}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            aria-label="Show suggestions"
            /*
             * API-26: inside a `Field`, Base UI hands the Field label's id to `Combobox.Trigger`
             * as `aria-labelledby`, which outranks `aria-label` — so this secondary toggle took
             * the field's name and a second element answered to it. The input is the one control
             * the Field names; the toggle keeps its own name. An explicit `undefined` wins Base
             * UI's prop merge.
             */
            aria-labelledby={undefined}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
            /*
             * A11Y-9: what is hidden from assistive technology must not be reachable by keyboard.
             * While the popup is open Base UI marks this whole addon `aria-hidden="true"` (it is
             * outside the popup, and the input beside it is the anchor it keeps exposed), so a
             * tabbable control in here is a tab stop no screen reader will name — axe `serious
             * aria-hidden-focus`. Base UI's own `Combobox.Clear`, the addon's other control, ships
             * `tabIndex={-1}` for the same reason, and APG's editable combobox keeps its popup
             * toggle out of the tab sequence because the `role="combobox"` input beside it already
             * opens the list. Mouse and touch are untouched, which is why this is not `inert` on
             * the addon. The STANDALONE `ComboboxTrigger` — the Popup composition, where the
             * trigger IS the control — keeps its tab stop: the attribute is set here, at the one
             * call site that puts a button inside the region Base UI hides.
             */
            tabIndex={-1}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  children,
  loading = false,
  error,
  onRetry,
  loadingLabel = "Loading…",
  errorLabel = "Couldn't load the options.",
  retryLabel = "Try again",
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  > & {
    /**
     * API-38: the options are being fetched — a spinner row (`loadingLabel`) so an async list is
     * never an empty popup.
     * @default false
     */
    loading?: boolean;
    /**
     * API-38: the options could not be fetched — an error row (`error` itself when a string, else
     * `errorLabel`) with a Try again button when `onRetry` is set. Wins over `loading`.
     * @default undefined
     */
    error?: React.ReactNode;
    /** API-38: fetch the options again. @default undefined */
    onRetry?: () => void;
    /** @default "Loading…" */
    loadingLabel?: React.ReactNode;
    /** @default "Couldn't load the options." */
    errorLabel?: React.ReactNode;
    /** @default "Try again" */
    retryLabel?: string;
  }) {
  const themeScope = useInternalThemeScope();

  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={FLOATING.collisionPadding}
        className={cn("isolate z-50", themeScope)}
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative has-[[data-selected],[aria-multiselectable=true]]:[--item-end:--spacing(8)] max-h-(--available-height) w-(--anchor-width) [--combobox-room:min(100vw,var(--available-width,100vw))] max-w-(--combobox-room) min-w-[min(var(--combobox-room),max(var(--anchor-width),--spacing(56)))] origin-(--transform-origin) overflow-hidden rounded-card bg-popover text-popover-foreground shadow-md border border-popover-border surface-popup data-open:duration-instant data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 *:data-[slot=input-group]:h-9 pointer-coarse:*:data-[slot=input-group]:h-11 *:data-[slot=input-group]:rounded-none *:data-[slot=input-group]:border-x-0 *:data-[slot=input-group]:border-t-0 *:data-[slot=input-group]:bg-transparent *:data-[slot=input-group]:shadow-none *:data-[slot=input-group]:[--input-focus:var(--border)] *:data-[slot=input-group]:[--input-hover:var(--border)] *:data-[slot=input-group]:[&>input]:ps-3.25 dark:*:data-[slot=input-group]:bg-transparent data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
            className,
          )}
          {...props}
        >
          {children}
          {loading || error ? (
            <div
              data-slot="combobox-status"
              data-state={error ? "error" : "loading"}
              role="status"
              aria-busy={error ? undefined : true}
              className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground"
            >
              {error ? (
                <>
                  <span className="min-w-0 flex-1">
                    {typeof error === "string" ? error : errorLabel}
                  </span>
                  {onRetry ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={onRetry}
                    >
                      {retryLabel}
                    </Button>
                  ) : null}
                </>
              ) : (
                <>
                  <Spinner />
                  {loadingLabel}
                </>
              )}
            </div>
          ) : null}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "relative my-1.25 max-h-[min(--spacing(70),calc(var(--available-height)---spacing(11.5)))] pointer-coarse:max-h-[min(--spacing(110),calc(var(--available-height)---spacing(13.5)))] overflow-y-auto scrollbar-shown overscroll-contain px-1.25 py-0 data-empty:my-0 data-empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <ComboboxPrimitive.Item
        data-slot="combobox-item"
        aria-describedby={description.id || undefined}
        className={cn(
          "relative flex w-full items-center gap-2 rounded-item py-1 pe-[var(--item-end,--spacing(2))] ps-2 text-sm pointer-coarse:touch-row pointer-coarse:ps-3 pointer-coarse:pe-10 outline-hidden select-none data-highlighted:bg-state-hover data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:[&:not([data-icon-tone],[data-icon-tone]_*,[data-slot=item-description],[data-slot=item-description]_*)]:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground data-highlighted:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        {...props}
      >
        {children}
        <ComboboxPrimitive.ItemIndicator
          render={
            <span
              data-slot="combobox-item-indicator"
              className="pointer-events-none absolute end-2 flex size-4 items-center justify-center pointer-coarse:end-3"
            />
          }
        >
          <CheckIcon className="pointer-events-none size-4" />
        </ComboboxPrimitive.ItemIndicator>
      </ComboboxPrimitive.Item>
    </ItemDescriptionContext.Provider>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  );
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn(
        "px-2 py-1.5 text-xs text-muted-foreground pointer-coarse:px-3 pointer-coarse:text-small",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  );
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "flex h-0 w-full justify-center overflow-hidden text-center text-sm text-muted-foreground group-data-empty/combobox-content:h-auto group-data-empty/combobox-content:py-2",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxStatus({
  className,
  visible = false,
  ...props
}: ComboboxPrimitive.Status.Props & { visible?: boolean }) {
  return (
    <ComboboxPrimitive.Status
      data-slot="combobox-status"
      data-visible={visible || undefined}
      className={cn(
        visible
          ? "px-2 py-1.5 text-sm text-muted-foreground empty:p-0"
          : "sr-only",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1.5 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  children,
  showClear = false,
  clearLabel = "Clear all",
  flat = false,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props & {
    /**
     * A grid cell is the field's box (link-picked): no border or fill of its own, the picks on one
     * line as the cell shows them, the search after them, cut at the cell's end rather than wrapped.
     * @default false
     */
    flat?: boolean;
    /** API-34: a × at the end of the field that removes every chip. @default false */
    showClear?: boolean;
    /** API-34: the clear-all control's accessible name. @default "Clear all" */
    clearLabel?: string;
  }) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      data-field-group=""
      data-flat={flat ? "" : undefined}
      className={cn(
        flat
          ? "flex h-full min-h-0 flex-nowrap items-center gap-1 overflow-hidden bg-transparent px-2 text-sm [&>[data-slot=combobox-chip]]:shrink-0"
          : "flex min-h-8 flex-wrap items-center gap-1 rounded-control border border-border bg-transparent bg-clip-padding px-2.5 py-1 text-sm transition-[color,background-color,border-color] duration-quick ease-standard hover:border-input-hover has-[input:focus]:not-has-aria-invalid:border-input-focus has-aria-invalid:border-destructive has-data-[slot=combobox-chip]:px-1 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50",
        // API-34: the clear-all × holds the trailing edge in its own reserve, centred on the
        // field, so it never wraps alone onto a row of its own.
        showClear && "relative pe-8 has-data-[slot=combobox-chip]:pe-8",
        className,
      )}
      {...props}
    >
      {children}
      {showClear && (
        <ComboboxClear
          aria-label={clearLabel}
          className="absolute inset-y-0 end-1.5 my-auto"
        />
      )}
    </ComboboxPrimitive.Chips>
  );
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean;
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-[calc(--spacing(5.25))] w-fit items-center justify-center gap-1 rounded-chip bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pe-0",
        className,
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Remove"
              className="rounded-chip"
            />
          }
          className="-ms-1 opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({
  className,
  onKeyDown,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-h-6 min-w-16 flex-1 outline-hidden", className)}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        keepOnEscape(event);
      }}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxStatus,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
