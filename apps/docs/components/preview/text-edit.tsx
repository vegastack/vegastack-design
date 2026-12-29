"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Y from "yjs";
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
} from "y-protocols/awareness";
import dynamic from "next/dynamic";
import {
  ArrowUp,
  Building2,
  Calendar,
  CircleDot,
  File as FileIcon,
  FilePlus,
  FileText,
  Handshake,
  Euro,
  ListTodo,
  Pencil,
  Sparkles,
  CircleHelp,
  Trash2,
  Table2,
} from "lucide-react";
import {
  ChevronRight,
  Feather,
  Languages,
  MessageCircle,
  Mic,
  Minimize2,
  RefreshCw,
  Smile,
  SpellCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DropdownMenuInput } from "@/components/ui/dropdown-menu-form";
import {
  TextEdit as ServerTextEdit,
  TextEditAction,
} from "@/components/ui/text-edit";
import { gapsIn } from "@/lib/text-edit-markdown";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { MarkdownView } from "@/components/ui/markdown-view";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InlineChipProvider,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import type {
  MentionKindConfig,
  MentionOption,
  TextEditCollaboration,
  TextEditAnnotation,
  TextEditAnnotationLayout,
  TextEditBlock,
  TextEditHandle,
  TextEditOutlineItem,
  TextEditSectionMark,
  TextEditStats,
  TextEditSuggestion,
  TextEditWriting,
} from "@/components/ui/text-edit";
import { Wrapper } from "./wrapper";
import { EMBED_PROVIDERS } from "@/lib/embed-providers";

// TextEdit pulls in Tiptap; keep it out of the all-preview barrel's initial module graph.
const TextEdit = dynamic(
  () => import("@/components/ui/text-edit").then((module) => module.TextEdit),
  { ssr: false },
);

/**
 * Editing state — the interactive editor, seeded with controlled HTML. Type `/` for blocks or
 * select text to format it; links render in `info` (blue) and inline code in a `bg-muted` chip.
 */
export function textEdit(): ReactNode {
  const [html, setHtml] = useState(
    '<h2>Release notes</h2><p>Type <strong>bold</strong>, <em>italic</em>, or a <code>code</code> snippet, and link to <a href="https://vegastack.com">the docs</a>. Markdown shortcuts work too — try <code>## </code>, <code>- </code>, or <code>&gt; </code>.</p>',
  );
  return (
    <Wrapper className="items-stretch">
      <TextEdit
        value={html}
        onValueChange={setHtml}
        placeholder="Write something…"
        aria-label="Release notes"
      />
    </Wrapper>
  );
}

/**
 * The non-editing states:
 * - **Empty** — an editable editor showing only its placeholder.
 * - **Display (read-only)** — `readOnly` renders stored rich text for previews.
 */
export function textEditStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit placeholder="Add a description…" aria-label="Empty editor" />
      <TextEdit
        readOnly
        value="<h2>Read-only</h2><ul><li>Renders rich text without editing.</li><li>Useful for previews and comments.</li></ul>"
        aria-label="Read-only editor"
      />
      <TextEdit
        disabled
        value="<p>Disabled: dimmed and announced as unavailable.</p>"
        aria-label="Disabled editor"
      />
    </Wrapper>
  );
}

export function textEditMarkdown(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "## Release notes\n\n- **Faster** search\n- A new [changelog](https://design.vegastack.com/docs/changelog)",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        aria-label="Release notes"
      />
      <pre className="min-w-0 overflow-x-auto rounded-block bg-muted p-3 font-mono text-xs wrap-break-word whitespace-pre-wrap">
        {markdown}
      </pre>
    </Wrapper>
  );
}

/**
 * Invalid (error) state — `aria-invalid` forwards to the contenteditable textbox
 * and the root carries `data-invalid`. The editor draws no border, so the error
 * text is the cue: pair it with `aria-describedby` so it is announced with the region.
 */
export function textEditInvalid(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="space-y-1.5">
        <TextEdit
          defaultValue="<p>This comment needs at least one sentence.</p>"
          aria-label="Comment"
          aria-invalid
          aria-describedby="text-edit-invalid-error"
        />
        <FieldError id="text-edit-invalid-error">
          A comment is required before you can post.
        </FieldError>
      </div>
    </Wrapper>
  );
}

/**
 * `variant="boxed"` — the editor framed as a bordered field, for a composer or a form field. The
 * border darkens subtly while the editor holds focus; `children` render inside the box after the
 * document (here, the composer's actions row).
 */
export function textEditBoxed(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        variant="boxed"
        format="markdown"
        placeholder="Add a comment…"
        aria-label="Comment"
      >
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
          <Button size="sm">Comment</Button>
        </div>
      </TextEdit>
    </Wrapper>
  );
}

/**
 * `variant="composer"` — an `Input`-looking box that grows line by line (to about ten lines, then
 * scrolls), the actions pinned bottom-right and file cards in the footer.
 */
export function textEditComposer(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        variant="composer"
        format="markdown"
        placeholder="Add a comment…"
        aria-label="Comment"
        actions={
          <Button size="icon-sm" aria-label="Send comment">
            <ArrowUp aria-hidden />
          </Button>
        }
      />
    </Wrapper>
  );
}

/** A boxed editor marked `aria-invalid` keeps its destructive border, focused or not. */
export function textEditBoxedInvalid(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="space-y-1.5">
        <TextEdit
          variant="boxed"
          placeholder="Add a comment…"
          aria-label="Comment"
          aria-invalid
          aria-describedby="text-edit-boxed-invalid-error"
        />
        <FieldError id="text-edit-boxed-invalid-error">
          A comment is required before you can post.
        </FieldError>
      </div>
    </Wrapper>
  );
}

/**
 * Submit affordance — pressing <kbd>Cmd/Ctrl</kbd>+<kbd>Enter</kbd> inside the
 * editor fires `onSubmit` with the current HTML (plain <kbd>Enter</kbd> still
 * inserts a newline). The host decides what submitting means; here it raises a
 * toast. Try it: click in, type, then press Cmd/Ctrl+Enter.
 */
export function textEditSubmit(): ReactNode {
  const [html, setHtml] = useState("<p>Press Cmd/Ctrl+Enter to submit…</p>");
  return (
    <Wrapper className="items-stretch">
      <TextEdit
        value={html}
        onValueChange={setHtml}
        onSubmit={() =>
          toast.add({ type: "success", title: "Submitted with Cmd/Ctrl+Enter" })
        }
        placeholder="Write a reply…"
        aria-label="Reply"
      />
    </Wrapper>
  );
}

/**
 * Sized content area — `minHeight` sets a starting height and `maxHeight` caps it,
 * scrolling past the cap (`overflow-y-auto`). A number is treated as `px`; a
 * string (e.g. `'8rem'`) is used verbatim. Both feed `--te-min-h` / `--te-max-h`.
 */
export function textEditHeights(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <TextEdit
        minHeight={120}
        maxHeight={200}
        defaultValue="<h2>Sized editor</h2><p>This editor starts at a 120px minimum and caps at 200px — once the content grows past the cap, the area scrolls.</p><p>Add a few more paragraphs and the body scrolls inside the cap.</p><ul><li>Resize-free, height-bounded.</li><li>Great for inline reply boxes.</li><li>Keep typing to push past the cap…</li></ul><p>And here is one more line to make sure the scroll kicks in.</p>"
        placeholder="Write something…"
        aria-label="Sized editor"
      />
    </Wrapper>
  );
}

/**
 * DS-47: inside a `Field` the contenteditable is labelled by `FieldLabel`, described by the
 * rendered description and error, and marked invalid — no ids to wire.
 */
export function textEditInsideField(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Field data-invalid>
        <FieldLabel>Meeting summary</FieldLabel>
        <TextEdit placeholder="What was decided?" />
        <FieldDescription>
          Shown at the top of the meeting page.
        </FieldDescription>
        <FieldError>Write a summary before you publish.</FieldError>
      </Field>
    </Wrapper>
  );
}

/** Every element the shared `prose` recipe covers, in one document. */
const MARKDOWN_SAMPLE = `# Heading 1

## Heading 2

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6

A paragraph with **bold**, _italic_, ~~strikethrough~~, \`inline code\` and a [link](https://vegastack.com).
A hard line break follows,\\
then https://example.com autolinks in view mode.

- Bullet item
- Another item
  - Nested item

1. First
2. Second
   1. Nested ordered

- [x] Done task
- [ ] Open task
  - [ ] Nested task

> A blockquote carries a quoted thought.

\`\`\`ts
const answer = 42;
\`\`\`

---

| Name | Role |
| --- | --- |
| Ada | Engineer |
| Grace | Admiral |

![A landscape at dusk|320](/preview/landscape.svg)`;

