// @vegastack file-card@0.234.0 sha256-IKdCp8SDtJqiLG1+MBqC873qAZmuHbtoTDSq94ce2kA=

import * as React from "react";
import { cn } from "@vegastack/design";
import { MoreHorizontal, RefreshCwIcon, XIcon } from "lucide-react";

import type { Agent } from "@/components/ui/person-hover-card";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentProgress,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";
import {
  RowActionMenuItems,
  pickShortcut,
  type RowAction,
} from "@/components/ui/data-table-parts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import type { FilePreviewProps } from "@/components/ui/file-preview";
import { FileTile } from "@/components/ui/file-tile";
import { Image } from "@/components/ui/image";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  FILE_KIND_FILL,
  FileTypeIcon,
  fileKindOf,
  fileNameOf,
} from "@/lib/file-kind";

/** An error says what to do next, so its line wraps instead of ending in an ellipsis. */
const ERROR_WRAPS = "group-data-[state=error]/attachment:whitespace-normal";

const noop = () => {};

/** A file's small preview image: structurally the same as a `FileViewerItem`'s `thumb`. */
export type FileCardThumb = {
  /** The thumbnail URL. */
  src: string;
  /** Accepted so a stored file's thumb can be passed as is; the card shows `src`. */
  srcSet?: string;
  /** A tiny blurred preview (data URL), shown until the thumbnail has loaded. */
  blur?: string | null;
};

/**
 * "Made by"'s name loads its hover-card wrapper after the card renders: the plain name shows until
 * then, so a file card carries nothing for it up front.
 */
const AgentNameLoader = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/person-hover-card").then((m) => ({
    default: m.AgentName,
  })),
);

// The previewed card (`size="lg"`) loads the first time one shows: a row or a tile never carries
// the preview's frame and readers. Until it arrives, its frame and three lines hold the space.
const LazyFilePreview = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/file-preview").then((m) => ({
    default: m.FilePreview,
  })),
);

/**
 * A `FileCard`'s size (DS-2.28): a side panel's `row`, a `grid` tile, `lg`, the file previewed, or
 * `chip`, a file under a thread's words (CMT-1).
 */
export type FileCardSize = "row" | "grid" | "lg" | "chip";

/** A file uploading in place of the card (DS-2.28). */
export interface FileCardUpload {
  /** Upload progress, 0–100; `null` while preparing (indeterminate). */
  progress: number | null;
  /** The bytes are up and the upload is being completed: Cancel is disabled. @default false */
  finishing?: boolean;
  /** The failure reason: the error state, with Try again given `onRetry`. @default null */
  error?: string | null;
  /** Cancel the upload; without it Cancel is disabled. @default undefined */
  onCancel?: () => void;
  /** Try again after an error. @default undefined */
  onRetry?: () => void;
  /** The upload's own text and names. @default undefined */
  labels?: UploadCardLabels;
}

