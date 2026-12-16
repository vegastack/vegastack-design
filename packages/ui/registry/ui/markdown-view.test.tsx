import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { beforeAll, expect, onTestFinished, test, vi } from "vitest";
import { getHTMLFromFragment } from "@tiptap/core";
import { MarkdownView } from "./markdown-view";
import { InlineChipProvider } from "./inline-chip";
import { LinkProvider } from "./link-provider";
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
  // A restricted target says only its kind (the host names none here), never its stored label.
  expect(chips.map(labelOf)).toEqual([
    "Asha Rao",
    "Q3 plan",
    "Restricted item",
  ]);
  expect(chips.map((chip) => chip.tagName)).toEqual(["SPAN", "A", "SPAN"]);
  expect(chips[1]).toHaveAttribute("href", "/go/page/p1");
  expect(chips[2]).toHaveAttribute("data-restricted", "");
  expect(screen.container.textContent).not.toContain("mention://");
});

test("a restricted target is never named, by its id or by the provider: no text, attribute, anchor or open action", async () => {
  const onTaskOpen = vi.fn();
  const screen = await render(
    <InlineChipProvider
      value={{
        href: (kind, id) => `/${kind}s/${id}`,
        state: (_kind, id) => (id === "t9" ? { restricted: true } : null),
      }}
    >
      <MarkdownView
        // Selections can be commented on, so chips carry their anchor text.
        onCreateAnnotation={() => undefined}
        onTaskOpen={onTaskOpen}
      >
        {
          "See [@Private page](mention://page/restricted:p9).\n\n- [ ] [@Board plan](mention://task/t9)\n- [ ] [@Secret task](mention://task/restricted:t8)"
        }
      </MarkdownView>
    </InlineChipProvider>,
  );
  const html = screen.container.innerHTML;
  expect(html).not.toMatch(/Private page|Board plan|Secret task|tasks\/t9/);
  expect(
    screen.container.querySelector('[data-slot="task-inline"]'),
  ).toBeNull();
  expect(
    screen.container.querySelectorAll(
      '[data-slot="inline-chip"][data-restricted]',
    ),
  ).toHaveLength(3);
});

test("a provider-restricted heading mention names nothing in the heading's id, outline or copy link; a live-block row read as text never shows a restricted label or id", async () => {
  const onOutlineChange = vi.fn();
  const screen = await render(
    <InlineChipProvider
      value={{
        href: (kind, id) => `/${kind}s/${id}`,
        state: (_kind, id) => (id === "t9" ? { restricted: true } : null),
      }}
    >
      <MarkdownView
        headingLinkHref={(anchor) => `#${anchor.slug}`}
        onOutlineChange={onOutlineChange}
      >
        {
          '## Plan [@Board plan](mention://task/t9)\n\n:::tasks{id="a"}\n- [ ] [@Secret](mention://task/restricted:t8) extra\n:::'
        }
      </MarkdownView>
    </InlineChipProvider>,
  );
  await vi.waitFor(() => expect(onOutlineChange).toHaveBeenCalled());
  // Each surface on its own (soft, so every one reports): the heading's id, the copy link's
  // accessible name, the outline, the live-block row; then the whole DOM.
  expect.soft(screen.container.querySelector("h2")!.id).not.toMatch(/board/);
  expect
    .soft(
      screen.container
        .querySelector('[data-slot="markdown-heading-link"] button')
        ?.getAttribute("aria-label"),
    )
    .toBe("Copy link to “Plan @Restricted item”");
  expect
    .soft(JSON.stringify(onOutlineChange.mock.lastCall))
    .not.toMatch(/Board|board/);
  const row = screen.container.querySelector(
    '[data-slot="markdown-live-block-row"]',
  )!;
  expect.soft(row.innerHTML).not.toMatch(/Secret|restricted:t8/);
  expect.soft(row.textContent).toContain("Restricted item extra");
  expect
    .soft(screen.container.innerHTML)
    .not.toMatch(/Board plan|board-plan|Secret|restricted:t8|tasks\/t9/);
});

test("references and app links become chips only outside code spans and link words; unknown ones stay as written", async () => {
  const asked: string[] = [];
  const screen = await render(
    <LinkProvider origins={["https://app.example.com"]}>
      <InlineChipProvider
        value={{
          ref: (text) => {
            asked.push(text);
            return text === "#9999"
              ? null
              : { kind: "task", id: text.slice(1), label: "Measure ceiling" };
          },
          appLink: (href) =>
            href.includes("/tasks/")
              ? { kind: "task", id: "t1", label: "Order glass" }
              : null,
        }}
      >
        <MarkdownView>
          {
            "See #889, not `#123` nor [#456](https://example.org/x), and #9999. Open https://app.example.com/tasks/t1, [the plan](/pages/p1) or https://example.org/tasks/t2."
          }
        </MarkdownView>
      </InlineChipProvider>
    </LinkProvider>,
  );
  const chips = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="inline-chip"]',
    ),
  ];
  expect(chips.map((chip) => chip.textContent)).toEqual([
    "#889Measure ceiling",
    "Order glass",
  ]);
  expect(chips[1]).toHaveAttribute("href", "/tasks/t1");
  // Code and link words are never asked about; an unknown reference and a link the app doesn't
  // own stay as written.
  expect(asked).toEqual(["#889", "#9999"]);
  expect(screen.container.querySelector("code")?.textContent).toBe("#123");
  expect(
    screen.container.querySelector('a[href="https://example.org/x"]')
      ?.textContent,
  ).toMatch(/^#456\b/);
  expect(screen.container.textContent).toContain("#9999");
  expect(
    screen.container.querySelector('a[href="https://example.org/tasks/t2"]'),
  ).not.toBeNull();
  expect(
    screen.container.querySelector('a[href="/pages/p1"]')?.textContent,
  ).toBe("the plan");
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
