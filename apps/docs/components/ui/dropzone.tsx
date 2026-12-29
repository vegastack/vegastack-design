// @vegastack dropzone@0.223.1 sha256-geGD9kEwrVL/TyTCIB+KyzzcguxUnC7sNz6rcx93c2g=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import { quietFocus } from "@/lib/quiet-focus";
import { ImageUpIcon } from "lucide-react";
import {
  useFileDrop,
  type FileDropRejection,
  type UseFileDropOptions,
} from "@/components/ui/use-file-drop";

/* ---
`Dropzone` is deliberately THIN: acquisition only. Everything behavioural — drag-depth
handling, directory traversal, accept matching, the paste path, typed rejections, the
announcements, the window-level preventDefault — lives in `use-file-drop`, so a
rich-text composer gets the behaviour with none of this surface. And everything after
acquisition — per-file upload state, progress, retries — is `Attachment`'s territory
("it owns no upload logic, only the visual state machine"): the two meet at a plain
`File[]` callback and share the rejection/state vocabulary.

The a11y model is the ENGINE'S, made honest: the drop surface is the focusable
control (`role="button"`, named via `aria-label`, `tabIndex=0`, Enter/Space opens the
picker through the engine's keydown), and the real `<input type="file">` behind it is
the display:none form/picker bridge — not a tab stop. The engine's root ref is
load-bearing (keyboard activation AND drag-depth counting both check it), so the
consumer ref is MERGED with it below, never assigned over it. That input is this
file's one `RAW_INTERACTIVE_EXEMPTIONS` entry — the engine's prop-getter must attach
to a native input, and no VegaStack control can substitute for the file-picker bridge.

Deliberately NOT done here:
- No `attachments` prop and no internal `Attachment` rendering — the host owns the
  staged-file list and its lifecycle.
- No second drawing of an empty page. With no children the surface draws its own compact target: a
  dashed line of `label` (and `hint`), for a form's step or a dialog. A page's empty state composes
  `Empty` as children, whose root already carries `border-dashed` (add `border` to draw it).
--- */

/** What `Dropzone`'s `actionsRef` exposes. */
export interface DropzoneActions {
  /** Open the file picker from a control outside the surface. */
  open: () => void;
  /**
   * Open a folder picker (a `directories` dropzone) — for an "Upload folder" button beside the
   * surface, never inside it: the surface is itself the control.
   */
  openDirectory: () => void;
}

/** Props accepted by `Dropzone`. */
export interface DropzoneProps extends Omit<
  UseFileDropOptions,
  "onFilesAccepted" | "onFilesRejected"