const SHORT_SAMPLE = `## Weekly sync

Decided to **ship the beta** on Friday. Owners:

- [x] Draft release notes
- [ ] Update the _pricing_ page

> Follow up with legal about the terms.`;

/**
 * Visual parity — the same markdown rendered by `MarkdownView` (top) and edited by a
 * `TextEdit` (bottom). The shared `prose` recipe and the ProseMirror resets make every element sit
 * at the same position in both.
 */
export function markdownParity(): ReactNode {
  const [markdown, setMarkdown] = useState(MARKDOWN_SAMPLE);
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <section className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">View</span>
        <MarkdownView allowedImageOrigins={[]}>{markdown}</MarkdownView>
      </section>
      <section className="flex flex-col gap-2 border-t border-border pt-6">
        <span className="text-xs font-medium text-muted-foreground">Edit</span>
        <TextEdit
          format="markdown"
          value={markdown}
          onValueChange={setMarkdown}
          aria-label="Markdown document"
        />
      </section>
    </Wrapper>
  );
}

/**
 * The slash menu — type `/` anywhere to insert a block: text, headings 1–4, lists, a checklist, a
 * quote, a code block, a table, an image, a divider or a link. Type to filter; ↑↓ move, Enter
 * picks, Esc closes.
 */
export function markdownSlashMenu(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <TextEdit
        format="markdown"
        defaultValue={SHORT_SAMPLE}
        placeholder="Write something…"
        aria-label="Notes"
      />
    </Wrapper>
  );
}

/** `slashCommands` limits the menu — a comment composer offers a smaller set. */
export function markdownSlashCommandsLimited(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        slashCommands={[
          "bulletList",
          "orderedList",
          "taskList",
          "codeBlock",
          "link",
        ]}
        placeholder="Add a comment…"
        aria-label="Comment"
      />
    </Wrapper>
  );
}

/**
 * Select text to see the bubble menu: Turn into, bold, italic, strikethrough, inline code, link
 * (edit, open, remove) and clear formatting. It floats in a portal, so no container clips it.
 */
export function markdownBubbleMenu(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <TextEdit
        format="markdown"
        defaultValue="Select any **part of this sentence** to format it from the floating bubble menu."
        aria-label="Bubble menu demo"
      />
    </Wrapper>
  );
}

/**
 * Notion-style editing — there is no view mode to swap out of. The editor rests looking exactly like
 * `MarkdownView`; click anywhere and type. Leaving commits through `onCommit` (only when the text
 * changed), Esc reverts to what it was when you clicked in.
 */
export function markdownInPlace(): ReactNode {
  const [saved, setSaved] = useState(SHORT_SAMPLE);
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        defaultValue={saved}
        onCommit={(next) => {
          setSaved(next);
          toast.add({ type: "success", title: "Saved" });
        }}
        aria-label="Summary"
      />
    </Wrapper>
  );
}

/** `autosave` — `onCommit` also fires after an idle gap (1000ms for `true`). Off by default. */
export function markdownAutosave(): ReactNode {
  const [savedAt, setSavedAt] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        autosave
        defaultValue="Type here — it saves itself a second after you stop."
        onCommit={() => setSavedAt(new Date().toLocaleTimeString())}
        aria-label="Autosaving note"
      />
      <span className="text-xs text-muted-foreground">
        {savedAt ? `Saved at ${savedAt}` : "Not saved yet"}
      </span>
    </Wrapper>
  );
}

/**
 * The recommended placeholder copy: "Add a description…" on a record, "Add a summary…" on a
 * meeting, "Add a comment…" in a composer. Focused and still empty, each becomes the "Type / for
 * commands" hint.
 */
export function textEditPlaceholders(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <TextEdit
        format="markdown"
        placeholder="Add a description…"
        aria-label="Description"
      />
      <TextEdit
        format="markdown"
        placeholder="Add a summary…"
        aria-label="Summary"
      />
      <TextEdit
        format="markdown"
        slashCommands={[
          "bulletList",
          "orderedList",
          "taskList",
          "blockquote",
          "codeBlock",
          "link",
        ]}
        dragHandles={false}
        placeholder="Add a comment…"
        aria-label="Comment"
      />
    </Wrapper>
  );
}

const TABLE_SAMPLE = `| Owner | Task           | Due    |
| ----- | -------------- | ------ |
| Ada   | Release notes  | Friday |
| Grace | Pricing page   | Monday |
| Linus | Legal review   | Today  |`;

/**
 * GFM tables, Notion's simple table. Hover a cell for its row and column grips — click one for its
 * menu, drag it to reorder; the corner grip beside the table opens the table menu; the "+" bars add
 * a row or a column at the end; drag a column border to resize. Tab and Shift+Tab move between
 * cells (Tab in the last cell adds a row). The markdown below updates as you edit.
 */
export function markdownTables(): ReactNode {
  const [markdown, setMarkdown] = useState(TABLE_SAMPLE);
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        aria-label="Table"
      />
      <pre className="overflow-x-auto rounded-block border border-border bg-muted p-3 font-mono text-xs">
        {markdown}
      </pre>
    </Wrapper>
  );
}

const HTML_TABLE_SAMPLE =
  "<table><tbody><tr><th><p>Plan</p></th><th><p>Seats</p></th><th><p>Price</p></th></tr><tr><th><p>Starter</p></th><td><p>5</p></td><td><p>Free</p></td></tr><tr><th><p>Team</p></th><td><p>25</p></td><td><p>$12</p></td></tr></tbody></table>";

/**
 * An HTML-format table, where the corner, first-row and first-column menus also toggle the header
 * row and the header column (markdown always has exactly one header row, so those toggles appear
 * only here). Beside it, the same table in `MarkdownView` — the read view — in identical styles.
 */
export function htmlTables(): ReactNode {
  const [html, setHtml] = useState(HTML_TABLE_SAMPLE);
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <TextEdit value={html} onValueChange={setHtml} aria-label="Plans" />
      <MarkdownView format="html">{html}</MarkdownView>
    </Wrapper>
  );
}

/**
 * Block handles — hover any block (or list item) for the ⋮⋮ handle at its left and drag it to a new
 * place; click it to select the block. ⌘⇧↑ and ⌘⇧↓ move the block the caret is in.
 * `dragHandles=false` turns the handle and the table grips off (comments do).
 */
export function markdownBlockHandles(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "## Agenda\n\nDrag a block by its handle.\n\n- First item\n- Second item\n- Third item\n\n> A quote moves as one block.",
  );
  return (
    <Wrapper className="flex-col items-stretch gap-4 ps-8">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        aria-label="Agenda"
      />
    </Wrapper>
  );
}

/* ---- Library: mentions, uploads, callouts and toggles, outline, comment highlights ------------ */

const PEOPLE: MentionOption[] = [
  { kind: "user", id: "u1", label: "Asha Rao", description: "Electrical" },
  { kind: "user", id: "u2", label: "Bo Lindqvist", description: "Site lead" },
  { kind: "page", id: "p1", label: "Q3 install plan", icon: "📋" },
  { kind: "page", id: "p2", label: "Breaker sizing", icon: "⚡" },
  { kind: "file", id: "f1", label: "panel-layout.pdf" },
  { kind: "task", id: "t1", label: "Wire the east panel" },
];

/** The kinds the `@` menu offers: the app names its record kinds, the design system only people and agents. */
const MENTION_KINDS: MentionKindConfig[] = [
  { id: "user", noun: "Person", plural: "People", order: 0 },
  { id: "page", noun: "Page", plural: "Pages", icon: <FileText />, order: 1 },
  { id: "file", noun: "File", plural: "Files", icon: <FileIcon />, order: 2 },
  { id: "task", noun: "Task", plural: "Tasks", icon: <ListTodo />, order: 3 },
];

/** The same kinds for every chip below the provider. */
const CHIP_KINDS = Object.fromEntries(
  MENTION_KINDS.map(({ id, icon, noun }) => [id, { icon, noun }]),
);

/** A stand-in for the host's search: filters the list above, after a short wait. */
const searchPeople = (query: string, { signal }: { signal: AbortSignal }) =>
  new Promise<MentionOption[]>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        resolve(
          PEOPLE.filter((option) =>
            option.label.toLowerCase().includes(query.toLowerCase()),
          ),
        ),
      200,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

/**
 * Mentions — type `@` for people, pages, files and tasks. A pick becomes a chip stored as
 * `[@Label](mention://kind/id)`; ⌘-click a page chip to open it.
 */