/** Props of {@link FileCard} at `row` and `grid` (and the old tile sizes, kept until R2). */
export interface FileCardBaseProps {
  /** The file name: the card's title. */
  name: string;
  /**
   * MIME type, which picks the type icon when there is no thumbnail.
   * @default undefined
   */
  contentType?: string | null;
  /**
   * The stored thumbnail. With it (or `preview`) the media shows the image instead of a type icon; at `size="row"` only an image or a video does.
   * @default undefined
   */
  thumb?: FileCardThumb | null;
  /**
   * In place of the thumbnail or type icon — a lock, a page's emoji.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * The lines under the name (size, who, when). The first reads in tabular figures; a `null`
   * entry is skipped.
   * @default undefined
   */
  descriptions?: React.ReactNode[];
  /**
   * The file this card stands for. With it the whole card is one "Open {name}" button that opens
   * the file viewer — the enclosing group's preview, or `onOpen` — and `href` is ignored.
   * @default undefined
   */
  file?: FileViewerItem;
  /**
   * Called instead of the built-in viewer when the card is opened. Needs `file`.
   * @default undefined
   */
  onOpen?: (file: FileViewerItem) => void;
  /**
   * Make the whole card a link, for a file that opens elsewhere: a download for a file the viewer
   * cannot show, or a page to navigate to. Ignored when `file` is set.
   * @default undefined
   */
  href?: string;
  /**
   * With `href`: the link downloads the file instead of navigating, and is named "Download {name}".
   * @default false
   */
  download?: boolean;
  /**
   * With `href`: the link's `target`. `_blank` also sets `rel="noopener"` and names the link
   * "Open {name} in a new tab".
   * @default undefined
   */
  target?: React.HTMLAttributeAnchorTarget;
  /**
   * Dim the media (the file is no longer in use); say why in `descriptions`.
   * @default false
   */
  muted?: boolean;
  /**
   * The ⋯ menu, named "Actions for {name}". Empty (and no `extra`) draws no actions.
   * @default []
   */
  actions?: RowAction[];
  /**
   * Controls before the ⋯ menu (a "Go to comment" link, a remove button).
   * @default undefined
   */
  extra?: React.ReactNode;
  /**
   * The picked image's local preview (an object URL): shown while there is no thumbnail yet, and
   * under the thumbnail until it loads, so the card never flashes blank.
   * @default undefined
   */
  preview?: string | null;
  /**
   * `row`: a side panel's file row (as `variant="row"`); `grid`: a tile for a grid or list of
   * files (as `variant="card"`); `chip`: a file under a comment's or an email's words — 44px, a
   * 28px tile in its type colour, the name and its size under it, as wide as the name (at most
   * 240px); it opens the viewer, which downloads, so it draws no ⋯ (`extra` still shows); `lg`:
   * the file previewed (`FileCardPreviewProps`). The tile sizes
   * `xs`, `sm` and `default` are kept until R2 (they draw a `grid` tile at that size).
   * @default the `variant`'s size (`grid` for `card`)
   */
  size?: Exclude<FileCardSize, "lg"> | "xs" | "sm" | "default";
  /**
   * The file is still uploading: its progress, or its error with Try again, and Cancel, laid out
   * as this card.
   * @default undefined
   */
  upload?: FileCardUpload | null;
  /**
   * Override the built-in link and menu names (for another language or wording). Each is given
   * the file name.
   * @default undefined
   */
  labels?: FileCardLabels;
  /**
   * `card` — a bordered tile for a grid or list of files; `row` — a side panel's file row: 44px,
   * borderless, a 20px type icon or thumbnail, the name, one muted meta line (`descriptions`
   * joined with " · "), an optional `source` icon just after the name, and its actions only on
   * hover or focus (always on touch), taking no room until then. A row renders its own `<li>`: put rows in a `RecordPanelList`, so they share the
   * other rows' left edge.
   * Kept until R2: new code sets `size` (`row` | `grid`).
   * @default "card"
   */
  variant?: "card" | "row";
  /**
   * `row`: where the file came from — a comment, the Library — as a 14px icon on the name's line,
   * just after the name, named by its tooltip.
   * @default undefined
   */
  source?: FileCardSource | null;
  /**
   * The agent that made the file: "Made by <name>" after the description lines. The name opens the
   * agent's card (loaded on first hover or focus) unless the whole card is a link.
   * @default undefined
   */
  madeBy?: Agent | null;
}

/**
 * Props of {@link FileCard} at `size="lg"`: the file previewed in place, as `FilePreview` draws it
 * (Markdown formatted, a sheet's first rows, a PDF's first page, an image, a video, audio). Its
 * byte size is `bytes`, since `size` names the card's size.
 */
export interface FileCardPreviewProps extends Omit<FilePreviewProps, "size"> {
  /** The previewed card. */
  size: "lg";
  /** Its size in bytes: "1.2 KB" in the header. @default undefined */
  bytes?: number | null;
}

/** Props of {@link FileCard}. */
export type FileCardProps = FileCardBaseProps | FileCardPreviewProps;

/** Where a `FileCard` row's file came from: an icon, named by its tooltip ("From a comment"). */
export interface FileCardSource {
  /** The 16px icon. */
  icon: React.ReactNode;
  /** Its tooltip and accessible name. */
  label: string;
}

