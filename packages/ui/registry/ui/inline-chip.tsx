// @vegastack inline-chip@0.249.0 sha256-JnQ1tJdYcd3UeHXUROqyCmYxSz7l8kgyTRW1VEhXpoM=

"use client";

import * as React from "react";
import {
  appOrigins,
  inAppPath,
  isPlainClick,
  linkAction,
  useLinkProvider,
} from "@/components/ui/link-provider";
import { Bot, CircleCheck, Link2, Lock, Trash2, UserRound } from "lucide-react";
import { cn } from "@vegastack/design";
import { FileTypeIcon } from "@/lib/file-kind";
import {
  headingPartsText,
  isMentionRestricted,
  kindEntry,
  mapMentionLinks,
  mentionKindNoun,
  mentionParts,
  mentionStateLabel,
  RESTRICTED_MENTION_PREFIX,
  trustedDisplayLabel,
  withoutIdentifying,
  type DisplayLabel,
  type HeadingPart,
  type MentionToken,
} from "@/lib/text-edit-grammar";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AvatarHue } from "@/components/ui/avatar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

/* ------------------------------------------------------------------------------------------------
 * InlineChip — the one inline reference in running text: a person, an agent, a file or any record
 * kind the host names (`InlineChipResolver.kinds`), in an editor, a rendered Markdown body or a
 * comment. It is an inline-BLOCK that never wraps, never inline-flex: an inline-flex box whose
 * first item is an icon takes its baseline from the icon's bottom edge, which lifts the label above
 * the text beside it. Here the label is ordinary text on the line's own baseline, the glyph sits in
 * the one `inline-glyph` box every kind shares (its size steps with the text, centred on the
 * label's cap height, 4px to the label), and the tint is the box's own background — so the chip
 * reads at the size, baseline and line height of whatever it sits in (a paragraph, a heading, a
 * list item, a table cell). The chip is one unit (web app POL-25): its icon and label never part
 * across a line break, and a chip wider than its line is cut with an ellipsis at `max-w-full`.
 * A prose table's cell is the exception: there a long label wraps (`prose.tableCells`).
 * The cut is `overflow: clip`, not `hidden`: a `hidden` inline-block takes its baseline from its
 * bottom edge and drops off the line, while `clip` keeps the text's own baseline.
 * ----------------------------------------------------------------------------------------------*/

/**
 * What an inline chip points at: a person (`person`, or its stored name `user`), a member's agent,
 * a company, a record, a file (a file link's chip), or any kind the host names and draws
 * (`InlineChipResolver.kinds`). `person` and `user` are one kind.
 */
export type InlineChipKind =
  "person" | "user" | "agent" | "company" | "record" | "file" | (string & {});

/** How the host names and draws one of its kinds (`InlineChipResolver.kinds`). */
export interface InlineChipKindConfig {
  /**
   * The kind's glyph, set at 1em before the label. A `file` chip leads with its file type's icon
   * whatever this is.
   * @default a link glyph
   */
  icon?: React.ReactNode;
  /** One of it, in a sentence: the hover card's kind word and the chip's description ("Page"). */
  noun: string;
  /**
   * `chip`: the neutral ground, its glyph, `@` before it in plain text. `value`: what a field holds
   * right now ("€18,900"), read as part of the sentence: a dotted blue line under it, no ground,
   * no glyph, no `@`, and it wraps. Its words are the provider's (`state().label`); a restricted one
   * reads "Restricted" alone, and its hover card is all the host's (`preview`).
   * @default "chip"
   */
  look?: "chip" | "value";
}

/** What `InlineChipResolver.preview` is handed besides the target. */
export interface InlineChipPreviewOptions {
  /**
   * Put plain words where the chip stands, as one undo step ("Make it plain text"): false when it
   * is gone. Only in an editor this person can write in.
   * @default undefined
   */
  replace?: (text: string) => boolean;
}

/** A person behind a `user` chip: the hover card's avatar, name and email. */
export interface InlineChipPerson {
  /** The person's name. */
  name: string;
  /** Their email, under the name in the hover card. @default undefined */
  email?: string | null;
  /**
   * Their photo, small (the chip's 18px avatar — pass the app's small image variant). @default undefined
   */
  image?: string | null;
  /**
   * Their photo for the hover card's larger avatar (the app's larger variant); falls back to
   * `image`. @default undefined
   */
  cardImage?: string | null;
  /**
   * Their colour behind their initials, as on every `PersonAvatar` (comment avatars included).
   * @default undefined
   */
  hue?: AvatarHue | null;
  /**
   * A deactivated member: the name is followed by the small muted outline "Inactive" badge (the
   * one every person surface shows) and the chip carries `data-inactive`. The label is never
   * rewritten, so the text a comment anchors to is unchanged. @default false
   */
  inactive?: boolean;
}

/** What a chip opens: passed to `onOpen`. */
export interface InlineChipTarget {
  kind: InlineChipKind;
  id: string;
  label: string;
  href: string | null;
  /** A `file` chip's content type, when the host passed one. */
  contentType?: string | null;
}

/**
 * What an app tells every chip below it, so a chip rendered deep inside `MarkdownView`, `TextEdit`
 * or `Comments` can link, open and preview without threading props. A chip's own props win.
 */
