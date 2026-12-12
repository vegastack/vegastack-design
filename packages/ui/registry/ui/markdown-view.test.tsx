import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { beforeAll, expect, onTestFinished, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { proseClassName } from "@vegastack/design";
import { getHTMLFromFragment } from "@tiptap/core";
import { MarkdownView, markdownExtrasClassName } from "./markdown-view";
import { markdownToDoc } from "../lib/text-edit-markdown";
import { textEditSchema } from "../lib/text-edit-schema";
import { anchorText } from "../lib/text-anchor-doc";
import {
  DEFAULT_LIVE_BLOCK_KINDS,
  headingIds,
  mentionMarkdown,
  parseMentionLink,
} from "../lib/text-edit-grammar";

const TABLE_KINDS = [
  ...DEFAULT_LIVE_BLOCK_KINDS,
  {
    name: "table",
    rowKind: "row",
    label: "Table view",
    empty: "No rows match",
  },
];
import { preloadTextEdit, TextEdit } from "./text-edit";
import { EMBED_PROVIDERS } from "../lib/embed-providers";

// TextEdit renders a light read view and loads its editor on intent; these tests exercise the
// editor itself, so load it up front — every TextEdit then swaps it in right after mounting.
beforeAll(() => preloadTextEdit());

/** The class list of a prose root, as a set, so order never matters. */
function classes(element: Element): Set<string> {
  return new Set(element.className.split(/\s+/).filter(Boolean));
}

test("renders a heading from markdown", async () => {
  const screen = await render(<MarkdownView># Hello world</MarkdownView>);
  const heading = screen.getByRole("heading", {
    level: 1,
    name: "Hello world",
  });
  await expect.element(heading).toBeInTheDocument();
});

test("headingOffset shifts every heading down, capped at h6", async () => {
  const screen = await render(
    <MarkdownView headingOffset={2}>
      {"# One\n\n## Two\n\n#### Four\n\n##### Five"}
    </MarkdownView>,
  );
  const levels = [
    ...screen.container.querySelectorAll("h1, h2, h3, h4, h5, h6"),
  ].map((h) => `${h.tagName.toLowerCase()} ${h.textContent}`);
  expect(levels).toEqual(["h3 One", "h4 Two", "h6 Four", "h6 Five"]);
});

test("renders headings, links, code, and list elements", async () => {
  const md = [
    "## Section",
    "",
    "A [link](https://example.com) and `inline code`.",
    "",
    "- one",
    "- two",
    "",
    "1. first",
    "2. second",
  ].join("\n");

  const screen = await render(<MarkdownView>{md}</MarkdownView>);
  const { container } = screen;

  // Heading
  await expect
    .element(screen.getByRole("heading", { level: 2, name: "Section" }))
    .toBeInTheDocument();
  // Link (with safe rel)
  // The accessible name carries the sr-only external-link affordance.
  const link = screen.getByRole("link", { name: "link (opens in new tab)" });
  await expect.element(link).toHaveAttribute("href", "https://example.com");
  await expect.element(link).toHaveAttribute("rel", "noreferrer noopener");
  // Inline code + lists exist in the DOM
  expect(container.querySelector("code")).not.toBeNull();
  expect(container.querySelector("ul")).not.toBeNull();
  expect(container.querySelector("ol")).not.toBeNull();
});

test("MarkdownView and TextEdit wear the identical prose recipe", async () => {
  // The B4-09 acceptance — "the two surfaces render the same computed styles" — is guaranteed here
  // STRUCTURALLY rather than measured: identical class strings on identical elements cannot compile
  // to different styles. That is deliberate. This harness builds no Tailwind CSS (only
  // `test/contrast.css`), so a `getComputedStyle` comparison would find both surfaces at browser
  // defaults and pass no matter how far they had drifted — a green test asserting nothing. The
  // rendered pixels are covered where real CSS exists: `design-lint --emitted-css`, which reads the
  // built stylesheet and rejects a prose default no override actually covers.
  const screen = await render(
    <div>
      <MarkdownView>{"# Title\n\nA paragraph with `code` in it."}</MarkdownView>
      <TextEdit
        aria-label="Body"
        defaultValue="<h1>Title</h1><p>A paragraph with <code>code</code> in it.</p>"
      />
    </div>,
  );
  const rendered = screen.container.querySelector(
    '[data-slot="markdown-view"]',
  ) as HTMLElement;
  await expect
    .poll(() => screen.container.querySelector(".tiptap"))
    .not.toBeNull();
  const edited = screen.container.querySelector(".tiptap") as HTMLElement;

  // Every rule of the recipe — and of the chips, callouts and toggles both surfaces render — is on
  // BOTH roots: neither surface may keep a private copy.
  const recipe = [
    ...proseClassName.split(/\s+/).filter(Boolean),
    ...markdownExtrasClassName.split(/\s+/).filter(Boolean),
  ];
  expect(recipe.length).toBeGreaterThan(50);
  const renderedClasses = classes(rendered);
  const editedClasses = classes(edited);
  for (const rule of recipe) {
    expect(renderedClasses.has(rule), `MarkdownView lost ${rule}`).toBe(true);
    expect(editedClasses.has(rule), `TextEdit lost ${rule}`).toBe(true);
  }

  // And neither adds typography of its own: what is left over is structural only.
  // `tiptap` and `ProseMirror` are the editor's own marker classes on the editable root — the first
  // from @tiptap/react, the second written by prosemirror-view (`attrs.class = "ProseMirror"`).
  // They carry no typography, and they are not ours to add or remove.
  const editorMarkers = new Set(["tiptap", "ProseMirror"]);
  const extras = [...new Set([...renderedClasses, ...editedClasses])].filter(
    (rule) => !recipe.includes(rule) && !editorMarkers.has(rule),
  );
  // The editor's ProseMirror resets (placeholder pseudo-element, table scroll box, selection
  // washes, the column-resize line) are layout parity with MarkdownView, not typography.
  expect(extras.sort()).toEqual(
    [
      "min-h-6",
      "max-w-full",
      "outline-none",
      "[&_p.is-editor-empty:first-child]:before:pointer-events-none",
      "[&_p.is-editor-empty:first-child]:before:float-start",
      "[&_p.is-editor-empty:first-child]:before:h-0",
      "[&_p.is-editor-empty:first-child]:before:text-muted-foreground/60",
      "[&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
      "[&.ProseMirror-focused_p.is-editor-empty:first-child]:before:content-['Type_/_for_commands']",
      // Dictation's unsettled words hide the empty line's placeholder (DS-4).
      "[&_p.is-editor-empty:has([data-slot=text-edit-interim])]:before:hidden",
      // The room under a last table or audio block, to click past it (`te-open-end`).
      "[&.te-open-end]:pb-6",
      "[&_.tableWrapper]:max-w-full",
      "[&_.tableWrapper]:my-2",
      "[&_.tableWrapper]:w-full",
      "[&_.tableWrapper]:overflow-x-auto",
      "[&_.tableWrapper]:[--scroll-fade-size:--spacing(6)]",
      "[&_.tableWrapper]:[--scroll-fade-reveal:--spacing(6)]",
      "supports-[animation-timeline:scroll()]:[&_.tableWrapper]:scroll-fade-x",
      "[&_.selectedCell]:bg-accent",
      "[&_.tableWrapper>table>tbody>tr>td]:relative",
      "[&_.tableWrapper>table>tbody>tr>th]:relative",
      "[&_.column-resize-handle]:pointer-events-none",
      "[&_.column-resize-handle]:absolute",
      "[&_.column-resize-handle]:-inset-y-px",
      "[&_.column-resize-handle]:-end-px",
      "[&_.column-resize-handle]:w-0.5",
      "[&_.column-resize-handle]:bg-primary/50",
      "[&.resize-cursor]:cursor-col-resize",
      "[&_.ProseMirror-selectednode:not([data-slot=text-edit-image-node])]:rounded-inline",
      "[&_.ProseMirror-selectednode:not([data-slot=text-edit-image-node])]:bg-accent",
      "[&_.tableWrapper>table]:table-fixed",
      "[&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:pointer-events-none",
      "[&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:float-start",
      "[&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:h-0",
      "[&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:text-muted-foreground/60",
      "[&_[data-slot=toggle-content]>[data-node-view-content-react]>[data-slot=toggle-summary].is-empty]:before:content-[attr(data-placeholder)]",
      "[&_[data-slot=toggle-content]>[data-node-view-content-react]>p.is-empty]:before:content-['Empty_toggle._Type_or_press_/_for_commands']",
    ].sort(),
  );

  // Both actually rendered the elements the recipe styles.
  for (const selector of ["h1", "p", "code"]) {
    expect(
      rendered.querySelector(selector),
      `MarkdownView is missing ${selector}`,
    ).not.toBeNull();
    expect(
      edited.querySelector(selector),
      `TextEdit is missing ${selector}`,
    ).not.toBeNull();
  }
});

test("renders fenced code blocks inside a <pre>", async () => {
  const md = ["```js", "console.log('hi')", "```"].join("\n");
  const screen = await render(<MarkdownView>{md}</MarkdownView>);
  const pre = screen.container.querySelector("pre");
  expect(pre).not.toBeNull();
  expect(pre?.querySelector("code")).not.toBeNull();
  expect(pre?.textContent).toContain("console.log('hi')");
});

test("renders blockquotes", async () => {
  const screen = await render(<MarkdownView>{"> quoted text"}</MarkdownView>);
  const quote = screen.container.querySelector("blockquote");
  expect(quote).not.toBeNull();
  expect(quote?.textContent).toContain("quoted text");
});

test("renders highlights as <mark> in their colour; a lone == stays text", async () => {
  const screen = await render(
    <MarkdownView>
      {"==plain== and ==**bold** red=={red}, a == b"}
    </MarkdownView>,
  );
  const marks = [...screen.container.querySelectorAll("mark")];
  expect(marks.map((mark) => [mark.dataset.color, mark.textContent])).toEqual([
    ["yellow", "plain"],
    ["red", "bold red"],
  ]);
  expect(marks[1]!.querySelector("strong")).not.toBeNull();
  expect(screen.container.textContent).toContain("a == b");
});

test("renders GFM tables, strikethrough, and task lists", async () => {
  const md = [
    "| A | B |",
    "| - | - |",
    "| 1 | 2 |",
    "",
    "~~struck~~",
    "",
    "- [x] done",
    "- [ ] todo",
  ].join("\n");

  const screen = await render(<MarkdownView>{md}</MarkdownView>);
  const { container } = screen;
  expect(container.querySelector("table")).not.toBeNull();
  expect(container.querySelector("del")).not.toBeNull();
  // A GFM task list is rendered with the DESIGN-SYSTEM `Checkbox`, not react-markdown's native
  // `<input type="checkbox">`. Asserting on that input was false coverage: Base UI's own
  // `CheckboxRoot` renders a visually-hidden input of its own, so the old assertion passed on
  // Base UI's element and would have passed identically if the swap had regressed. This is what
  // let Batch 7c find a broken task list (the inert tick had taken its own line) with the suite
  // green. Assert the slot and its state instead.
  const tick = container.querySelector('[data-slot="checkbox"]');
  expect(tick).not.toBeNull();
  expect(tick).toHaveAttribute("data-checked");
  // Inert but full-contrast: it is content, not a control the reader could have used.
  expect(tick!.className).toContain("disabled:opacity-100");
  // …and inline, so the label sits beside its tick rather than wrapping under it.
  expect(tick!.className).toContain("inline-flex");
});

test("<br>, <br/> and <br /> are line breaks — in a cell, a heading or a sentence; other raw HTML stays text", async () => {
  const md = [
    "| Head<br>line | B |",
    "| - | - |",
    "| one<br>two | three<br/>four |",
    "| five<br />six | <b>bold</b> |",
    "",
    "## One<br>two",
    "",
    "Outside<br>a cell",
  ].join("\n");
  const screen = await render(<MarkdownView>{md}</MarkdownView>);
  const { container } = screen;
  const cells = [...container.querySelectorAll("th, td")];
  for (const [index, text] of [
    [0, "Headline"],
    [2, "onetwo"],
    [3, "threefour"],
    [4, "fivesix"],
  ] as const) {
    expect(cells[index]!.querySelectorAll("br")).toHaveLength(1);
    expect(cells[index]!.textContent).toBe(text);
  }
  // Only `<br>` is let through: any other tag is still its text.
  expect(cells[5]!.querySelector("b")).toBeNull();
  expect(cells[5]!.textContent).toBe("<b>bold</b>");
  // A heading's line break is `<br>` (an ATX heading is one line), and so is one in a sentence.
  const heading = container.querySelector("h2")!;
  expect(heading.querySelectorAll("br")).toHaveLength(1);
  expect(heading.textContent).toBe("Onetwo");
  const paragraph = container.querySelector("p")!;
  expect(paragraph.querySelectorAll("br")).toHaveLength(1);
  expect(paragraph.textContent).toBe("Outsidea cell");
});

test("accepts markdown via the content prop", async () => {
  const screen = await render(<MarkdownView content="**bold via content**" />);
  const strong = screen.container.querySelector("strong");
  expect(strong).not.toBeNull();
  expect(strong?.textContent).toBe("bold via content");
});

test("does NOT execute raw HTML / script (XSS-safe)", async () => {
  const malicious = [
    "Safe text.",
    "",
    "<script>window.__xss = true;</script>",
    "",
    '<img src="x" onerror="window.__xss = true;" />',
    "",
    '<div onclick="window.__xss = true;">click</div>',
  ].join("\n");

  const screen = await render(<MarkdownView>{malicious}</MarkdownView>);
  const { container } = screen;

  // No live <script> element is injected, and no event-handler-bearing elements.
  expect(container.querySelector("script")).toBeNull();
  expect(container.querySelector("[onerror]")).toBeNull();
  expect(container.querySelector("[onclick]")).toBeNull();
  // The raw HTML never ran.
  expect((window as unknown as { __xss?: boolean }).__xss).toBeUndefined();
  // The legitimate text still rendered.
  await expect.element(screen.getByText("Safe text.")).toBeInTheDocument();
});

test("does not render javascript: protocol links as executable", async () => {
  const screen = await render(
    <MarkdownView>{"[click](javascript:alert(1))"}</MarkdownView>,
  );
  const link = screen.container.querySelector("a");
  // react-markdown drops unsafe URL protocols → no javascript: href reaches the DOM.
  expect(link?.getAttribute("href") ?? "").not.toContain("javascript:");
});

test("keeps relative links in the current browsing context", async () => {
  const screen = await render(
    <MarkdownView>{"[internal](/docs/components/button)"}</MarkdownView>,
  );
  const link = screen.getByRole("link", { name: "internal" });
  await expect.element(link).toHaveAttribute("href", "/docs/components/button");
  await expect.element(link).not.toHaveAttribute("target");
  await expect.element(link).not.toHaveAttribute("rel");
});

test("allows relative Markdown images without a network-origin exception", async () => {
  const screen = await render(
    <MarkdownView>{"![Local preview](/preview/landscape.svg)"}</MarkdownView>,
  );
  const image = screen.getByRole("img", { name: "Local preview" });
  await expect.element(image).toHaveAttribute("src", "/preview/landscape.svg");
  await expect.element(image).toHaveAttribute("loading", "lazy");
  await expect.element(image).not.toHaveAttribute("referrerpolicy");
});

test("blocks remote Markdown images by default", async () => {
  const screen = await render(
    <MarkdownView>
      {"![Tracking pixel](https://tracker.example/pixel.gif)"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("img")).toBeNull();
  const blocked = screen.container.querySelector(
    '[data-slot="markdown-image-blocked"]',
  );
  expect(blocked?.textContent).toBe("Tracking pixel");
});

test("allows only exact configured image origins and suppresses the referrer", async () => {
  const allowed = await render(
    <MarkdownView allowedImageOrigins={["https://media.example"]}>
      {"![Allowed](https://media.example/image.png)"}
    </MarkdownView>,
  );
  const image = allowed.getByRole("img", { name: "Allowed" });
  await expect
    .element(image)
    .toHaveAttribute("src", "https://media.example/image.png");
  await expect.element(image).toHaveAttribute("referrerpolicy", "no-referrer");

  const subdomain = await render(
    <MarkdownView allowedImageOrigins={["https://media.example"]}>
      {"![Blocked](https://evil.media.example/image.png)"}
    </MarkdownView>,
  );
  expect(subdomain.container.querySelector("img")).toBeNull();
  expect(
    subdomain.container.querySelector('[data-slot="markdown-image-blocked"]')
      ?.textContent,
  ).toBe("Blocked");
});

test("root carries the data-slot attribute", async () => {
  const screen = await render(<MarkdownView>text</MarkdownView>);
  expect(
    screen.container.querySelector('[data-slot="markdown-view"]'),
  ).not.toBeNull();
});

test("renders nothing for empty / whitespace input", async () => {
  const screen = await render(<MarkdownView>{"   "}</MarkdownView>);
  expect(
    screen.container.querySelector('[data-slot="markdown-view"]'),
  ).toBeNull();
});

test("merges a custom className onto the root", async () => {
  const screen = await render(
    <MarkdownView className="custom-md">hi</MarkdownView>,
  );
  const root = screen.container.querySelector('[data-slot="markdown-view"]');
  expect(root?.classList.contains("custom-md")).toBe(true);
});

test("forwards ref to the root element", async () => {
  const ref = React.createRef<HTMLDivElement>();
  await render(<MarkdownView ref={ref}>hi</MarkdownView>);
  expect(ref.current).toBeInstanceOf(HTMLDivElement);
  expect(ref.current?.dataset.slot).toBe("markdown-view");
});

test("no a11y violations", async () => {
  const md = [
    "# Accessible document",
    "",
    "A paragraph with a [link](https://example.com) and `code`.",
    "",
    "- list item one",
    "- list item two",
    "",
    "> A blockquote.",
  ].join("\n");
  const screen = await render(<MarkdownView>{md}</MarkdownView>);
  await expectNoA11yViolations(screen.container);
});

// ---- Library constructs: mentions, file chips, callouts, toggles, heading ids ------------------

test("mentions render as chips: a page links through mentionHref, a person and a restricted target never do", async () => {
  const screen = await render(
    <MarkdownView mentionHref={(kind, id) => `/go/${kind}/${id}`}>
      {
        "Ask [@Asha Rao](mention://user/u1) about [@Q3 plan](mention://page/p1) and [@Private page](mention://page/restricted:p9)."
      }
    </MarkdownView>,
  );
  const chips = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="inline-chip"]',
    ),
  ];
  // A person's chip leads with their avatar (initials on their colour, unselectable); the label
  // is the rest.
  const labelOf = (chip: HTMLElement) =>
    (chip.textContent ?? "").slice(
      chip.querySelector('[data-slot="inline-chip-avatar"]')?.textContent
        ?.length ?? 0,
    );
  expect(chips.map(labelOf)).toEqual(["Asha Rao", "Q3 plan", "Private page"]);
  expect(chips.map((chip) => chip.tagName)).toEqual(["SPAN", "A", "SPAN"]);
  expect(chips[1]).toHaveAttribute("href", "/go/page/p1");
  expect(chips[2]).toHaveAttribute("data-restricted", "");
  expect(screen.container.textContent).not.toContain("mention://");
});

