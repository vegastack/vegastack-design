/**
 * THE prose recipe — one token vocabulary for rendered rich text (audit B4-09, 2026-09-07).
 *
 * Two surfaces render prose the system did not author element-by-element: `MarkdownView`
 * (react-markdown turns a markdown string into plain HTML elements) and `TextEdit` (ProseMirror
 * owns the contenteditable DOM). Before this file each restated the same heading/paragraph/list/
 * code/quote recipe in its own grammar — a `Components` map in one, 69 `[&_h1]:` rules in the
 * other — and they had already drifted (`h4`–`h6`, `table`, `img` existed on one side only).
 *
 * ## Why descendant variants and not per-element classes
 *
 * A prose root cannot put a class on every element: ProseMirror generates the editor's DOM, and
 * react-markdown's output is only reachable through an override map. Descendant variants
 * (`[&_h1]:mt-6` → `.recipe h1 { margin-top: … }`) style both from ONE string on the root, which
 * is what makes "MarkdownView and TextEdit render the same computed styles" true by construction
 * rather than by review.
 *
 * It also settles a cascade trap the two-grammar version would have re-created: `[&_h1]:mt-6`
 * compiles at specificity (0,1,1) and a plain `.mt-6` on the element at (0,1,0), so an
 * element-level class silently LOSES to a root-level descendant rule. The two forms cannot
 * coexist on one tree; the root form is the one that works for both consumers.
 *
 * Every value is a literal so Tailwind's scanner sees it in this file — and in the shipped `dist`,
 * which `preset.css` scans through `@source "./dist"` (the same contract `"hover:bg-accent"` and
 * the family's own hover wash rely on).
 *
 * Logical properties throughout (`ms`/`ps`/`border-s`/`text-start`): prose is the surface most
 * likely to carry translated content, and the contract lane asserts RTL containment.
 *
 * @example
 * // A prose root — the whole recipe:
 * <div className={cn(proseClassName, className)} />
 *
 * @example
 * // One element's rules, composed into a narrower surface:
 * <div className={cn(prose.root, prose.p, prose.code)} />
 */