/** The names `FileCard` gives its link and menu; override them through `labels`. */
export interface FileCardLabels {
  /** The ⋯ menu button. Default: "Actions for {name}". */
  actions?: (name: string) => string;
  /** The `download` link. Default: "Download {name}". */
  download?: (name: string) => string;
  /** The `target="_blank"` link. Default: "Open {name} in a new tab". */
  openInNewTab?: (name: string) => string;
  /** The plain `href` link. Default: "Open {name}". */
  open?: (name: string) => string;
}

/** The lg card while its preview loads: the preview's frame, its name and three lines. */
function FilePreviewFallback({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <div
      data-slot="file-preview"
      data-state="loading"
      aria-busy="true"
      className={cn(
        "flex max-w-2xl min-w-0 flex-col gap-3 rounded-card border border-thread-hairline p-4 text-sm max-sm:p-3",
        className,
      )}
    >
      <span className="flex min-h-5 min-w-0 items-center text-sm font-semibold text-foreground">
        <span className="truncate">{name}</span>
      </span>
      <div aria-hidden="true" className="flex flex-col gap-2 py-1">
        <span className="h-3 w-11/12 rounded-mark bg-muted" />
        <span className="h-3 w-3/4 rounded-mark bg-muted" />
        <span className="h-3 w-3/5 rounded-mark bg-muted" />
      </div>
    </div>
  );
}

/**
 * `FileCard` — one file as a card: its thumbnail (or type icon), name, description lines ("Made by
 * <agent>" last when an agent made it) and a ⋯ menu of `actions`. Give it a `file` and the whole card opens the viewer; give it an `href` and
 * the whole card is a link (a download, or a page elsewhere). Put cards in an `AttachmentGroup`
 * (`layout="cards"` for a responsive grid) with `role="list"`; each card is a `listitem`.
 *
 * @example
 * <RecordPanelList>
 *   <FileCard
 *     variant="row"
 *     name="spec-sheet.pdf"
 *     contentType="application/pdf"
 *     descriptions={["2.2 MB", "3w ago"]}
 *     source={{ icon: <MessageSquare />, label: "From a comment" }}
 *     file={file}
 *     actions={[{ label: "Remove", onSelect: remove, destructive: true }]}
 *   />
 * </RecordPanelList>
 * @example
 * <AttachmentGroup layout="cards" role="list">
 *   <FileCard
 *     name="spec-sheet.pdf"
 *     contentType="application/pdf"
 *     descriptions={["PDF · 2.4 MB"]}
 *     href="/files/spec-sheet.pdf"
 *     download
 *     actions={[{ label: "Remove", onSelect: remove, destructive: true }]}
 *   />
 * </AttachmentGroup>
 */
export function FileCard(props: FileCardProps) {
  if (props.size === "lg") {
    const { size: _lg, bytes, ...preview } = props;
    return (
      <React.Suspense
        fallback={
          <FilePreviewFallback
            name={fileNameOf(preview)}
            className={preview.className}
          />
        }
      >
        <LazyFilePreview {...preview} size={bytes} />
      </React.Suspense>
    );
  }
  return <FileCardTile {...props} />;
}

