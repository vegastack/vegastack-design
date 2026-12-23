// @vegastack file-chip@0.196.0 sha256-e4jPO7FvVno5Ff87B1QVYr1QJ4vzZv62mCTHYqPDOTE=

"use client";

import * as React from "react";
import {
  BookMarked,
  CalendarDays,
  CircleAlert,
  CircleDot,
  File,
  GitPullRequest,
  Hash,
  Link2,
  Mail,
  MessageSquare,
  Video,
} from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FileTypeIcon, fileKindOf, formatBytes } from "@/lib/file-kind";
import {
  InlineChip,
  InlineChipPreview,
  InlineChipProvider,
  inlineChipRestricted,
  useInlineChipResolver,
  type InlineChipKindConfig,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import {
  AppLink,
  linkAction,
  useLinkProvider,
} from "@/components/ui/link-provider";
import { DRIVE_KIND, driveKindOf } from "@/lib/resource-kind";

/* ------------------------------------------------------------------------------------------------
 * FileChip — one file in a row or a list: its type's icon (or a small thumbnail for an image), its
 * name and its size. A Google Doc, Sheet or Slides deck shows Google's mark for it. It opens the
 * file (`onOpen`, or a link with `href`); while it uploads a spinner stands in for the icon, and an
 * upload that failed shows a warning icon with the name kept.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `FileChip`. */
export interface FileChipProps {
  /** The file's name, as people saved it (none with `resource`). @default undefined */
  name?: string;
  /**
   * Something of the person's own that an agent touched — a Google Doc, a Meet call, a pull
   * request, a Slack message, a record (absorbs `ResourcePill`, DS-2.28): the chip becomes an
   * inline reference in running text, its type's icon and real title, opening it. A resource the
   * reader may not open is the restricted chip. With it, the file props are ignored.
   * @default undefined
   */
  resource?: FileChipResource;
  /** Its size in bytes, shown as "2.4 MB". @default undefined */
  size?: number | null;
  /** Its MIME type: picks the icon (the name's extension when absent). @default undefined */
  mimeType?: string | null;
  /** An image's thumbnail: a 20px picture instead of the icon. @default undefined */
  thumbnailUrl?: string | null;
  /** Opens the file (in the app's viewer). @default undefined */
  onOpen?: () => void;
  /** Where the file opens, when it is a link. Ignored with `onOpen`. @default undefined */
  href?: string;
  /**
   * `uploading` shows a spinner in place of the icon; `failed` a warning icon, and the chip says
   * the upload failed.
   * @default undefined
   */
  status?: "uploading" | "failed";
  /** Extra classes on the chip. @default undefined */
  className?: string;
}

/** A link the chip may follow: a path in the app, or an `http(s)` address; never `javascript:` or `data:`. */
function safeHref(href: string | undefined): string | null {
  if (!href) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  const url = URL.parse(href);
  return url && (url.protocol === "https:" || url.protocol === "http:")
    ? href
    : null;
}

const FRAME =
  "inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-chip border border-border px-2 text-sm font-normal text-foreground";

/**
 * A file in a row: its icon or thumbnail, name and size, opening it.
 *
 * @example
 * <FileChip name="Q3 pricing.pdf" size={2_516_582} mimeType="application/pdf" onOpen={() => view(id)} />
 * <FileChip name="Q3 plan" mimeType="application/vnd.google-apps.document" href="https://docs.google.com/document/d/1x" />
 */
export function FileChip(props: FileChipProps) {
  if (props.resource)
    return (
      <FileChipResourceChip data={props.resource} className={props.className} />
    );
  return <FileChipFile {...props} name={props.name ?? ""} />;
}

function FileChipFile({
  name,
  size,
  mimeType,
  thumbnailUrl,
  onOpen,
  href,
  status,
  className,
}: FileChipProps & { name: string }) {
  const [thumbFailed, setThumbFailed] = React.useState<string | null>(null);
  const drive = driveKindOf(mimeType);
  const kind = fileKindOf(mimeType, name);
  const thumb =
    kind === "image" && thumbnailUrl && thumbFailed !== thumbnailUrl
      ? thumbnailUrl
      : null;
  const DriveIcon = drive ? DRIVE_KIND[drive].icon : null;

  const icon =
    status === "uploading" ? (
      <Spinner data-slot="file-chip-icon" />
    ) : status === "failed" ? (
      <CircleAlert
        aria-hidden
        data-slot="file-chip-icon"
        className="text-destructive-text"
      />
    ) : thumb ? (
      <img
        src={thumb}
        alt=""
        width={20}
        height={20}
        decoding="async"
        loading="lazy"
        data-slot="file-chip-thumbnail"
        className="rounded-mark object-cover"
        ref={(node) => {
          if (node?.complete && node.naturalWidth === 0) setThumbFailed(thumb);
        }}
        onError={() => setThumbFailed(thumb)}
      />
    ) : DriveIcon && drive ? (
      <DriveIcon
        aria-hidden
        data-slot="file-chip-icon"
        data-drive-kind={drive}
        className={DRIVE_KIND[drive].tint}
      />
    ) : (
      <FileTypeIcon kind={kind} tinted data-slot="file-chip-icon" />
    );

  const bytes = size != null && size > 0 ? formatBytes(size) : null;
  // The name shortens before its extension: "Hyatt inst….csv".
  const [, stem, extension] = /^(.+?)(\.[A-Za-z0-9]{1,8})$/.exec(name) ?? [
    name,
    name,
    "",
  ];
  const body = (
    <>
      {/* One line tall and wrapping: with no room for both, the size drops to the hidden second
          line first, and only then does the name shorten. */}
      <span className="flex h-lh min-w-0 flex-wrap items-center gap-x-1.5 overflow-hidden">
        <span className="flex h-lh max-w-full min-w-0 items-center gap-1.5">
          {/* The one glyph box (`glyph-box`): an icon fills it, a thumbnail is a solid mark at
              87.5%, so a photo is never larger than a file type's icon beside it. */}
          <span data-slot="file-chip-glyph" className="glyph-box">
            {icon}
          </span>
          {/* The words are the whole name, one text to copy, search and read out; the shortened look
              over them is drawn from attributes, which are none of these. */}
          <span data-slot="file-chip-name" className="relative flex min-w-0">
            <span className="absolute inset-0 truncate whitespace-pre text-transparent forced-color-adjust-none">
              {name}
            </span>
            <span
              aria-hidden="true"
              data-slot="file-chip-stem"
              data-text={stem}
              className="min-w-0 truncate whitespace-pre before:content-[attr(data-text)]"
            />
            {extension ? (
              <span
                aria-hidden="true"
                data-text={extension}
                className="shrink-0 before:content-[attr(data-text)]"
              />
            ) : null}
          </span>
        </span>
        {bytes && status !== "failed" ? (
          <span
            data-slot="file-chip-size"
            className="shrink-0 text-xs text-muted-foreground tabular-nums"
          >
            {bytes}
          </span>
        ) : null}
      </span>
      {status === "failed" ? (
        <span className="shrink-0 text-xs text-destructive-text">
          Upload failed
        </span>
      ) : null}
      {drive && drive !== "folder" ? (
        <span className="sr-only">, {DRIVE_KIND[drive].noun}</span>
      ) : null}
    </>
  );
  // A control is named in one phrase, the name first.
  const label = [
    name,
    status === "failed" ? "Upload failed" : bytes,
    drive && drive !== "folder" ? DRIVE_KIND[drive].noun : null,
  ]
    .filter(Boolean)
    .join(", ");
  const shared = {
    "data-slot": "file-chip",
    "data-kind": drive ?? kind,
    "data-status": status,
    "aria-busy": status === "uploading" || undefined,
  } as const;

  if (onOpen && status !== "uploading") {
    return (
      <Button
        {...shared}
        aria-label={label}
        variant="outline"
        size="sm"
        onClick={onOpen}
        className={cn(FRAME, "justify-start", className)}
      >
        {body}
      </Button>
    );
  }
  const link = safeHref(href);
  if (link && !status) {
    return (
      <Button
        {...shared}
        aria-label={label}
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<AppLink href={link} />}
        className={cn(FRAME, "justify-start", className)}
      >
        {body}
      </Button>
    );
  }
  return (
    <span {...shared} className={cn(FRAME, className)}>
      {body}
    </span>
  );
}