export const prose = {
  /**
   * The root's own FAMILY, ink and size — every rule below is relative to this.
   *
   * `font-sans` is load-bearing and was missing. A prose root has to be self-describing, because
   * neither of its two consumers sets a family of its own: `MarkdownView` and `TextEdit` both wear
   * nothing but `proseClassName`. With no family declared here, prose inherited whatever surrounded
   * it — drop either surface inside a mono container (`terminal-body` is one in this very
   * registry, and a chat or log panel is the obvious consumer case) and the WHOLE tree went mono:
   * headings, paragraphs, table cells, and the `1.` / `2.` markers of an ordered list, because
   * `::marker` inherits font properties from its originating element.
   *
   * Geist Mono is now the exception the recipe names explicitly — `code`, `pre` and `pre code` —
   * rather than something prose falls into by accident. A consumer who genuinely wants mono prose
   * still says so on the root, where it reads as a decision.
   *
   * `min-w-0 wrap-anywhere` is the no-horizontal-overflow contract (2026-09-26): a long word, URL
   * or inline code run breaks inside the line instead of widening the page, and `anywhere` (not
   * `break-word`) also lowers the min-content width, so a prose root inside a flex item shrinks.
   * Fenced code (`white-space: pre`) and tables keep their lines and scroll inside their own box.
   */
  root: "font-sans text-sm font-normal text-foreground min-w-0 wrap-anywhere",

  // Headings follow the app's type scale (design.md §Headings), not a document scale: the page
  // title is the only `text-2xl`, so a heading inside rendered text stops at `text-lg` for `#`,
  // the section size (`text-base`) for `##`, and body size for everything below — weight carries
  // the rest. Every heading wears `font-heading` like the app's own titles.
  h1: "[&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:scroll-m-20 [&_h1]:font-heading [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-foreground [&_h1]:first:mt-0",
  h2: "[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:scroll-m-20 [&_h2]:font-heading [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground [&_h2]:first:mt-0",
  h3: "[&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:scroll-m-20 [&_h3]:font-heading [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:first:mt-0",
  h4: "[&_h4]:mt-3 [&_h4]:mb-1.5 [&_h4]:font-heading [&_h4]:text-sm [&_h4]:font-medium [&_h4]:text-foreground [&_h4]:first:mt-0",
  h5: "[&_h5]:mt-3 [&_h5]:mb-1.5 [&_h5]:font-heading [&_h5]:text-sm [&_h5]:font-medium [&_h5]:text-foreground [&_h5]:first:mt-0",
  h6: "[&_h6]:mt-3 [&_h6]:mb-1.5 [&_h6]:font-heading [&_h6]:text-sm [&_h6]:font-medium [&_h6]:text-foreground [&_h6]:first:mt-0",

  // Body text is the app's body text — size, leading and ink inherit from the root, so a paragraph
  // here is indistinguishable from any other `text-sm` paragraph in the product. No prose look.
  p: "[&_p]:my-2 [&_p]:first:mt-0 [&_p]:last:mb-0",

  // Marks. Links are `link` ink per design.md §Colours (blue, or the accent: COL-27) at body weight; `s` is Tiptap's strike
  // element and `del` is GFM's — the same mark from two producers.
  a: "[&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-link-hover [&_a[data-slot=inline-chip]]:text-info-text [&_a[data-slot=inline-chip]]:hover:text-info-text/88",
  strong: "[&_strong]:font-semibold",
  em: "[&_em]:italic",
  del: "[&_del]:line-through [&_s]:line-through",
  // A highlight (`==text==`): its colour's subtle tag fill behind body ink, kept on paper too.
  mark: "[&_mark]:rounded-mark [&_mark]:bg-tag-yellow-subtle [&_mark]:px-0.5 [&_mark]:text-inherit [&_mark]:box-decoration-clone [&_mark]:[print-color-adjust:exact] [&_mark[data-color=green]]:bg-tag-green-subtle [&_mark[data-color=blue]]:bg-tag-blue-subtle [&_mark[data-color=purple]]:bg-tag-purple-subtle [&_mark[data-color=pink]]:bg-tag-pink-subtle [&_mark[data-color=red]]:bg-tag-red-subtle",

  // Lists. Items and markers are body text: family, size and ink inherit (a `::marker` takes the
  // item's font), so `1.` and `•` never read as a second typeface or a second colour. One thing
  // does NOT inherit: the user-agent stylesheet gives `::marker` `font-variant-numeric:
  // tabular-nums`, and Geist's tabular figures are fixed-width — that is what made ordered-list
  // numbers look monospaced. `marker:normal-nums` restores the body's proportional figures. A GFM task
  // list carries `contains-task-list` and its checkbox IS the marker, so the disc goes — expressed
  // as a second, more specific descendant rule rather than a class on the element, which would
  // lose the cascade (see the header).
  ul: "[&_ul]:my-2 [&_ul]:ms-5 [&_ul]:list-disc [&_ul.contains-task-list]:list-none",
  // Three digits need more room than two: a scroller cuts what hangs out of it, so 100. read 00.
  // `data-wide` (MarkdownView) marks a list that gets there from a high start, and one past 999.
  ol: "[&_ol]:my-2 [&_ol]:ms-5 [&_ol:is([data-wide],:has(>li:nth-child(100)))]:ms-10 [&_ol:is([data-wide],:has(>li:nth-child(100)))]:[--prose-list-indent:--spacing(10)] [&_ol[data-wide][data-wide=more]]:ms-12 [&_ol[data-wide][data-wide=more]]:[--prose-list-indent:--spacing(12)] [&_ol]:list-decimal",
  li: "[&_li]:mt-1 [&_li]:marker:normal-nums [&_li]:marker:text-inherit [&_li_p]:my-0",

  // Task lists, one shape for both producers: `MarkdownView` tags the GFM list
  // `data-type="taskList"` and each item `data-type="taskItem"` with its body in a
  // `data-slot="task-item-content"` box, which is exactly the DOM Tiptap's `TaskItem` node view
  // renders — so the checkbox IS the marker, the body wraps beside it, and a nested list indents
  // under the body in view and edit alike. The checkbox's hit area is trimmed to exactly 24px tall
  // here (`after:-inset-y-1.25` — the pseudo insets from inside the 1px border — not its own 30px) and items sit 26px apart (`mt-1.5`), so each
  // checkbox owns a whole 24px target with a hair to spare instead of reaching into its
  // neighbour's.
  taskList:
    "[&_ul[data-type=taskList]]:ms-0 [&_ul[data-type=taskList]]:list-none [&_li[data-type=taskItem]]:mt-1.5 [&_li[data-type=taskItem]]:flex [&_li[data-type=taskItem]]:items-start [&_li[data-type=taskItem]]:gap-2 [&_li[data-type=taskItem]_[data-slot=checkbox]]:mt-[calc((1lh-1rem)/2)] [&_li[data-type=taskItem]_[data-slot=checkbox]]:me-0 [&_li[data-type=taskItem]_[data-slot=checkbox]]:after:-inset-y-1.25 [&_[data-slot=task-item-content]]:min-w-0 [&_[data-slot=task-item-content]]:flex-1",

  blockquote:
    "[&_blockquote]:my-2 [&_blockquote]:border-s-2 [&_blockquote]:border-border [&_blockquote]:ps-3",

  // Inline code is a chip. Code inside a `pre` is not: it inherits the panel's ground, so the chip
  // is undone at higher specificity (`[&_pre_code]` is (0,1,2) against the chip's (0,1,1)).
  // Slack/Notion: a neutral grey chip with orange text (the syntax palette's literal colour), so
  // inline code reads apart from prose in both themes; `tag-orange-text` on `muted` clears AA.
  code: "[&_code]:rounded-inline [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-tag-orange-text",
  // A bare `<pre>` wears `CodeBlock`'s surface — the same sunken panel, one vocabulary (B4-09).
  // `CodeBlock`'s own `pre` is excluded: it already sits inside a `figure` carrying the border,
  // radius and ground, and re-applying them here would draw a second panel inside the first.
  pre: "[&_pre:not([data-slot='code-block-pre'])]:my-2 [&_pre:not([data-slot='code-block-pre'])]:overflow-x-auto [&_pre:not([data-slot='code-block-pre'])]:rounded-block [&_pre:not([data-slot='code-block-pre'])]:border [&_pre:not([data-slot='code-block-pre'])]:border-border [&_pre:not([data-slot='code-block-pre'])]:bg-muted [&_pre:not([data-slot='code-block-pre'])]:p-4 [&_pre:not([data-slot='code-block-pre'])]:text-foreground",
  preCode:
    "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:font-mono [&_pre_code]:text-sm [&_pre_code]:text-foreground",

  hr: "[&_hr]:my-4 [&_hr]:border-border",

  // GFM tables, Notion's simple table: a rounded outer border, a rule between every cell, and a
  // header row on a subtle muted ground at medium weight. The scroll container is structural and
  // belongs to the consumer (MarkdownView and TextEdit each wrap the table in an `overflow-x-auto`
  // box); these are the cell and rule tokens. `border-separate` with zero spacing is what lets the
  // table itself take the radius (a collapsed table cannot); each cell draws only its bottom and
  // end rule, the last row and column drop theirs against the outer border, and the corner cells
  // take the radius so a header or selected fill never pokes past the curve. Cells take
  // `break-word`, not the root's `anywhere`, so a column keeps its words whole and the table scrolls
  // in its box rather than crushing to one character per line.
  // A record's chip wraps in a cell, unlike in a sentence: kept on one line, a long name would make
  // its column as wide as itself and push the other columns out of sight. Read, a column takes its
  // width from the chip, which wraps past 240px; in the editor the columns have their own.
  // A table a component draws inside prose (an embedded DataGrid in a live block) is its own:
  // anything under `[data-prose="off"]` is left alone by every table rule here.
  table:
    "[&_table:not([data-prose=off]_*)]:w-full [&_table:not([data-prose=off]_*)]:border-separate [&_table:not([data-prose=off]_*)]:border-spacing-0 [&_table:not([data-prose=off]_*)]:rounded-block [&_table:not([data-prose=off]_*)]:border [&_table:not([data-prose=off]_*)]:border-border",
  tableRules:
    "[&_th:not([data-prose=off]_*)]:border-e [&_th:not([data-prose=off]_*)]:border-b [&_th:not([data-prose=off]_*)]:border-border [&_td:not([data-prose=off]_*)]:border-e [&_td:not([data-prose=off]_*)]:border-b [&_td:not([data-prose=off]_*)]:border-border [&_tr:not([data-prose=off]_*)>*:last-child]:border-e-0 [&_tbody:not([data-prose=off]_*)>tr:last-child>*]:border-b-0 [&_tr:not([data-prose=off]_*):first-child>*:first-child]:rounded-ss-block [&_tr:not([data-prose=off]_*):first-child>*:last-child]:rounded-se-block [&_tbody:not([data-prose=off]_*)>tr:last-child>*:first-child]:rounded-es-block [&_tbody:not([data-prose=off]_*)>tr:last-child>*:last-child]:rounded-ee-block",
  // A list, quote or code block that opens or ends a cell stands on the line of the cells beside it:
  // its outer margin goes, and so does its first item's (the editor's resize handle may be the cell's last child; it is no block).
  tableCells:
    "[&_th:not([data-prose=off]_*)]:bg-muted/50 [&_th:not([data-prose=off]_*)]:px-3 [&_th:not([data-prose=off]_*)]:py-2 [&_th:not([data-prose=off]_*)]:text-start [&_th:not([data-prose=off]_*)]:align-top [&_th:not([data-prose=off]_*)]:font-medium [&_td:not([data-prose=off]_*)]:px-3 [&_td:not([data-prose=off]_*)]:py-2 [&_td:not([data-prose=off]_*)]:align-top [&_td_p:not([data-prose=off]_*)]:my-0 [&_th_p:not([data-prose=off]_*)]:my-0 [&_th:not([data-prose=off]_*)]:wrap-break-word [&_td:not([data-prose=off]_*)]:wrap-break-word [&_:is(th,td):not([data-prose=off]_*)_[data-slot=inline-chip]]:whitespace-normal [&_[data-slot=markdown-table]_[data-slot=inline-chip]]:w-max [&_[data-slot=markdown-table]_[data-slot=inline-chip]]:max-w-60 [&_:is(td,th):not([data-prose=off]_*)>:first-child:not([data-prose=off])]:mt-0 [&_:is(td,th):not([data-prose=off]_*)>:first-child:not([data-prose=off])>li:first-child]:mt-0 [&_:is(td,th):not([data-prose=off]_*)>:nth-last-child(1_of_:not(.column-resize-handle)):not([data-prose=off])]:mb-0",

  img: "[&_img]:my-2 [&_img]:max-w-full [&_img]:rounded-block [&_img]:border [&_img]:border-border",
} as const;