function FileCardTile({
  name,
  contentType,
  thumb,
  icon,
  descriptions,
  file,
  onOpen,
  href,
  download = false,
  target,
  muted,
  actions = [],
  extra,
  preview,
  size,
  upload,
  labels,
  variant = "card",
  source,
  madeBy,
}: FileCardBaseProps) {
  const src = thumb?.src ?? preview;
  const link = href !== undefined && file === undefined;
  const row = size === "row" || (size === undefined && variant === "row");
  // `size="row"` is the designed row (DS-2.28): a 28px FileTile in its type colour, the name, the
  // meta at the row's end, 40px. The old `variant="row"` keeps its look until R2.
  const designed = size === "row";
  // `size="chip"`: a file in a thread (CMT-1), a 28px FileTile, the name over its size.
  const chip = size === "chip";
  const tileSize =
    size === "grid" || size === "row" || size === "chip" ? undefined : size;
  if (upload) {
    return (
      <UploadCard
        name={name}
        type={contentType ?? ""}
        preview={preview}
        size={row ? undefined : tileSize}
        progress={upload.progress}
        error={upload.error ?? null}
        finishing={upload.finishing}
        cancellable={upload.onCancel !== undefined}
        onCancel={upload.onCancel ?? noop}
        onRetry={upload.onRetry}
        labels={upload.labels}
      />
    );
  }
  // A clickable card is the action, so its name opens no card of its own; otherwise the name is
  // text up front and its card's module loads on the first hover or focus.
  const made = madeBy ? (
    <span data-slot="file-card-made-by">
      Made by{" "}
      {file !== undefined || link ? (
        madeBy.name
      ) : (
        <React.Suspense fallback={madeBy.name}>
          <AgentNameLoader agent={madeBy} lazy variant="compact" />
        </React.Suspense>
      )}
    </span>
  ) : null;
  const lines = [...(descriptions ?? []), made].filter((line) => line != null);
  // COL-33: a card's media waits in its kind's type colour — the icon tile, and the ground under a
  // thumbnail until it loads. A row's 20px icon and a caller's own `icon` stay neutral.
  const typeFill =
    !row && !chip && !icon
      ? FILE_KIND_FILL[fileKindOf(contentType, name)]
      : undefined;
  // A chip that opens the viewer draws no ⋯ (the viewer downloads); one that can't open keeps its
  // actions, so its file is never out of reach.
  const menu =
    chip &&
    (file !== undefined || onOpen !== undefined || href !== undefined) &&
    preview !== false
      ? []
      : actions;
  const card = (
    <Attachment
      role={row ? undefined : "listitem"}
      muted={muted}
      file={file}
      onOpen={onOpen}
      size={row ? "default" : tileSize}
      data-variant={row ? "row" : "card"}
      data-size={row ? "row" : chip ? "chip" : "grid"}
      className={
        chip
          ? // 44px on the surface beneath: the tile centred in 8px, the two lines in 6px; as wide as
            // the name, up to 240px.
            "max-w-60 min-w-0 flex-nowrap items-center gap-2.5 rounded-item bg-transparent has-data-[slot=attachment-content]:py-1.25 has-data-[slot=attachment-content]:ps-2.5 has-data-[slot=attachment-content]:pe-3 has-data-[slot=attachment-media]:py-1.25 has-data-[slot=attachment-media]:ps-2.5 has-data-[slot=attachment-media]:pe-3"
          : row
            ? // 44px and borderless, 8px in (RecordPanelItem's edge); its padding overrides the
              // tile's own, which is set per part present.
              cn(
                "w-full min-w-0 flex-nowrap items-center rounded-item border-0 bg-transparent has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-0 has-data-[slot=attachment-media]:px-2 has-data-[slot=attachment-media]:py-0",
                designed ? "h-10 gap-2.5" : "h-11 gap-2",
              )
            : undefined
      }
    >
      {designed || chip ? (
        <span data-slot="attachment-media" className="flex shrink-0">
          {icon ?? (
            <FileTile
              contentType={contentType ?? undefined}
              name={name}
              thumbnail={src ?? undefined}
              size={28}
              // The chip's open button names the file; its tile needn't say "PDF" again.
              aria-hidden={chip || undefined}
            />
          )}
        </span>
      ) : (
        <AttachmentMedia
          variant={!icon && src ? "image" : "icon"}
          className={
            row
              ? cn(
                  "w-5",
                  (icon || !src) && "bg-transparent text-muted-foreground",
                )
              : typeFill
          }
        >
          {icon ??
            (src ? (
              // Eager: a list that scrolls on its own never starts loading a lazy image below its
              // fold (only its blur would show).
              <Image
                src={src}
                placeholder={
                  (thumb ? (preview ?? thumb.blur) : null) ?? undefined
                }
                loading="eager"
                alt=""
                // The media box clips to its own corner role (a 20px row tile is 25%, not a
                // reading image's 12px, which turned a row's thumb into a circle).
                rounded="none"
              />
            ) : (
              <FileTypeIcon
                contentType={contentType}
                name={name}
                className={typeFill ? "text-inherit" : undefined}
              />
            ))}
        </AttachmentMedia>
      )}
      <AttachmentContent>
        {row && source ? (
          // The source rides the name's line, a 14px mark just after the name, so every row's name
          // starts at one x: no column of its own, and never at the row's centre, where the row's
          // open button must own the pointer.
          <span className="flex min-w-0 items-center gap-1">
            <AttachmentTitle className="font-normal">{name}</AttachmentTitle>
            <Tooltip>
              <TooltipTrigger
                render={
                  // Over the row's open button, so its tooltip answers hover and focus.
                  <span
                    role="img"
                    tabIndex={0}
                    aria-label={source.label}
                    data-slot="file-card-source"
                    className="relative z-20 inline-flex size-4.5 shrink-0 items-center justify-center rounded-icon text-muted-foreground outline-none after:absolute after:-inset-0.75 after:content-[''] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5"
                  />
                }
              >
                {source.icon}
              </TooltipTrigger>
              <TooltipContent>{source.label}</TooltipContent>
            </Tooltip>
          </span>
        ) : (
          <AttachmentTitle
            className={
              designed
                ? "text-small font-normal"
                : row
                  ? "font-normal"
                  : chip
                    ? "text-sm leading-4"
                    : undefined
            }
          >
            {name}
          </AttachmentTitle>
        )}
        {designed ? null : row || chip ? (
          lines.length > 0 ? (
            <AttachmentDescription
              className={cn(
                "mt-0",
                chip && "text-small leading-4",
                ERROR_WRAPS,
              )}
            >
              {lines.map((line, i) => (
                <React.Fragment key={i}>
                  {i > 0 ? " · " : null}
                  {line}
                </React.Fragment>
              ))}
            </AttachmentDescription>
          ) : null
        ) : (
          lines.map((line, i) => (
            // Every line reads in tabular figures (AttachmentDescription's own, API-36).
            <AttachmentDescription key={i} className={ERROR_WRAPS}>
              {line}
            </AttachmentDescription>
          ))
        )}
      </AttachmentContent>
      {designed && lines.length > 0 ? (
        <span
          data-slot="file-card-meta"
          className="shrink-0 truncate text-xs text-muted-foreground tabular-nums"
        >
          {lines.map((line, i) => (
            <React.Fragment key={i}>
              {i > 0 ? " · " : null}
              {line}
            </React.Fragment>
          ))}
        </span>
      ) : null}
      {link ? (
        <AttachmentTrigger
          render={
            <a
              href={href}
              download={download || undefined}
              target={target}
              rel={target === "_blank" ? "noopener" : undefined}
              aria-label={
                download
                  ? (labels?.download?.(name) ?? `Download ${name}`)
                  : target === "_blank"
                    ? (labels?.openInNewTab?.(name) ??
                      `Open ${name} in a new tab`)
                    : (labels?.open?.(name) ?? `Open ${name}`)
              }
            />
          }
        />
      ) : null}
      {menu.length > 0 || extra ? (
        <AttachmentActions
          className={
            row
              ? cn(
                  // A row's actions show on hover or focus, while their menu is open, and always
                  // on touch. Opacity only: the ⋯ keeps its box at rest, so every row's trigger
                  // is the same reachable, measurable 24px target and the name never reflows
                  // under the pointer as the row is entered.
                  "opacity-0 transition-opacity duration-state group-focus-within/attachment:opacity-100 group-hover/attachment:opacity-100 has-aria-expanded:opacity-100 pointer-coarse:opacity-100",
                )
              : undefined
          }
        >
          {extra}
          {menu.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <AttachmentAction
                    aria-label={
                      labels?.actions?.(name) ?? `Actions for ${name}`
                    }
                  />
                }
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" onKeyDown={pickShortcut}>
                <RowActionMenuItems actions={menu} />
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </AttachmentActions>
      ) : null}
    </Attachment>
  );
  return row ? (
    <li data-slot="file-card-row" className="min-w-0">
      {card}
    </li>
  ) : (
    card
  );
}