export function textEditMentions(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "Ask [@Asha Rao](mention://user/u1) to check [@Breaker sizing](mention://page/p2) before [@Wire the east panel](mention://task/t1). Type @ to mention someone.",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <InlineChipProvider value={{ kinds: CHIP_KINDS }}>
        <TextEdit
          format="markdown"
          value={markdown}
          onValueChange={setMarkdown}
          mentions={{ kinds: MENTION_KINDS, search: searchPeople }}
          mentionHref={(kind, id) => `#${kind}-${id}`}
          aria-label="Notes with mentions"
        />
      </InlineChipProvider>
      <pre className="min-w-0 overflow-x-auto rounded-block bg-muted p-3 font-mono text-xs wrap-break-word whitespace-pre-wrap">
        {markdown}
      </pre>
    </Wrapper>
  );
}

const SUBMENU_KINDS: MentionKindConfig[] = [
  { id: "agent", noun: "Agent", plural: "Agents", order: 0 },
  ...MENTION_KINDS,
];
const SUBMENU_OPTIONS: MentionOption[] = [
  { kind: "agent", id: "a1", label: "Quote check", group: "Recent" },
  { kind: "page", id: "p1", label: "Q3 install plan", group: "Recent" },
  { kind: "agent", id: "a1", label: "Quote check" },
  { kind: "agent", id: "a2", label: "BOQ processor" },
  { kind: "agent", id: "a3", label: "Site walk notes" },
  ...PEOPLE,
];

const DEALS: MentionOption[] = [
  { kind: "deal", id: "d1", label: "Office move" },
  { kind: "deal", id: "d2", label: "Kitchen fit-out" },
];
const DEAL_KINDS: MentionKindConfig[] = [
  { id: "deal", noun: "Deal", plural: "Deals", icon: <Handshake />, order: 0 },
];
/** What each field of the deal holds now; the last one is not this reader's to see. */
const DEAL_FIELDS = [
  { id: "value", label: "Value", icon: <Euro />, now: "€18,900" },
  { id: "stage", label: "Stage", icon: <CircleDot />, now: "Proposal" },
  {
    id: "close",
    label: "Expected to close",
    icon: <Calendar />,
    now: "31 January",
  },
  {
    id: "company",
    label: "Company",
    icon: <Building2 />,
    now: "Acme",
  },
];
const VALUE_CHIPS: InlineChipResolver = {
  kinds: {
    deal: { noun: "Deal", icon: <Handshake /> },
    value: { noun: "Value", look: "value" },
  },
  state: (kind, id) => {
    if (kind !== "value") return null;
    if (id.endsWith(".margin")) return { restricted: true };
    if (id.endsWith(".waiting")) return { loading: true };
    const now = DEAL_FIELDS.find((each) => id.endsWith(`.${each.id}`))?.now;
    return now ? { label: now } : null;
  },
  href: (kind, id) => `#${kind}-${id}`,
  preview: (kind, id, { replace }) => {
    const field = DEAL_FIELDS.find((each) => id.endsWith(`.${each.id}`));
    if (kind !== "value" || !field) return null;
    return (
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Handshake aria-hidden className="size-4 text-muted-foreground" />
          Office move
        </p>
        <p className="text-xs text-muted-foreground">
          {field.label} · changed yesterday
        </p>
        <div className="mt-2 flex gap-1">
          <Button variant="outline" size="sm">
            Open the deal
          </Button>
          {replace ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => replace(field.now)}
            >
              Make it plain text
            </Button>
          ) : null}
        </div>
      </div>
    );
  },
};

/**
 * A record's field in the sentence, always what it holds now. Type `@`, pick a deal, then what of it
 * to show; Escape, or simply writing on, keeps the name.
 */
export function textEditValues(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "The offer is [@Value](mention://value/deal.d1.value), fitting included. We hear from them by [@Value](mention://value/deal.d1.close).\n\nOur margin is [@Value](mention://value/deal.d1.margin), and the discount [@Value](mention://value/deal.d1.waiting) is still being asked for. ",
  );
  return (
    <Wrapper className="min-h-96 flex-col items-stretch justify-start gap-6">
      <InlineChipProvider value={VALUE_CHIPS}>
        <TextEdit
          format="markdown"
          value={markdown}
          onValueChange={setMarkdown}
          mentions={{
            kinds: DEAL_KINDS,
            search: async (query) =>
              DEALS.filter((deal) =>
                deal.label.toLowerCase().includes(query.toLowerCase()),
              ),
            fields: (deal) =>
              deal.id === "d1"
                ? new Promise((resolve) =>
                    setTimeout(
                      () =>
                        resolve(
                          DEAL_FIELDS.map(({ id, label, icon, now }) => ({
                            mention: {
                              kind: "value",
                              id: `deal.${deal.id}.${id}`,
                              label: "Value",
                            },
                            label,
                            icon,
                            now,
                          })),
                        ),
                      300,
                    ),
                  )
                : null,
          }}
          aria-label="Offer with values"
        />
        <MarkdownView>{markdown}</MarkdownView>
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * A long `@` menu kept short: Recent first, then a row per submenu. → or Enter opens one, ← or Esc
 * goes back; typing searches everything in one flat list.
 */
export function textEditMentionSubmenus(): ReactNode {
  const [markdown, setMarkdown] = useState("");
  return (
    <Wrapper className="min-h-96 flex-col items-stretch justify-start">
      <InlineChipProvider value={{ kinds: CHIP_KINDS }}>
        <TextEdit
          format="markdown"
          variant="boxed"
          value={markdown}
          onValueChange={setMarkdown}
          placeholder="Type @ to mention someone or something"
          mentions={{
            kinds: SUBMENU_KINDS,
            search: async (query) =>
              SUBMENU_OPTIONS.filter(
                (option) =>
                  !(query && option.group) &&
                  option.label.toLowerCase().includes(query.toLowerCase()),
              ),
            submenus: [
              { label: "Agents", kinds: ["agent"] },
              { label: "People", kinds: ["user"] },
              { label: "Pages and records", kinds: ["page", "file", "task"] },
            ],
          }}
          aria-label="Notes with mention submenus"
        />
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * Uploads — paste or drop an image (or pick one from the slash menu's Image), or drop any file.
 * The placeholder stays until the host's upload resolves; this demo "uploads" in a second.
 */
export function textEditUploads(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "Paste a screenshot here, or type / and pick Image or File.",
  );
  const later = <T,>(value: T) =>
    new Promise<T>((resolve) => setTimeout(() => resolve(value), 1200));
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        onImageUpload={(file) => later({ src: URL.createObjectURL(file) })}
        onFileUpload={(file) =>
          later({
            href: `/api/files/demo/${encodeURIComponent(file.name)}`,
            name: file.name,
          })
        }
        onUploadError={(file) =>
          toast.add({ title: `Couldn't upload ${file.name}` })
        }
        aria-label="Notes with uploads"
      />
    </Wrapper>
  );
}

/**
 * Images — hover one for its toolbar (Open, Download, Copy link, ⋯ Replace / Delete); drag a side
 * handle to resize it (the width snaps to a quarter, half, three quarters or the full width, and is
 * kept in the Markdown as `![alt|width](src)`); double-click to open it in the file viewer.
 */
export function textEditImages(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "A site photo, resized:\n\n![Ridge at dusk|240](/preview/landscape.svg)\n\nAnd the full-size one: ![Valley](/preview/landscape.svg)",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        aria-label="Notes with images"
      />
    </Wrapper>
  );
}

/**
 * Callouts and toggles — GitHub's alerts (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`,
 * `[!CAUTION]`) as `Alert`s, and `<details>`, from the slash menu. Click a callout's icon to change
 * its tone.
 */
export function textEditCallouts(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "> [!NOTE]\n> The survey is booked for `09:30` on Monday.\n\n> [!TIP]\n> Use a 25 A breaker for the kitchen circuit.\n\n> [!IMPORTANT]\n> The client signs off each room before tiling.\n\n> [!WARNING]\n> Isolate the supply before opening the panel.\n\n> [!CAUTION]\n> Never work on a live circuit.\n\n<details><summary>Wiring colours</summary>\n\n- Brown: live\n- Blue: neutral\n\n</details>",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        aria-label="Notes with callouts"
      />
      <pre className="min-w-0 overflow-x-auto rounded-block bg-muted p-3 font-mono text-xs wrap-break-word whitespace-pre-wrap">
        {markdown}
      </pre>
    </Wrapper>
  );
}

/**
 * Blocks — a code block with its language and the wrap icon (saved as ```` ```ts wrap ````), a
 * fixed-layout table, a toggle with its chevron (`<details open>`), and video and audio blocks
 * (`<video src>` / `<audio src>`). The slash menu's Image, Video, Audio and File open an insert
 * panel: Upload (with an upload handler) and Link tabs.
 */