/** The element roles the prose recipe covers. */
export type ProseElement = keyof typeof prose;

/**
 * The whole recipe as one class string — what a prose root wears.
 *
 * Joined rather than merged: every entry scopes a different selector, so there is no conflict for
 * `cn` to resolve, and a plain join keeps the composition free of a `tailwind-merge` pass on a
 * string that never changes.
 */
export const proseClassName: string = Object.values(prose).join(" ");

/**
 * THE document type scale — `typeScale="document"` on `MarkdownView` and `TextEdit` (TYP-20, MK
 * 2026-10-14, amended by the design refresh DS-3.3, decision 33): how every Library page reads.
 * Body text at 16/28 (`text-document`; the phone app 17/28), 16 between paragraphs, headings H1 22/30
 * · H2 18/26 · H3 16/24 with much more room above than below, at every pointer and width, so
 * reading and editing never jump and iOS never zooms. The title over the text is the layout's
 * (`text-display-lg`), so `#` inside a page stays well under it.
 *
 * It is an OVERLAY on `prose`, never a replacement: compose it after the base recipe through
 * `cn` (tailwind-merge resolves each `[&_h1]:text-lg` against its `[&_h1]:text-document-h1`), or use
 * `proseDocumentClassName`, which is that composition done once. The plain `prose-document` CSS
 * utility is the body and its measure alone, for text no part renders.
 *
 * The column's width is the layout's, not the recipe's: `DocumentLayout` gives the text a fixed
 * 680px column (`max-w-document`).
 *
 * @example
 * <div className={cn(proseClassName, proseDocument.root, proseDocument.h1)} />
 */
