// @vegastack record-files@0.205.10 sha256-txomMgky7v8jfJmzC43p83n9jeu+LqA4Vw9c+vHbpAs=

"use client";

import * as React from "react";
import { Download, LayoutGrid, List, Trash2, Upload } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  AttachmentGroup,
  AttachmentPreview,
  AttachmentSkeletons,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import type { RowAction } from "@/components/ui/data-table-parts";
import { Dropzone, type DropzoneActions } from "@/components/ui/dropzone";
import {
  FileCard,
  type FileCardSource,
  type FileCardThumb,
} from "@/components/ui/file-card";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import { ListError } from "@/components/ui/list-error";
import type { Agent } from "@/components/ui/person-hover-card";
import { RelativeTime } from "@/components/ui/relative-time";
import { toast, UndoToast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  useFileDrop,
  type FileDropRejection,
  type UseFileDropOptions,
} from "@/components/ui/use-file-drop";
import { formatBytes } from "@/lib/file-kind";

/* ------------------------------------------------------------------------------------------------
 * RecordFiles — the one files section for any record (API-50): a task's attachments, a company's
 * or deal's files, a table row's, a page's, a product's, a project's Files tab.
 *
 * It draws what the host passes: the files (`FileCard` rows in the list view, record cards in the
 * grid view), the uploads in flight (`FileCard upload`, with progress, Cancel and Try again), a quiet
 * "No files yet" line with Upload when there are none, skeleton rows while `files` is `null`, and
 * the failed load. Files come in by drop, paste (while focus is inside) or the Upload button, and
 * leave by Remove: the row goes at once, a toast offers Undo for ten seconds, and only then does
 * `onRemove` run, so Undo never offers back a file already gone. A file with `file` opens in the
 * file viewer, paging through every file in the section; one with `href` opens where it points.
 *
 * The DS uploads nothing: `onUpload` hands the host the picked files and the host feeds progress
 * back through `uploads`.
 * ----------------------------------------------------------------------------------------------*/

/** One file on the record. */
export interface RecordFile {
  /** Stable id. */
  id: string;
  /** The file name. */
  name: string;
  /**
   * MIME type: picks the type icon when there is no thumbnail.
   * @default undefined
   */
  contentType?: string | null;
  /**
   * Size in bytes, the meta line's first part ("2.2 MB").
   * @default undefined
   */
  size?: number | null;
  /**
   * When it was added, the meta line's second part ("3h").
   * @default undefined
   */
  addedAt?: Date | string | number | null;
  /**
   * Meta parts in place of size and time ("Page", "From family").
   * @default undefined
   */
  descriptions?: React.ReactNode[];
  /**
   * The stored thumbnail.
   * @default undefined
   */
  thumb?: FileCardThumb | null;
  /**
   * A local preview (an object URL) while there is no thumbnail yet.
   * @default undefined
   */
  preview?: string | null;
  /**
   * In place of the thumbnail or type icon — a lock, a page's emoji.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * The file as the viewer shows it. With it the row opens the viewer, and Download is offered
   * from its `downloadHref`.
   * @default undefined
   */
  file?: FileViewerItem;
  /**
   * Where the row opens instead, for something the viewer does not show (a page).
   * @default undefined
   */
  href?: string;
  /**
   * Where it came from — a comment, the Library — as a small icon before the name (list view).
   * @default undefined
   */
  source?: FileCardSource | null;
  /**
   * The agent that made it: "Made by <name>".
   * @default undefined
   */
  madeBy?: Agent | null;
  /**
   * Dim it (archived, inherited, no longer used); say why in `descriptions`.
   * @default false
   */
  muted?: boolean;
  /**
   * The host's own actions for its ⋯ menu (Save to Library, Go to comment), before Download and
   * Remove.
   * @default undefined
   */
  actions?: RowAction[];
  /**
   * Whether Remove is offered for it (a file that lives on a comment is removed there).
   * @default true
   */
  removable?: boolean;
}

/** A file uploading into the record. */
export interface RecordFileUpload {
  /** Stable id: what Cancel and Try again are called with. */
  id: string;
  /** The file name. */
  name: string;
  /** Its MIME type. */
  type: string;
  /** Progress, 0–100; `null` while preparing. */
  progress: number | null;
  /** The failure, shown with Try again. @default null */
  error?: string | null;
  /** The picked image as an object URL, shown while it uploads. @default undefined */
  preview?: string | null;
  /** The bytes are up and the upload is being completed. @default false */
  finishing?: boolean;
}