export function textEditBlocks(): ReactNode {
  const [markdown, setMarkdown] = useState(
    [
      "```ts wrap",
      'const greeting = "A long line that wraps inside the block instead of scrolling sideways, because the wrap icon is on.";',
      "```",
      "",
      "```bash",
      "pnpm dlx shadcn@latest add @vegastack/text-edit --overwrite --yes # long lines scroll inside the block",
      "```",
      "",
      "| Room | Notes | Owner |",
      "| --- | --- | --- |",
      "| Kitchen | Typing a long note here wraps inside the column. | Asha |",
      "",
      "<details open><summary>Site checklist</summary>",
      "",
      "- Isolate the supply",
      "- Photograph the panel",
      "",
      "</details>",
      "",
      '<video src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"></video>',
      "",
      '<audio src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3"></audio>',
    ].join("\n"),
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        aria-label="Notes with blocks"
      />
      <pre className="min-w-0 overflow-x-auto rounded-block bg-muted p-3 font-mono text-xs wrap-break-word whitespace-pre-wrap">
        {markdown}
      </pre>
    </Wrapper>
  );
}

/**
 * Embeds — a YouTube or Loom link alone on its line is a facade card: nothing loads from the
 * provider until Play. Paste a link into an empty line, or type / and pick Video. An image pasted
 * from another site goes through `onExternalImage` (this demo answers with the original after a
 * second; an app returns its own stored copy).
 */
export function textEditEmbeds(): ReactNode {
  const [markdown, setMarkdown] = useState(
    [
      "The walkthrough, and Monday's recording:",
      "",
      "https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=30s",
      "",
      "https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184",
      "",
      "Paste a YouTube or Loom link into an empty line, or type / and pick Video.",
    ].join("\n"),
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        embeds={EMBED_PROVIDERS}
        onExternalImage={(url) =>
          new Promise((resolve) =>
            setTimeout(() => resolve({ src: url }), 1000),
          )
        }
        aria-label="Notes with embeds"
      />
      <pre className="min-w-0 overflow-x-auto rounded-block bg-muted p-3 font-mono text-xs wrap-break-word whitespace-pre-wrap">
        {markdown}
      </pre>
    </Wrapper>
  );
}

/** Outline — `onOutlineChange` feeds a rail; `handleRef.scrollToHeading` jumps to a heading. */
export function textEditOutline(): ReactNode {
  const handle = useRef<TextEditHandle>(null);
  const [outline, setOutline] = useState<TextEditOutlineItem[]>([]);
  return (
    <Wrapper className="flex-col items-stretch gap-4 sm:flex-row sm:items-start sm:gap-6">
      <nav
        aria-label="On this page"
        className="flex shrink-0 flex-col gap-1 text-sm sm:w-40"
      >
        {outline.map((heading) => (
          <Button
            key={heading.id}
            variant="ghost"
            size="sm"
            className="justify-start"
            style={{ paddingInlineStart: `${heading.level * 0.5}rem` }}
            onClick={() => handle.current?.scrollToHeading(heading.id)}
          >
            {heading.text}
          </Button>
        ))}
      </nav>
      <TextEdit
        format="markdown"
        defaultValue={
          "## Setup\n\nCheck the panel.\n\n### Tools\n\nA tester and a screwdriver.\n\n## Wiring\n\nBrown to L, blue to N."
        }
        onOutlineChange={setOutline}
        handleRef={handle}
        aria-label="Page with an outline"
        className="min-w-0 flex-1"
      />
    </Wrapper>
  );
}

/**
 * Comment highlights — select text and choose Comment. Highlights stay on their words while you
 * type; the list beside the editor comes from `onAnnotationsLayout`.
 */
export function textEditAnnotations(): ReactNode {
  const handle = useRef<TextEditHandle>(null);
  const [annotations, setAnnotations] = useState<TextEditAnnotation[]>([
    {
      id: "c1",
      anchor: {
        start: 6,
        end: 18,
        quote: "25 A breaker",
        prefix: "Use a ",
        suffix: " for the kitchen circuit.",
      },
    },
  ]);
  const [active, setActive] = useState<string | null>(null);
  const [layout, setLayout] = useState<TextEditAnnotationLayout[]>([]);
  // On a phone the comment list goes under the text, so the text keeps the width.
  return (
    <Wrapper className="flex-col items-stretch gap-4 sm:flex-row sm:items-start sm:gap-6">
      <TextEdit
        format="markdown"
        defaultValue="Use a 25 A breaker for the kitchen circuit. Keep the panel labelled."
        annotations={annotations}
        activeAnnotationId={active}
        onAnnotationClick={setActive}
        onCreateAnnotation={(anchor) =>
          setAnnotations((current) => [
            ...current,
            { id: `c${current.length + 1}`, anchor },
          ])
        }
        onAnnotationsLayout={setLayout}
        handleRef={handle}
        aria-label="Commented text"
        className="min-w-0 flex-1"
      />
      <ul className="flex shrink-0 flex-col gap-1 text-sm sm:w-48">
        {layout.map((item) => (
          <li key={item.id}>
            <Button
              variant={item.id === active ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                setActive(item.id);
                handle.current?.pulseAnnotation(item.id);
              }}
            >
              <span className="truncate">
                {item.anchor ? `“${item.anchor.quote}”` : "Text removed"}
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

const COUNTS_SAMPLE =
  "Use a 25 A breaker for the kitchen circuit. Keep the panel labelled, and test every socket.";

const COUNTS_ANNOTATIONS: TextEditAnnotation[] = [
  {
    id: "breaker",
    count: 3,
    anchor: {
      start: 6,
      end: 18,
      quote: "25 A breaker",
      prefix: "Use a ",
      suffix: " for the kitchen circuit.",
    },
  },
  {
    id: "label",
    anchor: {
      start: 53,
      end: 67,
      quote: "panel labelled",
      prefix: "Keep the ",
      suffix: ", and test every socket.",
    },
  },
];

/**
 * Comment count pills and the keyboard path. `annotationCounts="always"` puts a count after each
 * highlight (`auto` shows it only on touch or below `lg`); the pill follows the active thread.
 * Read-only, Tab reaches each highlight and Enter opens it; while editing, put the caret in a
 * highlight and press Alt+Enter. Both call `onAnnotationClick`, like a click on the text or pill.
 */
export function textEditAnnotationCounts(): ReactNode {
  const [active, setActive] = useState<string | null>("breaker");
  const opened = active
    ? `Open thread: ${COUNTS_ANNOTATIONS.find((a) => a.id === active)?.anchor.quote}`
    : "No thread open";
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-muted-foreground">
          Read-only — Tab to a highlight, Enter opens it
        </p>
        <TextEdit
          format="markdown"
          readOnly
          defaultValue={COUNTS_SAMPLE}
          annotations={COUNTS_ANNOTATIONS}
          annotationCounts="always"
          activeAnnotationId={active}
          onAnnotationClick={setActive}
          aria-label="Read-only commented text"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-muted-foreground">
          Editing — caret in a highlight, Alt+Enter opens it
        </p>
        <TextEdit
          format="markdown"
          defaultValue={COUNTS_SAMPLE}
          annotations={COUNTS_ANNOTATIONS}
          annotationCounts="always"
          activeAnnotationId={active}
          onAnnotationClick={setActive}
          aria-label="Editable commented text"
        />
      </div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground" aria-live="polite">
          {opened}
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={!active}
          onClick={() => setActive(null)}
        >
          Close thread
        </Button>
      </div>
    </Wrapper>
  );
}

/** Two documents kept in step in memory, carets included — what a collaboration server does. */
function useSharedPair():
  [TextEditCollaboration, TextEditCollaboration] | null {
  const [pair, setPair] = useState<
    [TextEditCollaboration, TextEditCollaboration] | null
  >(null);
  useEffect(() => {
    const docs = [new Y.Doc(), new Y.Doc()] as const;
    const awareness = docs.map((doc) => new Awareness(doc));
    const off: (() => void)[] = [];
    docs.forEach((doc, side) => {
      const other = docs[1 - side]!;
      const relayDoc = (update: Uint8Array, origin: unknown) => {
        if (origin !== "peer") Y.applyUpdate(other, update, "peer");
      };
      doc.on("update", relayDoc);
      off.push(() => doc.off("update", relayDoc));
      const relayAwareness = (
        change: Record<"added" | "updated" | "removed", number[]>,
        origin: unknown,
      ) => {
        if (origin === "peer") return;
        const ids = [...change.added, ...change.updated, ...change.removed];
        applyAwarenessUpdate(
          awareness[1 - side]!,
          encodeAwarenessUpdate(awareness[side]!, ids),
          "peer",
        );
      };
      awareness[side]!.on("update", relayAwareness);
      off.push(() => awareness[side]!.off("update", relayAwareness));
    });
    const provider = (side: 0 | 1) => ({
      awareness: awareness[side]!,
      on: () => undefined,
      off: () => undefined,
    });
    const asha = { id: "u1", name: "Asha Rao", hue: "green" as const };
    const ben = { id: "u2", name: "Ben Ito", hue: "orange" as const };
    // Who each connection is — in an app, the collaboration server's authenticated identity.
    const peer = (clientId: number) =>
      clientId === docs[0].clientID
        ? asha
        : clientId === docs[1].clientID
          ? ben
          : null;
    setPair([
      { document: docs[0], provider: provider(0), user: asha, peer },
      { document: docs[1], provider: provider(1), user: ben, peer },
    ]);
    return () => {
      off.forEach((stop) => stop());
      awareness.forEach((each) => each.destroy());
      docs.forEach((doc) => doc.destroy());
    };
  }, []);
  return pair;
}

/**
 * Collaboration — two editors on one shared Yjs document, kept in step in memory as a server
 * would. Type in either: the text and a named caret appear in the other; ⌘Z undoes only that
 * editor's own typing.
 */
export function textEditCollaboration(): ReactNode {
  const pair = useSharedPair();
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      {pair ? (
        <>
          <TextEdit
            format="markdown"
            variant="boxed"
            collaboration={pair[0]}
            placeholder="Asha types here…"
            aria-label="Asha's editor"
          />
          <TextEdit
            format="markdown"
            variant="boxed"
            collaboration={pair[1]}
            placeholder="…and Ben sees it here"
            aria-label="Ben's editor"
          />
        </>
      ) : null}
    </Wrapper>
  );
}

/** A diff's text run: plain, or marked added/removed (a `ychange` mark). */
function run(text: string, change?: "added" | "removed", bold = false) {
  const marks = [
    ...(bold ? [{ type: "bold" }] : []),
    ...(change
      ? [{ type: "ychange", attrs: { type: change, user: null } }]
      : []),
  ];
  return marks.length ? { type: "text", text, marks } : { type: "text", text };
}

/** A whole block a diff marks added or removed (its `ychange` attribute). */
const changed = (change: "added" | "removed") => ({
  ychange: { type: change, user: null },
});

const DIFF_VS_PREVIOUS = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 2 },
      content: [run("Site inspection")],
    },
    {
      type: "paragraph",
      content: [
        run("The crew arrives at "),
        run("8:00", "removed"),
        run("7:30", "added"),
        run(" and checks the "),
        run("wiring and the", "added", true),
        run(" breaker panel first."),
      ],
    },
    {
      type: "paragraph",
      attrs: changed("removed"),
      content: [run("Parking is on the street.")],
    },
    {
      type: "bulletList",
      attrs: changed("added"),
      content: [
        {
          type: "listItem",
          attrs: changed("added"),
          content: [
            {
              type: "paragraph",
              attrs: changed("added"),
              content: [run("Bring the ladder")],
            },
          ],
        },
      ],
    },
  ],
};