export const proseDocument = {
  /** Body: 16/28 everywhere. */
  root: "text-document",
  // Headings: semibold, more room above than below. The first block keeps `first:mt-0` from the
  // base recipe. `scroll-mt-18` clears a 56px sticky header + 16.
  h1: "[&_h1]:mt-10 [&_h1]:mb-3 [&_h1]:scroll-mt-18 [&_h1]:text-document-h1",
  h2: "[&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:scroll-mt-18 [&_h2]:text-document-h2",
  h3: "[&_h3]:mt-6 [&_h3]:mb-1.5 [&_h3]:scroll-mt-18 [&_h3]:text-document-h3",
  // Never under the body's own size: weight alone tells it from an H3.
  h4: "[&_h4]:mt-5 [&_h4]:mb-1 [&_h4]:scroll-mt-18 [&_h4]:text-document-h3 [&_h4]:font-medium",
  h5: "[&_h5]:mt-5 [&_h5]:mb-1 [&_h5]:text-document-h3 [&_h5]:font-medium",
  h6: "[&_h6]:mt-5 [&_h6]:mb-1 [&_h6]:text-document-h3 [&_h6]:font-medium [&_h6]:text-muted-foreground",
  // 16 between paragraphs; none before the first or after the last.
  p: "[&_p]:my-4",
  // Lists indent 24, items 6 apart, a nested list 6 below its item's text. A long list item wraps
  // under its own text, never under its marker.
  // `--prose-list-indent` tells what follows a list's edge (a marked section's bar) how far it is in.
  ul: "[--prose-list-indent:--spacing(6)] [&_ul]:my-4 [&_ul]:ms-6",
  ol: "[&_ol]:my-4 [&_ol]:ms-6 [&_ol:is([data-wide],:has(>li:nth-child(100)))]:ms-10 [&_ol:is([data-wide],:has(>li:nth-child(100)))]:[--prose-list-indent:--spacing(10)] [&_ol[data-wide][data-wide=more]]:ms-12 [&_ol[data-wide][data-wide=more]]:[--prose-list-indent:--spacing(12)]",
  li: "[&_li]:mt-1.5 [&_li_ul]:mt-1.5 [&_li_ul]:mb-0 [&_li_ol]:mt-1.5 [&_li_ol]:mb-0 [&_li_ul]:ms-5 [&_li_ol]:ms-5",
  // A quote is a rule and an indent, never italic.
  blockquote: "[&_blockquote]:my-4 [&_blockquote]:ps-4",
  // No orange in documents: inline code is a grey chip in the body's own ink, 14 on 16.
  code: "[&_code]:text-foreground",
  pre: "[&_pre:not([data-slot='code-block-pre'])]:my-5",
  hr: "[&_hr]:my-8",
  img: "[&_img]:my-5",
  // Tables read at 14/20 under a quiet 12px head, ruled by hairlines between rows alone; a wide one
  // scrolls in its own box (the consumer's: `MarkdownView`'s `markdown-table`, the editor's
  // `.tableWrapper`), so it never widens the page.
  table:
    "[&_table:not([data-prose=off]_*)]:rounded-none [&_table:not([data-prose=off]_*)]:border-0 [&_th:not([data-prose=off]_*)]:border-e-0 [&_td:not([data-prose=off]_*)]:border-e-0 [&_th:not([data-prose=off]_*)]:bg-transparent [&_th:not([data-prose=off]_*)]:text-xs [&_th:not([data-prose=off]_*)]:text-muted-foreground [&_td:not([data-prose=off]_*)]:text-sm [&_[data-slot=markdown-table]]:my-5 [&_.tableWrapper]:my-5",
  // Callouts, toggles, code blocks and media sit 20 from their neighbours; a toggle's summary is
  // a 28px row, 44px on a coarse pointer.
  blocks:
    "[&_[data-slot=callout]]:my-5 [&_[data-slot=code-block]]:my-5 [&_details]:my-4 [&_video]:my-5 [&_audio]:my-5 [&_summary]:min-h-7 pointer-coarse:[&_summary]:min-h-11",
} as const;