test("a mention label keeps escaped brackets, and mentionMarkdown writes what parseMentionLink reads", async () => {
  const md = mentionMarkdown("page", "p2", "Plan [draft] \\ v2");
  expect(md).toBe("[@Plan \\[draft\\] \\\\ v2](mention://page/p2)");
  expect(parseMentionLink(`${md} tail`)).toEqual({
    raw: md,
    kind: "page",
    id: "p2",
    label: "Plan [draft] \\ v2",
  });
  const screen = await render(<MarkdownView>{`See ${md}`}</MarkdownView>);
  expect(
    screen.container.querySelector('[data-slot="inline-chip"]')?.textContent,
  ).toBe("Plan [draft] \\ v2");
});

test("labels with backticks stay mentions: they never pair into a code span", async () => {
  const one = mentionMarkdown("page", "p1", "Q`3");
  const two = mentionMarkdown("page", "p2", "Plan`B");
  expect(one).toBe("[@Q\\`3](mention://page/p1)");
  expect(parseMentionLink(one)?.label).toBe("Q`3");
  const screen = await render(
    <MarkdownView>{`${one} and ${two}`}</MarkdownView>,
  );
  const chips = [
    ...screen.container.querySelectorAll('[data-slot="inline-chip"]'),
  ];
  expect(chips.map((chip) => chip.textContent)).toEqual(["Q`3", "Plan`B"]);
  expect(screen.container.querySelector("code")).toBeNull();
});

test("a link under fileLinkPrefix renders as a file chip; javascript: links are still emptied", async () => {
  const screen = await render(
    <MarkdownView>
      {
        "Attached [report.pdf](/api/files/f2/download) and [bad](javascript:alert(1))."
      }
    </MarkdownView>,
  );
  const chip = screen.container.querySelector(
    '[data-slot="inline-chip"][data-kind="file"]',
  );
  expect(chip?.tagName).toBe("A");
  expect(chip).toHaveAttribute("href", "/api/files/f2/download");
  expect(chip?.textContent).toBe("report.pdf");
  expect(chip?.querySelector("svg")).not.toBeNull();
  const bad = [...screen.container.querySelectorAll("a")].find(
    (a) => a.textContent === "bad",
  );
  expect(bad?.getAttribute("href")).toBe("");
});

test("callouts render as notes with their tone; a toggle is a closed native disclosure", async () => {
  const screen = await render(
    <MarkdownView>
      {
        "> [!TIP]\n> Use a 25 A breaker\n\n> [!WARNING]\n> Isolate first.\n\n<details><summary>Wiring **plan**</summary>\n\n- red\n- black\n\n</details>"
      }
    </MarkdownView>,
  );
  const callouts = [
    ...screen.container.querySelectorAll('[data-slot="callout"]'),
  ];
  expect(callouts.map((c) => c.getAttribute("data-tone"))).toEqual([
    "tip",
    "warning",
  ]);
  expect(callouts[0]).toHaveAttribute("role", "note");
  expect(callouts[0]?.textContent).toBe("Use a 25 A breaker");
  const details = screen.container.querySelector("details");
  expect(details).not.toBeNull();
  expect(details!.open).toBe(false);
  expect(details!.querySelector("summary strong")?.textContent).toBe("plan");
  expect(details!.querySelectorAll("li")).toHaveLength(2);
  expect(screen.container.textContent).not.toContain("<details>");
  await expectNoA11yViolations(screen.container);
});

test("headingIds gives every heading a stable id, a repeat suffixed", async () => {
  expect(headingIds(["Setup", "Wiring plan", "Setup", "Setup"])).toEqual([
    "setup",
    "wiring-plan",
    "setup-1",
    "setup-2",
  ]);
  const screen = await render(
    <MarkdownView headingIds>{"## Setup\n\ntext\n\n## Setup"}</MarkdownView>,
  );
  expect([...screen.container.querySelectorAll("h2")].map((h) => h.id)).toEqual(
    ["setup", "setup-1"],
  );
});