const DIFF_VS_CURRENT = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 2 },
      content: [run("Site inspection")],
    },
    {
      type: "paragraph",
      content: [
        run(
          "The crew arrives at 7:30 and checks the wiring and the breaker panel",
        ),
        run(" and the meter", "added"),
        run(" first."),
      ],
    },
  ],
};

/**
 * Version diff — the formatted changes between two versions: added text and blocks on the success
 * tint, removed ones struck through, under "Compared with" the baseline. Switch the baseline to
 * compare the same version with the current text.
 */
export function textEditVersionDiff(): ReactNode {
  const [baseline, setBaseline] = useState<"previous" | "current">("previous");
  return (
    <Wrapper className="flex-col items-stretch gap-3">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={baseline === "previous" ? "secondary" : "ghost"}
          aria-pressed={baseline === "previous"}
          onClick={() => setBaseline("previous")}
        >
          vs previous
        </Button>
        <Button
          size="sm"
          variant={baseline === "current" ? "secondary" : "ghost"}
          aria-pressed={baseline === "current"}
          onClick={() => setBaseline("current")}
        >
          vs current
        </Button>
      </div>
      <TextEdit
        aria-label="Changes in this version"
        diff={{
          doc: baseline === "previous" ? DIFF_VS_PREVIOUS : DIFF_VS_CURRENT,
          baseline:
            baseline === "previous"
              ? "the previous version"
              : "the current text",
        }}
      />
    </Wrapper>
  );
}

/**
 * Editor tools (B.2) — ⌘F inside the text opens find & replace; type `:smi` for an emoji; `/page`
 * runs the host's own slash item (a mention chip here); hover a heading for its `#` link; the
 * counts below come from `onStatsChange`; ⇧F10 or a click on the ⋮⋮ handle opens the block menu.
 */
export function textEditEditorTools(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "# Site visit\n\nCheck the breaker panel, then the meter. Type / for blocks, or /page for a new page.\n\n## Before you go\n\nBring gloves and the ladder.",
  );
  const [stats, setStats] = useState<TextEditStats | null>(null);
  const handle = useRef<TextEditHandle>(null);
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handle.current?.openFind()}
        >
          Find in page
        </Button>
      </div>
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        handleRef={handle}
        findReplace
        emoji
        headingLinkHref={(anchor) =>
          `#${anchor.slug}${anchor.id ? `~${anchor.id}` : ""}`
        }
        onStatsChange={setStats}
        slashActions={[
          {
            id: "page",
            label: "Page",
            description: "A page inside this one",
            keywords: ["subpage", "child"],
            icon: <FilePlus aria-hidden />,
            onSelect: ({ insertMention }) =>
              insertMention({ kind: "page", id: "p42", label: "New page" }),
          },
        ]}
        aria-label="Notes with editor tools"
      />
      <p className="text-sm text-muted-foreground">
        {stats
          ? `${stats.words.toLocaleString()} words · ${stats.characters.toLocaleString()} characters · about ${stats.readingMinutes} min read`
          : "Counting…"}
      </p>
    </Wrapper>
  );
}

/** The roomy menus' people, agents and records: two Bens share a name, so their emails stay. */
const ROOMY_OPTIONS: MentionOption[] = [
  {
    kind: "user",
    id: "u1",
    label: "Asha Rao",
    description: "asha@example.com",
  },
  { kind: "user", id: "u2", label: "Ben Ito", description: "ben@example.com" },
  {
    kind: "user",
    id: "u3",
    label: "Ben Ito",
    description: "ben.ito@example.com",
  },
  { kind: "agent", id: "a1", label: "Scribe" },
  { kind: "page", id: "p1", label: "Q3 install plan" },
  { kind: "task", id: "t1", label: "Wire the east panel" },
];

const ROOMY_KINDS: MentionKindConfig[] = [
  ...MENTION_KINDS,
  { id: "agent", noun: "Agent", plural: "Agents", order: 4 },
];

/**
 * Roomy menus — `menuSize="lg"`: a 320px slash menu where each block says what it is, grouped
 * Basic · the host's items · Media · Advanced; `@` in fixed sections (People · Agents · Records).
 * `menuPresentation="auto"` turns both into a bottom sheet with a search field on a phone.
 */