/** The element roles the document overlay covers. */
export type ProseDocumentElement = keyof typeof proseDocument;

/**
 * THE reading type scale — `typeScale="reading"` on `MarkdownView` (TYP-20's reading overlay, MK
 * 2026-11-10, "Agent chat, ground up"). Long-form text an agent or an AI wrote, read in a column
 * beside the work: a chat answer, an Ask AI answer, a generated summary. The body is a step under a
 * document's (14/24 on a fine pointer, 16/26 on a coarse pointer or a narrow window) so every long read
 * in the product shares one rhythm, while headings stay on the app's compact steps (`#` 18 · `##` 16
 * · `###` body size, semibold) because an answer is not a page. Paragraphs and lists sit 12 apart,
 * list items 4, and quotes, tables and inline code read at the body's size.
 *
 * Like `proseDocument` it is an OVERLAY on `prose`: compose it after the base recipe through `cn`,
 * or use `proseReadingClassName`, which is that composition done once. A person's message beside an
 * answer reads at the same metrics through `proseReading.root` (`MessageBubble`).
 *
 * @example
 * <div className={proseReadingClassName}>…</div>
 */
export const proseReading = {
  /** Body: 14/24 on a fine pointer, 16/26 on a coarse pointer or below the `sm` width. */
  root: "text-sm/6 pointer-coarse:text-base/6.5 max-sm:text-base/6.5",
  // Headings: the compact steps with more room above than below. On 16px body text `###` steps up
  // to 16 with it, so a heading never reads smaller than the text under it.
  h1: "[&_h1]:mt-6 [&_h1]:mb-2",
  h2: "[&_h2]:mt-5 [&_h2]:mb-2",
  h3: "[&_h3]:mt-4 [&_h3]:mb-1.5 pointer-coarse:[&_h3]:text-base max-sm:[&_h3]:text-base",
  h4: "[&_h4]:mt-4 [&_h4]:mb-1 [&_h4]:font-semibold pointer-coarse:[&_h4]:text-base max-sm:[&_h4]:text-base",
  // A 12px gap between paragraphs; none before the first or after the last.
  p: "[&_p]:my-3",
  // Lists 12 from their neighbours, items 4 apart, a nested list 4 below its item's text.
  ul: "[&_ul]:my-3",
  ol: "[&_ol]:my-3",
  li: "[&_li_ul]:mt-1 [&_li_ul]:mb-0 [&_li_ol]:mt-1 [&_li_ol]:mb-0",
  blockquote: "[&_blockquote]:my-3",
  // Inline code at the body's size on a coarse pointer too (on a fine pointer both are 14).
  code: "pointer-coarse:[&_code]:text-base max-sm:[&_code]:text-base",
  pre: "[&_pre:not([data-slot='code-block-pre'])]:my-3",
  hr: "[&_hr]:my-5",
  // Tables: the body's size, 12 from their neighbours; the header tint and cell padding are the
  // base recipe's (`bg-muted/50`, 12 × 8).
  table: "[&_[data-slot=markdown-table]]:my-3",
  blocks:
    "[&_[data-slot=callout]]:my-3 [&_[data-slot=code-block]]:my-3 [&_details]:my-3",
} as const;

/** The element roles the reading overlay covers. */
export type ProseReadingElement = keyof typeof proseReading;