export interface InlineChipResolver {
  /**
   * The host's kinds, by id: each one's glyph and noun. A kind not listed here (and not built in:
   * `user`, `agent`, `file`) shows a link glyph and the noun "Item".
   * @default undefined
   */
  kinds?: Readonly<Record<string, InlineChipKindConfig>>;
  /** Where a chip links, by kind and id. `null` for no link. */
  href?: (kind: InlineChipKind, id: string) => string | null | undefined;
  /** The person behind a `user` chip, by id: the hover card shows them. */
  person?: (id: string) => InlineChipPerson | null | undefined;
  /**
   * A chip's own leading avatar, by kind and id, for a target the host draws with a face of its
   * own (a group's tile, an assistant's mark): drawn by `PersonAvatar` in its `kind`'s shape, in
   * place of the kind's glyph. Answer `null` to keep the glyph (or a `user` chip's photo).
   */
  avatar?: (kind: InlineChipKind, id: string) => Person | null | undefined;
  /**
   * A record's state, for every chip that isn't given its own (`done`, `struck`, `status`): a
   * finished task's check, a canceled or duplicate task struck through with its status. One
   * answer for every surface — an editor, a rendered body, a comment. Answer `null` for none.
   */
  state?: (
    kind: InlineChipKind,
    id: string,
  ) => InlineChipState | null | undefined;
  /** A small preview for a non-person chip's hover card (a task's title and status). */
  preview?: (
    kind: InlineChipKind,
    id: string,
    options: InlineChipPreviewOptions,
  ) => React.ReactNode;
  /**
   * A plain reference written in the text (`#889`, `P-12`, `R-12`) as the record it names, or
   * `null` to leave it as text. `MarkdownView` (and so `TextEdit`'s read view and `Comments`) asks
   * for each such reference outside code spans and link text, and draws a chip when this answers.
   */
  ref?: (text: string) => InlineChipRefTarget | null;
  /**
   * An app link (a path, or a full address on one of `LinkProvider`'s origins) as the record it
   * opens, or `null` to keep the link. `MarkdownView` asks for each in-app link and draws a chip,
   * linked to the same address, when this answers.
   */
  appLink?: (href: string) => InlineChipRefTarget | null;
  /**
   * Opens a chip on a plain click or Enter (a file in the viewer, a task in a sheet). ⌘/Ctrl-click
   * and middle-click still open a linked chip in a new tab. Return `false` to let the link
   * navigate instead.
   */
  onOpen?: (
    target: InlineChipTarget,
    event: React.MouseEvent | React.KeyboardEvent | MouseEvent,
  ) => void | boolean;
  /**
   * Another site's page, as a link names it: its title and icon. `TextEdit` asks once per URL
   * (and keeps the answer): a pasted link's text becomes the title, and the link card shows the
   * icon and title. Fetch it on the app's server and serve the icon from there, so a reader's
   * browser never contacts the site. `null` when there is nothing to show. `asked` says a person
   * pasted the link or pressed Show preview just now; without it, whoever wrote the text chose the
   * URL, so answer only what the host already holds and contact nothing.
   */
  linkPreview?: (
    url: string,
    options: { signal: AbortSignal; asked?: boolean },
  ) => Promise<InlineChipLinkPreview | null>;
}

/** What `InlineChipResolver.ref` and `appLink` answer: the record a reference or link names. */
export interface InlineChipRefTarget {
  kind: InlineChipKind;
  id: string;
  /** The record's current name. */
  label: string;
}

/**
 * A chip's record state (`InlineChipResolver.state`), with the same names as the chip's props. The
 * provider's answer applies wherever the chip doesn't pass the prop itself.
 */
export interface InlineChipState {
  /** A finished task: the check instead of the task glyph. @default false */
  done?: boolean;
  /** Closed without being done: the label struck through. @default false */
  struck?: boolean;
  /** A small tag after the label ("Canceled", "Duplicate"). @default undefined */
  status?: string;
  /**
   * The record's own glyph in place of its kind's (a meeting's `RecordingIcon`: one person, a group,
   * or the spinner while it records). A finished task's check still wins. @default undefined
   */
  icon?: React.ReactElement;
  /** The reader may not open it: muted, a lock, "Restricted <noun>", never a link. @default false */
  restricted?: boolean;
  /** Gone: muted, "Deleted <noun>", never a link. @default false */
  deleted?: boolean;
  /** In the Trash: the title muted, an "In Trash" tag, no link. @default false */
  trashed?: boolean;
  /** A trashed record this reader may restore: Restore shows on hover or focus. @default false */
  canRestore?: boolean;
  /** Restores a trashed record (with `canRestore`). @default undefined */
  onRestore?: () => void;
  /** A former member or a record that no longer applies: muted, otherwise unchanged. @default false */
  former?: boolean;
  /** Still resolving: the stored label, muted and pulsing, no link yet. @default false */
  loading?: boolean;
  /** The reader themselves: the soft blue "you" tint. @default false */
  self?: boolean;
  /** The record's current name; wins over the label stored in the text. @default undefined */
  label?: string;
}

/** What `InlineChipResolver.linkPreview` answers for a link. */
export interface InlineChipLinkPreview {
  /** The page's title. */
  title: string;
  /** Its icon's URL (the app's own, proxied copy). @default undefined */
  icon?: string | null;
  /** The site's name ("GitHub"): a bookmark card's address line. @default undefined */
  siteName?: string | null;
  /** A line or two about the page: a bookmark card's blurb. @default undefined */
  description?: string | null;
  /** A picture of the page (the app's own, proxied copy): a bookmark card's thumbnail. @default undefined */
  image?: string | null;
}

const InlineChipContext = React.createContext<InlineChipResolver | null>(null);

/**
 * `InlineChipProvider` — tells every `InlineChip` below it how to link, open and preview. Wrap
 * the app (or one surface) once.
 *
 * @example
 * <InlineChipProvider value={{ href: (kind, id) => `/${kind}s/${id}`, person: (id) => people[id] }}>…</InlineChipProvider>
 */
export function InlineChipProvider({
  value,
  children,
}: {
  value: InlineChipResolver;
  children: React.ReactNode;
}) {
  return (
    <InlineChipContext.Provider value={value}>
      {children}
    </InlineChipContext.Provider>
  );
}

/** The nearest `InlineChipProvider`'s resolver, or `null`. */
export function useInlineChipResolver(): InlineChipResolver | null {
  return React.useContext(InlineChipContext);
}

/**
 * Turns the person's or an agent's Markdown into the plain text this reader may see: each mention
 * as its label, a restricted one (its `restricted:` id, or the nearest `InlineChipProvider`'s
 * state) as "Restricted <noun>", never its stored label or real id
 * (each `mentionParts` token through `mentionAsShown`, never reparsed, so the provider's noun
 * stands). The one way a part shows Markdown as
 * plain visible text or puts it in an attribute (`title`, `aria-label`).
 *
 * Restricted-mention policy rule (f): plain-text props (titles, summaries, statuses, reasons,
 * descriptions, labels, choices, steps) are text the host prepares for this reader; parts don't
 * parse Markdown in them. A host passing Markdown-derived text resolves its mentions first (on web
 * the server never sends a restricted record's label or real id). Props documented as Markdown
 * (message text, bodies, notes, reasoning, briefs, memory, quotes, previews of a person's or an
 * agent's text, copy values) go through `useShownText`, `MarkdownView` or `TextEdit`; a copy value
 * keeps its Markdown through `markdownAsShown`.
 *
 * @example
 * const shown = useShownText();
 * <span title={shown(note)}>{shown(note)}</span>
 */
export function useShownText(): (markdown: string) => string {
  const resolver = useInlineChipResolver();
  return React.useCallback(
    (markdown: string) =>
      markdown.includes("mention://")
        ? mentionParts(markdown)
            .map((part) =>
              typeof part === "string"
                ? part
                : mentionShownLabel(part, resolver),
            )
            .join("")
        : markdown,
    [resolver],
  );
}