export function textEditRoomyMenus(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "Type / for a block, or @ to mention someone.",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <InlineChipProvider value={{ kinds: CHIP_KINDS }}>
        <TextEdit
          format="markdown"
          value={markdown}
          onValueChange={setMarkdown}
          menuSize="lg"
          menuPresentation="auto"
          mentions={{
            kinds: ROOMY_KINDS,
            sections: ["people", "agents", "records"],
            search: (query, { signal }) =>
              new Promise<MentionOption[]>((resolve, reject) => {
                const timer = setTimeout(
                  () =>
                    resolve(
                      ROOMY_OPTIONS.filter((option) =>
                        option.label
                          .toLowerCase()
                          .includes(query.toLowerCase()),
                      ),
                    ),
                  150,
                );
                signal.addEventListener("abort", () => {
                  clearTimeout(timer);
                  reject(signal.reason);
                });
              }),
          }}
          slashActions={[
            {
              id: "page",
              label: "Page",
              description: "A page inside this one",
              group: "Insert",
              icon: <FilePlus aria-hidden />,
              onSelect: ({ insertMention }) =>
                insertMention({ kind: "page", id: "p42", label: "New page" }),
            },
          ]}
          aria-label="Notes with roomy menus"
        />
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * Bookmarks — `/bookmark` asks for an address and makes a card; paste a lone link on its own line
 * and choose **Bookmark**. The preview comes from the provider's `linkPreview` (a stand-in here).
 */
export function textEditBookmarks(): ReactNode {
  const [markdown, setMarkdown] = useState(
    'Our install guide:\n\n[https://design.vegastack.com/docs](https://design.vegastack.com/docs "bookmark")\n\nType /bookmark for another, or paste a link on an empty line.',
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <InlineChipProvider
        value={{
          linkPreview: async (url) => {
            await new Promise((resolve) => setTimeout(resolve, 300));
            const host = new URL(url).host;
            return {
              title:
                host === "design.vegastack.com"
                  ? "VegaStack Design — Docs"
                  : host,
              siteName: host === "design.vegastack.com" ? "VegaStack" : null,
              description:
                host === "design.vegastack.com"
                  ? "Components, tokens and guides for building VegaStack products."
                  : null,
            };
          },
        }}
      >
        <TextEdit
          format="markdown"
          value={markdown}
          onValueChange={setMarkdown}
          bookmarks
          aria-label="Notes with bookmarks"
        />
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * Editing ergonomics — select text for the bubble, and Create task(s) on the checklist
 * lines; `⌘↵` (or ↓ on the last line) leaves the code block; a host action sits in the bubble.
 */
export function textEditErgonomics(): ReactNode {
  const [markdown, setMarkdown] = useState(
    "Select some text for the bubble.\n\n- [ ] Order the glass\n- [ ] Book the crane\n\n```js\nconst answer = 42;\n```",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        value={markdown}
        onValueChange={setMarkdown}
        toolbar="dock"
        touchBlockMenu="longPress"
        onMakeTask={(items) =>
          toast.add({
            title:
              items.length > 1 ? `Create ${items.length} tasks` : "Create task",
          })
        }
        bubbleActions={({ text }) => (
          <Button
            variant="ghost"
            size="sm"
            className="px-2 text-xs"
            onClick={() =>
              toast.add({ title: `Asked about ${text.length} characters` })
            }
          >
            Ask…
          </Button>
        )}
        aria-label="Notes with editing ergonomics"
      />
    </Wrapper>
  );
}

const TASKS_HTML = [
  '<h2 data-blockid="next">Next steps</h2>',
  '<ul data-type="taskList">',
  '<li data-type="taskItem" data-checked="false"><p>Confirm delivery slot</p></li>',
  '<li data-type="taskItem" data-checked="false"><p>Book the crane for Friday</p></li>',
  '<li data-type="taskItem" data-checked="false"><p><span data-type="mention" data-kind="task" data-id="T-142" data-label="Order glass for block B"></span></p></li>',
  '<li data-type="taskItem" data-checked="true"><p><span data-type="mention" data-kind="task" data-id="T-139" data-label="Order from the old supplier"></span></p></li>',
  "</ul>",
  '<h2 data-blockid="pricing">Pricing</h2>',
  '<p>The glazing team quotes per panel, using <span data-type="mention" data-kind="product" data-id="v1" data-label="Glazing kit 1200"></span>.</p>',
  "<p>Delivery is extra.</p>",
  '<h2 data-blockid="scope">Scope</h2>',
  "<p>Blocks A and B only.</p>",
].join("");

/**
 * Linked checklist lines and section marks: Create task on a line (or Create N tasks on a selection)
 * links it to a new task; ticking a linked line reports the task; a canceled task's chip is
 * struck. "Pricing" carries a warning mark — click its gutter dot to clear it.
 */
export function textEditTasks(): ReactNode {
  const handle = useRef<TextEditHandle>(null);
  const nextId = useRef(150);
  const [marks, setMarks] = useState<TextEditSectionMark[]>([
    { key: "pricing", tone: "warning", label: "May be out of date" },
  ]);
  return (
    <Wrapper className="flex-col items-stretch gap-4 ps-12 pointer-coarse:ps-16">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const changed = handle.current?.setTaskItemChecked("T-142", true);
            toast.add({
              title: changed ? "T-142 was done elsewhere" : "T-142 is done",
            });
          }}
        >
          Finish T-142 elsewhere
        </Button>
      </div>
      <TextEdit
        defaultValue={TASKS_HTML}
        handleRef={handle}
        aria-label="Notes with linked tasks"
        mentionStatus={(kind, id) =>
          kind !== "task"
            ? null
            : id === "T-139"
              ? { struck: true, status: "Canceled" }
              : {
                  assignee: { name: "Asha Rao", hue: "blue" },
                  due: "Fri 31 Oct",
                }
        }
        mentionHref={(kind, id) => `#${kind}-${id}`}
        onTaskOpen={(id) => toast.add({ title: `${id} opened in its peek` })}
        onMakeTask={(items) => {
          const links = items.map((item) => ({
            key: item.key,
            id: `T-${++nextId.current}`,
            label: item.text,
          }));
          handle.current?.linkTaskItems(links);
          toast.add({
            title:
              links.length > 1
                ? `${links.length} tasks created`
                : `${links[0]!.id} created`,
          });
        }}
        onTaskItemToggle={(id, checked) =>
          toast.add({ title: `${id} ${checked ? "marked Done" : "reopened"}` })
        }
        sectionMarks={marks}
        onSectionMark={(key) => {
          setMarks((current) => current.filter((mark) => mark.key !== key));
          toast.add({ title: "Marked as fine for everyone" });
        }}
      />
    </Wrapper>
  );
}

/** Memory mode: the blocks an agent reads fast — two heading levels, lists, a quote and a callout. */
const MEMORY_BLOCKS: readonly TextEditBlock[] = [
  "heading2",
  "heading3",
  "bulletList",
  "orderedList",
  "paragraph",
  "bold",
  "italic",
  "link",
  "mention",
  "blockquote",
  "callout",
];

const MEMORY_MARKDOWN = [
  "## Summary",
  "",
  "Asha runs the Pune office and prefers short updates.",
  "",
  "## People",
  "",
  "- Asha Rao leads the Pune office and signs off every order above ₹5 lakh",
  "- Prefers a call to a long email",
  "- Weekly review on Mondays at 10:00",
  "",
  "### Projects",
  "",
  "1. Warehouse lighting retrofit, due end of March",
  "2. Showroom refresh",
].join("\n");

/** Who saved each line, by its place among the list lines. */
const MEMORY_SAVED = [
  "Saved 12 Nov · Assistant",
  "Saved 10 Nov · Asha Rao",
  "Saved 3 Nov · Assistant",
  "Saved 1 Nov · Sales agent",
  "Saved 28 Oct · Assistant",
];

/**
 * Memory mode: `blocks` limits the editor to simple text — the `/` menu lists two heading
 * levels, the lists, a quote and a callout, and the bubble has no code — and a pasted table,
 * image or code block lands as text and links, with the host's own note. Hover a list line for
 * when it was saved (`lineAside`) and its ⋯ menu (`lineMenu`).
 */
export function textEditMemoryMode(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        typeScale="document"
        defaultValue={MEMORY_MARKDOWN}
        aria-label="Memory"
        blocks={MEMORY_BLOCKS}
        onBlockConverted={() =>
          toast.add({
            title: "Memory keeps simple text so agents can read it fast.",
            timeout: 4000,
          })
        }
        lineAside={(line) => MEMORY_SAVED[line.index] ?? null}
        lineMenu={(line) => [
          {
            id: "edit",
            label: "Edit line",
            icon: <Pencil />,
            onSelect: () => toast.add({ title: `Editing "${line.text}"` }),
          },
          {
            id: "forget",
            label: "Forget this",
            icon: <Trash2 />,
            destructive: true,
            onSelect: () => toast.add({ title: "Forgotten" }),
          },
        ]}
      />
    </Wrapper>
  );
}

const PROFILE_HINTS = {
  Summary: "A short description of you and your work.",
  "Role and responsibilities": "What you own and answer for.",
  Preferences: "How you like answers and how you like to work, in your words.",
  Now: "What is on your plate this week.",
};

/**
 * Fixed sections: a document of `##` headings the host owns (`sectionHints`). The headings are
 * read-only; an empty section shows its hint under its heading — click it, or press Enter at the
 * end of the heading, to start a line in that section.
 */
export function textEditSections(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Your memory"
        defaultValue={[
          "## Summary",
          "",
          "## Role and responsibilities",
          "",
          "- Leads the Pune office's sales team",
          "",
          "## Preferences",
          "",
          "## Now",
          "",
        ].join("\n")}
        blocks={MEMORY_BLOCKS}
        sectionHints={PROFILE_HINTS}
      />
    </Wrapper>
  );
}