/** Props of {@link UploadCard}. */
interface UploadCardProps {
  /** The file name: the card's title. */
  name: string;
  /** MIME type, which picks the type icon. */
  type: string;
  /**
   * The picked image as an object URL: shown at once, while it uploads.
   * @default undefined
   */
  preview?: string | null;
  /**
   * The card's size.
   * @default "default"
   */
  size?: React.ComponentProps<typeof Attachment>["size"];
  /** Upload progress, 0–100; `null` while preparing (fingerprint, ticket). */
  progress: number | null;
  /** The failure reason; shows the error state (with Try again, given `onRetry`). `null` for none. */
  error: string | null;
  /**
   * The bytes are up and the upload is being completed: the bar becomes "Finishing upload" and
   * Cancel is disabled.
   * @default false
   */
  finishing?: boolean;
  /**
   * Whether Cancel is enabled.
   * @default true
   */
  cancellable?: boolean;
  /** Cancel the upload. */
  onCancel: () => void;
  /** Try the upload again after an error. Without it, the error shows no Try again. @default undefined */
  onRetry?: () => void;
  /**
   * Override the built-in text and names (for another language or wording).
   * @default undefined
   */
  labels?: UploadCardLabels;
}

/** The text and names a card shows while its file uploads (`FileCardUpload.labels`). */
export interface UploadCardLabels {
  /** The line shown once the bytes are up. Default: "Finishing upload". */
  finishing?: string;
  /** The progress bar while uploading. Default: "Uploading {name}". */
  uploading?: (name: string) => string;
  /** The progress bar while preparing. Default: "Preparing {name}". */
  preparing?: (name: string) => string;
  /** The Try again button. Default: "Try again: {name}". */
  retry?: (name: string) => string;
  /** The Cancel button. Default: "Cancel {name}". */
  cancel?: (name: string) => string;
}