/** The built-in kinds' glyphs (their nouns are `mentionStateLabel`'s); a `file` chip's is its type's icon. */
const BUILT_IN_KIND: Record<string, { icon?: React.ReactElement }> = {
  user: { icon: <UserRound /> },
  agent: { icon: <Bot /> },
  file: {},
};

/**
 * Whether the reader may not open a target: `isMentionRestricted` (the id's `restricted:` prefix or
 * any flag the caller holds) plus the provider's `state`. The one check every surface that draws a
 * chip, a mention or a link target asks before it shows a name, a link or an open action; any
 * source saying restricted is enough, and a `false` never lifts another's. A target already known
 * to be restricted is never looked up.
 *
 * @example
 * inlineChipRestricted("task", id, resolver);                    // prefix or provider
 * inlineChipRestricted(target.kind, target.id, resolver, state === "restricted");
 */
export function inlineChipRestricted(
  kind: InlineChipKind,
  targetId: string,
  resolver: InlineChipResolver | null,
  ...says: Array<boolean | null | undefined>
): boolean {
  return (
    isMentionRestricted(targetId, ...says) ||
    resolver?.state?.(kind, targetId)?.restricted === true
  );
}

/** Whether a kind is drawn as a value in the sentence (`InlineChipKindConfig.look`). */
export function inlineChipIsValue(
  kind: InlineChipKind,
  resolver: InlineChipResolver | null,
): boolean {
  return kindEntry(resolver?.kinds, kind)?.look === "value";
}

/** What stands before a mention's words in plain text: `@`, and nothing before a value. */
export function inlineChipSign(
  kind: InlineChipKind,
  resolver: InlineChipResolver | null,
): "@" | "" {
  return inlineChipIsValue(kind, resolver) ? "" : "@";
}

/**
 * The words a chip shows for a target the reader can't open or that is gone ("Restricted task",
 * "Deleted page"), so a list naming hidden chips (a cell's "+2") says the same and never the name.
 *
 * @example
 * inlineChipStateLabel("task", "restricted", resolver); // "Restricted task"
 */
export function inlineChipStateLabel(
  kind: InlineChipKind,
  state: "restricted" | "deleted",
  resolver: InlineChipResolver | null,
): string {
  // What a value holds is the secret, and what it is called may be too.
  if (inlineChipIsValue(kind, resolver))
    return state === "restricted" ? "Restricted" : "Deleted";
  return mentionStateLabel(kind, state, kindEntry(resolver?.kinds, kind)?.noun);
}

/** What a mention shows this reader (`mentionDisplay`). */
export interface MentionDisplay {
  /** Its label: the token's, the provider's current name, or "Restricted <noun>". */
  label: DisplayLabel;
  /** The reader may not open it: no href, status or id below. */
  restricted: boolean;
  /** The target's id, for a target the reader may open. @default undefined */
  id?: string;
  /** Where it links (the provider's `href`), for a target the reader may open. @default undefined */
  href?: string | null;
  /** The provider's status tag ("Canceled"), for a target the reader may open. @default undefined */
  status?: string;
}

/**
 * What a mention shows this reader: the one display path every part reads a mention through when a
 * provider is present (an editor chip, an outline entry, a copy-link label, a comment anchor, the
 * clipboard). A target the reader may not open (`inlineChipRestricted`: the token's restricted
 * id, or the provider's state) gives "Restricted <noun>" and nothing else — no href, status or id. *
 * The restricted-mention policy (reviews judge against it): (a) a `restricted:` mention is redacted
 * when it is read, at parse (`mentionToken`), on every render, copy and export path; (b) a mention the provider
 * restricts is redacted on every rendered or copied surface through `mentionDisplay`; (c) host
 * callbacks (href, status, image, avatar, task open and toggle lookups) and host-supplied live-block
 * renderers are the host's own code: they receive the document's ids as the host stored them, and
 * the host applies its own access rules; (d) value, commit and save callbacks return the document
 * as stored, and a reader without access round-trips the opaque `restricted:` token; (e) the email
 * kit restates rule (a) locally because it imports nothing; (f) plain-text props are text the host
 * prepares for this reader, and props documented as Markdown are shown through `useShownText`,
 * `MarkdownView` or `TextEdit` (`useShownText`'s doc has the whole rule).
 *
 * @example
 * mentionDisplay(mentionToken("task", "t9", "Board plan"), resolver);
 * // { label: "Restricted task", restricted: true } when the provider says t9 is restricted
 */
export function mentionDisplay(
  token: MentionToken,
  resolver: InlineChipResolver | null,
): MentionDisplay {
  if (token.restricted || inlineChipRestricted(token.kind, token.id, resolver))
    return {
      label: trustedDisplayLabel(
        inlineChipStateLabel(token.kind, "restricted", resolver),
      ),
      restricted: true,
    };
  const state = resolver?.state?.(token.kind, token.id);
  return {
    // The provider's current name is what this reader may see; else the token's.
    label: state?.label ? trustedDisplayLabel(state.label) : token.label,
    restricted: false,
    id: token.id,
    href: resolver?.href?.(token.kind, token.id) ?? null,
    ...(state?.status ? { status: state.status } : {}),
  };
}

/**
 * A token as it may leave this reader — a copy, an export. A mention the reader can't open, or
 * whose record is gone or no longer applies, carries only an opaque id (its own `restricted:`
 * token, or the bare prefix), never a real one: restricted reads "Restricted <noun>"
 * (`mentionDisplay`), deleted "Deleted <noun>", and a former one keeps the words the reader
 * already sees. A shared document's copy can't hand a real id onward for any of them.
 *
 * @example
 * mentionAsShown(mentionToken("task", "t9", "Board plan"), resolver); // id "restricted:" when blocked
 */
export function mentionAsShown(
  token: MentionToken,
  resolver: InlineChipResolver | null,
): MentionToken {
  const display = mentionDisplay(token, resolver);
  const opaque = token.restricted ? token.id : RESTRICTED_MENTION_PREFIX;
  if (display.restricted)
    return { ...token, label: display.label, id: opaque, restricted: true };
  const state = resolver?.state?.(token.kind, token.id);
  if (state?.deleted)
    return {
      ...token,
      label: trustedDisplayLabel(
        inlineChipStateLabel(token.kind, "deleted", resolver),
      ),
      id: opaque,
      restricted: true,
    };
  if (state?.former)
    return { ...token, label: display.label, id: opaque, restricted: true };
  return token;
}