const VISIT =
  "## Next visit\n\nThe visit is on **Tuesday** at 11:30 with the client, before the corridors open.\n\n- Meeting rooms first, floor by floor\n- Then the corridors\n\n## Bring along\n\n- [ ] Ladder for room 27\n- [ ] Two spare drivers";

const VISIT_CHANGES: TextEditSuggestion[] = [
  { id: "day", from: "Tuesday", to: "Thursday", why: "You said so" },
  {
    id: "corridors",
    from: ", before the corridors open",
    to: "",
    why: "Dropped in the call",
  },
  {
    id: "last",
    place: { below: { quote: "Then the corridors" } },
    to: "Reception last",
    why: "Decided in the call",
    source: { label: "Site visit, 12:40", href: "#suggested-changes" },
  },
  {
    id: "drivers",
    from: "Two spare drivers",
    to: "Four spare drivers",
    why: "Two or four?",
    sure: "unknown",
  },
];

/**
 * Suggested changes: press one for its Keep and Undo, or put the caret in it and press Alt+Enter.
 * The value under the text is what is saved: it holds none of them until one is kept.
 */
export function textEditSuggestions(): ReactNode {
  const [value, setValue] = useState(VISIT);
  const [suggestions, setSuggestions] = useState(VISIT_CHANGES);
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Next visit"
        value={value}
        onValueChange={setValue}
        suggestions={suggestions}
        onSuggestionsAnswer={(ids) =>
          setSuggestions((now) => now.filter(({ id }) => !ids.includes(id)))
        }
      />
      <pre className="overflow-x-auto rounded-block border border-border p-3 text-xs text-muted-foreground">
        {value}
      </pre>
    </Wrapper>
  );
}

const LINES =
  "- Tuesday: the hall\n- Tuesday: the kitchen\n- Friday: the stairs";
const LINE_CHANGES: TextEditSuggestion[] = [
  {
    id: "hall",
    place: { quote: "Tuesday", suffix: ": the hall" },
    to: "Wednesday",
  },
  { id: "stairs", from: "Friday", to: "Monday" },
];

/**
 * Kept by the host (`onSuggestionsKeep`): the editor asks and writes nothing. Here a server takes a
 * moment, writes the first and refuses the second.
 */
export function textEditSuggestionsKeep(): ReactNode {
  const [value, setValue] = useState(LINES);
  const [suggestions, setSuggestions] = useState(LINE_CHANGES);
  const keep = (ids: string[]) =>
    setTimeout(() => {
      if (ids.includes("hall"))
        setValue((now) =>
          now.replace("Tuesday: the hall", "Wednesday: the hall"),
        );
      setSuggestions((now) =>
        now
          .filter(({ id }) => !(id === "hall" && ids.includes(id)))
          .map((each) =>
            ids.includes(each.id)
              ? { ...each, refused: "Someone is in this line. Try again" }
              : each,
          ),
      );
    }, 1200);
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Visits"
        value={value}
        onValueChange={setValue}
        suggestions={suggestions}
        onSuggestionsKeep={keep}
        onSuggestionsAnswer={(ids) =>
          setSuggestions((now) => now.filter(({ id }) => !ids.includes(id)))
        }
      />
    </Wrapper>
  );
}

const OFFER =
  "## Prices\n\nFitting is included. Prices are without tax and hold until 20 January.\n\nWe would like to kindly inform you that the ceiling work is not part of this offer at the present time, and that it would have to be arranged separately by the office itself before our fitting team is able to begin.\n\n## Schedule\n\n- Meeting rooms: 4 to 8 January\n- Handover: 13 January";
const OFFER_OLD =
  "We would like to kindly inform you that the ceiling work is not part of this offer at the present time, and that it would have to be arranged separately by the office itself before our fitting team is able to begin.";
const OFFER_NEW = [
  "Ceiling work isn't included. The office arranges it before we start fitting.",
  "The offer leaves out the ceiling. The office has it done before we start.",
];

/**
 * Words rewritten in place (`show: "new"`): the old ones shimmer while the new ones are made, and
 * these come in word by word where they will stand.
 */
export function textEditSuggestionRewrite(): ReactNode {
  const [take, setTake] = useState(0);
  const [state, setState] = useState<TextEditSuggestion["state"]>();
  const [asked, setAsked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ask = (next: number) => {
    setAsked(true);
    setTake(next);
    setState("working");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("ready"), 1200);
  };
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <div>
        <Button variant="outline" size="sm" onClick={() => ask(0)}>
          Make it shorter
        </Button>
      </div>
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Offer"
        defaultValue={OFFER}
        suggestions={
          asked
            ? [
                {
                  id: "shorter",
                  from: OFFER_OLD,
                  to: state === "working" ? undefined : OFFER_NEW[take % 2],
                  show: "new",
                  why: "Shorter",
                  state,
                  asked: true,
                },
              ]
            : []
        }
        suggestionActions={() => (
          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={() => ask(take + 1)}
          >
            Try again
          </Button>
        )}
        onSuggestionsAnswer={() => setAsked(false)}
      />
    </Wrapper>
  );
}

const EDIT_CHOICES = [
  { label: "Improve writing", Icon: Feather },
  { label: "Fix spelling", Icon: SpellCheck },
  { label: "Make shorter", Icon: Minimize2 },
  { label: "Simplify", Icon: Smile },
] as const;

/**
 * Edit the words you select: the host's action first in the bar (`bubbleLead`, an `accent`
 * `TextEditAction`), the bar below the selection (`bubblePlacement="below"`), a `comfortable` menu
 * with the purple field and its mic, then the new words with Stop while they come, a quiet Try
 * again, and the words to check (`check`). Over the text the bar is calm: Edit, Bold, Italic, Link,
 * Comment, Request information (an icon-only `TextEditAction`) and More, whose last row is the
 * host's Ask Assistant (`bubbleMore`). On a phone the bar is Edit, Copy, Comment, Request, Ask
 * Assistant (`toolbar="actions"`) and the capsule runs along the bottom.
 */