test('typeScale="document" lays the document scale over the prose recipe; compact keeps the app\'s', async () => {
  const screen = await render(
    <>
      <MarkdownView typeScale="document">{"## Scope"}</MarkdownView>
      <MarkdownView>{"## Notes"}</MarkdownView>
    </>,
  );
  const [doc, compact] = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="markdown-view"]',
  );
  const docClasses = classes(doc!);
  // TYP-20: 14/24 body (16/26 on a coarse pointer or a narrow window), 24 · 20 · 16 headings,
  // 12px paragraphs, inline code in the body ink — each one replacing the base value.
  for (const name of [
    "text-sm/6",
    "pointer-coarse:text-base/6.5",
    "max-sm:text-base/6.5",
    "[&_h1]:text-2xl/8",
    "[&_h2]:text-xl/7",
    "[&_h3]:text-base/6",
    "[&_p]:my-3",
    "[&_code]:text-foreground",
  ])
    expect(docClasses.has(name), name).toBe(true);
  for (const name of [
    "text-sm",
    "[&_h2]:text-base",
    "[&_p]:my-2",
    "[&_code]:text-tag-orange-text",
  ])
    expect(docClasses.has(name), name).toBe(false);
  expect(doc!.dataset.typeScale).toBe("document");
  expect(classes(compact!).has("[&_h2]:text-base")).toBe(true);
  expect(classes(compact!).has("[&_p]:my-2")).toBe(true);
});

test("citation turns [[n]] into a named marker; without it, and in code, the text stays", async () => {
  const selected: number[] = [];
  const screen = await render(
    <MarkdownView
      citation={(n) =>
        n === 2 ? { label: "Source 2", onSelect: () => selected.push(n) } : null
      }
    >
      {"Ship Friday [[2]] and [[3]], not `[[2]]`."}
    </MarkdownView>,
  );
  await screen.getByRole("button", { name: "Source 2" }).click();
  expect(selected).toEqual([2]);
  const text = screen.container.textContent;
  expect(text).toContain("[[3]]");
  expect(screen.container.querySelector("code")?.textContent).toBe("[[2]]");
  const plain = await render(
    <MarkdownView>{"Ship Friday [[2]]"}</MarkdownView>,
  );
  expect(plain.container.textContent).toBe("Ship Friday [[2]]");
});

test("an escaped marker (the editor's Markdown, `\\[\\[2\\]\\]`) is still a citation", async () => {
  const screen = await render(
    <MarkdownView citation={(n) => ({ label: `Source ${n}` })}>
      {"Ship Friday \\[\\[2\\]\\] now"}
    </MarkdownView>,
  );
  await expect
    .element(screen.getByRole("button", { name: "Source 2" }))
    .toBeInTheDocument();
});

test("video, audio, wrapped code, open toggles and alert callouts", async () => {
  const screen = await render(
    <MarkdownView>
      {[
        '<video src="/files/clip.mp4"></video>',
        '<audio src="https://evil.example/a.mp3"></audio>',
        "```ts wrap\nconst a = 1;\n```",
        "<details open><summary>Open</summary>\n\nBody\n\n</details>",
        "> [!CAUTION]\n> Careful.",
      ].join("\n\n")}
    </MarkdownView>,
  );
  const root = screen.container;
  expect(root.querySelector("video")?.getAttribute("src")).toBe(
    "/files/clip.mp4",
  );
  // A remote origin outside `images` is blocked, as an image is.
  expect(root.querySelector("audio")).toBeNull();
  expect(
    root
      .querySelector('[data-slot="code-block"]')
      ?.getAttribute("data-language"),
  ).toBe("ts");
  expect(root.querySelector("pre[data-wrap]")).not.toBeNull();
  expect(root.querySelector("details")?.open).toBe(true);
  const callout = root.querySelector('[data-slot="callout"]')!;
  expect(callout.getAttribute("data-tone")).toBe("caution");
  expect(callout.getAttribute("role")).toBe("note");
});

/* --- read mode: highlights, anchors, outline, toggles, find, tables (Pages v2 B.1) -------------*/

const anchorOf = (quote: string, prefix = "", suffix = "") => ({
  quote,
  prefix,
  suffix,
});

test("annotations highlight the quoted words — across marks, as one tab stop — and open on click, Enter and the pill", async () => {
  const opened: string[] = [];
  const screen = await render(
    <MarkdownView
      annotations={[
        { id: "t1", anchor: anchorOf("annual price"), count: 3 },
        { id: "t2", anchor: anchorOf("nowhere to be found") },
      ]}
      activeAnnotationId="t1"
      annotationCounts="always"
      onAnnotationClick={(id) => opened.push(id)}
    >
      {"Check the annual **price** before renewal.\n\nAnother paragraph."}
    </MarkdownView>,
  );
  const segments = screen.container.querySelectorAll<HTMLElement>(
    '[data-annotation="t1"]',
  );
  // "annual " and "price" (inside <strong>) are two segments of one highlight.
  expect([...segments].map((s) => s.textContent)).toEqual(["annual ", "price"]);
  expect(segments[1]!.closest("strong")).not.toBeNull();
  // The unresolvable anchor draws nothing.
  expect(screen.container.querySelector('[data-annotation="t2"]')).toBeNull();
  const button = screen.getByRole("button", {
    name: "3 comments on “annual price”",
  });
  await expect.element(button).toHaveAttribute("tabindex", "0");
  expect(segments[0]!.hasAttribute("data-active")).toBe(true);
  expect(segments[1]!.getAttribute("aria-hidden")).toBe("true");
  await button.click();
  (button.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  const pill = screen.container.querySelector<HTMLElement>(
    '[data-annotation-count="t1"]',
  )!;
  expect(pill.textContent).toContain("3");
  expect(pill.querySelector(".sr-only")?.textContent).toBe("3 comments");
  pill.click();
  expect(opened).toEqual(["t1", "t1", "t1"]);
  await expectNoA11yViolations(screen.container);
});

test("an annotation quoted twice with no context to tell them apart draws nothing; context picks one", async () => {
  const screen = await render(
    <MarkdownView
      annotations={[
        { id: "tie", anchor: anchorOf("price") },
        { id: "second", anchor: anchorOf("price", "the second ") },
      ]}
    >
      {"The first price.\n\nThe second price."}
    </MarkdownView>,
  );
  expect(screen.container.querySelector('[data-annotation="tie"]')).toBeNull();
  const second = screen.container.querySelector('[data-annotation="second"]');
  expect(second?.closest("p")?.textContent).toBe("The second price.");
  // No click handler: plain highlights, never buttons.
  expect(second?.getAttribute("role")).toBeNull();
});

test("sectionMarks: back-to-back marked sections each keep their own tone; a #### never starts one", async () => {
  const screen = await render(
    <MarkdownView
      headingAnchors={[
        { id: "a", slug: "one" },
        { id: "b", slug: "two" },
        { id: "c", slug: "deep" },
      ]}
      sectionMarks={[
        { key: "a", tone: "warning", label: "May be out of date" },
        { key: "b", tone: "info", label: "Changed" },
        { key: "c", tone: "warning", label: "Never drawn" },
      ]}
    >
      {"## One\n\nFirst\n\n### Two\n\nSecond\n\n#### Deep\n\nThird"}
    </MarkdownView>,
  );
  const tones = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="markdown-view"] > *',
    ),
  ].map((block) => `${block.textContent}:${block.dataset.sectionMark}`);
  expect(tones).toEqual([
    "One:warning",
    "First:warning",
    "Two:info",
    "Second:info",
    "Deep:info",
    "Third:info",
  ]);
  expect(
    screen.container.querySelectorAll('[data-slot="markdown-section-mark"]'),
  ).toHaveLength(2);
});

test("headingAnchors give headings their slug and block id; headingLinkHref adds a copy-link button", async () => {
  const screen = await render(
    <MarkdownView
      headingAnchors={[
        { id: "a1b2c3d4", slug: "intro" },
        { id: "stale999", slug: "old-title" },
      ]}
      headingLinkHref={(anchor) => `#${anchor.slug}~${anchor.id ?? ""}`}
    >
      {"# Intro\n\nText\n\n## Pricing"}
    </MarkdownView>,
  );
  const intro = screen.container.querySelector("h1")!;
  expect(intro.id).toBe("intro");
  expect(intro.dataset.anchorId).toBe("a1b2c3d4");
  // A stale entry (the heading was renamed) keeps the heading's own id and no block id.
  const pricing = screen.container.querySelector("h2")!;
  expect(pricing.id).toBe("pricing");
  expect(pricing.dataset.anchorId).toBeUndefined();
  const copy = screen.getByRole("button", { name: "Copy link to “Intro”" });
  await expect.element(copy).toBeInTheDocument();
  // The `#` sits in the heading's gutter, after its text in the DOM: the heading reads "Intro".
  expect(intro.textContent).toBe("Intro");
  const writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  await copy.click();
  expect(writeText).toHaveBeenCalledWith(
    new URL("#intro~a1b2c3d4", window.location.href).href,
  );
  writeText.mockRestore();
  await expectNoA11yViolations(screen.container);
});

test("sectionMarks: the marked heading's section to the next # to ### heading of any level wears the bar; the marker calls onSectionMark", async () => {
  const onSectionMark = vi.fn();
  const marks = [
    { key: "s1", tone: "warning" as const, label: "May be out of date" },
    { key: "nowhere", tone: "info" as const, label: "Changed" },
  ];
  const markdown =
    "Intro\n\n## Pricing\n\nGlass\n\n#### Note\n\nInk\n\n### Detail\n\nFrames\n\n## Scope\n\nLater";
  const anchors = [
    { id: "s1", slug: "pricing" },
    { id: "n1", slug: "note" },
    { id: "d1", slug: "detail" },
    { id: "s2", slug: "scope" },
  ];
  const screen = await render(
    <MarkdownView
      headingAnchors={anchors}
      sectionMarks={marks}
      onSectionMark={onSectionMark}
    >
      {markdown}
    </MarkdownView>,
  );
  const view = screen.container.querySelector<HTMLElement>(
    '[data-slot="markdown-view"]',
  )!;
  const marked = () =>
    [...view.querySelectorAll<HTMLElement>(":scope > *")]
      .filter((block) => block.hasAttribute("data-section-mark"))
      .map((block) => block.textContent);
  // Flat sections: a #### is a block of its section; the ### under it starts the next one.
  expect(marked()).toEqual(["Pricing", "Glass", "Note", "Ink"]);
  const marker = screen.getByRole("button", { name: "May be out of date" });
  expect(marker.element().closest("h2")?.id).toBe("pricing");
  await marker.click();
  expect(onSectionMark).toHaveBeenCalledExactlyOnceWith("s1");
  await expectNoA11yViolations(screen.container);
  // Without onSectionMark the marker is a labelled dot, not a button.
  await screen.rerender(
    <MarkdownView headingAnchors={anchors} sectionMarks={marks}>
      {markdown}
    </MarkdownView>,
  );
  await expect
    .element(screen.getByRole("img", { name: "May be out of date" }))
    .toBeInTheDocument();
  // No marks: nothing drawn.
  await screen.rerender(
    <MarkdownView headingAnchors={anchors} sectionMarks={[]}>
      {markdown}
    </MarkdownView>,
  );
  expect(marked()).toEqual([]);
  expect(view.querySelector('[data-slot="markdown-section-mark"]')).toBeNull();
});

test("onOutlineChange reports the headings from the Markdown, with their block ids", async () => {
  const onOutlineChange = vi.fn();
  await render(
    <MarkdownView
      onOutlineChange={onOutlineChange}
      headingAnchors={[{ id: "h1id", slug: "setup" }]}
    >
      {"# Setup\n\n##### Deep\n\n## Wiring @[x]\n\n### Setup"}
    </MarkdownView>,
  );
  await vi.waitFor(() =>
    expect(onOutlineChange).toHaveBeenLastCalledWith([
      { id: "setup", level: 1, text: "Setup", anchorId: "h1id" },
      { id: "wiring-x", level: 2, text: "Wiring @[x]" },
      { id: "setup-1", level: 3, text: "Setup" },
    ]),
  );
  expect(onOutlineChange).toHaveBeenCalledTimes(1);
});