/**
 * The words a mention shows this reader as plain text: a restricted, deleted or former one's
 * `mentionAsShown` words, else the provider's current name (`mentionDisplay`), so a renamed record
 * reads its new name.
 */
function mentionShownLabel(
  token: MentionToken,
  resolver: InlineChipResolver | null,
): DisplayLabel {
  const shown = mentionAsShown(token, resolver);
  return shown.restricted ? shown.label : mentionDisplay(token, resolver).label;
}

/**
 * Markdown as it may leave this reader (a Copy button, "Copy as Markdown"): every mention link
 * through the tokenizer (`mapMentionLinks`) and the provider's restriction (`mentionAsShown`).
 *
 * @example
 * <CopyButton value={markdownAsShown(message.text, resolver)} />
 */
export function markdownAsShown(
  markdown: string,
  resolver: InlineChipResolver | null,
): string {
  return mapMentionLinks(markdown, (token) => mentionAsShown(token, resolver));
}

/**
 * Words and mentions as this reader may see them — an outline entry, a copy-link label, a comment
 * highlight's name: each mention reads as `@` and its `mentionAsShown` label (restricted, deleted
 * and former included).
 *
 * @example
 * inlineChipHeadingText(["Plan ", mentionToken("page", "p9", "Board")], resolver);
 */
export function inlineChipHeadingText(
  parts: readonly HeadingPart[],
  resolver: InlineChipResolver | null,
): string {
  return headingPartsText(
    parts,
    (token) => mentionShownLabel(token, resolver),
    (token) => inlineChipSign(token.kind, resolver),
  );
}

/**
 * The chip's ground and ink. Every chip — a person, an agent, a file, any record — wears the same
 * neutral page chip and is told apart by its glyph alone, so a paragraph of references reads as
 * text rather than a legend. The one coloured chip is the reader themselves (`self`): the soft tag
 * blue, as Slack and Linear tint your own name (chat artifacts M6). The exception is a thread's
 * words (`mention`): there every person and agent, the reader too, reads "@Name" on that blue
 * without a face (CMT-1), so the reader's own name is not set apart. A chip the reader can't open
 * or that no longer applies (restricted, deleted, trashed, former, loading) is muted whatever its
 * kind: the muted ink on the muted ground, gated at 4.5:1.
 */
const SELF_TONE = "bg-tag-blue-subtle [--inline-chip-ink:var(--tag-blue-text)]";
const RECORD_TONE =
  "bg-foreground/6 [--inline-chip-ink:var(--foreground)] data-interactive:hover:bg-foreground/10 dark:bg-foreground/9 dark:data-interactive:hover:bg-foreground/14";
/**
 * `plain` (the work log's steps): no ground and no padding, the label in the foreground at 80%;
 * the glyph and the baseline are the chip's own.
 */
const PLAIN =
  "bg-transparent ps-0 pe-0 has-data-[slot=inline-chip-avatar]:ps-0 data-interactive:hover:bg-transparent dark:bg-transparent dark:data-interactive:hover:bg-transparent";
const PLAIN_INK =
  "[--inline-chip-ink:color-mix(in_oklab,var(--foreground)_80%,transparent)]";
/** `cell`: a grid cell's value. Its line is the box, an even 22px that a 36px row holds, so no half pixel lifts
 * the words and no row grows. */
const CELL =
  "h-5.5 rounded-segment ps-1.5 pe-2 has-data-[slot=inline-chip-avatar]:ps-1.5 align-middle leading-5.5 font-normal [&_svg[data-icon-tone]]:opacity-100";
const MUTED_TONE =
  "bg-muted font-normal [--inline-chip-ink:var(--muted-foreground)]";

/**
 * A value in the sentence (`look: "value"`): words like the ones around it, only heavier, with a
 * dotted line. The line is the label's own, so a prose root's rule for chips never takes it off, and
 * the box's (a link's, on hover) is never drawn.
 */
const VALUE =
  "relative rounded-inline align-baseline font-medium wrap-anywhere no-underline decoration-transparent data-interactive:cursor-pointer";
const VALUE_INK = "[--inline-chip-ink:var(--foreground)]";
const VALUE_MUTED =
  "font-normal text-muted-foreground [--inline-chip-ink:var(--muted-foreground)]";
const VALUE_LINE =
  "underline decoration-tag-blue decoration-dotted decoration-2 underline-offset-[0.3em] [text-decoration-skip-ink:none]";

/** A tag after the label ("Canceled", "Inactive", "In Trash"): at the chip's baseline, no taller. */
const TAG =
  "h-auto px-1.5 py-px align-baseline leading-none font-normal text-muted-foreground";

/**
 * The chip's box (thread ds, "Mentions in text"): one unbroken inline-block line whose own line box
 * holds the label, so the label sits on the sentence's baseline. It is 1.34em tall (20 px at 15 px
 * text, 21 at 16): the cap height plus about 4.5 px above and below, centred in a 24 px line, so it
 * never pushes the line apart. The `rounded-inline` corner (6 px); 0.3em either side of a glyph,
 * 0.2em before a round one (a face, an avatar), so it sits optically even. Cut with an ellipsis at
 * the line's width. It is an inline target in running text (WCAG 2.5.8's inline exception), so the
 * `before:` hit area clipped with it is a nicety, not the target. It never spellchecks (a name is
 * not a misspelling) and is atomic text in an editor. The ink is a custom property worn by an
 * inner span, so a prose root's link colour (`[&_a]:text-…`, which out-specifies a class on the
 * `<a>`) never reaches the label; `inlineChipProseClassName` undoes the prose underline.
 */
const CHIP =
  "relative inline-block max-w-full overflow-x-clip text-ellipsis whitespace-nowrap rounded-inline ps-[0.3em] pe-[0.3em] align-baseline leading-[1.34em] font-medium no-underline transition-colors has-data-[slot=inline-chip-avatar]:ps-[0.2em] before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] data-loading:animate-pulse data-interactive:cursor-pointer data-interactive:hover:underline data-interactive:hover:decoration-(--inline-chip-ink)/40 data-interactive:hover:underline-offset-2";

/**
 * The glyph box (`glyph-box inline-glyph`, design-tokens): one square for every kind, centred on the label's
 * cap height, 4px to the label. What it holds is sized by the box, never by itself: an outline icon
 * fills it, a solid mark (avatar, face, tile, favicon) fills 87.5%, a dot 37.5%.
 */
const GLYPH = "glyph-box inline-glyph";

/** An outline icon in the box: the box's size, muted. */
const ICON = "opacity-70";