/** The words the section shows. */
export interface RecordFilesLabels {
  /** The Upload button. @default "Upload" */
  upload: string;
  /** The tier-2 empty line. @default "No files yet" */
  empty: string;
  /** While a drag is over the section. @default "Drop files to upload" */
  drop: string;
  /** The failed load. @default "Couldn't load the files." */
  failed: string;
  /** The view toggle's two names. @default "List view" / "Grid view" */
  listView: string;
  gridView: string;
  /** Remove in a file's menu. @default "Remove" */
  remove: string;
  /** Download in a file's menu. @default "Download" */
  download: string;
  /** The Undo toast. @default (name) => `Removed ${name}` */
  removed: (name: string) => string;
  /** A remove that failed. @default (name) => `Couldn't remove ${name}. Try again.` */
  removeFailed: (name: string) => string;
}

const DEFAULT_LABELS: RecordFilesLabels = {
  upload: "Upload",
  empty: "No files yet",
  drop: "Drop files to upload",
  failed: "Couldn't load the files.",
  listView: "List view",
  gridView: "Grid view",
  remove: "Remove",
  download: "Download",
  removed: (name) => `Removed ${name}`,
  removeFailed: (name) => `Couldn't remove ${name}. Try again.`,
};

/** What `uploadRef` exposes: open the file picker from a header button of the host's. */
export interface RecordFilesHandle {
  /** Open the file picker. */
  openPicker: () => void;
}

/** Props accepted by `RecordFiles`. */
export interface RecordFilesProps extends Pick<
  UseFileDropOptions,
  "accept" | "maxSize" | "maxFiles" | "multiple"
> {
  /** The record's files, newest first as the host orders them; `null` while they load. */
  files: readonly RecordFile[] | null;
  /**
   * Uploads in flight, drawn above the files.
   * @default []
   */
  uploads?: readonly RecordFileUpload[];
  /**
   * The person picked, dropped or pasted files. Without it there is no Upload, no drop and no
   * paste.
   * @default undefined
   */
  onUpload?: (files: File[]) => void;
  /**
   * Files the picker or a drop refused (type, size, count) — say why, in a toast.
   * @default undefined
   */
  onUploadRejected?: (rejections: FileDropRejection[]) => void;
  /** Cancel an upload. @default undefined */
  onCancelUpload?: (id: string) => void;
  /** Try an upload again after it failed. @default undefined */
  onRetryUpload?: (id: string) => void;
  /**
   * Remove a file, once its Undo window has passed. A rejected promise puts the row back and says
   * so. Without it there is no Remove.
   * @default undefined
   */
  onRemove?: (file: RecordFile) => void | Promise<void>;
  /**
   * Open a file your own way (a side viewer); without it a file with `file` opens the built-in
   * viewer, paging through the section.
   * @default undefined
   */
  onOpen?: (file: RecordFile) => void;
  /**
   * The person may change the record's files: Upload, drop, paste and Remove need it.
   * @default true
   */
  canEdit?: boolean;
  /**
   * `list` — 44px rows (a side panel, a tab); `grid` — record cards with a 48px thumbnail, three
   * across on a wide container.
   * @default undefined — uncontrolled, starting at `defaultView`
   */
  view?: "list" | "grid";
  /** The first view, uncontrolled. @default "list" */
  defaultView?: "list" | "grid";
  /** The view changed. @default undefined */
  onViewChange?: (view: "list" | "grid") => void;
  /**
   * The toolbar row: the view toggle and Upload, right-aligned. Off where the host's section header
   * carries its own add button (open the picker with `uploadRef`).
   * @default true
   */
  toolbar?: boolean;
  /**
   * Controls of the host's beside Upload ("Add from Library").
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * The files failed to load: the failed state with Try again (`onRetryLoad`).
   * @default false
   */
  error?: boolean;
  /** Load the files again. @default undefined */
  onRetryLoad?: () => void;
  /**
   * Open the file picker from outside (a section header's +).
   * @default undefined
   */
  uploadRef?: React.Ref<RecordFilesHandle>;
  /**
   * The words shown, in part or whole.
   * @default English
   */
  labels?: Partial<RecordFilesLabels>;
  /** Classes on the section's root. @default undefined */
  className?: string;
}

/**
 * Removals waiting out their Undo, one commit per removal (never keyed by file id: two sections
 * removing the same file each keep their own) — page-wide, so a section that unmounts (a closed
 * panel, a peek that navigated) still commits them when their toast closes, and a hidden page
 * commits them at once.
 */