test("toggleState: each reader's own open toggles, by block id", async () => {
  const toggled: [string, boolean][] = [];
  const open = new Set(["second"]);
  const screen = await render(
    <MarkdownView
      toggleState={{
        isOpen: (id, fallback) => open.has(id) || fallback,
        onToggle: (id, next) => toggled.push([id, next]),
        ids: ["first", "second"],
      }}
    >
      {
        "<details><summary>One</summary>\n\nBody one\n\n</details>\n\n<details><summary>Two</summary>\n\nBody two\n\n</details>"
      }
    </MarkdownView>,
  );
  const [first, second] =
    screen.container.querySelectorAll<HTMLDetailsElement>("details");
  expect(first!.open).toBe(false);
  expect(second!.open).toBe(true);
  expect(first!.dataset.toggleId).toBe("first");
  first!.querySelector("summary")!.click();
  await vi.waitFor(() => expect(toggled).toEqual([["first", true]]));
});

test("findQuery highlights every match without touching the DOM, and the bar steps and closes", async () => {
  const onFindClose = vi.fn();
  const screen = await render(
    <MarkdownView findQuery="price" onFindClose={onFindClose}>
      {"The **price** is set.\n\nA second Price here."}
    </MarkdownView>,
  );
  const bar = screen.getByRole("search", { name: "Find in page" });
  const count = bar.element().querySelector("[data-slot=markdown-find-count]");
  await vi.waitFor(() => expect(count?.textContent).toBe("1 of 2"));
  const registry = (
    CSS as unknown as { highlights?: Map<string, { size: number }> }
  ).highlights;
  if (registry) expect(registry.get("vs-find")?.size).toBe(2);
  // The text is unchanged: no marks were inserted.
  expect(screen.container.querySelector("mark")).toBeNull();
  // The tint is a plain hoisted style (no Tailwind `::highlight` variant), scoped to a finding view.
  const paint = document.head.querySelector(
    'style[data-href~="markdown-view-find"]',
  );
  expect(paint?.textContent).toContain(
    "[data-slot=markdown-view][data-finding]::highlight(vs-find-current)",
  );
  expect(
    screen.container
      .querySelector("[data-slot=markdown-view]")
      ?.hasAttribute("data-finding"),
  ).toBe(true);
  await bar.getByRole("button", { name: "Next match" }).click();
  await vi.waitFor(() => expect(count?.textContent).toBe("2 of 2"));
  await bar.getByRole("button", { name: "Close find" }).click();
  expect(onFindClose).toHaveBeenCalledTimes(1);
  await expectNoA11yViolations(screen.container);
});

test("a table that scrolls is a named, focusable region that fades at its far edge; one that fits is neither", async () => {
  const wide = `| ${Array.from({ length: 14 }, (_, i) => `Column ${i}`).join(" | ")} |\n|${" --- |".repeat(14)}\n| ${Array.from({ length: 14 }, () => "a long cell value").join(" | ")} |`;
  const screen = await render(
    <div style={{ width: 360 }}>
      <MarkdownView>{wide}</MarkdownView>
      <MarkdownView>{"| A | B |\n| --- | --- |\n| 1 | 2 |"}</MarkdownView>
    </div>,
  );
  const [scrolling, fitting] = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="markdown-table"]',
  );
  await vi.waitFor(() => {
    expect(scrolling!.getAttribute("role")).toBe("region");
    expect(scrolling!.hasAttribute("data-scroll-end")).toBe(true);
  });
  expect(scrolling!.getAttribute("aria-label")).toBe("Table, scrolls sideways");
  expect(scrolling!.tabIndex).toBe(0);
  expect(scrolling!.hasAttribute("data-scroll-start")).toBe(false);
  // This suite compiles no Tailwind: give the box the scrolling its class gives it in an app.
  scrolling!.style.overflowX = "auto";
  scrolling!.scrollLeft = 80;
  await vi.waitFor(() =>
    expect(scrolling!.hasAttribute("data-scroll-start")).toBe(true),
  );
  expect(fitting!.getAttribute("role")).toBeNull();
  expect(fitting!.hasAttribute("tabindex")).toBe(false);
  expect(fitting!.hasAttribute("data-scroll-end")).toBe(false);
  await expectNoA11yViolations(screen.container);
});

test("onAnnotationsLayout reports where each highlight sits, null for one that drew nothing", async () => {
  const onAnnotationsLayout = vi.fn();
  await render(
    <MarkdownView
      onAnnotationsLayout={onAnnotationsLayout}
      annotations={[
        { id: "a", anchor: anchorOf("second") },
        { id: "gone", anchor: anchorOf("absent words") },
      ]}
    >
      {"First paragraph.\n\nThe second paragraph."}
    </MarkdownView>,
  );
  await vi.waitFor(() => expect(onAnnotationsLayout).toHaveBeenCalled());
  const [items] = onAnnotationsLayout.mock.calls.at(-1)!;
  expect(items.map((item: { id: string }) => item.id)).toEqual(["a", "gone"]);
  expect(items[0].top).toBeGreaterThan(0);
  expect(items[1].top).toBeNull();
});

test("overlapping highlights: one tab stop per thread, none under aria-hidden, a click opens only its own thread", async () => {
  const opened: string[] = [];
  const screen = await render(
    <MarkdownView
      annotations={[
        { id: "outer", anchor: anchorOf("the annual price before") },
        { id: "inner", anchor: anchorOf("annual price") },
        // Exactly the inner thread's words, listed later: it owns the segment, so the inner
        // thread's pill becomes the inner thread's tab stop.
        { id: "twin", anchor: anchorOf("annual price"), count: 2 },
      ]}
      onAnnotationClick={(id) => opened.push(id)}
    >
      {"Check the annual price before renewal."}
    </MarkdownView>,
  );
  const root = screen.container;
  // No highlight is nested in another.
  expect(
    root.querySelector(
      "[data-slot=text-edit-annotation] [data-slot=text-edit-annotation]",
    ),
  ).toBeNull();
  // Nothing focusable sits under aria-hidden.
  expect(
    root.querySelector(
      "[aria-hidden=true] [tabindex], [aria-hidden=true][tabindex]",
    ),
  ).toBeNull();
  const stops = [...root.querySelectorAll<HTMLElement>("[tabindex='0']")];
  expect(stops.map((el) => el.getAttribute("aria-label"))).toEqual([
    "Comment on “the annual price before”",
    "2 comments on “annual price”",
    "Comment on “annual price”",
  ]);
  const inner = root.querySelector<HTMLElement>(
    "[data-annotation-focus][data-annotation=inner], [data-annotation-focus][data-annotation=twin]",
  )!;
  inner.click();
  expect(opened).toHaveLength(1);
  stops[2]!.focus();
  await userEvent.keyboard("{Enter}");
  expect(opened.at(-1)).toBe("inner");
  await expectNoA11yViolations(root);
});

test("find: Enter on a bar button does what the button says; new text with the same query is searched again", async () => {
  function View({ text }: { text: string }) {
    return <MarkdownView findQuery="seat">{text}</MarkdownView>;
  }
  const screen = await render(
    <View text={"One seat.\n\nTwo seats.\n\nThree seats."} />,
  );
  const bar = screen.getByRole("search", { name: "Find in page" });
  const count = () =>
    bar.element().querySelector("[data-slot=markdown-find-count]")?.textContent;
  await vi.waitFor(() => expect(count()).toBe("1 of 3"));
  await bar.getByRole("button", { name: "Next match" }).click();
  await vi.waitFor(() => expect(count()).toBe("2 of 3"));
  (
    bar.getByRole("button", { name: "Previous match" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(count()).toBe("1 of 3"));
  await screen.rerender(<View text={"One seat only."} />);
  await vi.waitFor(() => expect(count()).toBe("1 of 1"));
});

test("find: each view keeps its own matches — closing one leaves the other's highlighted", async () => {
  const registry = (
    CSS as unknown as { highlights?: Map<string, { size: number }> }
  ).highlights;
  function Two({ second }: { second: boolean }) {
    return (
      <>
        <MarkdownView findQuery="seat">{"A seat and a seat."}</MarkdownView>
        <MarkdownView findQuery={second ? "seat" : undefined}>
          {"One seat."}
        </MarkdownView>
      </>
    );
  }
  const screen = await render(<Two second />);
  if (!registry) return;
  await vi.waitFor(() => expect(registry.get("vs-find")?.size).toBe(3));
  await screen.rerender(<Two second={false} />);
  await vi.waitFor(() => expect(registry.get("vs-find")?.size).toBe(2));
});

test("find folds case without misplacing matches when folding changes length", async () => {
  const screen = await render(
    <MarkdownView findQuery="x">{"İx and X"}</MarkdownView>,
  );
  const registry = (
    CSS as unknown as {
      highlights?: Map<string, Set<Range> & { size: number }>;
    }
  ).highlights;
  const count = () =>
    screen.container.ownerDocument.querySelector(
      "[data-slot=markdown-find-count]",
    )?.textContent;
  await vi.waitFor(() => expect(count()).toBe("1 of 2"));
  if (registry)
    expect(
      [...registry.get("vs-find")!].map((range) => range.toString()),
    ).toEqual(["x", "X"]);
});

/* --- comment on a selection ------------------------------------------------------------------*/

/** The first text node in `root` holding `needle`, and where in it. */
function findText(root: Element, needle: string) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = (node as Text).data.indexOf(needle);
    if (at !== -1) return [node as Text, at] as const;
  }
  throw new Error(`no text "${needle}"`);
}

function selectRange(
  startNode: Node,
  startOffset: number,
  endNode: Node,
  endOffset: number,
) {
  const range = document.createRange();
  range.setStart(startNode, startOffset);
  range.setEnd(endNode, endOffset);
  const selection = window.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);
}

/** Select from `startText` (its first character) to the end of `endText`, each found in `root`. */
function selectBetween(root: Element, startText: string, endText: string) {
  const [startNode, startAt] = findText(root, startText);
  const [endNode, endAt] = findText(root, endText);
  selectRange(startNode, startAt, endNode, endAt + endText.length);
}

const selectionMenu = () =>
  document.querySelector<HTMLElement>('[data-slot="markdown-selection-menu"]');
const commentButton = () =>
  selectionMenu()?.querySelector<HTMLButtonElement>("button") ?? null;
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

const SELECTION_DOC = [
  "# Pricing plan",
  "",
  `Check the **annual price** with ${mentionMarkdown("user", "u1", "Ada Lovelace")} before renewal.`,
  "",
  "- first item",
  "- second item",
  "",
  "```js",
  "const price = 1;",
  "```",
  "",
  "Last paragraph here.",
].join("\n");

test("onCreateAnnotation: a selection's Comment button hands over an anchor that highlights exactly the selected words", async () => {
  const onCreateAnnotation = vi.fn();
  onTestFinished(() => window.getSelection()?.removeAllRanges());
  const screen = await render(
    <MarkdownView typeScale="document" onCreateAnnotation={onCreateAnnotation}>
      {SELECTION_DOC}
    </MarkdownView>,
  );
  const view = screen.container.querySelector('[data-slot="markdown-view"]')!;
  // Across a mark, a mention (counted whole, as `@label`) and a list.
  selectBetween(view, "annual", "second");
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
  expect(commentButton()!.textContent).toBe("Comment");
  expect(selectionMenu()!.getAttribute("role")).toBe("toolbar");
  await expectNoA11yViolations(document.body, ["color-contrast"]);
  commentButton()!.click();
  expect(onCreateAnnotation).toHaveBeenCalledTimes(1);
  const anchor = onCreateAnnotation.mock.calls[0]![0];
  expect(anchor.quote).toBe(
    "annual price with @Ada Lovelace before renewal.\nfirst item\nsecond",
  );
  expect(anchor.prefix).toBe("Pricing plan\nCheck the ");
  expect(anchor.suffix.startsWith(" item\nconst price = 1;\nLast")).toBe(true);
  expect(anchor.end - anchor.start).toBe(anchor.quote.length);
  // Pressed: the button closes until the selection changes.
  await vi.waitFor(() => expect(selectionMenu()).toBeNull());

  // Handed straight back, it highlights the selected words — no more, no less.
  await screen.rerender(
    <MarkdownView
      typeScale="document"
      onCreateAnnotation={onCreateAnnotation}
      annotations={[{ id: "new", anchor }]}
    >
      {SELECTION_DOC}
    </MarkdownView>,
  );
  const segments = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-annotation="new"]',
    ),
  ];
  expect(segments[0]!.textContent).toBe("annual price");
  expect(segments.at(-1)!.textContent).toBe("second");
  expect(
    segments.some((segment) =>
      segment.querySelector('[data-slot="inline-chip"]'),
    ),
  ).toBe(true);
  expect(segments.map((segment) => segment.textContent)).toContain(
    "first item",
  );

  // A selection starting inside the mention takes the whole mention.
  const chip = view.querySelector('[data-slot="inline-chip-label"]')!;
  const [label] = findText(chip, "Lovelace");
  const [after, at] = findText(view, " before renewal");
  selectRange(label, 2, after, at + 7);
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
  commentButton()!.click();
  expect(onCreateAnnotation.mock.calls[1]![0].quote).toBe(
    "@Ada Lovelace before",
  );
});