/**
 * An avatar in the box (the box sizes it; its initials are half the box at weight 600). It keeps
 * the avatar's own hairline edge, so initials without a hue still read as a circle on the chip's
 * tint. Its photo
 * is pinned to the circle: a prose root's descendant `img` rule (block, margin, border, radius —
 * the rules for a picture in the text) would otherwise move the photo out of the chip, so the
 * `[data-slot]` selectors here out-specify it.
 */
const AVATAR =
  "overflow-hidden whitespace-nowrap select-none [&_[data-slot=avatar-image]]:m-0 [&_[data-slot=avatar-image]]:max-w-none [&_[data-slot=avatar-image]]:rounded-full [&_[data-slot=avatar-image]]:border-0";

/**
 * A caller's avatar (`avatar`): a tile's icon keeps its share of the tile (60%), as at every row
 * step. An agent's face draws at its own pixel size, so it is told the box's solid size.
 */
const FACE = cn(AVATAR, "[&_[data-slot=avatar-fallback]_svg]:size-[60%]");
const FACE_SIZE: React.CSSProperties = {
  width: "var(--inline-glyph-solid)",
  height: "var(--inline-glyph-solid)",
};

/**
 * The rule a prose root needs so a chip that is an `<a>` keeps its own ink and no underline: the
 * prose recipe's link rule is a descendant rule a class cannot beat. `MarkdownView` and `TextEdit`
 * wear it; any other prose surface rendering chips should too.
 */
export const inlineChipProseClassName =
  "[&_[data-slot=inline-chip]]:no-underline [&_[data-slot=inline-chip][data-interactive]:hover]:underline";

/** Props accepted by `InlineChip`. */
export interface InlineChipProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children" | "onClick"
> {
  /** What the chip points at; picks the glyph (a person's avatar, a kind's icon). */
  kind: InlineChipKind;
  /** The name shown. */
  label: string;
  /**
   * The chip's glyph, in place of its kind's: a company's mark, a record's monochrome kind glyph.
   * A person's avatar, a done check and a restricted lock still win.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * No ground and no padding, the label at 80% (a step in the work log). Its glyph and baseline
   * are the chip's own.
   * @default false
   */
  plain?: boolean;
  /**
   * A person or an agent named in a thread's words: "@Name" in blue on the soft tint, with no face
   * or glyph (the row's name line shows the faces). Other kinds, and a target the reader may not
   * see or that is gone, keep the chip. `MarkdownView`'s `people="mention"` sets it.
   * @default false
   */
  mention?: boolean;
  /**
   * The chip is a grid cell's own value, not a word in running text: the values' regular weight, a
   * 22px box centred on the row, so its words stand on the line of the cells beside it. A glyph
   * with a colour of its own (`data-icon-tone`) keeps it whole.
   * @default false
   */
  cell?: boolean;
  /**
   * The record's key before the label (a task's `#889`), in mono, muted, 4px to the label.
   * @default undefined
   */
  recordKey?: string;
  /**
   * The target's id: the provider's `href`, `person` and `preview` are asked by it. An id starting
   * with `restricted:` is a target the reader may not open — a muted chip, never a link.
   * @default ""
   */
  targetId?: string;
  /**
   * Where the chip links. Overrides the provider's `href`. `null` for no link.
   * @default the provider's href(kind, targetId)
   */
  href?: string | null;
  /**
   * Opens the chip on a plain click or Enter; ⌘/Ctrl-click still opens `href` in a new tab.
   * Overrides the provider's `onOpen`.
   * @default the provider's onOpen
   */
  onOpen?: InlineChipResolver["onOpen"];
  /**
   * A `user` chip's person: their photo shows in the chip, and the hover card shows the avatar,
   * name and email. Overrides the provider's `person`.
   * @default the provider's person(targetId)
   */
  person?: InlineChipPerson | null;
  /**
   * A `user` chip's photo, when there is no `person`.
   * @default undefined
   */
  image?: string | null;
  /**
   * The chip's leading avatar, any `Person` (a group's tile, an assistant's mark in its own shape),
   * drawn in place of the kind's glyph or a `user` chip's photo. `null` keeps those. Overrides the
   * provider's `avatar`.
   * @default the provider's avatar(kind, targetId)
   */
  avatar?: Person | null;
  /**
   * A `file` chip's content type: the icon follows it, not only the name's extension.
   * @default undefined
   */
  contentType?: string | null;
  /**
   * The hover card's body for a non-person chip. `null` turns the card off.
   * @default the provider's preview(kind, targetId)
   */
  preview?: React.ReactNode;
  /**
   * The side its hover card opens on: the one where the card covers least ("left" of a details
   * panel). It flips where there is no room.
   * @default "bottom"
   */
  side?: React.ComponentProps<typeof HoverCardContent>["side"];
  /**
   * What its hover card stands beside when that is not the chip: the whole details panel, so the
   * card covers none of it.
   * @default the chip
   */
  anchor?: React.ComponentProps<typeof HoverCardContent>["anchor"];
  /**
   * Puts plain words in the chip's place (`InlineChipPreviewOptions.replace`): an editor passes it.
   * @default undefined
   */
  onReplace?: (text: string) => boolean;
  /**
   * A muted chip that never links or opens: a target the reader may not see. It only adds
   * restriction: `false` never lifts a `restricted:` id or the provider's `restricted` state.
   * @default targetId starts with "restricted:", or the provider's state says restricted
   */
  restricted?: boolean;
  /**
   * `click` — a plain click opens. `modifier` — only ⌘/Ctrl-click opens (in a new tab), so a click
   * inside an editor places the caret instead.
   * @default "click"
   */
  openOn?: "click" | "modifier";
  /**
   * The label struck through: a target that is closed without being done (a canceled or duplicate
   * task). The chip carries `data-struck`; its tint and link are unchanged.
   * @default false
   */
  struck?: boolean;
  /**
   * A small status tag after the label ("Canceled", "Duplicate") — the same muted outline badge
   * as "Inactive". `""` or undefined shows none.
   * @default undefined
   */
  status?: string;
  /**
   * A finished target (a done task): the chip leads with a check instead of its kind's glyph.
   * @default false
   */
  done?: boolean;
  /**
   * Gone: a muted "Deleted <noun>" (the stored label never shows), never a link.
   * @default the provider's state(kind, targetId).deleted
   */
  deleted?: boolean;
  /**
   * In the Trash: the title muted with an "In Trash" tag, no link.
   * @default the provider's state(kind, targetId).trashed
   */
  trashed?: boolean;
  /**
   * A trashed target this reader may restore: a Restore action shows on hover or focus (a tab
   * stop) and calls `onRestore`.
   * @default the provider's state(kind, targetId).canRestore
   */
  canRestore?: boolean;
  /** Restores a trashed target. @default the provider's state(kind, targetId).onRestore */
  onRestore?: () => void;
  /**
   * A former member, or a record that no longer applies: muted, otherwise unchanged.
   * @default the provider's state(kind, targetId).former
   */
  former?: boolean;
  /**
   * Still resolving: the stored label shows muted and pulsing (a label-less chip keeps a
   * skeleton's width), with no link until it resolves.
   * @default the provider's state(kind, targetId).loading
   */
  loading?: boolean;
  /**
   * The reader themselves: the soft blue "you" tint.
   * @default the provider's state(kind, targetId).self
   */
  self?: boolean;
}