> {
  /**
   * Receives the accepted files of each drop/paste/browse batch. Pass it, `onEntriesAccepted`,
   * or both.
   * @default undefined
   */
  onFilesAccepted?: (files: File[]) => void;
  /**
   * Receives the refused files of a batch, with typed reasons.

   * @default undefined
   */
  onFilesRejected?: (rejections: FileDropRejection[]) => void;
  /**
   * Accessible name for the drop surface (the focusable control).
   * @default `label` and `hint`, or "Upload files" with children
   */
  "aria-label"?: string;
  /**
   * The words of the built-in target ("Drop the 12 W file here, or browse"). Not shown with children.
   * @default "Drag files here, or browse" ("Drag a file here, or browse" without `multiple`)
   */
  label?: string;
  /**
   * A second line of the built-in target: what it accepts ("1 to 10 images · JPEG, PNG or WebP").
   * The target grows to make room for it.
   * @default undefined
   */
  hint?: string;
  /**
   * The built-in target's icon.
   * @default <ImageUpIcon />
   */
  icon?: React.ReactNode;
  /**
   * What is wrong ("Add at least one image"): the target's line turns destructive and this shows
   * under it, said aloud.
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * An idle affordance of your own, in place of the built-in target — a page's
   * `Empty className="border"`, a card, an image.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * Force the drag-over presentation without a real drag. A drag-over state can only be produced
   * by a live `DataTransfer`, which a static documentation example and the behaviour-contract lane
   * cannot synthesise — so the two states would otherwise be undocumented and unverified. It
   * paints only: the engine still owns the real `data-dragging`/`data-drag-invalid` attributes and
   * a live drag always wins over this prop.
   * @default undefined
   */
  dragState?: "dragging" | "drag-invalid";
  /** Extra classes for the drop surface.
   * @default undefined
   */
  className?: string;
  /**
   * Imperative handle: `open()` / `openDirectory()` the picker from a control outside the surface.
   * @default undefined
   */
  actionsRef?: React.Ref<DropzoneActions>;
  /**
   * Ref forwarded to the drop surface (`data-slot="dropzone"`).

   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * `Dropzone` — the visual shell over `use-file-drop`: a click-to-browse,
 * drop-and-paste surface with a real hidden `<input type="file">` as the
 * accessible control. The surface itself gains an inset stroke while a payload hovers —
 * primary when it can be accepted, destructive when it cannot — so the feedback
 * does not depend on what is inside it. `data-dragging` and `data-drag-invalid`
 * stay on the surface for the `group-data-[…]/dropzone` idiom, so a child can
 * follow the drag state — an `Empty className="border"`, say, tinting its border
 * in step with the stroke.
 *
 * With no children it draws its own dashed target: one line, or two with a `hint`.
 *
 * @example
 * <Dropzone hint="1 to 10 images · JPEG, PNG or WebP" error={errors.images}
 *   accept={{ "image/*": [".jpg", ".png", ".webp"] }} maxFiles={10} onFilesAccepted={add} />
 *
 * @example
 * <Dropzone
 *   accept={{ "image/*": [".png", ".jpg"] }}
 *   onFilesAccepted={(files) => stageUploads(files)}
 *   onFilesRejected={(rejections) => flagRejections(rejections)}
 * >
 *   <Empty className="border">
 *     <EmptyHeader>
 *       <EmptyTitle>Drop images here</EmptyTitle>
 *       <EmptyDescription>or click to browse — PNG or JPG</EmptyDescription>
 *     </EmptyHeader>
 *   </Empty>
 * </Dropzone>
 * <AttachmentGroup>…render the staged files with Attachment…</AttachmentGroup>
 *
 * // A folder upload: paths come back relative to the dropped or picked folder.
 * const actions = React.useRef<DropzoneActions>(null);
 * <Dropzone directories maxFiles={500} actionsRef={actions} onEntriesAccepted={stageTree}>…</Dropzone>
 * <Button onClick={() => actions.current?.openDirectory()}>Upload folder</Button>
 */
export function Dropzone({
  onFilesAccepted,
  onFilesRejected,
  "aria-label": ariaLabelProp,
  label: labelProp,
  hint,
  icon,
  error,
  children,
  dragState,
  className,
  actionsRef,
  ref,
  ...options
}: DropzoneProps) {
  const label =
    labelProp ??
    (options.multiple === false
      ? "Drag a file here, or browse"
      : "Drag files here, or browse");
  const builtIn = children === undefined;
  const ariaLabel =
    ariaLabelProp ??
    (builtIn ? [label, hint].filter(Boolean).join(". ") : "Upload files");
  const errorId = React.useId();
  // `error={touched && "…"}`: false, like an empty string, is no error.
  const invalid = error != null && error !== false && error !== "";
  const drop = useFileDrop({ onFilesAccepted, onFilesRejected, ...options });
  const dropRef = React.useRef(drop);
  dropRef.current = drop;
  React.useImperativeHandle(
    actionsRef,
    () => ({
      open: () => dropRef.current.open(),
      openDirectory: () => dropRef.current.openDirectory(),
    }),
    [],
  );
  const {
    "data-dragging": dragging,
    "data-drag-invalid": dragInvalid,
    ref: engineRef,
    ...surfaceProps
  } = drop.dropProps as typeof drop.dropProps & {
    ref: React.RefObject<HTMLDivElement | null>;
  };
  // Both refs are load-bearing: the engine's gates its keyboard + drag-depth
  // paths on rootRef; the consumer's is the public contract. Merge, never pick.
  const mergedRef = React.useMemo(
    () => mergeRefs(engineRef, ref),
    [engineRef, ref],
  );

  return (
    <>
      <div
        {...surfaceProps}
        ref={mergedRef}
        onClick={(event) => {
          surfaceProps.onClick?.(event);
          // Back from the file window a browser would show the keyboard's tint after a mouse click.
          if (event.detail > 0) quietFocus(event.currentTarget);
        }}
        role="button"
        aria-label={ariaLabel}
        aria-disabled={options.disabled ? true : undefined}
        aria-describedby={invalid ? errorId : undefined}
        data-slot="dropzone"
        data-invalid={invalid ? "" : undefined}
        data-disabled={options.disabled ? "" : undefined}
        className={cn(
          "group/dropzone relative w-full min-w-0 cursor-pointer",
          // The built-in target is a block; a page's own content keeps the card corner.
          builtIn
            ? "rounded-block after:rounded-item"
            : "rounded-card after:rounded-block",
          // The SURFACE reflects the drag, not one privileged descendant: an inset
          // stroke 2px inside its `rounded-card` edge (on `rounded-block`, the nearest role
          // below, so the two curves stay close to parallel), primary while a valid payload
          // hovers and destructive when it cannot be accepted. Before this the
          // tint was a `[&_[data-slot=empty]]` border override, so a Dropzone
          // wrapping an image, a card, or any non-`Empty` child showed no
          // drag-over state at all (audit B8-07). The border-box pseudo-element is inset by its
          // own stroke width: WebKit counts even an `inset-0` pseudo-element's two border edges in
          // scrollable overflow. Moving both edges one spacing step inward keeps the paint inside
          // without clipping arbitrary children; the host's real focus outline stays independent.
          "outline-offset-0 after:pointer-events-none after:absolute after:inset-0.5 after:box-border after:content-['']",
          "data-dragging:after:border-2 data-dragging:after:border-primary/50",
          "data-drag-invalid:after:border-2 data-drag-invalid:after:border-destructive/50",
          options.disabled && "pointer-events-none opacity-50",
          className,
        )}
        data-dragging={dragging ?? (dragState === "dragging" ? "" : undefined)}
        data-drag-invalid={
          dragInvalid ?? (dragState === "drag-invalid" ? "" : undefined)
        }
      >
        {builtIn ? (
          <div
            data-slot="dropzone-target"
            className={cn(
              "flex w-full min-w-0 flex-col items-center justify-center gap-1 rounded-block border border-dashed px-4 text-center text-small text-muted-foreground state-layer",
              hint ? "min-h-24 py-3" : "min-h-14 py-2",
              invalid && "border-destructive",
            )}
          >
            <span className="flex max-w-full min-w-0 items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
              <span aria-hidden className="flex">
                {icon ?? <ImageUpIcon />}
              </span>
              <span className="min-w-0">{label}</span>
            </span>
            {hint ? <span className="text-xs">{hint}</span> : null}
          </div>
        ) : (
          children
        )}
      </div>
      {invalid ? (
        <p
          id={errorId}
          role="alert"
          data-slot="dropzone-error"
          className="mt-1.5 text-small text-destructive-text"
        >
          {error}
        </p>
      ) : null}
      {/* The form/picker bridge — display:none, never a tab stop, and a
          SIBLING of the surface: an interactive control may not contain
          another (axe nested-interactive). The engine reaches it by ref. */}
      <input {...drop.inputProps} />
      <drop.Announcer />
    </>
  );
}