/** What a resource is: the connector's own kinds, the server's `FileChipResourceKind` twin. */
export type FileChipResourceKind =
  | "drive_file"
  | "folder"
  | "doc"
  | "sheet"
  | "slides"
  | "meet"
  | "calendar_event"
  | "github_pr"
  | "github_issue"
  | "github_repo"
  | "slack_message"
  | "slack_channel"
  | "gmail_thread"
  | "gmail_draft"
  | "record";

/** A thing a connector tool returned or made, as the chat draws it (a `data-resource` part's data). */
export interface FileChipResource {
  /** What it is: picks the icon and the word in the hover card. */
  kind: FileChipResourceKind;
  /** Where it opens: another site opens in a new tab, an in-app path in place. */
  url: string;
  /** Its real title, as people wrote it: "Q3 pricing", "Weekly sync". */
  title: string;
  /** The service's own id (a Drive file id, an event id, `owner/repo#12`). @default undefined */
  externalId?: string;
  /** A Drive file's type: its icon follows it. @default undefined */
  mimeType?: string;
  /** A short second line in the hover card: "Today 15:00", "#sales". @default undefined */
  meta?: string;
}

/** Each kind's icon and word. A Drive file's icon follows its type (`mimeType`). */
const KINDS: Record<
  FileChipResourceKind,
  { icon: React.ReactElement; noun: string }