/** Keys that leave a chip's card open: modifiers alone, and Tab (which moves focus to the chip). */
const CARD_KEEPING_KEYS = new Set([
  "Shift",
  "Meta",
  "Control",
  "Alt",
  "CapsLock",
  "Tab",
]);

/** A link or image URL that is relative or uses a safe protocol; anything else becomes `""`. */
function safeUrl(value: string): string {
  const colon = value.indexOf(":");
  const question = value.indexOf("?");
  const hash = value.indexOf("#");
  const slash = value.indexOf("/");
  if (
    colon === -1 ||
    (slash !== -1 && colon > slash) ||
    (question !== -1 && colon > question) ||
    (hash !== -1 && colon > hash) ||
    /^(https?|mailto)$/i.test(value.slice(0, colon))
  )
    return value;
  return "";
}

/**
 * `InlineChip` — a person, an agent, a file or any record the host names, referenced inline. It sits on the text's baseline at the text's size, every
 * kind on the one neutral ground with its glyph; only the reader themselves (`self`) is on the
 * soft tag blue. A person chip previews the person
 * (avatar, name, email) on hover or focus; any other chip previews what `preview` returns
 * and opens on click (`onOpen`, else its `href`), with ⌘/Ctrl-click opening a link in a new tab.
 *
 * @example
 * <InlineChip kind="user" targetId="u1" label="Asha Rao" person={{ name: "Asha Rao", email: "asha@acme.com" }} />
 * <InlineChip kind="task" targetId="t1" label="Ship v2" href="/tasks/t1" />
 * <InlineChip kind="file" label="spec.pdf" contentType="application/pdf" onOpen={openViewer} />
 */