test("onCreateAnnotation: whitespace, a mention alone or code shows no Comment button; a selection outside the view neither", async () => {
  onTestFinished(() => window.getSelection()?.removeAllRanges());
  const screen = await render(
    <>
      <p>Outside the view</p>
      <MarkdownView onCreateAnnotation={() => {}}>{SELECTION_DOC}</MarkdownView>
    </>,
  );
  const view = screen.container.querySelector('[data-slot="markdown-view"]')!;
  const code = view.querySelector("pre code")!;
  selectRange(code, 0, code, code.childNodes.length);
  await settle();
  expect(selectionMenu()).toBeNull();
  const [space, at] = findText(view, " before renewal");
  selectRange(space, at, space, at + 1);
  await settle();
  expect(selectionMenu()).toBeNull();
  selectBetween(view, "Ada", "Lovelace");
  await settle();
  expect(selectionMenu()).toBeNull();
  selectBetween(screen.container, "Outside", "view");
  await settle();
  expect(selectionMenu()).toBeNull();
  // Words do show it.
  selectBetween(view, "Last", "paragraph");
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
});

test("onCreateAnnotation: Tab moves to the button from a keyboard selection, Escape closes it; commentLabel names it", async () => {
  const onCreateAnnotation = vi.fn();
  onTestFinished(() => window.getSelection()?.removeAllRanges());
  const screen = await render(
    <MarkdownView
      onCreateAnnotation={onCreateAnnotation}
      commentLabel="Add comment"
    >
      {SELECTION_DOC}
    </MarkdownView>,
  );
  const view = screen.container.querySelector('[data-slot="markdown-view"]')!;
  selectBetween(view, "Last", "paragraph");
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
  expect(commentButton()!.textContent).toBe("Add comment");
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(commentButton());
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(selectionMenu()).toBeNull());
  // Closed for that selection only: a new one brings it back, and Enter on it comments.
  selectBetween(view, "first", "item");
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
  await userEvent.keyboard("{Tab}");
  await userEvent.keyboard("{Enter}");
  expect(onCreateAnnotation).toHaveBeenCalledWith(
    expect.objectContaining({ quote: "first item" }),
  );
});

test("onCreateAnnotation: the button flips below to clear floatingSafeArea, opens below on a coarse pointer, and hides when its selection scrolls out", async () => {
  onTestFinished(() => window.getSelection()?.removeAllRanges());
  const screen = await render(
    <div
      data-testid="scroller"
      style={{ height: 300, overflow: "auto", paddingTop: 120 }}
    >
      <MarkdownView
        onCreateAnnotation={() => {}}
        floatingSafeArea={{ top: 100 }}
      >
        {`Top line words.\n\n${"More text.\n\n".repeat(40)}`}
      </MarkdownView>
    </div>,
  );
  const scroller = screen.getByTestId("scroller").element() as HTMLElement;
  const view = scroller.querySelector('[data-slot="markdown-view"]')!;
  selectBetween(view, "Top", "words");
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
  const selected = window.getSelection()!.getRangeAt(0).getBoundingClientRect();
  // Above would put it under the 100px header: it opens below the selection instead.
  expect(selectionMenu()!.dataset.side).toBe("bottom");
  expect(selectionMenu()!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    selected.bottom,
  );
  scroller.scrollTop = 600;
  await vi.waitFor(() =>
    expect(selectionMenu()!.style.visibility).toBe("hidden"),
  );
  scroller.scrollTop = 0;
  await vi.waitFor(() => expect(selectionMenu()!.style.visibility).toBe(""));
});

test("onCreateAnnotation: on a coarse pointer the button opens below the selection", async () => {
  const matchMedia = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) =>
    query === "(pointer: coarse)"
      ? Object.defineProperty(matchMedia(query), "matches", { value: true })
      : matchMedia(query),
  );
  onTestFinished(() => {
    vi.restoreAllMocks();
    window.getSelection()?.removeAllRanges();
  });
  const screen = await render(
    <div style={{ paddingTop: 200 }}>
      <MarkdownView onCreateAnnotation={() => {}}>
        Some words to select.
      </MarkdownView>
    </div>,
  );
  const view = screen.container.querySelector('[data-slot="markdown-view"]')!;
  selectBetween(view, "words", "select");
  await vi.waitFor(() => expect(commentButton()).not.toBeNull());
  expect(selectionMenu()!.dataset.side).toBe("bottom");
});

// ---- Embeds (YouTube, Loom) --------------------------------------------------------------------

test("embeds: a lone YouTube or Loom link is a facade that loads nothing until Play; other links stay links", async () => {
  const youtube = "https://youtu.be/dQw4w9WgXcQ?t=42&si=x";
  const loom = "https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184";
  const screen = await render(
    <MarkdownView embeds={EMBED_PROVIDERS}>
      {[
        youtube,
        loom,
        "https://example.com/video",
        `- ${youtube}`,
        `Watch ${youtube} now.`,
      ].join("\n\n")}
    </MarkdownView>,
  );
  const embeds = screen.container.querySelectorAll(
    '[data-slot="markdown-embed"]',
  );
  expect([...embeds].map((each) => each.getAttribute("data-provider"))).toEqual(
    ["youtube", "loom"],
  );
  expect(screen.container.querySelector("iframe")).toBeNull();
  // A page link, a list item's link and a link in a sentence stay links.
  expect(screen.container.querySelectorAll('a[href^="https://"]').length).toBe(
    3,
  );
  // Printed, the facade is its URL.
  expect(
    embeds[0]!.querySelector('[data-slot="markdown-embed-url"]')?.textContent,
  ).toBe(youtube);
  await expectNoA11yViolations(screen.container);
  await screen.getByRole("button", { name: "Play YouTube video" }).click();
  const frame = screen.container.querySelector("iframe")!;
  expect(frame.getAttribute("src")).toBe(
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=42",
  );
  expect(frame.getAttribute("referrerpolicy")).toBe(
    "strict-origin-when-cross-origin",
  );
});

test("embeds: TextEdit's HTML for an embed renders the facade; a look-alike host stays a link", async () => {
  const screen = await render(
    <MarkdownView format="html" embeds={EMBED_PROVIDERS}>
      {[
        '<div data-type="embed" data-provider="loom"><a href="https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184">https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184</a></div>',
        '<div data-type="embed" data-provider="youtube"><a href="https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ">evil</a></div>',
      ].join("")}
    </MarkdownView>,
  );
  await expect
    .element(screen.getByRole("button", { name: "Play Loom video" }))
    .toBeInTheDocument();
  expect(
    screen.container.querySelectorAll('[data-slot="markdown-embed"]').length,
  ).toBe(1);
  expect(
    screen.container.querySelector(
      'a[href="https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ"]',
    ),
  ).not.toBeNull();
});

test("embeds: without the embeds prop, or for a provider left out, a video line is a plain link", async () => {
  const screen = await render(
    <MarkdownView embeds={{ loom: EMBED_PROVIDERS.loom }}>
      {
        "https://youtu.be/dQw4w9WgXcQ\n\nhttps://www.loom.com/share/0281766fa2d04bb788eaf19e65135184"
      }
    </MarkdownView>,
  );
  expect(
    screen.container
      .querySelector('[data-slot="markdown-embed-link"] a')
      ?.getAttribute("href"),
  ).toBe("https://youtu.be/dQw4w9WgXcQ");
  expect(
    screen.container.querySelectorAll('[data-slot="markdown-embed"]').length,
  ).toBe(1);
  const plain = await render(
    <MarkdownView>{"https://youtu.be/dQw4w9WgXcQ"}</MarkdownView>,
  );
  expect(
    plain.container.querySelector('[data-slot="markdown-embed"]'),
  ).toBeNull();
  expect(plain.container.querySelector("button")).toBeNull();
});

test("appEmbed: a recording link on the host's hosts is the host's card, never a frame; anything else stays a link", async () => {
  const id = "0b0e5e2a-7c1d-4f3e-9a8b-1c2d3e4f5a6b";
  const url = `https://app.vegastack.com/recordings/${id}`;
  const appEmbed = {
    hosts: ["app.vegastack.com"],
    render: (href: string) => <span data-testid="card">{href}</span>,
  };
  const screen = await render(
    <MarkdownView appEmbed={appEmbed}>
      {`${url}\n\nhttps://app.vegastack.com/meetings/${id}\n\nhttps://evil.com/recordings/${id}`}
    </MarkdownView>,
  );
  const cards = screen.container.querySelectorAll("[data-testid=card]");
  expect([...cards].map((each) => each.textContent)).toEqual([url]);
  expect(
    screen.container.querySelector('[data-slot="markdown-app-embed"]'),
  ).not.toBeNull();
  expect(screen.container.querySelector("iframe")).toBeNull();
  expect(screen.container.querySelectorAll("a")).toHaveLength(2);
  // Without the prop it is a plain link, never an empty block.
  const plain = await render(<MarkdownView>{url}</MarkdownView>);
  expect(plain.container.querySelector("a")?.getAttribute("href")).toBe(url);
  expect(
    plain.container.querySelector('[data-slot="markdown-app-embed"]'),
  ).toBeNull();
});

const TASK_LIST = [
  ':::tasks{id="lb_9f2c" v="1" space="page" status="open"}',
  "- [ ] [@Order glass for block B](mention://task/t1) — To do",
  "- [x] [@Fix scaffolding](mention://task/t2) — Done",
  ":::",
].join("\n");

test("a live task list renders its snapshot as a quiet list card: chips, status labels, an empty state", async () => {
  const screen = await render(
    <MarkdownView mentionHref={(kind, id) => `/${kind}s/${id}`}>
      {`Before\n\n${TASK_LIST}\n\n:::tasks{id="lb_0" v="1"}\n:::\n\nAfter`}
    </MarkdownView>,
  );
  const lists = screen.container.querySelectorAll(
    '[data-slot="markdown-live-block"]',
  );
  expect(lists).toHaveLength(2);
  const [full, empty] = [...lists] as HTMLElement[];
  expect(full).toHaveAttribute("role", "group");
  expect(full).toHaveAttribute("aria-label", "Task list");
  expect(full!.textContent).toContain("Task list");
  const rows = full!.querySelectorAll('[data-slot="markdown-live-block-row"]');
  expect(rows).toHaveLength(2);
  expect(rows[0]!.textContent).toContain("Order glass for block B");
  expect(rows[0]!.textContent).toContain("To do");
  expect(rows[1]).toHaveAttribute("data-checked", "true");
  expect(rows[1]!.textContent).toContain("Done");
  expect(
    rows[0]!.querySelector('[data-slot="inline-chip"]')?.getAttribute("href"),
  ).toBe("/tasks/t1");
  expect(empty!.textContent).toContain("No matching tasks");
  // Nothing of the directive's syntax shows, and the text around it stays.
  expect(screen.container.textContent).not.toContain(":::");
  expect(screen.container.textContent).toContain("Before");
  expect(screen.container.textContent).toContain("After");
  await expectNoA11yViolations(screen.container);
});