> = {
  drive_file: { icon: <File />, noun: "Drive file" },
  ...(Object.fromEntries(
    Object.entries(DRIVE_KIND).map(([kind, { icon: Icon, noun }]) => [
      kind,
      { icon: <Icon />, noun },
    ]),
  ) as Record<
    keyof typeof DRIVE_KIND,
    { icon: React.ReactElement; noun: string }
  >),
  meet: { icon: <Video />, noun: "Google Meet" },
  calendar_event: { icon: <CalendarDays />, noun: "Calendar event" },
  github_pr: { icon: <GitPullRequest />, noun: "Pull request" },
  github_issue: { icon: <CircleDot />, noun: "GitHub issue" },
  github_repo: { icon: <BookMarked />, noun: "GitHub repository" },
  slack_message: { icon: <MessageSquare />, noun: "Slack message" },
  slack_channel: { icon: <Hash />, noun: "Slack channel" },
  gmail_thread: { icon: <Mail />, noun: "Email" },
  gmail_draft: { icon: <Mail />, noun: "Email draft" },
  record: { icon: <Link2 />, noun: "Item" },
};

/** A Drive file's kind by its type: a Doc, Sheet or deck is named as one. */
function kindOf(ref: FileChipResource): FileChipResourceKind {
  if (ref.kind !== "drive_file") return ref.kind;
  return driveKindOf(ref.mimeType) ?? "drive_file";
}

/** The word for a resource's kind, as its hover card says it ("Google Doc"). */
export function fileChipResourceNoun(
  ref: Pick<FileChipResource, "kind" | "mimeType">,
) {
  return KINDS[kindOf(ref as FileChipResource)]?.noun ?? KINDS.record.noun;
}

const CHIP_KINDS: Readonly<Record<string, InlineChipKindConfig>> =
  Object.fromEntries(
    Object.entries(KINDS).map(([kind, config]) => [`resource:${kind}`, config]),
  );

/**
 * The person's own thing in an answer — its type's icon and its real title, opening it (another
 * site in a new tab). Never a numbered source.
 *
 * @example
 * <FileChip resource={{ kind: "doc", url: "https://docs.google.com/document/d/1x", title: "Q3 pricing" }} />
 *
 * @example
 * <FileChip resource={{ kind: "meet", url: "https://meet.google.com/abc-defg-hij", title: "Weekly sync", meta: "Thu 15:00" }} />
 */
function FileChipResourceChip({
  data,
  className,
}: {
  data: FileChipResource;
  className?: string;
}) {
  const parent = useInlineChipResolver();
  // The host's resolver, with the resource kinds added. A resource is a link: the host's
  // `onOpen` (a file in the viewer, a task in a sheet) and its preview are not asked, and of its
  // state only a restriction counts.
  const resolver = React.useMemo<InlineChipResolver>(
    () => ({
      ...parent,
      kinds: { ...parent?.kinds, ...CHIP_KINDS },
      onOpen: undefined,
      preview: undefined,
      state: undefined,
    }),
    [parent],
  );
  const links = useLinkProvider();
  const kind = kindOf(data);
  const chipKind = `resource:${kind}`;
  const targetId = data.externalId ?? data.url;
  // The one access check (`inlineChipRestricted`: the id's prefix or the host's state): a resource
  // the reader may not open is the restricted chip — no title, URL, preview or name.
  if (inlineChipRestricted(chipKind, targetId, parent))
    return (
      <InlineChipProvider value={resolver}>
        <InlineChip kind={chipKind} label="" restricted className={className} />
      </InlineChipProvider>
    );
  const external = linkAction(data.url, links).kind === "external";
  return (
    <InlineChipProvider value={resolver}>
      <InlineChip
        kind={chipKind}
        targetId={targetId}
        label={data.title}
        href={data.url}
        preview={<InlineChipPreview title={data.title} meta={data.meta} />}
        aria-label={`${data.title}, ${KINDS[kind].noun}${external ? " (opens in new tab)" : ""}`}
        data-resource-kind={kind}
        className={className}
      />
    </InlineChipProvider>
  );
}