export function InlineChip({
  kind: kindProp,
  label: storedLabel,
  icon: iconProp,
  plain = false,
  mention = false,
  cell = false,
  recordKey,
  targetId = "",
  href: hrefProp,
  onOpen: onOpenProp,
  person: personProp,
  image,
  avatar: avatarProp,
  contentType,
  preview: previewProp,
  side,
  anchor,
  onReplace,
  restricted: restrictedProp,
  openOn = "click",
  struck: struckProp,
  status: statusProp,
  done: doneProp,
  deleted: deletedProp,
  trashed: trashedProp,
  canRestore: canRestoreProp,
  onRestore: onRestoreProp,
  former: formerProp,
  loading: loadingProp,
  self: selfProp,
  className,
  onKeyDown,
  ...props
}: InlineChipProps) {
  // `person` is the contract's name for the stored `user` kind: one kind, one behaviour.
  const kind = kindProp === "person" ? "user" : kindProp;
  const resolver = React.useContext(InlineChipContext);
  const value = inlineChipIsValue(kind, resolver);
  // Its own state when given any; else the provider's, so every surface shows a record alike.
  const own =
    struckProp !== undefined ||
    doneProp !== undefined ||
    statusProp !== undefined;
  // Restriction wins (`isMentionRestricted`): any source saying so is enough. A target known to be
  // restricted here is never looked up: its state could carry its name.
  const restrictedHere = isMentionRestricted(targetId, restrictedProp);
  const given = restrictedHere ? null : resolver?.state?.(kind, targetId);
  const struck = (own ? struckProp : given?.struck) === true;
  const done = (own ? doneProp : given?.done) === true;
  const status = own ? statusProp : (given?.status ?? undefined);
  // Every other state: the chip's own prop where it passes one, else the provider's answer.
  const restricted = restrictedHere || given?.restricted === true;
  const deleted = !restricted && (deletedProp ?? given?.deleted) === true;
  const trashed =
    !restricted && !deleted && (trashedProp ?? given?.trashed) === true;
  const loading =
    !restricted && !deleted && (loadingProp ?? given?.loading) === true;
  const former = (formerProp ?? given?.former) === true;
  const self = (selfProp ?? given?.self) === true;
  const onRestore =
    trashed && (canRestoreProp ?? given?.canRestore) === true
      ? (onRestoreProp ?? given?.onRestore)
      : undefined;
  // The access boundary: a target the reader may not open, or one that is gone, shows only its
  // kind — never its name, link, card, preview or photo, nor any attribute the caller put on it
  // (`identifying`).
  const blocked = restricted || deleted;
  // Nothing to open: blocked, in the Trash, or not resolved yet.
  const inert = blocked || trashed || loading;
  const muted = inert || former;
  // A person or an agent named in a thread: "@Name" on the soft blue, no glyph (`mention`).
  const named =
    mention && !value && !blocked && (kind === "user" || kind === "agent");
  const label = blocked
    ? inlineChipStateLabel(
        kind,
        restricted ? "restricted" : "deleted",
        resolver,
      )
    : given?.label || storedLabel;
  // The card shows for a pointer resting on the chip (or focus on it), never in the way of
  // typing: a key pressed outside it — in the text it covers, a comment box under it — closes it.
  // Escape closes only the card: it goes no further (an editor keeps its caret, a dialog stays).
  const [cardOpen, setCardOpen] = React.useState(false);
  React.useEffect(() => {
    if (!cardOpen) return;
    const close = (event: KeyboardEvent) => {
      if (CARD_KEEPING_KEYS.has(event.key)) return;
      const inCard = (event.target as Element | null)?.closest?.(
        "[data-inline-chip-card]",
      );
      if (event.key === "Escape") {
        // An IME's Escape dismisses its candidates, not the card.
        if (event.isComposing || event.keyCode === 229) return;
        // On a chip inside a grid cell, the grid's Escape returns to the cell in one press
        // (and the card closes with it); anywhere else Escape closes only the card.
        const inGridCell = (event.target as Element | null)?.closest?.(
          '[data-slot="data-grid-cell"]:not([data-editing])',
        );
        if (!inGridCell) event.stopPropagation();
      } else if (inCard) return;
      setCardOpen(false);
    };
    document.addEventListener("keydown", close, true);
    return () => document.removeEventListener("keydown", close, true);
  }, [cardOpen]);
  const person =
    kind !== "user" || inert
      ? null
      : // An unknown person still gets a card: initials and the chip's name.
        ((personProp !== undefined
          ? personProp
          : resolver?.person?.(targetId)) ?? { name: label, image });
  const rawHref =
    inert || kind === "user"
      ? null
      : hrefProp !== undefined
        ? hrefProp
        : (resolver?.href?.(kind, targetId) ?? null);
  const href = rawHref ? safeUrl(rawHref) || null : null;
  const onOpen = inert ? undefined : (onOpenProp ?? resolver?.onOpen);
  const preview =
    inert || kind === "user"
      ? null
      : previewProp !== undefined
        ? previewProp
        : (resolver?.preview?.(
            kind,
            targetId,
            onReplace
              ? {
                  replace: (text) => {
                    setCardOpen(false);
                    return onReplace(text);
                  },
                }
              : {},
          ) ?? null);
  const photo = blocked ? "" : safeUrl(person?.image ?? image ?? "");
  // The caller's own avatar (any `Person`, in its kind's shape) leads in place of the glyph.
  const face = blocked
    ? null
    : avatarProp !== undefined
      ? avatarProp
      : (resolver?.avatar?.(kind, targetId) ?? null);
  const target: InlineChipTarget = {
    kind,
    id: targetId,
    label,
    href,
    ...(contentType ? { contentType } : {}),
  };
  const opens = Boolean(href || (onOpen && kind !== "user"));
  const links = useLinkProvider();

  const open = (event: React.MouseEvent | React.KeyboardEvent) => {
    const modifier =
      "metaKey" in event &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
    if (modifier) {
      // A link opens in a new tab natively; in an editor (`modifier`), the anchor's default may be
      // eaten by the contenteditable, so open it here.
      if (href && openOn === "modifier") {
        event.preventDefault();
        window.open(href, "_blank", "noopener,noreferrer");
      }
      return;
    }
    if (openOn === "modifier") {
      if (href) event.preventDefault();
      return;
    }
    if (onOpen && kind !== "user") {
      if (onOpen(target, event) !== false) {
        event.preventDefault();
        return;
      }
    }
    // No passing to the host: an in-app link opens in place through the app's router.
    const path = href ? inAppPath(href, appOrigins(links)) : null;
    if (
      path !== null &&
      links.navigate &&
      "button" in event &&
      isPlainClick(event)
    ) {
      event.preventDefault();
      links.navigate(path);
    }
  };

  // A restricted target shows a lock, a trashed one the Trash; a deleted one keeps its kind's glyph.
  const kindIcon = restricted ? (
    <Lock />
  ) : trashed ? (
    <Trash2 />
  ) : iconProp != null && !deleted ? (
    iconProp
  ) : (
    ((!own && !deleted ? given?.icon : undefined) ??
    kindEntry(resolver?.kinds, kind)?.icon ??
    kindEntry(BUILT_IN_KIND, kind)?.icon ?? <Link2 />)
  );
  // A person chip leads with their avatar — the photo, else their initials on their colour — as
  // a comment's avatar does; other chips with a photo show it too.
  // A done target's check wins over a caller's avatar: the check is its state.
  const glyph =
    face && !done && !inert ? (
      <PersonAvatar
        person={{
          ...face,
          image: face.image ? safeUrl(face.image) || null : face.image,
        }}
        // A row step, so a mark brings its small glyph (or its fallback); the box sizes it.
        size="xs"
        aria-hidden
        data-slot="inline-chip-avatar"
        className={FACE}
        style={FACE_SIZE}
      />
    ) : !inert && (photo || person) ? (
      <PersonAvatar
        person={{
          name: person?.name ?? label,
          image: photo || null,
          hue: person?.hue ?? null,
        }}
        size="sm"
        aria-hidden
        data-slot="inline-chip-avatar"
        className={AVATAR}
      />
    ) : done && !inert ? (
      // A done target's check is its state, so it is named; every other glyph is decoration.
      <CircleCheck
        role="img"
        aria-label="Done"
        data-slot="inline-chip-icon"
        className={ICON}
      />
    ) : kind === "file" && iconProp == null && !restricted && !trashed ? (
      <FileTypeIcon
        contentType={contentType}
        name={label}
        data-slot="inline-chip-icon"
        className={cn(ICON, "text-current")}
      />
    ) : React.isValidElement<{ className?: string }>(kindIcon) ? (
      // The host's glyph keeps its own slot (a `StageDot` is sized as a dot, a `StatusIcon` as a
      // ring); an outline icon is muted.
      React.cloneElement(kindIcon, {
        "aria-hidden": true,
        className: cn(ICON, kindIcon.props.className),
      } as React.HTMLAttributes<HTMLElement>)
    ) : (
      <span aria-hidden data-slot="inline-chip-icon" className={ICON}>
        {kindIcon}
      </span>
    );

  // One box for every kind. A done check names itself; every other glyph is decoration.
  const lead = (
    <span
      aria-hidden={done && !face && !inert ? undefined : true}
      data-slot="inline-chip-glyph"
      className={GLYPH}
    >
      {glyph}
    </span>
  );

  const shared = {
    "data-slot": "inline-chip",
    "data-kind": kind,
    "data-look": value ? "value" : named ? "mention" : undefined,
    "data-restricted": restricted ? "" : undefined,
    "data-deleted": deleted ? "" : undefined,
    "data-trashed": trashed ? "" : undefined,
    "data-former": former ? "" : undefined,
    "data-loading": loading ? "" : undefined,
    "data-self": self ? "" : undefined,
    "data-inactive": person?.inactive ? "" : undefined,
    "data-struck": struck ? "" : undefined,
    "data-done": done ? "" : undefined,
    "data-interactive": opens || person ? "" : undefined,
    "aria-busy": loading ? true : undefined,
    spellCheck: false,
    className: value
      ? cn(
          VALUE,
          "group/inline-chip",
          muted ? VALUE_MUTED : VALUE_INK,
          className,
        )
      : cn(
          CHIP,
          "group/inline-chip",
          muted ? MUTED_TONE : self || named ? SELF_TONE : RECORD_TONE,
          plain && PLAIN,
          plain && !muted && !self && PLAIN_INK,
          cell && CELL,
          className,
        ),
    ...(blocked ? withoutIdentifying(props) : props),
  };
  // The chip never wraps, so the lead and the label always share a line. A struck label's line
  // never crosses the lead: text decoration skips an inline-grid.
  const words = value ? (
    loading ? (
      // Asked for and not here yet: never what the field is called in its place.
      <span
        role="img"
        aria-label="Loading"
        data-slot="inline-chip-pending"
        className="inline-block h-[0.7em] w-12 animate-pulse rounded-full bg-muted-foreground/25 align-baseline"
      />
    ) : (
      label
    )
  ) : named ? (
    // The sign is part of the name, in its ink: "@Asha Rao".
    <>@{label}</>
  ) : (
    <>
      {lead}
      {recordKey && !blocked ? (
        <span data-slot="inline-chip-key" className="inline-glyph-key">
          {recordKey}
        </span>
      ) : null}
      {label ||
        (loading ? (
          // Nothing stored yet: the chip keeps a skeleton's width while it resolves.
          <span aria-hidden className="inline-block w-16" />
        ) : null)}
    </>
  );
  // The ink sits on an inner span, so a prose root's link colour on the `<a>` never reaches it.
  const body = (
    <span
      data-slot="inline-chip-label"
      className={cn(
        "text-(--inline-chip-ink)",
        value && !blocked && !loading && VALUE_LINE,
      )}
    >
      {struck ? (
        <s
          data-slot="inline-chip-struck"
          className="decoration-(--inline-chip-ink)/60"
        >
          {words}
        </s>
      ) : (
        words
      )}
      {status && !blocked ? (
        // A closed target's status ("Canceled"): the person surfaces' badge, at the chip's
        // baseline and no taller.
        <Badge
          variant="outline"
          data-slot="inline-chip-status"
          className={cn("ms-1", TAG)}
        >
          {status}
        </Badge>
      ) : null}
      {trashed ? (
        // "In Trash", and in its place on hover or focus the Restore action (a tab stop always).
        <span
          data-slot="inline-chip-trash"
          className="ms-1 inline-grid align-baseline *:col-start-1 *:row-start-1"
        >
          <Badge
            variant="outline"
            data-slot="inline-chip-trash-tag"
            className={cn(
              TAG,
              onRestore &&
                "group-hover/inline-chip:opacity-0 group-focus-within/inline-chip:opacity-0",
            )}
          >
            In Trash
          </Badge>
          {onRestore ? (
            <Button
              variant="outline"
              size="xs"
              data-slot="inline-chip-restore"
              aria-label={`Restore ${label}`}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onRestore();
              }}
              className={cn(
                TAG,
                "pointer-events-none rounded-chip bg-background text-foreground opacity-0 group-hover/inline-chip:pointer-events-auto group-hover/inline-chip:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100",
              )}
            >
              Restore
            </Button>
          ) : null}
        </span>
      ) : null}
      {person?.inactive ? (
        // The person surfaces' "Inactive" badge, at the chip's text baseline and no taller.
        <Badge
          variant="outline"
          data-slot="inline-chip-badge"
          className={cn("ms-1", TAG)}
        >
          Inactive
        </Badge>
      ) : null}
    </span>
  );

  let chip: React.ReactElement;
  if (href) {
    chip = (
      <a
        {...(shared as React.ComponentProps<"a">)}
        href={href}
        // Another site (not passing to the host): a new tab, as every external link.
        {...(!onOpen && linkAction(href, links).kind === "external"
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        onClick={open}
        onKeyDown={onKeyDown as React.KeyboardEventHandler<HTMLElement>}
      >
        {body}
      </a>
    );
  } else if (opens && openOn === "click") {
    chip = (
      <span
        {...shared}
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === "Enter" || event.key === " ") open(event);
        }}
      >
        {body}
      </span>
    );
  } else if (person && openOn === "click") {
    // A person opens nothing; the chip is a tab stop only so the hover card opens on focus.
    chip = (
      <span {...shared} tabIndex={0} onKeyDown={onKeyDown}>
        {body}
      </span>
    );
  } else {
    chip = (
      <span {...shared} onKeyDown={onKeyDown}>
        {body}
      </span>
    );
  }

  const card = person ? (
    <span
      data-slot="inline-chip-person"
      className="flex min-w-0 items-center gap-2.5"
    >
      <PersonAvatar
        person={{
          name: person.name,
          email: person.email,
          image: blocked
            ? null
            : safeUrl(person.cardImage ?? "") || photo || null,
          hue: person.hue ?? null,
        }}
        size="default"
      />
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-medium wrap-anywhere">{person.name}</span>
        {person.email ? (
          <span className="text-xs wrap-anywhere text-muted-foreground">
            {person.email}
          </span>
        ) : null}
      </span>
    </span>
  ) : preview != null && preview !== false && value ? (
    preview
  ) : preview != null && preview !== false ? (
    <span
      data-slot="inline-chip-preview"
      className="flex min-w-0 flex-col gap-1"
    >
      <span className="text-xs text-muted-foreground">
        {mentionKindNoun(kind, kindEntry(resolver?.kinds, kind)?.noun)}
      </span>
      {typeof preview === "string" ? (
        <span className="text-sm font-medium wrap-anywhere">{preview}</span>
      ) : (
        preview
      )}
    </span>
  ) : null;

  if (!card) return chip;
  return (
    <HoverCard open={cardOpen} onOpenChange={setCardOpen}>
      <HoverCardTrigger
        delay={300}
        closeDelay={100}
        // A part around the chip that names it (a table cell's tooltip) stays shut: the card does.
        data-inline-chip-has-card=""
        render={chip}
      />
      <HoverCardContent
        align="start"
        side={side}
        anchor={anchor}
        data-inline-chip-card=""
        className={value ? "w-72 p-3" : "w-60 p-2"}
      >
        {card}
      </HoverCardContent>
    </HoverCard>
  );
}

/** Props accepted by `InlineChipPreview`. */
export interface InlineChipPreviewProps {
  /** The record's title. */
  title: React.ReactNode;
  /** A status line under it — a task's status, a meeting's time. @default undefined */
  meta?: React.ReactNode;
}

/**
 * `InlineChipPreview` — the standard preview card body: the title, and a muted line under it.
 *
 * @example
 * preview: (kind, id) => <InlineChipPreview title={tasks[id].title} meta={tasks[id].status} />
 */
export function InlineChipPreview({ title, meta }: InlineChipPreviewProps) {
  return (
    <>
      <span className="text-sm font-medium wrap-anywhere">{title}</span>
      {meta ? (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5">
          {meta}
        </span>
      ) : null}
    </>
  );
}