const pending = new Set<() => void>();
let flushOnHide = false;
function armPageHide() {
  if (flushOnHide || typeof window === "undefined") return;
  flushOnHide = true;
  window.addEventListener("pagehide", () => {
    for (const commit of [...pending]) commit();
  });
}

/**
 * `RecordFiles` — a record's files: list or grid, upload by drop, paste or button with progress,
 * Remove with Undo, open in the file viewer, and the quiet "No files yet" line.
 *
 * @example
 * <RecordFiles
 *   files={files}
 *   uploads={uploads}
 *   onUpload={startUploads}
 *   onCancelUpload={cancel}
 *   onRetryUpload={retry}
 *   onRemove={(file) => removeAttachment(file.id)}
 *   canEdit={canEdit}
 * />
 */
export function RecordFiles({
  files,
  uploads = [],
  onUpload,
  onUploadRejected,
  onCancelUpload,
  onRetryUpload,
  onRemove,
  onOpen,
  canEdit = true,
  view: viewProp,
  defaultView = "list",
  onViewChange,
  toolbar = true,
  actions,
  error = false,
  onRetryLoad,
  uploadRef,
  labels: labelsProp,
  accept,
  maxSize,
  maxFiles,
  multiple,
  className,
}: RecordFilesProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [viewState, setViewState] = React.useState(defaultView);
  const view = viewProp ?? viewState;
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const picker = React.useRef<DropzoneActions>(null);
  const uploadable = canEdit && onUpload !== undefined;
  const removable = canEdit && onRemove !== undefined;

  React.useImperativeHandle(
    uploadRef,
    () => ({ openPicker: () => picker.current?.open() }),
    [],
  );

  const drop = useFileDrop({
    onFilesAccepted: (accepted) => onUpload?.(accepted),
    onFilesRejected: onUploadRejected,
    disabled: !uploadable,
    accept,
    maxSize,
    maxFiles,
    multiple,
  });
  const {
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    onPaste,
    ref: dropRef,
  } = drop.dropProps as typeof drop.dropProps & {
    ref: React.Ref<HTMLDivElement>;
  };
  const surface = uploadable
    ? { onDragEnter, onDragOver, onDragLeave, onDrop, onPaste, ref: dropRef }
    : {};

  const toggle = (id: string, on: boolean) =>
    setHidden((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const remove = (file: RecordFile) => {
    if (!onRemove) return;
    armPageHide();
    toggle(file.id, true);
    let settled = false;
    const commit = () => {
      if (settled) return;
      settled = true;
      pending.delete(commit);
      void Promise.resolve()
        .then(() => onRemove(file))
        .catch(() => {
          toggle(file.id, false);
          toast.add({ type: "error", title: labels.removeFailed(file.name) });
        });
    };
    pending.add(commit);
    toast.add({
      ...UndoToast({
        title: labels.removed(file.name),
        onUndo: () => {
          if (settled) return;
          settled = true;
          pending.delete(commit);
          toggle(file.id, false);
        },
      }),
      onClose: commit,
    });
  };

  const menuOf = (file: RecordFile): RowAction[] => {
    const menu: RowAction[] = [...(file.actions ?? [])];
    if (file.file?.downloadHref)
      menu.push({
        label: labels.download,
        icon: <Download aria-hidden />,
        render: <a href={file.file.downloadHref} download />,
      });
    if (removable && file.removable !== false)
      menu.push({
        label: labels.remove,
        icon: <Trash2 aria-hidden />,
        destructive: true,
        separatorBefore: true,
        onSelect: () => remove(file),
      });
    return menu;
  };

  const shown = (files ?? []).filter((file) => !hidden.has(file.id));
  const count = shown.length + uploads.length;
  const descriptionsOf = (file: RecordFile) =>
    file.descriptions ?? [
      file.size != null ? formatBytes(file.size) : null,
      file.addedAt != null ? (
        // Inline after the size: no 24px minimum width, so a short "8h" sits right after the
        // " · " instead of at the end of an empty box (its 24px height keeps the spacing exception).
        <RelativeTime
          key="at"
          date={file.addedAt}
          focusable={false}
          className="min-w-0"
        />
      ) : null,
    ];
  const card = (file: RecordFile, variant: "row" | "card") => (
    <FileCard
      key={file.id}
      size={variant === "row" ? "row" : "grid"}
      name={file.name}
      contentType={file.contentType}
      thumb={file.thumb}
      preview={file.preview}
      icon={file.icon}
      muted={file.muted}
      descriptions={descriptionsOf(file)}
      source={variant === "row" ? file.source : undefined}
      madeBy={file.madeBy}
      file={file.file}
      onOpen={onOpen && file.file ? () => onOpen(file) : undefined}
      href={file.file ? undefined : file.href}
      actions={menuOf(file)}
    />
  );

  const uploadButton = uploadable ? (
    <Button
      variant={count === 0 ? "outline" : "ghost"}
      size="xs"
      onClick={() => picker.current?.open()}
    >
      <Upload aria-hidden />
      {labels.upload}
    </Button>
  ) : null;

  let body: React.ReactNode;
  if (files === null && error)
    body = (
      <ListError
        title={labels.failed}
        onRetry={() => onRetryLoad?.()}
        className="py-6"
      />
    );
  else if (files === null)
    body = (
      <div role="status" aria-label="Loading files">
        <AttachmentSkeletons count={3} />
      </div>
    );
  else if (count === 0)
    body = (
      <div
        data-slot="record-files-empty"
        className="flex min-h-8 flex-wrap items-center gap-2"
      >
        <span className="me-auto text-sm text-muted-foreground">
          {labels.empty}
        </span>
        {uploadButton}
        {canEdit ? actions : null}
      </div>
    );
  else
    body = (
      <>
        {uploads.length > 0 ? (
          <AttachmentGroup
            layout="list"
            preview={false}
            role="list"
            data-slot="record-files-uploads"
          >
            {uploads.map((job) => (
              <FileCard
                key={job.id}
                size="grid"
                name={job.name}
                contentType={job.type}
                preview={job.preview}
                upload={{
                  progress: job.progress,
                  error: job.error ?? null,
                  finishing: job.finishing,
                  onCancel: onCancelUpload
                    ? () => onCancelUpload(job.id)
                    : undefined,
                  onRetry: onRetryUpload
                    ? () => onRetryUpload(job.id)
                    : undefined,
                }}
              />
            ))}
          </AttachmentGroup>
        ) : null}
        {shown.length > 0 ? (
          view === "grid" ? (
            <AttachmentGroup
              layout="cards"
              role="list"
              data-slot="record-files-grid"
            >
              {shown.map((file) => card(file, "card"))}
            </AttachmentGroup>
          ) : (
            <AttachmentPreview>
              <ul
                data-slot="record-files-list"
                // Two-line rows need air between them (C29).
                className="flex min-w-0 flex-col gap-1"
              >
                {shown.map((file) => card(file, "row"))}
              </ul>
            </AttachmentPreview>
          )
        ) : null}
      </>
    );

  return (
    <div
      {...surface}
      data-slot="record-files"
      data-view={view}
      data-dragging={drop.isDragging ? "" : undefined}
      className={cn("relative flex min-w-0 flex-col gap-2", className)}
    >
      {toolbar && count > 0 ? (
        <div
          data-slot="record-files-toolbar"
          className="flex min-h-7 items-center justify-end gap-1"
        >
          {canEdit ? actions : null}
          {uploadButton}
          <ToggleGroup
            size="sm"
            spacing={0}
            deselectable={false}
            value={[view]}
            onValueChange={(next) => {
              const value = next[0] as "list" | "grid" | undefined;
              if (!value || value === view) return;
              setViewState(value);
              onViewChange?.(value);
            }}
          >
            <ToggleGroupItem value="list" aria-label={labels.listView}>
              <List aria-hidden />
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" aria-label={labels.gridView}>
              <LayoutGrid aria-hidden />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      ) : null}
      {body}
      {drop.isDragging ? (
        <div
          aria-hidden
          data-slot="record-files-drop"
          className="pointer-events-none absolute inset-0 z-20 flex motion-pop-in items-center justify-center gap-2 rounded-card bg-raised/90 text-sm font-medium text-foreground"
        >
          <Upload className="size-4" />
          {labels.drop}
        </div>
      ) : null}
      {uploadable ? (
        <div className="sr-only">
          <Dropzone
            className="hidden"
            aria-label={labels.upload}
            actionsRef={picker}
            paste={false}
            accept={accept}
            maxSize={maxSize}
            maxFiles={maxFiles}
            multiple={multiple}
            onFilesAccepted={(accepted) => onUpload?.(accepted)}
            onFilesRejected={onUploadRejected}
          >
            {null}
          </Dropzone>
          <drop.Announcer />
        </div>
      ) : null}
    </div>
  );
}