export function textEditSelectionEdit(): ReactNode {
  const [asked, setAsked] = useState<string | null>(null);
  const [state, setState] = useState<TextEditSuggestion["state"]>();
  const [take, setTake] = useState(0);
  const [wish, setWish] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ask = (label: string, next = 0) => {
    setAsked(label);
    setTake(next);
    setState("working");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("ready"), 1600);
  };
  return (
    <Wrapper className="flex-col items-stretch">
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Offer"
        defaultValue={OFFER}
        bubblePlacement="below"
        toolbar="actions"
        bubbleLead={() => (
          <DropdownMenu density="comfortable">
            <DropdownMenuTrigger
              render={
                <TextEditAction
                  accent
                  icon={<Sparkles />}
                  aria-label="Edit with AI"
                />
              }
            >
              Edit
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              // On the bar's own edges: 6px is the bar's inset around Edit, 7px the gap under it.
              alignOffset={-6}
              sideOffset={13}
              data-text-edit-menu=""
              aria-label="Edit with AI"
              className="w-83"
            >
              <DropdownMenuInput
                tone="accent"
                passArrows
                autoFocus
                aria-label="Describe the change"
                placeholder="Describe the change"
                value={wish}
                onChange={(event) => setWish(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && wish.trim()) ask("Edit");
                }}
                trailing={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Dictate"
                    className="text-tag-purple-text"
                  >
                    <Mic aria-hidden data-icon-tone="" />
                  </Button>
                }
              />
              {EDIT_CHOICES.map(({ label, Icon }) => (
                <DropdownMenuItem key={label} onClick={() => ask(label)}>
                  <Icon aria-hidden />
                  {label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => ask("Formal tone")}>
                <MessageCircle aria-hidden />
                Change tone
                <span className="ms-auto ps-4 text-xs text-muted-foreground">
                  Friendly, formal
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => ask("Translate to Spanish")}>
                <Languages aria-hidden />
                Translate
                <ChevronRight aria-hidden className="ms-auto" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        bubbleActions={({ text }) => (
          <TextEditAction
            icon={<CircleHelp />}
            aria-label="Request information"
            onClick={() =>
              toast.add({
                title: `Requested information on ${text.length} characters`,
              })
            }
          />
        )}
        bubbleMore={({ text }) => [
          {
            id: "ask",
            label: "Ask Assistant",
            icon: <Sparkles />,
            onSelect: () =>
              toast.add({ title: `Asked about ${text.length} characters` }),
          },
        ]}
        onCreateAnnotation={() => {
          toast.add({ title: "Comment started" });
        }}
        suggestions={
          asked
            ? [
                {
                  id: "edit",
                  from: OFFER_OLD,
                  to: state === "working" ? undefined : OFFER_NEW[take % 2],
                  show: "new",
                  why: asked,
                  state,
                  asked: true,
                  check: ["office"],
                },
              ]
            : []
        }
        suggestionActions={() => (
          <Button
            variant="ghost"
            size="lg"
            aria-label="Try again"
            onClick={() => ask(asked ?? "Edit", take + 1)}
          >
            <RefreshCw aria-hidden />
            <span className="max-sm:sr-only">Try again</span>
          </Button>
        )}
        onSuggestionsAnswer={() => setAsked(null)}
      />
    </Wrapper>
  );
}

const PROOF =
  "## Scope\n\n38 rooms on four floors. We start with the consultng rooms and finish with 38 lights in reception. Examination rooms get 300 lux.\n\n## Schedule\n\nHandover on 13 January, one day befor you open. Since the ceiling work is not part of this offer and has to be finished by others first, we ask you to tell us in time.";

const PROOF_MARKS: TextEditSuggestion[] = [
  { id: "1", from: "consultng", to: "consulting", hue: "red", show: "mark" },
  {
    id: "2",
    from: "38 lights",
    to: "22 lights",
    why: "Two numbers for reception",
    hue: "blue",
    show: "mark",
  },
  {
    id: "3",
    from: "300 lux",
    to: "500 lux",
    why: "Examination rooms need 500 lux",
    hue: "blue",
    show: "mark",
    sure: "guess",
  },
  { id: "4", from: "befor", to: "before", hue: "red", show: "mark" },
  {
    id: "5",
    from: "Since the ceiling work is not part of this offer and has to be finished by others first, we ask you to tell us in time.",
    why: "One sentence of 24 words",
    hue: "gray",
  },
];

/**
 * Marks for a list beside the page (`show: "mark"`): the list has the buttons
 * (`suggestionControls="none"`) and calls `keepSuggestions` and `undoSuggestions`.
 */
export function textEditSuggestionMarks(): ReactNode {
  const handle = useRef<TextEditHandle>(null);
  const [suggestions, setSuggestions] = useState(PROOF_MARKS);
  const [gone, setGone] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>("2");
  const rows = suggestions.filter(({ id }) => !gone.includes(id));
  return (
    <Wrapper className="flex-col items-stretch gap-6 sm:flex-row sm:items-start">
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Offer to proofread"
        className="min-w-0 flex-1"
        defaultValue={PROOF}
        handleRef={handle}
        suggestions={suggestions}
        suggestionControls="none"
        activeSuggestionId={active}
        onSuggestionOpen={setActive}
        onSuggestionsGone={setGone}
        onSuggestionsAnswer={(ids) =>
          setSuggestions((now) => now.filter(({ id }) => !ids.includes(id)))
        }
      />
      <ul className="flex shrink-0 flex-col gap-1 text-sm sm:w-56">
        {rows.map(({ id, from, to, why }) => (
          <li key={id} className="flex flex-col items-start gap-1">
            <Button
              variant={id === active ? "secondary" : "ghost"}
              className="w-full justify-start"
              onClick={() => handle.current?.revealSuggestion(id)}
            >
              <span className="truncate">{why ?? `${from} → ${to}`}</span>
            </Button>
            {id === active ? (
              <span className="flex gap-1">
                {to === undefined ? null : (
                  <Button
                    size="sm"
                    onClick={() => handle.current?.keepSuggestions([id])}
                  >
                    Change
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handle.current?.undoSuggestions([id])}
                >
                  Leave it
                </Button>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

const TEMPLATE =
  "# Visit report, [company](gap://company.name)\n\n## What is installed\n\n[Number of rooms](gap://rooms) rooms on [floors](gap://floors).\n\n## Next\n\n- [ ] [Who](gap://) sends the notes by [when?](gap://)";

/** Gaps in a template: press one and type over it; Tab goes on to the next. */
export function textEditGaps(): ReactNode {
  const [value, setValue] = useState(TEMPLATE);
  const left = gapsIn(value).length;
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Visit report"
        value={value}
        onValueChange={setValue}
        gapOffer={({ words }) =>
          words === "when?"
            ? {
                question: "When should the notes be out?",
                answers: [
                  { value: "Monday 4 January", note: "everyone is free" },
                  { value: "Tuesday 5 January", note: "everyone is free" },
                  { value: "Friday 8 January", note: "3 days to fit" },
                ],
                actions: [{ label: "Ask the client", onSelect: () => {} }],
              }
            : {
                actions: [
                  {
                    label: "Ask",
                    icon: <Sparkles aria-hidden />,
                    onSelect: (fill) =>
                      fill(words === "company" ? "Acme" : "four"),
                  },
                ],
              }
        }
      />
      <p className="text-sm text-muted-foreground">
        {left === 0 ? "Nothing left to fill in" : `${left} to fill in`}
      </p>
    </Wrapper>
  );
}

const REPORT =
  "## What is installed\n\n38 of **38 rooms** on four floors, tested on 24 December. Every light has its own number on the plan.\n\n## What is left\n\n- [ ] Two rooms on floor 2, waiting for the ceiling\n- [ ] Emergency lights in stair B, by 5 January\n\n## Who to call\n\nThe site office, for everything until the opening on 14 January.";

/** Text that arrives word by word, here in the pieces a model sends. Stop keeps what came. */
export function textEditWriting(): ReactNode {
  const handle = useRef<TextEditHandle>(null);
  const [writing, setWriting] = useState<TextEditWriting | null>(null);
  const start = () => {
    const next = handle.current?.write({ at: "end" }) ?? null;
    if (!next) return;
    setWriting(next);
    let at = 0;
    const send = setInterval(() => {
      next.add(REPORT.slice(at, (at += 14)));
      if (at >= REPORT.length) {
        clearInterval(send);
        next.end();
      }
    }, 60);
    void next.done.then(() => {
      clearInterval(send);
      setWriting(null);
    });
  };
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <div>
        {writing ? (
          <Button variant="outline" size="sm" onClick={() => writing.stop()}>
            Stop
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={start}>
            Write the report
          </Button>
        )}
      </div>
      <TextEdit
        format="markdown"
        typeScale="document"
        aria-label="Handover note"
        placeholder="Write something"
        defaultValue=""
        handleRef={handle}
      />
    </Wrapper>
  );
}

/**
 * Moving blocks: a block goes into a toggle or a callout, a list line out of its list or into
 * another, and what is inside comes out again. With the + beside the grip (`blockAdd`), Tab that
 * stays in the text, and a `/` menu that answers a typed wish ("table of floors with fittings"),
 * in the phone's sheet too, from the words typed in its search field (`menuPresentation="auto"`).
 */
export function textEditBlockAdd(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch px-20 max-sm:px-4">
      <TextEdit
        format="markdown"
        typeScale="document"
        blockAdd
        tabKey="stay"
        menuPresentation="auto"
        slashWish={async (query) => {
          await new Promise((next) => setTimeout(next, 600));
          return /table/i.test(query)
            ? {
                label: "Table: Floor, Fittings, Watts each",
                description: "2 floors, filled in from this page",
                icon: <Table2 aria-hidden />,
                onSelect: ({ insertContent }) =>
                  insertContent({
                    type: "paragraph",
                    content: [{ type: "text", text: `Made from: ${query}` }],
                  }),
              }
            : null;
        }}
        aria-label="Lighting plan"
        defaultValue={
          "## Scope\n\nThe office has 38 rooms. Lighting in each room is one of three kinds.\n\n> [!NOTE]\n> The lighting survey was done on 11 December.\n\n1. Meeting rooms: warm white, dimmable\n2. Corridors: daylight sensors\n\n<details open><summary>Who was asked</summary>\n\nBoth teams.\n\n</details>\n\n| Floor | Fittings |\n| ----- | -------- |\n| 1     | 64       |\n| 2     | 58       |\n\nPrices are in the quotation."
        }
      />
    </Wrapper>
  );
}

/**
 * Rendered on the server: the text shows before its code is here. Until the part is live the
 * pointer shows progress and a press greys the words; once live, the caret stands where it was
 * pressed. Nothing typed before that goes into the page.
 */
export function textEditFromServer(): ReactNode {
  const [value, setValue] = useState(
    "The amber lamps hang above the desk near the violet wall and stay there.",
  );
  return (
    <Wrapper className="flex-col items-stretch gap-2">
      <ServerTextEdit
        format="markdown"
        aria-label="Description"
        value={value}
        onValueChange={setValue}
      />
      <p className="text-xs text-muted-foreground" data-testid="saved-value">
        {value}
      </p>
    </Wrapper>
  );
}