/**
 * `FileCard`'s `upload`: a file uploading into a list, its progress (or "preparing"), or its error with
 * Try again (given `onRetry`), and Cancel, laid out as the card it becomes.
 */
function UploadCard({
  name,
  type,
  progress,
  error,
  onCancel,
  onRetry,
  preview,
  size,
  finishing = false,
  cancellable = true,
  labels,
}: UploadCardProps) {
  const state = error
    ? "error"
    : progress === null
      ? "processing"
      : "uploading";
  return (
    <Attachment state={state} role="listitem" size={size}>
      <AttachmentMedia variant={preview && !error ? "image" : "icon"}>
        {preview && !error ? (
          <Image src={preview} loading="eager" alt="" rounded="none" />
        ) : (
          <FileTypeIcon
            contentType={type}
            name={name}
            className="text-current"
          />
        )}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
        {error ? (
          <AttachmentDescription className={ERROR_WRAPS}>
            {error}
          </AttachmentDescription>
        ) : finishing ? (
          <AttachmentDescription>
            {labels?.finishing ?? "Finishing upload"}
          </AttachmentDescription>
        ) : (
          <AttachmentProgress
            value={progress}
            aria-label={
              state === "processing"
                ? (labels?.preparing?.(name) ?? `Preparing ${name}`)
                : (labels?.uploading?.(name) ?? `Uploading ${name}`)
            }
          />
        )}
      </AttachmentContent>
      {/* Try again and Cancel are two 24px targets: a gap keeps each one's centred square its own. */}
      <AttachmentActions className="gap-1">
        {error && onRetry ? (
          <AttachmentAction
            aria-label={labels?.retry?.(name) ?? `Try again: ${name}`}
            onClick={onRetry}
          >
            <RefreshCwIcon />
          </AttachmentAction>
        ) : null}
        <AttachmentAction
          disabled={finishing || !cancellable}
          aria-label={labels?.cancel?.(name) ?? `Cancel ${name}`}
          onClick={onCancel}
        >
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}