test("renderTaskQuery draws a live task list in place of its snapshot (read-only)", async () => {
  const draw = vi.fn(() => <p>Live list</p>);
  const screen = await render(
    <MarkdownView renderTaskQuery={draw}>{TASK_LIST}</MarkdownView>,
  );
  await expect.element(screen.getByText("Live list")).toBeInTheDocument();
  expect(draw).toHaveBeenCalledWith({
    blockId: "lb_9f2c",
    query: { v: "1", space: "page", status: "open" },
    snapshot: TASK_LIST.split("\n").slice(1, 3).join("\n"),
    editable: false,
  });
  expect(
    screen.container.querySelector('[data-slot="markdown-live-block"]'),
  ).toBeNull();
});

test("live block names come from the host: `:::table` reads only when listed, and renderLiveBlock gets its kind", async () => {
  const TABLE =
    ':::table{id="b1" view="v1"}\n- [ ] [@Row](mention://row/r1)\n:::';
  const plain = await render(<MarkdownView>{TABLE}</MarkdownView>);
  expect(plain.container.textContent).toContain(':::table{id="b1" view="v1"}');
  const draw = vi.fn((kind: string) => <p>Live {kind}</p>);
  const live = await render(
    <MarkdownView liveBlockKinds={TABLE_KINDS} renderLiveBlock={draw}>
      {`${TABLE}\n\n${TASK_LIST}`}
    </MarkdownView>,
  );
  await expect.element(live.getByText("Live table")).toBeInTheDocument();
  await expect.element(live.getByText("Live tasks")).toBeInTheDocument();
  expect(draw).toHaveBeenCalledWith("table", {
    blockId: "b1",
    query: { view: "v1" },
    snapshot: "- [ ] [@Row](mention://row/r1)",
    editable: false,
  });
  // renderTaskQuery draws only `tasks`; any other kind keeps its stored snapshot.
  const tasksOnly = await render(
    <MarkdownView
      liveBlockKinds={TABLE_KINDS}
      renderTaskQuery={() => <p>Task rows</p>}
    >
      {`${TABLE}\n\n${TASK_LIST}`}
    </MarkdownView>,
  );
  await expect.element(tasksOnly.getByText("Task rows")).toBeInTheDocument();
  expect(
    tasksOnly.container.querySelectorAll('[data-slot="markdown-live-block"]'),
  ).toHaveLength(1);
});

test("a host kind's snapshot shows under its own heading, rows of its row kind as chips, no box on a boxless row", async () => {
  const TABLE =
    ':::table{id="b1" table="t1"}\n- [@Lux survey](mention://row/r1)\n- [@A task](mention://task/t1)\n:::';
  const screen = await render(
    <MarkdownView liveBlockKinds={TABLE_KINDS}>{TABLE}</MarkdownView>,
  );
  const card = screen.container.querySelector(
    '[data-slot="markdown-live-block"]',
  )!;
  expect(card).toHaveAttribute("aria-label", "Table view");
  expect(card).toHaveAttribute("data-kind", "table");
  const rows = card.querySelectorAll('[data-slot="markdown-live-block-row"]');
  expect(rows).toHaveLength(2);
  expect(rows[0]!.querySelector('[role="checkbox"]')).toBeNull();
  expect(rows[0]!.querySelector('[data-slot="inline-chip"]')).not.toBeNull();
  expect(rows[0]!.textContent).toContain("Lux survey");
  // A row mentioning another kind is text, never that kind's chip.
  expect(rows[1]!.querySelector('[data-slot="inline-chip"]')).toBeNull();
  await expectNoA11yViolations(screen.container);
  const empty = await render(
    <MarkdownView liveBlockKinds={TABLE_KINDS}>
      {':::table{id="b2"}\n:::'}
    </MarkdownView>,
  );
  expect(empty.container.textContent).toContain("No rows match");
  await expectNoA11yViolations(empty.container);
});

test("lines that do not make a live task list stay text and a list; TextEdit's HTML for one renders its snapshot", async () => {
  const screen = await render(
    <MarkdownView>
      {':::tasks{id="a"}\n- [ ] [@One](mention://task/t1) — To do'}
    </MarkdownView>,
  );
  expect(screen.container.textContent).toContain(':::tasks{id="a"}');
  expect(
    screen.container.querySelector('[data-slot="markdown-live-block"]'),
  ).toBeNull();
  // The HTML TextEdit writes (`editor.getHTML()`), not a hand-written attribute.
  const source = getHTMLFromFragment(
    markdownToDoc(TASK_LIST).content,
    textEditSchema(),
  );
  const html = await render(
    <MarkdownView format="html">{source}</MarkdownView>,
  );
  const card = html.container.querySelector(
    '[data-slot="markdown-live-block"]',
  );
  expect(card?.textContent).toContain("Fix scaffolding");
  expect(card?.textContent).toContain("Done");
  // Its block id reaches the host's live list.
  const draw = vi.fn(() => <p>Live list</p>);
  const live = await render(
    <MarkdownView format="html" renderTaskQuery={draw}>
      {source}
    </MarkdownView>,
  );
  await expect.element(live.getByText("Live list")).toBeInTheDocument();
  expect(draw).toHaveBeenCalledWith(
    expect.objectContaining({ blockId: "lb_9f2c" }),
  );
});

test("an image on its own line is a figure, its title the caption", async () => {
  const screen = await render(
    <MarkdownView>
      {
        'Before\n\n![Chart](/chart.png "Q3 sales")\n\n![Plain|320x180](/plain.png)'
      }
    </MarkdownView>,
  );
  const [figure, plain] = screen.container.querySelectorAll(
    '[data-slot="markdown-figure"]',
  );
  expect(figure?.tagName).toBe("FIGURE");
  expect(figure?.querySelector("img")?.getAttribute("title")).toBeNull();
  expect(figure?.querySelector("figcaption")?.textContent).toBe("Q3 sales");
  // An untitled image is a figure too (the editor's image block), without a caption; a stored
  // size reserves its box before it loads.
  expect(plain?.querySelector("figcaption")).toBeNull();
  const image = plain?.querySelector("img");
  expect(image?.getAttribute("width")).toBe("320");
  expect(image?.getAttribute("height")).toBe("180");
  expect(image?.style.aspectRatio).toBe("320 / 180");
  expect(screen.container.querySelectorAll("p img")).toHaveLength(0);
});

test("a titled block image in HTML or a tight list item is a figure; one inside a line of text keeps its title", async () => {
  const html = await render(
    <MarkdownView format="html">
      {
        '<img src="/a.png" alt="A" title="From HTML"><p>Text <img src="/b.png" alt="B" title="Inline"> more</p>'
      }
    </MarkdownView>,
  );
  expect(html.container.querySelector("figcaption")?.textContent).toBe(
    "From HTML",
  );
  expect(
    html.container.querySelector('img[alt="B"]')?.getAttribute("title"),
  ).toBe("Inline");
  expect(html.container.querySelectorAll("figure")).toHaveLength(1);
  const list = await render(
    <MarkdownView>{'- ![C](/c.png "In a list")'}</MarkdownView>,
  );
  expect(list.container.querySelector("li figcaption")?.textContent).toBe(
    "In a list",
  );
});

test("an image inside a tight list item's sentence or in bold stays inline", async () => {
  const screen = await render(
    <MarkdownView>
      {'- Before ![A](/a.png "Cap") after\n- **![B](/b.png "Bold")**'}
    </MarkdownView>,
  );
  expect(screen.container.querySelectorAll("figure")).toHaveLength(0);
  expect(
    screen.container.querySelector('img[alt="A"]')?.getAttribute("title"),
  ).toBe("Cap");
});

test("an image in a tight checklist sentence stays inline", async () => {
  const screen = await render(
    <MarkdownView>{'- [ ] Before ![A](/a.png "Cap") after'}</MarkdownView>,
  );
  expect(screen.container.querySelectorAll("figure")).toHaveLength(0);
});

test("in HTML, an image after a paragraph is a figure and one inside a sentence is not", async () => {
  const screen = await render(
    <MarkdownView format="html">
      {
        '<div><p>Before</p><img src="/a.png" alt="A" title="Cap A"></div>Text <img src="/b.png" alt="B" title="Cap B"> after'
      }
    </MarkdownView>,
  );
  const captions = [...screen.container.querySelectorAll("figcaption")].map(
    (each) => each.textContent,
  );
  expect(captions).toEqual(["Cap A"]);
});

/* --- adversarial review B9d ------------------------------------------------------------------*/

/** The ms one render of `source` takes (best of `runs`). */
async function renderTime(source: string, runs = 2): Promise<number> {
  let best = Infinity;
  for (let run = 0; run < runs; run++) {
    const started = performance.now();
    const screen = await render(<MarkdownView>{source}</MarkdownView>);
    best = Math.min(best, performance.now() - started);
    await screen.unmount();
  }
  return best;
}

test("the reader lexes adversarial Markdown in linear time: 10× the text costs well under 100× the time", async () => {
  // Unmatched delimiters, unclosed links and unclosed toggles each made marked's own reader
  // quadratic (24 KB of `*a ` took ~3 s); the reader shares TextEdit's bounded tokenizers.
  const units = [
    "*a ",
    "_a ",
    "~a ",
    "[a](",
    "<details><summary>a</summary>\n\n",
    // Nested spans and blocks each lex text of their own: the document's indexes must survive them.
    "**a _b_ c** ",
    "[a](b) ",
    "> quote\n\nplain\n\n",
    // Eight levels of quotes, a paragraph after each: every level keeps its own index.
    `${"> ".repeat(8)}quote\n\nplain\n\n`,
  ];
  for (const unit of units) {
    // ~60 KB of each (6 KB against it), so every unit renders a comparable amount.
    const count = Math.round(60_000 / unit.length);
    await renderTime(unit.repeat(count / 40), 1);
    const small = await renderTime(unit.repeat(count / 10));
    const large = await renderTime(unit.repeat(count));
    expect(large, unit).toBeLessThan(5_000);
    expect(large / Math.max(small, 5), unit).toBeLessThan(50);
  }
}, 120_000);

test("an empty checklist item is a task, checked or not — as TextEdit reads it", async () => {
  const screen = await render(
    <MarkdownView>{"- [x]\n- [ ] \n- [x] done"}</MarkdownView>,
  );
  const ticks = [
    ...screen.container.querySelectorAll('[data-slot="checkbox"]'),
  ];
  expect(ticks.map((tick) => tick.hasAttribute("data-checked"))).toEqual([
    true,
    false,
    true,
  ]);
  expect(screen.container.textContent).not.toContain("[x]");
});

test("a code block keeps its final newline — shown, copied and counted in anchors as TextEdit does", async () => {
  const source = "```\nx\n\n```\n\nb b b";
  const doc = markdownToDoc(source);
  const editorText = anchorText(doc);
  expect(editorText).toBe("x\n\nb b b");
  // The second `b`, at the editor's offsets.
  const screen = await render(
    <MarkdownView
      annotations={[
        {
          id: "c",
          anchor: { quote: "b", prefix: "", suffix: "", start: 5, end: 6 },
        },
      ]}
    >
      {source}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("pre code")?.textContent).toBe("x\n");
  const highlight = screen.container.querySelector("[data-annotation=c]");
  expect(highlight?.textContent).toBe("b");
  expect(highlight?.previousSibling?.textContent).toBe("b ");
});

test("HTML read mode rebuilds TextEdit's own nodes: video, toggles, mentions and callouts", async () => {
  const html = [
    '<video controls="" preload="metadata" src="/clip.mp4"></video>',
    '<details open=""><div data-slot="toggle-summary">Title</div><p>Body</p></details>',
    '<p>Hi <span data-type="mention" data-kind="user" data-id="u1" data-label="Asha">@Asha</span></p>',
    '<div data-slot="callout" role="note" data-tone="tip"><div data-slot="callout-content"><p>Tip text</p></div></div>',
  ].join("");
  const screen = await render(
    <MarkdownView format="html">{html}</MarkdownView>,
  );
  const root = screen.container;
  expect(root.querySelector("video")?.getAttribute("src")).toBe("/clip.mp4");
  const details = root.querySelector("details")!;
  expect(details.open).toBe(true);
  expect(details.querySelector("summary")?.textContent).toBe("Title");
  expect(
    root.querySelector('[data-slot="inline-chip"]')?.textContent,
  ).toContain("Asha");
  expect(
    root.querySelector('[data-slot="callout"]')?.getAttribute("data-tone"),
  ).toBe("tip");
});

test("a highlight over a mention or a link never hides it or makes it part of a button", async () => {
  const screen = await render(
    <MarkdownView
      mentionHref={(kind, id) => `/${kind}/${id}`}
      annotations={[
        { id: "a", anchor: anchorOf("alpha @Beta gamma [link] end") },
      ]}
      onAnnotationClick={() => {}}
    >
      {"alpha [@Beta](mention://page/p1) gamma [[link]](/x) end"}
    </MarkdownView>,
  );
  const root = screen.container;
  expect(root.querySelectorAll("[data-annotation=a]").length).toBeGreaterThan(
    1,
  );
  expect(
    root.querySelector(
      "[data-annotation][aria-hidden=true] a, a [data-annotation][aria-hidden=true]",
    ),
  ).toBeNull();
  expect(root.querySelector("[role=button] a, a [role=button]")).toBeNull();
  await expectNoA11yViolations(root);
});

test("find keeps live ranges when highlights restructure the same text, and folds the query as the text", async () => {
  const registry = (CSS as unknown as { highlights?: Map<string, Set<Range>> })
    .highlights;
  function View({ annotated }: { annotated: boolean }) {
    return (
      <MarkdownView
        findQuery="beta"
        annotations={annotated ? [{ id: "h", anchor: anchorOf("beta") }] : []}
      >
        {"alpha beta gamma"}
      </MarkdownView>
    );
  }
  const screen = await render(<View annotated={false} />);
  if (!registry) return;
  const texts = () => [...(registry.get("vs-find") ?? [])].map(String);
  await vi.waitFor(() => expect(texts()).toEqual(["beta"]));
  await screen.rerender(<View annotated />);
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector("[data-annotation=h]"),
    ).not.toBeNull(),
  );
  await vi.waitFor(() => expect(texts()).toEqual(["beta"]));
  await screen.unmount();

  const greek = await render(
    <MarkdownView findQuery="ΟΣ">{"ΟΣ and ος"}</MarkdownView>,
  );
  await vi.waitFor(() => expect(texts()).toEqual(["ΟΣ", "ος"]));
  await greek.unmount();
  const german = await render(
    <MarkdownView findQuery="STRAẞE">{"Straße and STRASSE"}</MarkdownView>,
  );
  await vi.waitFor(() => expect(texts()).toEqual(["Straße", "STRASSE"]));
  await german.unmount();
  const eszett = await render(
    <MarkdownView findQuery="s">{"Straße"}</MarkdownView>,
  );
  await vi.waitFor(() => expect(texts()).toEqual(["S", "ß"]));
  await eszett.unmount();
  await render(<MarkdownView findQuery="ai">{"aİ"}</MarkdownView>);
  await vi.waitFor(() => expect(texts()).toEqual(["aİ"]));
});

test("onAnnotationsLayout reports again when a highlight moves without the view resizing", async () => {
  const onAnnotationsLayout = vi.fn();
  function View({ quote }: { quote: string }) {
    return (
      <MarkdownView
        onAnnotationsLayout={onAnnotationsLayout}
        annotations={[{ id: "a", anchor: anchorOf(quote) }]}
      >
        {"First paragraph.\n\nSecond paragraph."}
      </MarkdownView>
    );
  }
  const screen = await render(<View quote="First" />);
  await vi.waitFor(() => expect(onAnnotationsLayout).toHaveBeenCalled());
  const top = () => onAnnotationsLayout.mock.calls.at(-1)![0][0].top as number;
  const before = top();
  await screen.rerender(<View quote="Second" />);
  await vi.waitFor(() => expect(top()).toBeGreaterThan(before));
});

test("headingLinkHref alone turns heading ids on, so each heading gets its link", async () => {
  const screen = await render(
    <MarkdownView headingLinkHref={({ slug }) => `#${slug}`}>
      {"## Setup\n\nText"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("h2")?.id).toBe("setup");
  expect(
    screen.container.querySelector("h2 [data-slot=markdown-heading-link]"),
  ).not.toBeNull();
});

test("a highlight ending in a link's text puts its pill after the link, never inside it", async () => {
  const screen = await render(
    <MarkdownView
      annotations={[{ id: "l", anchor: anchorOf("link") }]}
      onAnnotationClick={() => {}}
    >
      {"See [link](/x) now"}
    </MarkdownView>,
  );
  const root = screen.container;
  const link = root.querySelector("a[href='/x']")!;
  expect(link.querySelector("[data-annotation=l]")).not.toBeNull();
  expect(link.querySelector("[role=button]")).toBeNull();
  const pill = root.querySelector("[data-annotation-count=l]")!;
  expect(pill.getAttribute("tabindex")).toBe("0");
  expect(
    link.compareDocumentPosition(pill) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  await expectNoA11yViolations(root);
});

test("a bookmark line is a card with the provider's preview; another reader's link otherwise", async () => {
  const { InlineChipProvider } = await import("./inline-chip");
  const linkPreview = vi.fn(async () => ({
    title: "Example guide",
    icon: null,
    siteName: "Example",
  }));
  const screen = await render(
    <InlineChipProvider value={{ linkPreview }}>
      <MarkdownView>
        {'[https://example.com/guide](https://example.com/guide "bookmark")'}
      </MarkdownView>
    </InlineChipProvider>,
  );
  const card = await vi.waitFor(() => {
    const found = screen.container.querySelector<HTMLAnchorElement>(
      '[data-slot="markdown-bookmark"]',
    );
    expect(found?.textContent).toContain("Example guide");
    return found!;
  });
  expect(card.getAttribute("href")).toBe("https://example.com/guide");
  expect(card.getAttribute("target")).toBe("_blank");
  expect(card.textContent).toContain("Example · example.com/guide");
  await expectNoA11yViolations(screen.container);
});

test("onTaskOpen: a linked checklist line is a TaskInline with one round box", async () => {
  const onTaskOpen = vi.fn();
  const screen = await render(
    <MarkdownView
      onTaskOpen={onTaskOpen}
      mentionStatus={() => ({ due: "Fri", assignee: { name: "Asha Rao" } })}
    >
      {"- [ ] [@Order glass](mention://task/t1)\n- [ ] Plain"}
    </MarkdownView>,
  );
  const items = screen.container.querySelectorAll("li[data-type=taskItem]");
  expect(items[0]!.querySelectorAll('[role="checkbox"]')).toHaveLength(1);
  expect(
    items[0]!
      .querySelector('[data-slot="checkbox"]')
      ?.getAttribute("data-shape"),
  ).toBe("circle");
  expect(items[1]!.querySelector('[data-slot="task-inline"]')).toBeNull();
  await userEvent.click(
    items[0]!.querySelector<HTMLElement>('[data-slot="task-inline-title"]')!,
  );
  expect(onTaskOpen).toHaveBeenCalledWith("t1");
  await expectNoA11yViolations(screen.container);
});

test("a bookmark whose address holds Markdown characters is still a card", async () => {
  const screen = await render(
    <MarkdownView>
      {'[https://example.com/a\\*b\\*c](https://example.com/a*b*c "bookmark")'}
    </MarkdownView>,
  );
  expect(
    screen.container
      .querySelector('[data-slot="markdown-bookmark"]')
      ?.getAttribute("href"),
  ).toBe("https://example.com/a*b*c");
});

test("onTaskOpen: a comment on the line's task keeps it a TaskInline", async () => {
  const screen = await render(
    <MarkdownView
      onTaskOpen={() => {}}
      annotations={[{ id: "c1", anchor: { quote: "@Order glass" } }]}
    >
      {"- [ ] [@Order glass](mention://task/t1)"}
    </MarkdownView>,
  );
  expect(
    screen.container.querySelector('[data-slot="task-inline"]'),
  ).not.toBeNull();
});

// A picture that loads, so a shown image stays shown; a real failure would take it away mid-test.
const PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const proxied = (src: string) => `${PIXEL}#${encodeURIComponent(src)}`;
/** A proxy with a route of its own, for what's said about that route. */
const routed = (src: string) => `/proxy?u=${encodeURIComponent(src)}`;

test("imageProxy offers a blocked image and fetches nothing until Show", async () => {
  const screen = await render(
    <MarkdownView imageProxy={proxied}>
      {"![](https://evil.media.example/pixel.png)"}
    </MarkdownView>,
  );
  const box = screen.container.querySelector(
    '[data-slot="markdown-image-blocked"]',
  )!;
  expect(box.textContent).toContain("Image from evil.media.example");
  expect(screen.container.querySelector("img")).toBeNull();
  await expectNoA11yViolations(screen.container);
  await screen.getByRole("button", { name: /^Show/ }).click();
  const image = screen.container.querySelector("img")!;
  expect(image.getAttribute("src")).toBe(
    proxied("https://evil.media.example/pixel.png"),
  );
  expect(image.getAttribute("referrerpolicy")).toBe("no-referrer");
});

test("alt text can't stand in for the real origin", async () => {
  const screen = await render(
    <MarkdownView imageProxy={proxied}>
      {"![Image from acme.com](https://evil.example/p.png)"}
    </MarkdownView>,
  );
  expect(
    screen.container.querySelector('[data-slot="markdown-image-blocked"]')!
      .textContent,
  ).toContain("Image from evil.example");
});

test("an image that fails after Show comes back as its box, and can be tried again", async () => {
  // Press Show from the keyboard's place: the button goes, and focus falls to the page.
  const screen = await render(
    <MarkdownView imageProxy={proxied}>
      {"![](https://evil.media.example/pixel.png)"}
    </MarkdownView>,
  );
  await screen.getByRole("button", { name: /^Show/ }).click();
  const image = screen.container.querySelector("img")!;
  // A proxy address names the proxy; a viewer needs the picture's own name.
  expect(image.dataset.fileName).toBe("pixel.png");
  image.dispatchEvent(new Event("error"));
  const retry = screen.getByRole("button", { name: /^Try again/ });
  await expect.element(retry).toBeVisible();
  await expect.element(retry).toHaveFocus();
  expect(screen.container.querySelector("img")).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="markdown-image-blocked"]')!
      .textContent,
  ).toContain("Couldn't load this image");
  await retry.click();
  const again = screen.container.querySelector("img")!;
  expect(again).not.toBe(image);
});

test("a shown image adds nothing around its figure", async () => {
  const screen = await render(
    <MarkdownView imageProxy={proxied}>
      {'![](https://evil.media.example/pixel.png "Caption")'}
    </MarkdownView>,
  );
  await screen.getByRole("button", { name: /^Show/ }).click();
  const figure = screen.container.querySelector("figure")!;
  expect(figure.parentElement?.tagName).not.toBe("SPAN");
});

test("Show inside a link shows the image and doesn't follow the link", async () => {
  const screen = await render(
    <MarkdownView imageProxy={proxied}>
      {"[![x](https://evil.example/p.png)](#followed)"}
    </MarkdownView>,
  );
  await screen.getByRole("button", { name: /^Show/ }).click();
  expect(screen.container.querySelector("img")).not.toBeNull();
  expect(window.location.hash).not.toBe("#followed");
});

test("the proxy's own address never loads by itself", async () => {
  const screen = await render(
    <MarkdownView imageProxy={routed}>
      {"![](/proxy?u=https%3A%2F%2Fevil.example%2Fsecret)"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("img")).toBeNull();
  expect(screen.container.querySelector("button")).toBeNull();
});

test("agreeing to one image doesn't cover the next one in its place", async () => {
  const view = (src: string) => (
    <MarkdownView imageProxy={proxied}>{`![](${src})`}</MarkdownView>
  );
  const screen = await render(view("https://a.example/1.png"));
  await screen.getByRole("button", { name: /^Show/ }).click();
  expect(screen.container.querySelector("img")).not.toBeNull();
  await screen.rerender(view("https://b.example/2.png"));
  expect(screen.container.querySelector("img")).toBeNull();
});

test("with a proxy, * no longer lets remote images load by themselves", async () => {
  const screen = await render(
    <MarkdownView imageProxy={proxied} allowedImageOrigins={["*"]}>
      {"![](https://evil.example/p.png)"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("img")).toBeNull();
});

test("a shown image keeps its size and caption", async () => {
  const screen = await render(
    <MarkdownView imageProxy={proxied}>
      {'![Plan|320x180](https://evil.example/p.png "The plan")'}
    </MarkdownView>,
  );
  await screen.getByRole("button", { name: /^Show/ }).click();
  const image = screen.container.querySelector("img")!;
  expect(image.getAttribute("width")).toBe("320");
  expect(
    screen.container.querySelector('[data-slot="markdown-figure-caption"]')
      ?.textContent,
  ).toBe("The plan");
});

test("a non-web or credentialed source stays a box with no Show", async () => {
  for (const src of [
    "mailto://evil.example/p.png",
    "https://u:p@evil.example/p.png",
  ]) {
    const screen = await render(
      <MarkdownView imageProxy={proxied}>{`![Pic](${src})`}</MarkdownView>,
    );
    expect(screen.container.querySelector("button")).toBeNull();
    await screen.unmount();
  }
});

test("without imageProxy a blocked image stays a box with no button", async () => {
  const screen = await render(
    <MarkdownView>
      {"![Tracking](https://evil.media.example/p.png)"}
    </MarkdownView>,
  );
  expect(
    screen.container.querySelector('[data-slot="markdown-image-blocked"]')
      ?.textContent,
  ).toBe("Tracking");
  expect(screen.container.querySelector("button")).toBeNull();
  expect(screen.container.querySelector("img")).toBeNull();
});

test("showLinkDomains says where a link goes, and only an exact match hides it", async () => {
  const domains = async (markdown: string) => {
    const screen = await render(
      <MarkdownView showLinkDomains>{markdown}</MarkdownView>,
    );
    const text = screen.container.querySelector(
      '[data-slot="markdown-link-domain"]',
    )?.textContent;
    await screen.unmount();
    return text;
  };
  expect(await domains("[Datasheet](https://www.acme.com/a.pdf)")).toBe(
    " (acme.com)",
  );
  // The words name another site, or contain the real one inside a different name.
  expect(await domains("[acme.com](https://evil.com)")).toBe(" (evil.com)");
  expect(await domains("[notevil.com](https://evil.com)")).toBe(" (evil.com)");
  expect(await domains("[evil.com](https://evil.com)")).toBeUndefined();
  expect(await domains("[Tasks](/tasks)")).toBeUndefined();
  // No https:// to see, and each still leaves the page.
  expect(await domains("[Datasheet](//evil.com/a)")).toBe(" (evil.com)");
  expect(await domains("[Datasheet](http:evil.com/a)")).toBe(" (evil.com)");
  // A bare URL that reads as one host and goes to another.
  expect(await domains("<https://acme.com@evil.com/a>")).toBe(" (evil.com)");
  expect(await domains("<https://аcme.com/a>")).toMatch(/xn--/);
  // A port is part of where it goes.
  expect(await domains("[acme.com](https://acme.com:8443/a)")).toBe(
    " (acme.com:8443)",
  );
});

test("linkOrigin makes the app's own links in-app; onNavigate opens them on a plain click", async () => {
  const navigate = vi.fn();
  const screen = await render(
    <MarkdownView
      showLinkDomains
      linkOrigin="https://app.example.com"
      onNavigate={navigate}
    >
      {[
        "[Task](https://app.example.com/tasks/1?x=1#c)",
        "[Rel](/library/2)",
        "[Out](https://acme.com/a)",
        "[Trick](https://app.example.com@evil.com/a)",
        "[Top](#top)",
      ].join(" ")}
    </MarkdownView>,
  );
  const [own, rel, out, trick, top] = [
    ...screen.container.querySelectorAll("a"),
  ];
  expect(own!.getAttribute("href")).toBe("/tasks/1?x=1#c");
  expect(own!.hasAttribute("target")).toBe(false);
  expect(own!.textContent).toBe("Task");
  expect(out!.getAttribute("target")).toBe("_blank");
  expect(trick!.getAttribute("target")).toBe("_blank");
  await userEvent.click(own!);
  await userEvent.click(rel!);
  expect(navigate.mock.calls.map((call) => call[0])).toEqual([
    "/tasks/1?x=1#c",
    "/library/2",
  ]);
  // A bare anchor and an external link are never the router's.
  out!.addEventListener("click", (event) => event.preventDefault());
  top!.addEventListener("click", (event) => event.preventDefault());
  await userEvent.click(out!);
  await userEvent.click(top!);
  expect(navigate).toHaveBeenCalledTimes(2);
});

test("a network-path link gets the external treatment", async () => {
  const screen = await render(
    <MarkdownView>{"[Datasheet](//evil.com/a)"}</MarkdownView>,
  );
  const link = screen.container.querySelector("a")!;
  expect(link.getAttribute("rel")).toBe("noreferrer noopener");
  expect(link.getAttribute("target")).toBe("_blank");
});

test("link domains are off unless asked for", async () => {
  const screen = await render(
    <MarkdownView>{"[Datasheet](https://acme.com/a.pdf)"}</MarkdownView>,
  );
  expect(
    screen.container.querySelector('[data-slot="markdown-link-domain"]'),
  ).toBeNull();
});

test("untrusted content loads nothing on this site unless its path is listed", async () => {
  const image = "![Plan](/api/v1/link-preview?url=https://evil.example/)";
  const screen = await render(<MarkdownView untrusted>{image}</MarkdownView>);
  expect(screen.container.querySelector("img")).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="markdown-image-blocked"]')
      ?.textContent,
  ).toBe("Image blocked · Plan");
  await screen.rerender(
    <MarkdownView untrusted allowedImagePaths={["/files/"]}>
      {"![](/files/a.png)"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("img")).not.toBeNull();
  await screen.rerender(
    <MarkdownView untrusted allowedImagePaths={["/files/"]}>
      {"![](/files/../api/v1/link-preview)"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("img")).toBeNull();
});

test("untrusted, a box names the real origin and a scheme-only source can't slip through", async () => {
  const screen = await render(
    <MarkdownView untrusted allowedImageOrigins={["*"]}>
      {"![Image from acme.com](https://evil.example/p.png)"}
    </MarkdownView>,
  );
  expect(
    screen.container.querySelector('[data-slot="markdown-image-blocked"]')
      ?.textContent,
  ).toBe("Image from evil.example · Image from acme.com");
  await screen.rerender(
    <MarkdownView untrusted>{"![](https:evil.example/p.png)"}</MarkdownView>,
  );
  expect(screen.container.querySelector("img")).toBeNull();
});

test("an untrusted bookmark fetches no preview; a trusted one does", async () => {
  const { InlineChipProvider } = await import("./inline-chip");
  const linkPreview = vi.fn(async () => null);
  const url = "https://evil.example/?d=SECRET";
  const view = (untrusted: boolean) => (
    <InlineChipProvider value={{ linkPreview }}>
      <MarkdownView untrusted={untrusted}>
        {`[${url}](${url} "bookmark")`}
      </MarkdownView>
    </InlineChipProvider>
  );
  const screen = await render(view(true));
  expect(
    screen.container.querySelector('[data-slot="markdown-bookmark"]'),
  ).not.toBeNull();
  await new Promise((done) => setTimeout(done, 50));
  expect(linkPreview).not.toHaveBeenCalled();
  await screen.unmount();
  await render(view(false));
  await vi.waitFor(() => expect(linkPreview).toHaveBeenCalled());
});

test("a mailto says its address when the words don't", async () => {
  const screen = await render(
    <MarkdownView showLinkDomains>
      {"[Datasheet](mailto:x@evil.example?body=secret)"}
    </MarkdownView>,
  );
  expect(
    screen.container.querySelector('[data-slot="markdown-link-domain"]')
      ?.textContent,
  ).toBe(" (x@evil.example)");
});

test("linkResource: a link to the person's own thing is its pill with its real title; others stay plain links", async () => {
  const doc = {
    kind: "doc" as const,
    url: "https://docs.google.com/document/d/1",
    title: "Q3 pricing",
  };
  const screen = await render(
    <MarkdownView linkResource={(href) => (href === doc.url ? doc : null)}>
      {`Notes: [the doc](${doc.url}), again ${doc.url}, and [a page](https://example.org/a).`}
    </MarkdownView>,
  );
  const pills = screen.container.querySelectorAll<HTMLAnchorElement>(
    '[data-slot="inline-chip"][data-resource-kind="doc"]',
  );
  expect(pills).toHaveLength(2);
  for (const pill of pills) expect(pill.textContent).toBe("Q3 pricing");
  const plain = screen.getByRole("link", { name: /a page/ }).element();
  expect(plain.getAttribute("data-slot")).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("a citation's card opens under its pill, from its start, never above the line", async () => {
  const screen = await render(
    <MarkdownView
      citation={(n) => ({ label: `Source ${n}`, content: `Card ${n}` })}
    >
      {"Drift needs 6,000 hours [[1]]."}
    </MarkdownView>,
  );
  const marker = screen.getByRole("button", { name: "Source 1" });
  await userEvent.click(marker);
  const card = document.querySelector<HTMLElement>(
    '[data-slot="markdown-citation-content"]',
  )!;
  await expect.element(card).toBeVisible();
  expect(card.dataset.side).toBe("bottom");
  expect(card.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    (marker.element() as HTMLElement).getBoundingClientRect().bottom,
  );
});

test("a citation's card stays inside the answer's column at either edge, left-to-right and right-to-left", async () => {
  for (const dir of ["ltr", "rtl"] as const) {
    const screen = await render(
      <div dir={dir} style={{ width: 320, marginInline: 40 }}>
        <MarkdownView
          citation={(n) => ({
            label: `Source ${n} ${dir}`,
            content: (
              <span style={{ display: "block", width: 240 }}>Card {n}</span>
            ),
          })}
        >
          {
            "A long enough sentence that ends right at the column's far edge here [[1]]"
          }
        </MarkdownView>
      </div>,
    );
    const marker = screen.getByRole("button", { name: `Source 1 ${dir}` });
    (marker.element() as HTMLElement).click();
    const card = await expect
      .poll(() =>
        document.querySelector<HTMLElement>(
          '[data-slot="markdown-citation-content"]',
        ),
      )
      .not.toBeNull()
      .then(() =>
        document.querySelector<HTMLElement>(
          '[data-slot="markdown-citation-content"]',
        )!,
      );
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const column = screen.container
      .querySelector<HTMLElement>('[data-slot="markdown-view"]')!
      .getBoundingClientRect();
    const box = card.getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(column.left - 1);
    expect(box.right).toBeLessThanOrEqual(column.right + 1);
    (marker.element() as HTMLElement).click();
    await screen.unmount();
  }
});
