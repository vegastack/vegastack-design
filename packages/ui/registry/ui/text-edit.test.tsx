import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import type { Editor } from "@tiptap/core";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeAll, expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { InlineChipProvider } from "./inline-chip";
import { MarkdownView } from "./markdown-view";
import icon from "../../../../apps/docs/public/preview/avatar-1.svg?no-inline";
import {
  linkedTaskId,
  clearMentionCache,
  mentionAnswers,
  prefetchMentions,
  preloadTextEdit,
  TEXT_EDIT_UPLOAD_ABORT,
  TextEdit,
  type MentionKindConfig,
  type MentionOption,
  type TextEditAnchor,
  type TextEditHandle,
} from "./text-edit";
import { anchorFromRange } from "../lib/text-anchor";
import { docToText, markdownToDoc } from "../lib/text-edit-markdown";
import {
  DEFAULT_LIVE_BLOCK_KINDS,
  type LiveBlockKind,
} from "../lib/text-edit-grammar";
import { gapsIn, normalizeMarkdown } from "../lib/text-edit-markdown";
import { settledMarkdown } from "./text-edit-writing";
import { keepSuggestionsIn, setSuggestionsIn } from "./text-edit-suggestions";

const TABLE_KINDS: readonly LiveBlockKind[] = [
  ...DEFAULT_LIVE_BLOCK_KINDS,
  {
    name: "table",
    rowKind: "row",
    label: "Table view",
    empty: "No rows match",
  },
];
import { EMBED_PROVIDERS } from "../lib/embed-providers";
import * as Y from "yjs";
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
} from "y-protocols/awareness";
import {
  prosemirrorToYXmlFragment,
  yXmlFragmentToProseMirrorRootNode,
} from "@tiptap/y-tiptap";
import { textEditSchema } from "../lib/text-edit-schema";
import { Field as BaseField } from "@base-ui/react/field";

/**
 * A media or link panel's field takes focus a frame or more after it mounts (`useFocusOnShow`
 * waits for its menu to attach). Wait for that focus, not for the field to exist, before typing:
 * keys sent in between land in the editor, and under load the gap is wide enough to lose them.
 */
async function focusedField(label: string) {
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("aria-label")).toBe(label),
  );
}

/** The `@` menu kinds a host names (`TextEditMentions.kinds`), in this order. */
const TEST_KINDS: Record<string, { noun: string; plural: string }> = {
  deal: { noun: "Deal", plural: "Deals" },
  user: { noun: "Person", plural: "People" },
  page: { noun: "Page", plural: "Pages" },
  file: { noun: "File", plural: "Files" },
  task: { noun: "Task", plural: "Tasks" },
  family: { noun: "Family", plural: "Families" },
  agent: { noun: "Agent", plural: "Your agents" },
};
const mentionKinds = (...ids: string[]): MentionKindConfig[] =>
  ids.map((id, order) => ({ id, ...TEST_KINDS[id]!, order }));

// TextEdit renders a light read view and loads its editor on intent; these tests exercise the
// editor itself, so load it up front — every TextEdit then swaps it in right after mounting.
beforeAll(() => preloadTextEdit());

// Tiptap mounts a real ProseMirror contenteditable, so these tests require the
// browser DOM that vitest browser-mode provides (jsdom is insufficient).

test("an outline alone never loads the editor: the read view reports the headings", async () => {
  const onOutlineChange = vi.fn();
  const screen = await render(
    <TextEdit
      aria-label="Body"
      readOnly
      format="markdown"
      defaultValue={"# Intro\n\nText\n\n## Pricing\n\n## Pricing"}
      onOutlineChange={onOutlineChange}
    />,
  );
  await vi.waitFor(() =>
    expect(onOutlineChange).toHaveBeenLastCalledWith([
      { id: "intro", level: 1, text: "Intro" },
      { id: "pricing", level: 2, text: "Pricing" },
      { id: "pricing-1", level: 2, text: "Pricing" },
    ]),
  );
  // Still the read view: no ProseMirror root was mounted for an outline.
  expect(screen.container.querySelector(".ProseMirror")).toBeNull();
  expect(screen.container.querySelector("#pricing-1")?.textContent).toBe(
    "Pricing",
  );
});

test("typing into the editor emits HTML via onValueChange", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <TextEdit onValueChange={onValueChange} aria-label="Body" />,
  );
  const editable = screen.getByRole("textbox", { name: "Body" });
  await editable.click();
  await editable.fill("typed text");
  await vi.waitFor(() => {
    expect(onValueChange).toHaveBeenCalled();
    expect(onValueChange.mock.calls.at(-1)?.[0]).toContain("typed text");
  });
});

test("a focused-time controlled value change is deferred, then reconciled on blur", async () => {
  // Regression: a controlled `value` change while the editor is FOCUSED (form reset,
  // server refresh, collab update) must NOT clobber the live caret mid-edit, but must
  // also not be silently dropped — it has to apply once focus leaves, so the rendered
  // editor never goes permanently stale relative to the prop.
  const onValueChange = vi.fn();
  function Harness() {
    const [value, setValue] = React.useState("<p>initial</p>");
    return (
      <>
        <button
          type="button"
          onClick={() => setValue("<p>external update</p>")}
        >
          push external
        </button>
        <TextEdit
          value={value}
          onValueChange={onValueChange}
          aria-label="Body"
        />
      </>
    );
  }
  const screen = await render(<Harness />);
  const editable = screen.getByRole("textbox", { name: "Body" });
  await expect.element(screen.getByText("initial")).toBeInTheDocument();
  const el = editable.element() as HTMLElement;

  // Focus the editor (simulating an active edit session).
  await editable.click();
  await vi.waitFor(() => expect(el).toHaveFocus());

  // Push a new external value while focused. Dispatch the state change WITHOUT a
  // real pointer click (which would itself blur the editor); a synthetic element
  // click flips React state but keeps the editor focused — the exact desync case.
  (
    screen
      .getByRole("button", { name: "push external" })
      .element() as HTMLElement
  ).click();

  // While focused, the document is NOT force-replaced mid-edit — the old content is
  // still on screen (caret-safe) and no programmatic setContent leaked through onValueChange.
  await expect.element(screen.getByText("initial")).toBeInTheDocument();
  expect(el).toHaveFocus();
  expect(screen.container.textContent).not.toContain("external update");
  expect(onValueChange).not.toHaveBeenCalled();

  // Blur the editor (focus moves to <body>) → the deferred external value reconciles.
  el.blur();
  await userEvent.click(document.body);
  await vi.waitFor(() => {
    expect(screen.container.textContent).toContain("external update");
    expect(screen.container.textContent).not.toContain("initial");
  });
  // The blur-time reconcile uses emitUpdate:false, so it never re-fires onValueChange.
  expect(onValueChange).not.toHaveBeenCalled();
});

test("a controlled value change while not focused applies immediately", async () => {
  function Harness() {
    const [value, setValue] = React.useState("<p>one</p>");
    return (
      <>
        <button type="button" onClick={() => setValue("<p>two</p>")}>
          swap
        </button>
        <TextEdit value={value} aria-label="Body" />
      </>
    );
  }
  const screen = await render(<Harness />);
  await expect.element(screen.getByText("one")).toBeInTheDocument();
  // No focus on the editor → the external change applies right away.
  await screen.getByRole("button", { name: "swap" }).click();
  await vi.waitFor(() => {
    expect(screen.container.textContent).toContain("two");
    expect(screen.container.textContent).not.toContain("one");
  });
});

test("onSubmit fires on Cmd/Ctrl+Enter with the current HTML", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <TextEdit
      defaultValue="<p>ship it</p>"
      onSubmit={onSubmit}
      aria-label="Body"
    />,
  );
  const editable = screen.getByRole("textbox", { name: "Body" });
  await editable.click();
  const el = editable.element() as HTMLElement;

  // Ctrl+Enter (Windows/Linux) submits.
  el.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() => {
    expect(onSubmit).toHaveBeenCalled();
    expect(onSubmit.mock.calls.at(-1)?.[0]).toContain("ship it");
  });

  // Cmd+Enter (macOS) submits too.
  el.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      metaKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
});

test("plain Enter does not fire onSubmit (newline is preserved)", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <TextEdit onSubmit={onSubmit} aria-label="Body" />,
  );
  const editable = screen.getByRole("textbox", { name: "Body" });
  await editable.click();
  (editable.element() as HTMLElement).dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(onSubmit).not.toHaveBeenCalled();
});

/* DS-47 — the contenteditable reads the enclosing Field through Base UI Field.Control */

test("DS-47: a disabled Base UI Field disables the editor", async () => {
  const screen = await render(
    <BaseField.Root disabled>
      <TextEdit aria-label="Summary" />
    </BaseField.Root>,
  );
  const box = screen.getByRole("textbox", { name: "Summary" });
  await expect.element(box).toHaveAttribute("aria-disabled", "true");
  await expect.element(box).toHaveAttribute("contenteditable", "false");
  expect(screen.container.querySelector('[role="toolbar"]')).toBeNull();
});

// Chromium on macOS moves to the document end with Cmd+ArrowDown; Ctrl+End does nothing there.
const MAC = navigator.platform.startsWith("Mac");
const END = MAC ? "{Meta>}{ArrowDown}{/Meta}" : "{Control>}{End}{/Control}";
const LINE_START = MAC ? "{Meta>}{ArrowLeft}{/Meta}" : "{Home}";
const MOD = MAC ? "Meta" : "Control";

/** Select the last `count` characters of `block`'s text through the DOM (platform-independent). */
function selectTail(block: Element, count: number) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let last: Text | null = null;
  while (walker.nextNode()) last = walker.currentNode as Text;
  const range = document.createRange();
  range.setStart(last!, last!.length - count);
  range.setEnd(last!, last!.length);
  const selection = window.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);
  // ProseMirror reads the DOM selection on the async `selectionchange`; fire it now so a view
  // update in between cannot write the old caret back over this range.
  document.dispatchEvent(new Event("selectionchange"));
}

// ---- DS-48: Markdown format, readOnly, disabled ---------------------------------------------

const markdownFixtures: [string, string][] = [
  ["a paragraph", "Plain words in a paragraph."],
  ["two paragraphs", "First paragraph.\n\nSecond paragraph."],
  ["a heading", "## Summary\n\nBody text."],
  ["bold and italic", "Some **bold** and *italic* text."],
  ["a bullet list", "- Apples\n- Pears\n- Plums"],
  ["an ordered list", "1. One\n2. Two\n3. Three"],
  ["a link", "See [the spec](https://example.com/spec) for details."],
  ["headings h1–h3", "# One\n\n## Two\n\n### Three"],
  ["strike and inline code", "Some ~~old~~ and `code` text."],
  ["a code block", "```ts\nconst a = 1;\n```"],
  ["a quote", "> Quoted words."],
  ["a divider", "Above\n\n---\n\nBelow"],
  ["a task list", "- [ ] Open\n- [x] Done"],
  ["nested lists", "- One\n  - Nested\n    1. Deeper"],
  ["paragraphs around a list", "a\n\nb\n\n- x\n\nc"],
];

test.each(markdownFixtures)(
  "Markdown: %s loads without an update and round-trips unchanged after an edit",
  async (_name, md) => {
    const onValueChange = vi.fn();
    const screen = await render(
      <TextEdit
        format="markdown"
        defaultValue={md}
        onValueChange={onValueChange}
        aria-label="Summary"
      />,
    );
    const box = screen.getByRole("textbox", { name: "Summary" });
    await expect.element(box).toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
    // Click the last text block, not the box's centre: a click on a divider or a code block's
    // header selects that node, and typing would replace it.
    const blocks = box.element().querySelectorAll("p, h1, h2, h3, li, code");
    await userEvent.click(blocks[blocks.length - 1]!);
    await userEvent.keyboard(`${END}x`);
    await userEvent.keyboard("{Backspace}");
    await vi.waitFor(() => {
      expect(onValueChange).toHaveBeenCalled();
      expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(md);
    });
  },
);

test("Markdown: typing emits Markdown via onValueChange", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      defaultValue="Hello"
      onValueChange={onValueChange}
      aria-label="Summary"
    />,
  );
  const box = screen.getByRole("textbox", { name: "Summary" });
  await box.click();
  await userEvent.keyboard("{Control>}{End}{/Control} there");
  await vi.waitFor(() => {
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("Hello there");
  });
});

test("Markdown: a controlled value is applied as Markdown", async () => {
  const screen = await render(
    <TextEdit format="markdown" value="First" aria-label="Summary" />,
  );
  await screen.rerender(
    <TextEdit format="markdown" value="*Second*" aria-label="Summary" />,
  );
  const box = screen.getByRole("textbox", { name: "Summary" }).element();
  await vi.waitFor(() => {
    expect(box.querySelector("em")?.textContent).toBe("Second");
  });
});

test("readOnly renders a document, not a field: no textbox role, nothing editable (B8)", async () => {
  const screen = await render(
    <TextEdit defaultValue="<p>Fixed</p>" readOnly aria-label="Body" />,
  );
  const box = screen.getByRole("document", { name: "Body" });
  await expect.element(box).toHaveAttribute("contenteditable", "false");
  await expect.element(box).not.toHaveAttribute("aria-readonly");
  await expect.element(box).not.toHaveAttribute("aria-multiline");
  expect(screen.container.querySelector('[role="textbox"]')).toBeNull();
  expect(screen.container.querySelector('[role="toolbar"]')).toBeNull();
});

test("disabled marks the editor disabled", async () => {
  const screen = await render(
    <TextEdit defaultValue="<p>Locked</p>" disabled aria-label="Body" />,
  );
  const box = screen.getByRole("textbox", { name: "Body" });
  await expect.element(box).toHaveAttribute("contenteditable", "false");
  await expect.element(box).toHaveAttribute("aria-disabled", "true");
  const root = screen.container.querySelector('[data-slot="text-edit"]');
  expect(root).toHaveAttribute("data-disabled", "");
  expect(root).not.toHaveAttribute("data-editable");
  expect(screen.container.querySelector('[role="toolbar"]')).toBeNull();
});

// ---- One behaviour everywhere: commit, revert, autosave, slash-menu keys ----------------------

const slashMenu = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="suggestion-menu"][data-menu="text-edit-slash"]',
  );

async function markdownEditor(
  props: Partial<React.ComponentProps<typeof TextEdit>> = {},
) {
  const screen = await render(
    <>
      <TextEdit format="markdown" aria-label="Notes" {...props} />
      <button type="button">Outside</button>
    </>,
  );
  // The preloaded editor swaps in for the read view right after mounting; wait for it.
  if (!props.readOnly && !props.disabled)
    await vi.waitFor(() => {
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull();
      expect(
        screen.container.querySelector('[data-slot="text-edit-read"]'),
      ).toBeNull();
    });
  // Let Tiptap finish its first-frame setup (its create event and view sync) before a test
  // drives the selection.
  await new Promise((resolve) => setTimeout(resolve, 50));
  return screen;
}

test("leaving with a change commits once; leaving unchanged commits nothing", async () => {
  const onCommit = vi.fn();
  const screen = await markdownEditor({ defaultValue: "Hello", onCommit });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await screen.getByRole("button", { name: "Outside" }).click();
  expect(onCommit).not.toHaveBeenCalled();
  await box.click();
  await userEvent.keyboard(`${END} world`);
  await screen.getByRole("button", { name: "Outside" }).click();
  await vi.waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1));
  expect(onCommit.mock.calls[0]?.[0]).toBe("Hello world");
});

test('escapeBehavior="revert": Escape reverts to the value focus arrived with and commits nothing', async () => {
  const onCommit = vi.fn();
  const onRevert = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Keep",
    onCommit,
    onRevert,
    escapeBehavior: "revert",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END} this`);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(onRevert).toHaveBeenCalled());
  expect(box.element().textContent).toBe("Keep");
  expect(onCommit).not.toHaveBeenCalled();
});

test("Escape in a document keeps its text, commits and blurs (A2) — never erases typed text", async () => {
  const onCommit = vi.fn();
  const onRevert = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Kept",
    onCommit,
    onRevert,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END} too`);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(onCommit).toHaveBeenCalledWith("Kept too"));
  expect(onRevert).not.toHaveBeenCalled();
  // Tiptap's blur lands a frame later (requestAnimationFrame): wait for it.
  await vi.waitFor(() =>
    expect(box.element().contains(document.activeElement)).toBe(false),
  );
});

test("escapeBehavior: an autosaving document keeps its text on Escape, commits and blurs", async () => {
  const onCommit = vi.fn();
  const onRevert = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Saved",
    onCommit,
    onRevert,
    autosave: 5000,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END} and more`);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(onCommit).toHaveBeenCalledWith("Saved and more"),
  );
  expect(box.element().textContent).toBe("Saved and more");
  expect(onRevert).not.toHaveBeenCalled();
  // Tiptap's blur lands a frame later (requestAnimationFrame): wait for it.
  await vi.waitFor(() =>
    expect(box.element().contains(document.activeElement)).toBe(false),
  );
  // Explicit "revert" still wins over the autosave default.
  await screen.unmount();
  const onRevert2 = vi.fn();
  const again = await markdownEditor({
    defaultValue: "Keep",
    autosave: 5000,
    escapeBehavior: "revert",
    onRevert: onRevert2,
  });
  const box2 = again.getByRole("textbox", { name: "Notes" });
  await box2.click();
  await userEvent.keyboard(`${END} this`);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(onRevert2).toHaveBeenCalled());
  expect(box2.element().textContent).toBe("Keep");
});

test("markSaved advances the baseline, so Escape reverts only what came after the save", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const onCommit = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "A",
    handleRef,
    onCommit,
    escapeBehavior: "revert",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END} B`);
  // The host saved "A B" (an acknowledged save of its own).
  handleRef.current!.markSaved();
  await userEvent.keyboard(" C");
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(box.element().textContent).toBe("A B"));
  // Leaving without changes after the save commits nothing new.
  expect(onCommit).not.toHaveBeenCalled();
});

test("autosave commits after the idle gap while still focused", async () => {
  const onCommit = vi.fn();
  const screen = await markdownEditor({ onCommit, autosave: 200 });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("Draft");
  await vi.waitFor(() => expect(onCommit).toHaveBeenCalledWith("Draft"), {
    timeout: 2000,
  });
});

test("unmounting mid-edit commits the change", async () => {
  const onCommit = vi.fn();
  const screen = await markdownEditor({ onCommit });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("Unsaved");
  await screen.unmount();
  expect(onCommit).toHaveBeenCalledWith("Unsaved");
});

test.for([
  ["resolves to false", (): Promise<boolean> => Promise.resolve(false)],
  ["rejects", (): Promise<boolean> => Promise.reject(new Error("offline"))],
  ["answers false", (): boolean => false],
] as const)(
  "a commit the host refuses (%s) is handed over again on the next blur, once, until it is taken",
  async ([how, refuse]) => {
    const report = vi.spyOn(globalThis, "reportError").mockReturnValue();
    onTestFinished(() => report.mockRestore());
    const onCommit =
      vi.fn<(value: string) => boolean | Promise<boolean>>(refuse);
    const screen = await markdownEditor({ defaultValue: "Hello", onCommit });
    const box = screen.getByRole("textbox", { name: "Notes" });
    const outside = screen.getByRole("button", { name: "Outside" });
    await box.click();
    await userEvent.keyboard(`${END} world`);
    await outside.click();
    await vi.waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1));
    // The words stay, and nothing new typed is needed to send them again.
    expect(box.element().textContent).toBe("Hello world");
    // A save that failed reaches error reporting, once; a refusal is the host's own answer.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(report).toHaveBeenCalledTimes(how === "rejects" ? 1 : 0);
    onCommit.mockImplementation(() => Promise.resolve(true));
    await box.click();
    await outside.click();
    await vi.waitFor(() => expect(onCommit).toHaveBeenCalledTimes(2));
    expect(onCommit.mock.lastCall).toEqual(["Hello world"]);
    // Taken: it is not handed over a third time.
    await box.click();
    await outside.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onCommit).toHaveBeenCalledTimes(2);
  },
);

test("a commit that throws still ends the edit, and its text is handed over on close", async () => {
  const report = vi.spyOn(globalThis, "reportError").mockReturnValue();
  const onCommit = vi.fn((): void => {
    throw new Error("no");
  });
  const screen = await markdownEditor({ onCommit });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("Kept");
  await screen.getByRole("button", { name: "Outside" }).click();
  await vi.waitFor(() => expect(report).toHaveBeenCalledTimes(1));
  onCommit.mockImplementation(() => {});
  await screen.unmount();
  expect(onCommit.mock.calls).toEqual([["Kept"], ["Kept"]]);
  report.mockRestore();
});

test("an older answer never settles newer words, and a text on its way is not sent twice", async () => {
  const answers: ((taken: boolean) => void)[] = [];
  const onCommit = vi.fn(
    (_value: string) =>
      new Promise<boolean>((resolve) => {
        answers.push(resolve);
      }),
  );
  const screen = await markdownEditor({ onCommit });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const outside = screen.getByRole("button", { name: "Outside" });
  await box.click();
  await userEvent.keyboard("One");
  await outside.click();
  await box.click();
  await outside.click();
  expect(onCommit.mock.calls).toEqual([["One"]]);
  await box.click();
  await userEvent.keyboard(`${END} two`);
  await outside.click();
  expect(onCommit.mock.calls).toEqual([["One"], ["One two"]]);
  // The newer words are refused first, then the older ones are taken: "One two" is still unsaved.
  answers[1]!(false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  answers[0]!(true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await box.click();
  await outside.click();
  expect(onCommit.mock.calls).toEqual([["One"], ["One two"], ["One two"]]);
});

test("a new value never replaces words the host has not taken; markSaved lets it in", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const onCommit = vi.fn(() => Promise.resolve(false));
  const props = {
    format: "markdown",
    "aria-label": "Notes",
    onCommit,
    handleRef,
  } as const;
  const screen = await render(<TextEdit {...props} value="Theirs" />);
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END} and mine`);
  (document.activeElement as HTMLElement).blur();
  await vi.waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await screen.rerender(<TextEdit {...props} value="Theirs, newer" />);
  expect(box.element().textContent).toBe("Theirs and mine");
  // The host kept or dropped the words itself.
  handleRef.current!.markSaved();
  await vi.waitFor(() =>
    expect(box.element().textContent).toBe("Theirs, newer"),
  );
});

// Nothing below is keyed: the editor goes from one record to the next, as a panel's does.
const records = async (recordIds: boolean) => {
  const a = vi.fn<(value: string) => Promise<boolean>>();
  const b = vi.fn<(value: string) => void>();
  const ui = (id: "a" | "b") => (
    <>
      <TextEdit
        format="markdown"
        aria-label="Notes"
        value={id === "a" ? "A saved" : "B saved"}
        onCommit={id === "a" ? a : b}
        recordId={recordIds ? id : undefined}
      />
      <button type="button">Outside</button>
    </>
  );
  const screen = await render(ui("a"));
  const box = () => screen.getByRole("textbox", { name: "Notes" });
  const settled = () =>
    vi.waitFor(() =>
      expect(
        screen.container.querySelector(
          '[data-slot="text-edit-content"]:not([hidden]) .ProseMirror',
        ),
      ).not.toBeNull(),
    );
  const type = async (text: string) => {
    await box().click();
    await userEvent.keyboard(`${END}${text}`);
  };
  const leave = () => screen.getByRole("button", { name: "Outside" }).click();
  await settled();
  return {
    a,
    b,
    box,
    type,
    leave,
    unmount: () => screen.unmount(),
    next: async () => {
      await screen.rerender(ui("b"));
      await settled();
    },
  };
};

test.for([
  ["refused", () => Promise.resolve(false)],
  ["never answered", () => new Promise<boolean>(() => {})],
] as const)(
  "words one record's save %s never reach another record",
  async ([, answer]) => {
    // With no `recordId` the editor can't tell: the words, and what is typed on them, stay A's.
    const blind = await records(false);
    blind.a.mockImplementation(answer);
    await blind.type(" typed");
    await blind.leave();
    await vi.waitFor(() => expect(blind.a).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    await blind.next();
    await blind.type(" more");
    await blind.leave();
    await blind.unmount();
    expect(blind.b).not.toHaveBeenCalled();
    expect(blind.a).toHaveBeenLastCalledWith("A saved typed more");

    // With it, the next record starts clean at once, whatever A's save does.
    const told = await records(true);
    told.a.mockImplementation(answer);
    await told.type(" typed");
    await told.leave();
    await vi.waitFor(() => expect(told.a).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    await told.next();
    expect(told.box().element().textContent).toBe("B saved");
    expect(told.b).not.toHaveBeenCalled();
    await told.type(" too");
    await told.leave();
    await told.unmount();
    expect(told.b.mock.calls).toEqual([["B saved too"]]);
    for (const [words] of told.a.mock.calls)
      expect(words).toBe("A saved typed");
  },
);

test("with recordId, words still being typed go to their own record; an id that arrives keeps the editor", async () => {
  const told = await records(true);
  told.a.mockResolvedValue(true);
  await told.type(" typed");
  await told.next();
  expect(told.a.mock.calls).toEqual([["A saved typed"]]);
  expect(told.box().element().textContent).toBe("B saved");
  await told.unmount();
  expect(told.b).not.toHaveBeenCalled();

  // A draft's refused words stay the draft's, though the record opened next has an id.
  const draft = vi.fn(() => Promise.resolve(false));
  const record = vi.fn();
  const next = (id?: string) => (
    <TextEdit
      format="markdown"
      aria-label="Next"
      value={id ? "Saved" : ""}
      recordId={id}
      onCommit={id ? record : draft}
    />
  );
  const page = await render(next());
  await vi.waitFor(() =>
    expect(page.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await page.getByRole("textbox", { name: "Next" }).click();
  await userEvent.keyboard("Draft");
  (document.activeElement as HTMLElement).blur();
  await vi.waitFor(() => expect(draft).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await page.rerender(next("r1"));
  await page.unmount();
  expect(record).not.toHaveBeenCalled();
  expect(draft).toHaveBeenCalledTimes(2);

  // A new record gets its id from its first save, mid-sentence.
  const ui = (recordId?: string) => (
    <TextEdit format="markdown" aria-label="Draft" recordId={recordId} />
  );
  const screen = await render(ui());
  const box = screen.getByRole("textbox", { name: "Draft" });
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await box.click();
  await userEvent.keyboard("One");
  await screen.rerender(ui("new"));
  await userEvent.keyboard(" two");
  expect(box.element().textContent).toBe("One two");
});

test("slash menu: Enter picks a block and Escape closes it, without submitting or reverting", async () => {
  const onSubmit = vi.fn();
  const onRevert = vi.fn();
  const onCommit = vi.fn();
  const screen = await markdownEditor({ onSubmit, onRevert, onCommit });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard("/bullet");
  await vi.waitFor(() => expect(slashMenu()).not.toBeNull());
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(box.element().querySelector("ul")).not.toBeNull(),
  );
  await userEvent.keyboard("Item /");
  await vi.waitFor(() => expect(slashMenu()).not.toBeNull());
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(slashMenu()).toBeNull());
  expect(onRevert).not.toHaveBeenCalled();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(box.element().querySelector("li")?.textContent).toBe("Item /");
});

test("undo and redo", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("abc");
  await userEvent.keyboard(`{${MOD}>}z{/${MOD}}`);
  await vi.waitFor(() => expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(""));
  await userEvent.keyboard(`{${MOD}>}{Shift>}z{/Shift}{/${MOD}}`);
  await vi.waitFor(() =>
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("abc"),
  );
});

test("pasted markdown becomes rich text", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  const data = new DataTransfer();
  data.setData("text/plain", "- one\n- two");
  box.element().dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() =>
    expect(box.element().querySelectorAll("li").length).toBe(2),
  );
  expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("- one\n- two");
});

test("bubble menu: a selection gets a link from the link input", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Read the spec",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("p")!);
  selectTail(box.element().querySelector("p")!, 4);
  await vi.waitFor(
    () =>
      expect(
        document.querySelector('[data-slot="text-edit-bubble-menu"]'),
      ).not.toBeNull(),
    { timeout: 3000 },
  );
  await userEvent.click(
    document.querySelector<HTMLElement>('[aria-label="Link"]')!,
  );
  await focusedField("Link URL");
  await userEvent.keyboard("example.com/spec{Enter}");
  await vi.waitFor(() =>
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(
      "Read the [spec](https://example.com/spec)",
    ),
  );
});

test("Markdown: blank lines typed with Enter collapse — no &nbsp;, and the output reloads to itself", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("a{Enter}{Enter}{Enter}b{Enter}{Enter}");
  await vi.waitFor(() =>
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("a\n\nb"),
  );
  const reload = vi.fn();
  const again = await render(
    <TextEdit
      format="markdown"
      defaultValue={"a\n\nb"}
      onValueChange={reload}
      aria-label="Again"
    />,
  );
  const box = again.getByRole("textbox", { name: "Again" });
  await userEvent.click(box.element().querySelectorAll("p")[1]!);
  await userEvent.keyboard(`${END}x{Backspace}`);
  await vi.waitFor(() => expect(reload.mock.calls.at(-1)?.[0]).toBe("a\n\nb"));
});

test("Markdown: blank lines inside a code block are kept", async () => {
  const onValueChange = vi.fn();
  const md = "```\none\n\n\ntwo\n```";
  const screen = await markdownEditor({ defaultValue: md, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const code = box.element().querySelectorAll("code");
  await userEvent.click(code[code.length - 1]!);
  await userEvent.keyboard(`${END}x{Backspace}`);
  await vi.waitFor(() => expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(md));
});

// ---- Notion-grade coverage: every element round-trips, menus float, nothing overflows --------

const lastValue = (fn: ReturnType<typeof vi.fn>) =>
  fn.mock.calls.at(-1)?.[0] as string | undefined;

const moreMarkdownFixtures: [string, string][] = [
  ["a heading 4", "#### Four\n\nBody"],
  ["a nested checklist", "- [ ] Open\n  - [x] Sub done\n- [x] Done"],
  [
    "a GFM table",
    "| Name | Role |\n| ---- | ---- |\n| Ada  | Eng  |\n| Bo   | PM   |",
  ],
  [
    "an image with alt text",
    "Intro\n\n![A chart](https://example.com/chart.png)\n\nAfter",
  ],
  [
    "a resized image",
    "Intro\n\n![A chart|320](https://example.com/chart.png)\n\nAfter",
  ],
  ["a code block with a language", "```python\nprint(1)\n```"],
  [
    "a link and marks together",
    "**Bold [link](https://example.com)** and ~~gone~~",
  ],
  [
    "mentions of a person and a page",
    "Ask [@Asha Rao](mention://user/u1) about [@Q3 plan](mention://page/p1) today",
  ],
  [
    "mentions of a file and a task",
    "See [@spec.pdf](mention://file/f1) and [@Wire the panel](mention://task/t1) now",
  ],
  [
    "a mention whose label holds brackets",
    "Read [@Plan \\[draft\\] v2](mention://page/p2) first",
  ],
  [
    "a restricted mention",
    "Linked [@Restricted item](mention://page/restricted:p9) here",
  ],
  ["a note callout", "> [!NOTE]\n> Check the load first."],
  ["a tip callout", "> [!TIP]\n> Use a 25 A breaker"],
  ["a warning callout", "> [!WARNING]\n> Isolate the supply.\n>\n> Then test."],
  [
    "a toggle holding a nested list",
    "<details><summary>Wiring</summary>\n\n- red\n- black\n  - earth\n\n</details>",
  ],
  ["an uploaded image", "Intro\n\n![](/api/files/f1)\n\nAfter"],
  ["a file link", "Attached [report.pdf](/api/files/f2/download)"],
];

test.each(moreMarkdownFixtures)(
  "Markdown: %s round-trips unchanged after an edit",
  async (_name, md) => {
    const onValueChange = vi.fn();
    const screen = await render(
      <TextEdit
        format="markdown"
        defaultValue={md}
        onValueChange={onValueChange}
        aria-label="Doc"
      />,
    );
    const box = screen.getByRole("textbox", { name: "Doc" });
    await expect.element(box).toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
    // Put the caret at the end of the last text block directly: a click can land on an image
    // (selecting it) or a table cell's padding, and Cmd+ArrowDown does not leave a table cell.
    const blocks = box.element().querySelectorAll("p, h4, li p, td p, code");
    const last = blocks[blocks.length - 1]!;
    // Click the text block itself: the box's centre can be an image, which a click selects.
    await userEvent.click(last);
    const range = document.createRange();
    range.selectNodeContents(last);
    range.collapse(false);
    window.getSelection()!.removeAllRanges();
    window.getSelection()!.addRange(range);
    await userEvent.keyboard("x{Backspace}");
    await vi.waitFor(() => expect(lastValue(onValueChange)).toBe(md));
  },
);

test("slash menu offers every block, and Table inserts a GFM table", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/");
  await vi.waitFor(() => expect(slashMenu()).not.toBeNull());
  const labels = [
    ...slashMenu()!.querySelectorAll('[data-slot="suggestion-menu-option"]'),
  ].map((item) => item.textContent);
  for (const label of [
    "Text",
    "Heading 1",
    "Heading 4",
    "Checklist",
    "Code block",
    "Table",
    "Image",
    "Divider",
    "Link",
  ])
    expect(labels.some((text) => text?.startsWith(label))).toBe(true);
  await userEvent.keyboard("table{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain("| --- | --- | --- |"),
  );
});

test("slash menu is the shared SuggestionMenu: arrows move the textbox's aria-activedescendant", async () => {
  const screen = await markdownEditor();
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard("/");
  await vi.waitFor(() =>
    expect(slashMenu()?.getAttribute("role")).toBe("listbox"),
  );
  const active = () =>
    slashMenu()!.querySelector<HTMLElement>(
      '[role="option"][data-highlighted]',
    )!;
  await vi.waitFor(() => {
    expect(box.element().getAttribute("aria-controls")).toBe(slashMenu()!.id);
    expect(box.element().getAttribute("aria-activedescendant")).toBe(
      active().id,
    );
  });
  const first = active().id;
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(active().id).not.toBe(first));
  await vi.waitFor(() =>
    expect(box.element().getAttribute("aria-activedescendant")).toBe(
      active().id,
    ),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(slashMenu()).toBeNull());
  expect(box.element().hasAttribute("aria-activedescendant")).toBe(false);
  expect(box.element().hasAttribute("aria-controls")).toBe(false);
});

test("slash menu Image, Video and Audio insert from a link", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/image{Enter}");
  await focusedField("Image URL");
  await userEvent.keyboard("example.com/cat.png{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("![](https://example.com/cat.png)"),
  );
  await userEvent.keyboard("{Enter}/video{Enter}");
  await focusedField("Video URL");
  await userEvent.keyboard("/files/clip.mp4{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      '<video src="/files/clip.mp4"></video>',
    ),
  );
});

test("video and audio blocks round-trip and render native players", async () => {
  const source =
    '<video src="/files/clip.mp4"></video>\n\n<audio src="/files/note.mp3"></audio>';
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange, defaultValue: source });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await vi.waitFor(() =>
    expect(document.querySelector(".tiptap video")).not.toBeNull(),
  );
  expect(document.querySelector(".tiptap audio")?.getAttribute("src")).toBe(
    "/files/note.mp3",
  );
});

test("markdown shortcuts: ⇧⌘X strike, ⌘E code, ⌘⇧7 numbered list, Tab nests", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard(`{${MOD}>}{Shift>}x{/Shift}{/${MOD}}gone`);
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe("~~gone~~"));
  await userEvent.keyboard(`{${MOD}>}{Shift>}x{/Shift}{/${MOD}} `);
  await userEvent.keyboard(`{${MOD}>}e{/${MOD}}x{${MOD}>}e{/${MOD}}`);
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe("~~gone~~ `x`"));
  await userEvent.keyboard(
    `{Enter}{${MOD}>}{Shift>}7{/Shift}{/${MOD}}one{Enter}two`,
  );
  await userEvent.keyboard("{Tab}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("~~gone~~ `x`\n\n1. one\n   1. two"),
  );
});

test("input rules: ####, [ ], ``` with a language and ---", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("#### Four{Enter}[[ ] task{Enter}{Enter}");
  await userEvent.keyboard("```ts ");
  await userEvent.keyboard("const a = 1");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "#### Four\n\n- [ ] task\n\n```ts\nconst a = 1\n```",
    ),
  );
});

test("the code block's language picker writes the fence's info string", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "```\nx = 1\n```",
    onValueChange,
  });
  await userEvent.click(
    screen.getByRole("button", { name: "Code language: Plain text" }),
  );
  await userEvent.click(screen.getByRole("option", { name: "Python" }));
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("```python\nx = 1\n```"),
  );
});

/** The bar's More, on screen now (a hidden bubble keeps its buttons in the DOM, invisible). */
const moreButton = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="text-edit-bubble-menu"] [aria-label^="More formatting"]',
    ),
  ].find((button) => button.getClientRects().length > 0);

async function selectAllOf(box: Element) {
  await userEvent.click(box.querySelector("p, li, h1, h2")!);
  await userEvent.keyboard(`{${MOD}>}a{/${MOD}}`);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-bubble-menu"]'),
    ).not.toBeNull(),
  );
}

test("bubble menu: Text style in More converts the block, Clear formatting drops the marks", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Some **bold** words",
    onValueChange,
  });
  await selectAllOf(screen.getByRole("textbox", { name: "Notes" }).element());
  await userEvent.click(moreButton()!);
  await userEvent.click(
    await vi.waitFor(() => page.getByRole("menuitem", { name: /Text style/ })),
  );
  await userEvent.click(page.getByRole("menuitemradio", { name: "Heading 2" }));
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("## Some **bold** words"),
  );
  await selectAllOf(screen.getByRole("textbox", { name: "Notes" }).element());
  await userEvent.click(moreButton()!);
  await userEvent.click(
    page.getByRole("menuitem", { name: "Clear formatting" }),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("## Some bold words"),
  );
});
test("pasting a URL over a selection links it; pasted HTML is sanitized", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Read the spec",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("p")!);
  selectTail(box.element().querySelector("p")!, 4);
  await new Promise((resolve) => setTimeout(resolve, 50));
  const url = new DataTransfer();
  url.setData("text/plain", "https://example.com/spec");
  box.element().dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: url,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "Read the [spec](https://example.com/spec)",
    ),
  );
  await userEvent.keyboard(`${END}{Enter}`);
  const html = new DataTransfer();
  html.setData(
    "text/html",
    '<p onclick="alert(1)">Safe <b>text</b><script>alert(2)</script></p>',
  );
  html.setData("text/plain", "Safe text");
  box.element().dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: html,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain("Safe **text**"),
  );
  expect(box.element().querySelector("script,[onclick]")).toBeNull();
});

test("blocks: a pasted table, image, code block and H1 land as text and links, and the host hears which", async () => {
  const onValueChange = vi.fn();
  const onBlockConverted = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Start",
    onValueChange,
    onBlockConverted,
    blocks: ["heading2", "heading3", "bulletList", "link", "bold"],
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(`${END}{Enter}`);
  const html = new DataTransfer();
  html.setData(
    "text/html",
    "<h1>Title</h1>" +
      "<table><tr><th>Name</th><th>Role</th></tr><tr><td><b>Ada</b></td><td>Eng</td></tr></table>" +
      '<img src="https://example.com/chart.png" alt="A chart">' +
      "<pre><code>one\ntwo</code></pre>",
  );
  html.setData("text/plain", "Title");
  box.element().dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: html,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      [
        "Start",
        "## Title",
        "Name · Role",
        "**Ada** · Eng",
        "[A chart](https://example.com/chart.png)",
        "one",
        "two",
      ].join("\n\n"),
    ),
  );
  expect(box.element().querySelector("table,img,pre,h1")).toBeNull();
  await vi.waitFor(() =>
    expect(onBlockConverted).toHaveBeenCalledWith(
      expect.arrayContaining(["heading1", "table", "image", "codeBlock"]),
    ),
  );
});

const TABLE = "| A   | B   |\n| --- | --- |\n| 1   | 2   |\n| 3   | 4   |";

const tableMenu = () =>
  document.querySelector<HTMLElement>("[data-text-edit-menu]");

/** Hover `cell`, then press (no travel) its row or column grip: the line's menu opens. */
async function openTableMenu(axis: "row" | "col" | "table", cell: Element) {
  await userEvent.unhover(cell);
  await userEvent.hover(cell);
  const grip = () =>
    document.querySelector<HTMLElement>(
      `[data-slot="text-edit-table-grip"][data-axis="${axis}"]`,
    );
  await vi.waitFor(() => expect(grip()).not.toBeNull());
  const box = grip()!.getBoundingClientRect();
  pointer("pointerdown", grip()!, box.left + 2, box.top + 2);
  pointer("pointerup", window, box.left + 2, box.top + 2);
  await vi.waitFor(() => expect(tableMenu()).not.toBeNull());
}

async function chooseTableItem(label: string) {
  const item = [
    ...tableMenu()!.querySelectorAll<HTMLElement>('[role^="menuitem"]'),
  ].find((element) => element.textContent === label);
  expect(item, label).toBeDefined();
  await userEvent.click(item!);
  await vi.waitFor(() => expect(tableMenu()).toBeNull());
}

test("table grips open row and column menus: move, duplicate and delete", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ defaultValue: TABLE, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const td = (index: number) => box.querySelectorAll("td")[index]!;
  await openTableMenu("col", td(0));
  await chooseTableItem("Move right");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "| B   | A   |\n| --- | --- |\n| 2   | 1   |\n| 4   | 3   |",
    ),
  );
  await openTableMenu("row", td(0));
  await chooseTableItem("Move down");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "| B   | A   |\n| --- | --- |\n| 4   | 3   |\n| 2   | 1   |",
    ),
  );
  await openTableMenu("row", td(0));
  await chooseTableItem("Duplicate");
  await vi.waitFor(() => expect(box.querySelectorAll("tr").length).toBe(4));
  await openTableMenu("row", td(0));
  await chooseTableItem("Delete row");
  await vi.waitFor(() => expect(box.querySelectorAll("tr").length).toBe(3));
  await openTableMenu("col", td(0));
  await chooseTableItem("Delete column");
  await vi.waitFor(() =>
    expect(box.querySelectorAll("tr")[0]!.children.length).toBe(1),
  );
  expect(lastValue(onValueChange)).toMatch(/^\| [AB] +\|\n\| --- \|/);
});

test("the corner grip deletes the table; the + bars add a row and a column", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ defaultValue: TABLE, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const add = (axis: "row" | "col") =>
    document.querySelector<HTMLElement>(
      `[data-slot="text-edit-table-add"][data-axis="${axis}"]`,
    );
  await userEvent.hover(box.querySelectorAll("td")[0]!);
  await vi.waitFor(() => expect(add("row")).not.toBeNull());
  await userEvent.click(add("row")!);
  await vi.waitFor(() => expect(box.querySelectorAll("tr").length).toBe(4));
  await userEvent.unhover(box);
  await userEvent.hover(box.querySelectorAll("td")[0]!);
  await vi.waitFor(() => expect(add("col")).not.toBeNull());
  await userEvent.click(add("col")!);
  await vi.waitFor(() =>
    expect(box.querySelectorAll("tr")[3]!.children.length).toBe(3),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)?.split("\n")).toHaveLength(5),
  );
  // No block handle over a table: the corner grip stands in its place.
  expect(
    document.querySelector('[data-slot="text-edit-block-handle"]'),
  ).toBeNull();
  await openTableMenu("table", box.querySelectorAll("td")[0]!);
  await chooseTableItem("Delete table");
  await vi.waitFor(() => expect(box.querySelector("table")).toBeNull());
});

test("a document ending in a table: clicking below it, or ↓ from its last row, gives a paragraph to type in", async () => {
  const screen = await markdownEditor({ defaultValue: TABLE });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  expect(box.lastElementChild!.matches(".tableWrapper")).toBe(true);
  const table = box.querySelector(".tableWrapper")!.getBoundingClientRect();
  box.dispatchEvent(
    new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
      clientX: table.left + 10,
      clientY: table.bottom + 8,
      button: 0,
    }),
  );
  await vi.waitFor(() => expect(box.lastElementChild!.tagName).toBe("P"));
  // Type only once the caret sits in that paragraph (the click's selection lands a frame later).
  await vi.waitFor(() => {
    expect(document.activeElement).toBe(box);
    expect(
      box.lastElementChild!.contains(
        document.getSelection()?.anchorNode ?? null,
      ),
    ).toBe(true);
  });
  await userEvent.keyboard("after");
  await vi.waitFor(() =>
    expect(box.lastElementChild!.textContent).toBe("after"),
  );
});

test("↓ from the last row of a last table adds a paragraph", async () => {
  const screen = await markdownEditor({ defaultValue: TABLE });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelectorAll("td")[3]!);
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(box.lastElementChild!.tagName).toBe("P"));
});

test("a document ending in an audio block: clicking below it gives a paragraph to type in", async () => {
  const audio = await markdownEditor({
    defaultValue: 'x\n\n<audio src="https://example.com/a.mp3"></audio>',
  });
  const audioBox = audio.getByRole("textbox", { name: "Notes" }).element();
  expect(
    audioBox.lastElementChild!.querySelector("audio, [data-type=audio]"),
  ).not.toBeNull();
  const media = audioBox.lastElementChild!.getBoundingClientRect();
  audioBox.dispatchEvent(
    new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
      clientX: media.left + 10,
      clientY: media.bottom + 8,
      button: 0,
    }),
  );
  await vi.waitFor(() => expect(audioBox.lastElementChild!.tagName).toBe("P"));
});

test("Tab and Shift+Tab move between table cells", async () => {
  const screen = await markdownEditor({ defaultValue: TABLE });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelectorAll("td")[0]!);
  // Tab selects the next cell's text, so typing replaces it; Shift+Tab goes back.
  await userEvent.keyboard("{Tab}x");
  await vi.waitFor(() =>
    expect(box.querySelectorAll("td")[1]!.textContent).toBe("x"),
  );
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}y");
  await vi.waitFor(() =>
    expect(box.querySelectorAll("td")[0]!.textContent).toBe("y"),
  );
});

function pointer(type: string, target: EventTarget, x: number, y: number) {
  target.dispatchEvent(
    new PointerEvent(type, {
      clientX: x,
      clientY: y,
      button: 0,
      bubbles: true,
      cancelable: true,
      pointerId: 1,
    }),
  );
}

async function drag(handle: HTMLElement, x: number, y: number) {
  const box = handle.getBoundingClientRect();
  pointer("pointerdown", handle, box.left + 4, box.top + 4);
  pointer("pointermove", window, box.left + 20, box.top + 20);
  pointer("pointermove", window, x, y);
  pointer("pointerup", window, x, y);
}

test("dragging a column grip reorders the columns", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ defaultValue: TABLE, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const first = box.querySelectorAll("td")[0]!;
  await userEvent.hover(first);
  const grip = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="text-edit-table-grip"][data-axis="col"]',
    );
  await vi.waitFor(() => expect(grip()).not.toBeNull());
  const last = box.querySelectorAll("th")[1]!.getBoundingClientRect();
  await drag(grip()!, last.right - 2, last.top + 4);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "| B   | A   |\n| --- | --- |\n| 2   | 1   |\n| 4   | 3   |",
    ),
  );
});

test("dragging a row grip reorders the body rows", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ defaultValue: TABLE, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.hover(box.querySelectorAll("td")[0]!);
  const grip = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="text-edit-table-grip"][data-axis="row"]',
    );
  await vi.waitFor(() => expect(grip()).not.toBeNull());
  const lastRow = box.querySelectorAll("tr")[2]!.getBoundingClientRect();
  await drag(grip()!, lastRow.left + 4, lastRow.bottom - 2);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "| A   | B   |\n| --- | --- |\n| 3   | 4   |\n| 1   | 2   |",
    ),
  );
});

test("the block handle drags a block to a new place, and ⌘⇧↑ moves it back", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "One\n\nTwo\n\nThree",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const paragraphs = box.querySelectorAll("p");
  await userEvent.hover(paragraphs[0]!);
  const handle = () =>
    document.querySelector<HTMLElement>('[data-slot="text-edit-block-handle"]');
  await vi.waitFor(() => expect(handle()).not.toBeNull());
  const end = paragraphs[2]!.getBoundingClientRect();
  await drag(handle()!, end.left + 4, end.bottom - 1);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("Two\n\nThree\n\nOne"),
  );
  await userEvent.keyboard(`{${MOD}>}{Shift>}{ArrowUp}{/Shift}{/${MOD}}`);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("Two\n\nOne\n\nThree"),
  );
});

test("the block handle moves a list item among its siblings", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "- a\n- b\n- c",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const items = box.querySelectorAll("li");
  await userEvent.hover(items[2]!.querySelector("p")!);
  const handle = () =>
    document.querySelector<HTMLElement>('[data-slot="text-edit-block-handle"]');
  await vi.waitFor(() => expect(handle()).not.toBeNull());
  const top = items[0]!.getBoundingClientRect();
  await drag(handle()!, top.left + 4, top.top + 1);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("- c\n- a\n- b"),
  );
});

// ---- Library: mentions, uploads, outline, comment highlights, ⌘K -----------------------------

const mentionMenu = () =>
  document.querySelector(
    '[data-slot="suggestion-menu"][data-menu="text-edit-mention"]',
  );

/** Put the caret at `offset` in the first text node under `block`, through the DOM. */
function caretAt(block: Element, offset: number) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const text = walker.nextNode() as Text;
  const range = document.createRange();
  range.setStart(text, offset);
  range.collapse(true);
  const selection = window.getSelection()!;
  selection.removeAllRanges();
  selection.addRange(range);
  document.dispatchEvent(new Event("selectionchange"));
}

/** Select `text` inside `block` through the DOM. */
function selectText(block: Element, text: string) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const at = node.data.indexOf(text);
    if (at === -1) continue;
    const range = document.createRange();
    range.setStart(node, at);
    range.setEnd(node, at + text.length);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event("selectionchange"));
    return;
  }
  throw new Error(`"${text}" not found`);
}

function pasteFiles(target: Element, files: File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  target.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    }),
  );
}

const png = () =>
  new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "shot.png", {
    type: "image/png",
  });

test("mentions: the menu asks at once, then once after the debounce; Enter inserts a chip, Backspace removes it whole, Escape closes", async () => {
  const search = vi.fn(async (_query: string): Promise<MentionOption[]> => [
    { kind: "user", id: "u1", label: "Asha Rao" },
    { kind: "page", id: "p1", label: "Assembly notes" },
    { kind: "task", id: "t1", label: "Not offered" },
  ]);
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: { kinds: mentionKinds("user", "page"), search },
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@as");
  await vi.waitFor(() =>
    expect(search).toHaveBeenLastCalledWith("as", {
      signal: expect.any(AbortSignal),
    }),
  );
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Asha Rao"),
  );
  // The opening query goes out at once; the keystrokes after it collapse into one search.
  expect(
    search.mock.calls.map(([query]) => query).filter((query) => query !== ""),
  ).toEqual(["as"]);
  // Grouped People · Pages; a kind the prop does not enable is never offered.
  const groups = [...mentionMenu()!.querySelectorAll('[role="group"]')];
  expect(groups.map((group) => group.firstElementChild?.textContent)).toEqual([
    "People",
    "Pages",
  ]);
  expect(mentionMenu()!.textContent).not.toContain("Not offered");

  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("[@Asha Rao](mention://user/u1)"),
  );
  expect(mentionMenu()).toBeNull();
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  // The chip: the person's avatar (initials on their colour), then their name.
  const chip = box.querySelector('[data-slot="inline-chip"]')!;
  expect(chip.querySelector('[data-slot="inline-chip-avatar"]')).not.toBeNull();
  expect(chip.textContent).toMatch(/Asha Rao$/);

  // The trailing space, then the whole chip.
  await userEvent.keyboard("{Backspace}{Backspace}");
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe(""));

  await userEvent.keyboard("@");
  await vi.waitFor(() => expect(mentionMenu()).not.toBeNull());
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(mentionMenu()).toBeNull());
});

test("mentions: editors with one `cacheKey` share answers; a focus prefetches the bare `@`, so the menu opens on rows", async () => {
  clearMentionCache();
  const search = vi.fn(async (query: string): Promise<MentionOption[]> =>
    query === ""
      ? [
          { kind: "user", id: "u1", label: "Asha Rao" },
          { kind: "page", id: "p1", label: "Assembly notes" },
        ]
      : [{ kind: "page", id: "p1", label: "Assembly notes" }],
  );
  const mentions = () => ({
    kinds: mentionKinds("user", "page"),
    search,
    cacheKey: "shared",
  });
  const screen = await render(
    <>
      <TextEdit format="markdown" aria-label="One" mentions={mentions()} />
      <TextEdit format="markdown" aria-label="Two" mentions={mentions()} />
    </>,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelectorAll(".ProseMirror")).toHaveLength(2),
  );
  await screen.getByRole("textbox", { name: "One" }).click();
  // The focus asked for the bare `@` before any `@` was typed.
  await vi.waitFor(() =>
    expect(search).toHaveBeenCalledWith("", expect.anything()),
  );
  await userEvent.keyboard("@");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Asha Rao"),
  );
  // Typing filters the rows on show at once, before the answer for "ass" comes.
  await userEvent.keyboard("ass");
  await vi.waitFor(() => {
    expect(mentionMenu()?.textContent).toContain("Assembly notes");
    expect(mentionMenu()?.textContent).not.toContain("Asha Rao");
  });
  await vi.waitFor(() =>
    expect(search).toHaveBeenCalledWith("ass", expect.anything()),
  );
  await userEvent.keyboard("{Escape}");
  // Another editor with the same key: no new request for the bare `@` (or for "ass").
  await screen.getByRole("textbox", { name: "Two" }).click();
  await userEvent.keyboard("@");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Asha Rao"),
  );
  expect(search.mock.calls.filter(([query]) => query === "")).toHaveLength(1);
  await userEvent.keyboard("ass");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Assembly notes"),
  );
  expect(search.mock.calls.filter(([query]) => query === "ass")).toHaveLength(
    1,
  );
});

test("mentions: `prefetchMentions` asks once while an answer is fresh or on its way", async () => {
  clearMentionCache();
  const search = vi.fn(async (): Promise<MentionOption[]> => []);
  const mentions = {
    kinds: mentionKinds("user"),
    search,
    cacheKey: "prefetch",
  };
  prefetchMentions(mentions);
  prefetchMentions(mentions);
  await vi.waitFor(() => expect(search).toHaveBeenCalledTimes(1));
  prefetchMentions(mentions);
  expect(search).toHaveBeenCalledTimes(1);
});

test("mentions: a search stopped by `clearMentionCache` is never delivered or kept", async () => {
  clearMentionCache();
  const mentions = {
    kinds: mentionKinds("user"),
    cacheKey: "cleared",
    search: () =>
      new Promise<MentionOption[]>((resolve) =>
        setTimeout(
          () => resolve([{ kind: "user", id: "u1", label: "Asha Rao" }]),
          30,
        ),
      ),
  };
  const waiting = mentionAnswers.ask(
    mentions,
    "",
    undefined,
    new AbortController().signal,
  );
  clearMentionCache();
  await expect(waiting).rejects.toThrow();
  expect(mentionAnswers.peek(mentions, "")).toBeNull();
  expect(mentionAnswers.covered(mentions, "")).toBe(false);
});

test("mentions: `@task ` and Tab narrow the menu to one kind, shown as a chip; its × or Shift+Tab widen it again", async () => {
  clearMentionCache();
  const search = vi.fn(
    async (
      _query: string,
      { only }: { signal: AbortSignal; only?: string },
    ): Promise<MentionOption[]> =>
      only === "task"
        ? Array.from({ length: 8 }, (_, at) => ({
            kind: "task",
            id: `t${at}`,
            label: `Task ${at}`,
          }))
        : [
            { kind: "user", id: "u1", label: "Asha Rao" },
            { kind: "task", id: "t0", label: "Task 0" },
          ],
  );
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: { kinds: mentionKinds("user", "page", "task"), search },
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@task ");
  await vi.waitFor(() =>
    expect(search).toHaveBeenLastCalledWith("", {
      signal: expect.any(AbortSignal),
      only: "task",
    }),
  );
  // One kind: up to twenty of it, under a chip that names it.
  await vi.waitFor(() =>
    expect(
      mentionMenu()?.querySelectorAll('[data-slot="suggestion-menu-option"]'),
    ).toHaveLength(8),
  );
  const filter = () =>
    mentionMenu()?.querySelector('[data-slot="text-edit-mention-filter"]');
  expect(filter()?.textContent).toContain("Tasks");
  // Tab past the last kind is every kind again: the query loses its kind word.
  await userEvent.keyboard("{Tab}");
  await vi.waitFor(() => expect(filter()).toBeNull());
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe("@"));
  // Tab steps to the first kind (People), Shift+Tab back to every kind.
  await userEvent.keyboard("{Tab}");
  await vi.waitFor(() => expect(filter()?.textContent).toContain("People"));
  expect(lastValue(onValueChange)).toMatch(/^@person/);
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  await vi.waitFor(() => expect(filter()).toBeNull());
  // Its × takes a filter off.
  await userEvent.keyboard("{Tab}");
  await vi.waitFor(() => expect(filter()?.textContent).toContain("People"));
  (filter()!.querySelector("button") as HTMLButtonElement).click();
  await vi.waitFor(() => expect(filter()).toBeNull());
  expect(mentionMenu()).not.toBeNull();
});

test("mentions: `submenus` open from the bare @, Escape goes back one level at a time, and typing is one flat list", async () => {
  // Room for a list beside the list (the test page is a phone's width).
  await page.viewport(1024, 768);
  onTestFinished(() => page.viewport(414, 896));
  clearMentionCache();
  const search = vi.fn(async (query: string): Promise<MentionOption[]> =>
    [
      { kind: "agent", id: "a0", label: "Scout", group: "Recent" },
      { kind: "user", id: "u1", label: "Asha Rao" },
      { kind: "user", id: "u2", label: "Priya Nair" },
      { kind: "agent", id: "a1", label: "Quote check" },
    ].filter((option) =>
      option.label.toLowerCase().includes(query.toLowerCase()),
    ),
  );
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "agent", "task"),
      search,
      submenus: [
        { label: "Agents", kinds: ["agent"] },
        { label: "People", kinds: ["user"] },
        { label: "Tasks", kinds: ["task"] },
      ],
    },
    onValueChange,
  });
  const surface = screen.getByRole("textbox", { name: "Notes" });
  await surface.click();
  await userEvent.keyboard("@");
  const words = (slot: string) =>
    [...document.querySelectorAll(`[data-slot="${slot}"]`)].flatMap((list) =>
      [
        ...list.querySelectorAll(
          ':scope > * [data-slot="suggestion-menu-label"], :scope > [data-slot="suggestion-menu-option"] [data-slot="suggestion-menu-label"]',
        ),
      ].map((each) => each.textContent),
    );
  // Recent stays in the list, then a row per submenu; an empty one (Tasks) is not offered.
  await vi.waitFor(() =>
    expect(words("suggestion-menu")).toEqual(["Scout", "Agents", "People"]),
  );
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
  await vi.waitFor(() =>
    expect(words("suggestion-menu-sub")).toEqual(["Asha Rao", "Priya Nair"]),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="suggestion-menu-sub"]'),
    ).toBeNull(),
  );
  expect(mentionMenu()).not.toBeNull();
  await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      "[@Priya Nair](mention://user/u2)",
    ),
  );
  await userEvent.keyboard(" @a");
  await vi.waitFor(() =>
    expect(words("suggestion-menu")).toEqual(["Asha Rao", "Priya Nair"]),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(mentionMenu()).toBeNull());
});

test("mentions: a fresh answer with another recent leaves the open submenu on the same option", async () => {
  await page.viewport(1024, 768);
  onTestFinished(() => page.viewport(414, 896));
  clearMentionCache();
  const recent = { kind: "agent", id: "a0", label: "Scout", group: "Recent" };
  const people = [
    { kind: "user", id: "u1", label: "Asha Rao" },
    { kind: "user", id: "u2", label: "Priya Nair" },
  ];
  let answer = (_: MentionOption[]) => {};
  const mentions = {
    kinds: mentionKinds("user", "agent"),
    search: () =>
      new Promise<MentionOption[]>((resolve) => {
        answer = resolve;
      }),
    submenus: [{ label: "People", kinds: ["user" as const] }],
  };
  const screen = await markdownEditor({ mentions });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@");
  await vi.waitFor(() => answer([recent, ...people]));
  await vi.waitFor(() => expect(mentionMenu()?.textContent).toContain("Scout"));
  // Later, an `@` shows the answer it kept and asks again.
  const clock = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 3_600_000);
  onTestFinished(() => clock.mockRestore());
  await userEvent.keyboard("{Escape}{Backspace}@");
  await vi.waitFor(() => expect(mentionMenu()?.textContent).toContain("Scout"));
  await userEvent.keyboard("{ArrowDown}{ArrowRight}{ArrowDown}");
  const active = () =>
    document.querySelector(
      '[data-slot="suggestion-menu-sub"] [aria-selected="true"]',
    )?.textContent;
  await vi.waitFor(() => expect(active()).toContain("Priya Nair"));
  answer([
    { ...recent, id: "a9", label: "Quote check" },
    recent,
    { kind: "user", id: "u3", label: "Meera Iyer" },
    ...people,
  ]);
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Quote check"),
  );
  expect(active()).toContain("Priya Nair");
});

test("mentions: a failed search says so with Retry; Retry (or Enter) asks again", async () => {
  clearMentionCache();
  let fail = true;
  const search = vi.fn(async (): Promise<MentionOption[]> => {
    if (fail) throw new Error("offline");
    return [{ kind: "user", id: "u1", label: "Asha Rao" }];
  });
  const screen = await markdownEditor({
    mentions: { kinds: mentionKinds("user"), search },
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Couldn't search."),
  );
  const retry = mentionMenu()!.querySelector(
    '[data-slot="suggestion-menu-status-action"]',
  ) as HTMLButtonElement;
  expect(retry.textContent).toBe("Try again");
  fail = false;
  retry.click();
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Asha Rao"),
  );
});

test('mentions: `order: "answer"` keeps the source\'s group order as typing filters it', async () => {
  clearMentionCache();
  const search = vi.fn(async (): Promise<MentionOption[]> => [
    { kind: "page", id: "p0", label: "Roadmap", group: "Here" },
    { kind: "task", id: "t1", label: "Review rollout", group: "Recent" },
    { kind: "task", id: "t2", label: "Ring the client" },
    { kind: "user", id: "u1", label: "Ravi" },
  ]);
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "page", "task"),
      search,
      order: "answer",
    },
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@");
  const headings = () =>
    [...mentionMenu()!.querySelectorAll('[role="group"]')].map(
      (group) => group.firstElementChild?.textContent,
    );
  await vi.waitFor(() =>
    expect(headings()).toEqual(["Here", "Recent", "Tasks", "People"]),
  );
});

test("uploads: a pasted image shows the uploading overlay, then its final src — committed after blur", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const onCommit = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Before",
    onImageUpload,
    onCommit,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(END);
  const file = png();
  pasteFiles(box.element(), [file]);
  await vi.waitFor(() =>
    expect(
      box
        .element()
        .querySelector('[data-slot="text-edit-upload"][data-uploading]'),
    ).not.toBeNull(),
  );
  expect(onImageUpload).toHaveBeenCalledWith(file, {
    signal: expect.any(AbortSignal),
    onProgress: expect.any(Function),
  });

  // Focus leaves before the upload lands: nothing changed yet, so nothing is committed.
  await screen.getByRole("button", { name: "Outside" }).click();
  expect(onCommit).not.toHaveBeenCalled();

  land({ src: "/api/files/f1" });
  await vi.waitFor(() =>
    expect(onCommit).toHaveBeenLastCalledWith("Before\n\n![](/api/files/f1)"),
  );
  expect(box.element().querySelector("[data-uploading]")).toBeNull();
  expect(box.element().querySelector("img")?.getAttribute("src")).toBe(
    "/api/files/f1",
  );
});

test("uploads: a rejected upload stays as a failed placeholder with Retry and Remove", async () => {
  const error = new Error("Too large");
  const onImageUpload = vi.fn().mockRejectedValue(error);
  const onUploadError = vi.fn();
  const onFailedUploadsChange = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Text",
    onImageUpload,
    onUploadError,
    onFailedUploadsChange,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  const file = png();
  pasteFiles(box.element(), [file]);
  await vi.waitFor(() =>
    expect(onUploadError).toHaveBeenCalledWith(file, error),
  );
  // It says so where it was, never vanishing: Retry uploads it again, Remove lets it go.
  const failed = screen.getByRole("group", {
    name: `Couldn't upload ${file.name}`,
  });
  await expect.element(failed).toBeVisible();
  expect(box.element().querySelector("[data-uploading]")).toBeNull();
  expect(onFailedUploadsChange).toHaveBeenLastCalledWith(1);
  await screen.getByRole("button", { name: `Try again: ${file.name}` }).click();
  await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(2));
  await vi.waitFor(() => expect(onUploadError).toHaveBeenCalledTimes(2));
  await screen.getByRole("button", { name: `Remove ${file.name}` }).click();
  await vi.waitFor(() =>
    expect(
      box.element().querySelector("[data-slot=text-edit-upload]"),
    ).toBeNull(),
  );
  expect(onFailedUploadsChange).toHaveBeenLastCalledWith(0);
  expect(onValueChange).not.toHaveBeenCalled();
});

test("outline: headings are emitted with stable ids, and scrollToHeading scrolls to a repeat", async () => {
  const onOutlineChange = vi.fn();
  const handleRef = React.createRef<TextEditHandle>();
  await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      value={"## Setup\n\ntext\n\n## Setup"}
      onOutlineChange={onOutlineChange}
      handleRef={handleRef}
    />,
  );
  await vi.waitFor(() =>
    expect(onOutlineChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "setup", level: 2, text: "Setup" }),
      expect.objectContaining({ id: "setup-1", level: 2, text: "Setup" }),
    ]),
  );
  await vi.waitFor(() =>
    expect(document.querySelector(".ProseMirror #setup-1")).not.toBeNull(),
  );
  const scrollIntoView = vi.fn();
  document.getElementById("setup-1")!.scrollIntoView = scrollIntoView;
  handleRef.current!.scrollToHeading("setup-1");
  expect(scrollIntoView).toHaveBeenCalled();
});

test("annotations: a highlight stays on its words as text is typed before it, and the layout reports the moved anchor", async () => {
  const anchor = anchorFromRange("Use a 25 A breaker", 6, 10);
  const onAnnotationsLayout = vi.fn();
  const annotations = [{ id: "c1", anchor }];
  const screen = await markdownEditor({
    defaultValue: "Use a 25 A breaker",
    annotations,
    onAnnotationsLayout,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(box.querySelector('[data-annotation="c1"]')?.textContent).toBe(
      "25 A",
    ),
  );
  await vi.waitFor(() =>
    expect(onAnnotationsLayout).toHaveBeenCalledWith([
      { id: "c1", top: expect.any(Number), anchor },
    ]),
  );
  await userEvent.click(box.querySelector("p")!);
  caretAt(box.querySelector("p")!, 0);
  await userEvent.keyboard("Note: ");
  await vi.waitFor(() =>
    expect(box.querySelector('[data-annotation="c1"]')?.textContent).toBe(
      "25 A",
    ),
  );
  await vi.waitFor(() =>
    expect(onAnnotationsLayout).toHaveBeenLastCalledWith([
      {
        id: "c1",
        top: expect.any(Number),
        anchor: expect.objectContaining({ start: 12, end: 16, quote: "25 A" }),
      },
    ]),
  );
  // Nothing about the highlight reaches the document.
  expect(box.textContent).toBe("Note: Use a 25 A breaker");
  // Its words deleted, the highlight goes; an undo brings both back.
  caretAt(box.querySelector("p")!, 6);
  await userEvent.keyboard("{Shift>}{End}{/Shift}{Backspace}");
  await vi.waitFor(() =>
    expect(box.querySelector('[data-annotation="c1"]')).toBeNull(),
  );
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}");
  await vi.waitFor(() =>
    expect(box.querySelector('[data-annotation="c1"]')?.textContent).toBe(
      "25 A",
    ),
  );
});

test("annotations: read-only still draws highlights, and an orphan reports a null top", async () => {
  const onAnnotationsLayout = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      readOnly
      defaultValue="Use a 25 A breaker"
      annotations={[
        { id: "c1", anchor: anchorFromRange("Use a 25 A breaker", 6, 10) },
        { id: "gone", anchor: anchorFromRange("An old sentence", 3, 6) },
      ]}
      onAnnotationsLayout={onAnnotationsLayout}
    />,
  );
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('.ProseMirror [data-annotation="c1"]')
        ?.textContent,
    ).toBe("25 A"),
  );
  expect(
    screen.container
      .querySelector(".ProseMirror")
      ?.getAttribute("contenteditable"),
  ).toBe("false");
  await vi.waitFor(() =>
    expect(onAnnotationsLayout).toHaveBeenCalledWith([
      expect.objectContaining({ id: "c1", top: expect.any(Number) }),
      { id: "gone", top: null, anchor: null },
    ]),
  );
});

test("Comment: the selection bubble offers it and hands over the anchor; never inside a code block", async () => {
  const onCreateAnnotation = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Use a 25 A breaker\n\n```\ncode here\n```",
    onCreateAnnotation,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelector("p")!);
  selectText(box.querySelector("p")!, "25 A");
  const comment = () =>
    [
      ...document.querySelectorAll(
        '[data-slot="text-edit-bubble-menu"] button',
      ),
    ].find(
      (button) =>
        button.getAttribute("aria-label") === "Comment" &&
        // A hidden bubble menu stays in the DOM, invisible.
        !button.closest('[style*="visibility: hidden"]'),
    ) as HTMLElement | undefined;
  await vi.waitFor(() => expect(comment()).toBeDefined());
  comment()!.click();
  expect(onCreateAnnotation).toHaveBeenCalledWith(
    expect.objectContaining({ start: 6, end: 10, quote: "25 A" }),
  );

  selectText(box.querySelector("pre code")!, "code");
  // The bubble follows the selection after its own short update delay.
  await vi.waitFor(() => expect(comment()).toBeUndefined());
});

// Red only where React's compiler compiled the editor, as an app does: it kept the text of a render before.
test("the selection bubble: every button hands over the words selected now, not the ones before", async () => {
  const onCreateAnnotation = vi.fn();
  const asked = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "The lamps above the door",
    onCreateAnnotation,
    bubbleActions: ({ text }: { text: string }) => (
      <button type="button" onClick={() => asked(text)}>
        Ask
      </button>
    ),
  });
  const line = screen
    .getByRole("textbox", { name: "Notes" })
    .element()
    .querySelector("p")!;
  await userEvent.click(line);
  for (const words of ["lamps", "above the door"]) {
    selectText(line, words);
    await vi.waitFor(() => {
      const buttons = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-slot="text-edit-bubble-menu"] button',
        ),
      ];
      buttons.find((button) => button.textContent === "Ask")!.click();
      expect(asked).toHaveBeenLastCalledWith(words);
      buttons
        .find((button) => button.getAttribute("aria-label") === "Comment")!
        .click();
      expect(onCreateAnnotation).toHaveBeenLastCalledWith(
        expect.objectContaining({ quote: words }),
      );
    });
  }
});

test("⌘K inside the editor opens the link panel and never reaches a document-level listener", async () => {
  const screen = await markdownEditor({ defaultValue: "Text" });
  const documentKeydown = vi.fn();
  document.addEventListener("keydown", documentKeydown);
  onTestFinished(() =>
    document.removeEventListener("keydown", documentKeydown),
  );
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard(`{${MOD}>}k{/${MOD}}`);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-link"]'),
    ).not.toBeNull(),
  );
  expect(
    documentKeydown.mock.calls.some(
      ([event]) => (event as KeyboardEvent).key.toLowerCase() === "k",
    ),
  ).toBe(false);
});

// ---- Comment highlights: keyboard path and count pills ----------------------------------------

const DOC = "Use a 25 A breaker";
const at = (start: number, end: number) => anchorFromRange(DOC, start, end);

/** A read-only TextEdit over `DOC` with a button before it, once its highlights have drawn. */
async function viewWithHighlights(
  props: Partial<React.ComponentProps<typeof TextEdit>> = {},
) {
  const screen = await render(
    <>
      <button type="button">Before</button>
      <TextEdit
        format="markdown"
        aria-label="Doc"
        readOnly
        defaultValue={DOC}
        annotations={[{ id: "c1", anchor: at(6, 10), count: 2 }]}
        {...props}
      />
    </>,
  );
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector(".ProseMirror [data-annotation]"),
    ).not.toBeNull(),
  );
  // The options land in their own transaction, right after the highlights.
  await new Promise((resolve) => setTimeout(resolve, 50));
  return screen;
}

test("annotations, view mode: a highlight is a tab stop named for its comment; Enter and Space open it", async () => {
  const onAnnotationClick = vi.fn();
  const screen = await viewWithHighlights({ onAnnotationClick });
  const highlight = screen.getByRole("button", {
    name: "2 comments on “25 A”",
  });
  await expect.element(highlight).toHaveAttribute("tabindex", "0");
  await expect.element(highlight).toHaveAttribute("data-annotation", "c1");

  await screen.getByRole("button", { name: "Before" }).click();
  await userEvent.tab();
  expect(document.activeElement).toBe(highlight.element());
  await userEvent.keyboard("{Enter}");
  expect(onAnnotationClick).toHaveBeenLastCalledWith("c1");
  await userEvent.keyboard(" ");
  expect(onAnnotationClick).toHaveBeenCalledTimes(2);
  // The document is still read-only: nothing was typed into it.
  expect(screen.container.querySelector(".ProseMirror")?.textContent).toBe(DOC);
});

test("annotations, view mode: opening a thread (the host marks it active) keeps focus on the highlight", async () => {
  function Host() {
    const [active, setActive] = React.useState<string | null>(null);
    return (
      <>
        <button type="button">Before</button>
        <TextEdit
          format="markdown"
          aria-label="Doc"
          readOnly
          defaultValue={DOC}
          annotations={[{ id: "c1", anchor: at(6, 10), count: 2 }]}
          annotationCounts="always"
          activeAnnotationId={active}
          onAnnotationClick={setActive}
          annotationLabel={(quote) => `Thread on ${quote}`}
        />
        <output>{active ?? "none"}</output>
      </>
    );
  }
  const screen = await render(<Host />);
  const highlight = screen.getByRole("button", { name: "Thread on 25 A" });
  await expect.element(highlight).toBeInTheDocument();
  await screen.getByRole("button", { name: "Before" }).click();
  await userEvent.tab();
  expect(document.activeElement).toBe(highlight.element());
  await userEvent.keyboard("{Enter}");
  await expect.element(screen.getByText("c1")).toBeInTheDocument();
  await vi.waitFor(() =>
    expect(highlight.element().hasAttribute("data-active")).toBe(true),
  );
  expect(document.activeElement).toBe(highlight.element());
});

test("annotations, view mode: a highlight across marks is ONE tab stop, and its other spans are not read twice", async () => {
  const source = "Use a **25 A** breaker";
  const onAnnotationClick = vi.fn();
  const screen = await viewWithHighlights({
    defaultValue: source,
    annotations: [{ id: "c1", anchor: anchorFromRange(DOC, 4, 12) }],
    onAnnotationClick,
  });
  const spans = [
    ...screen.container.querySelectorAll('.ProseMirror [data-annotation="c1"]'),
  ];
  expect(spans.map((span) => span.textContent)).toEqual(["a ", "25 A", " b"]);
  const stops = spans.filter((span) => span.getAttribute("tabindex") === "0");
  expect(stops).toHaveLength(1);
  expect(stops[0]!.getAttribute("aria-label")).toBe("Comment on “a 25 A b”");
  expect(spans.slice(1).every((span) => span.getAttribute("aria-hidden"))).toBe(
    true,
  );
});

test("annotations, editing: a highlight is never a tab stop; typing inside it keeps the caret in the text", async () => {
  const onAnnotationClick = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: DOC,
    annotations: [{ id: "c1", anchor: at(6, 10) }],
    onAnnotationClick,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(box.querySelector('[data-annotation="c1"]')?.textContent).toBe(
      "25 A",
    ),
  );
  const highlight = box.querySelector('[data-annotation="c1"]')!;
  expect(highlight.hasAttribute("tabindex")).toBe(false);
  expect(highlight.hasAttribute("role")).toBe(false);

  // A click on the highlight places the caret (and opens the thread, as before).
  await userEvent.click(highlight);
  expect(onAnnotationClick).toHaveBeenLastCalledWith("c1");
  caretAt(highlight, 2);
  await userEvent.keyboard("0");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("Use a 250 A breaker"),
  );
  expect(document.activeElement).toBe(box);
  const selection = window.getSelection()!;
  expect(box.contains(selection.anchorNode)).toBe(true);
  expect(box.querySelector('[data-annotation="c1"]')?.textContent).toBe(
    "250 A",
  );
});

test("annotations, editing: Alt+Enter in a highlight opens its thread; elsewhere, and plain Enter, edit as before", async () => {
  const onAnnotationClick = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: DOC,
    annotations: [{ id: "c1", anchor: at(6, 10) }],
    onAnnotationClick,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(box.querySelector('[data-annotation="c1"]')).not.toBeNull(),
  );
  await userEvent.click(box.querySelector("p")!);
  onAnnotationClick.mockClear();

  caretAt(box.querySelector('[data-annotation="c1"]')!, 1);
  await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
  expect(onAnnotationClick).toHaveBeenCalledWith("c1");
  expect(onValueChange).not.toHaveBeenCalled();

  // Outside a highlight Alt+Enter is not the thread's.
  onAnnotationClick.mockClear();
  caretAt(box.querySelector("p")!, 1);
  await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
  expect(onAnnotationClick).not.toHaveBeenCalled();

  // Enter inside a highlight still splits the paragraph (after undoing whatever the browser's
  // own Alt+Enter did outside it).
  await userEvent.keyboard(`{${MOD}>}z{/${MOD}}`);
  await vi.waitFor(() => expect(box.querySelectorAll("p")).toHaveLength(1));
  caretAt(box.querySelector('[data-annotation="c1"]')!, 2);
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(box.querySelectorAll("p")).toHaveLength(2));
});

test("annotation counts: the pill never reaches the document, its Markdown, the clipboard, or the caret", async () => {
  const onAnnotationClick = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: DOC,
    annotations: [{ id: "c1", anchor: at(6, 10), count: 2 }],
    annotationCounts: "always",
    onAnnotationClick,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(
      box.querySelector('[data-slot="text-edit-annotation-count"]'),
    ).not.toBeNull(),
  );
  const pill = box.querySelector<HTMLElement>(
    '[data-slot="text-edit-annotation-count"]',
  )!;

  // Clicking the pill opens the thread and leaves the caret where it was.
  await userEvent.click(box.querySelector("p")!);
  caretAt(box.querySelector("p")!, 2);
  const before = window.getSelection()!.getRangeAt(0).cloneRange();
  pill.dispatchEvent(
    new MouseEvent("mousedown", { bubbles: true, cancelable: true }),
  );
  pill.click();
  expect(onAnnotationClick).toHaveBeenCalledWith("c1");
  expect(document.activeElement).toBe(box);
  const after = window.getSelection()!.getRangeAt(0);
  expect(after.startContainer).toBe(before.startContainer);
  expect(after.startOffset).toBe(before.startOffset);

  // Typing at the highlight's end lands after the pill, outside the highlight, in the text.
  const textNodes = () => {
    const walker = document.createTreeWalker(
      box.querySelector("p")!,
      NodeFilter.SHOW_TEXT,
    );
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    return nodes;
  };
  const tail = textNodes().find((node) => node.data === " breaker")!;
  const caret = document.createRange();
  caret.setStart(tail, 0);
  caret.collapse(true);
  window.getSelection()!.removeAllRanges();
  window.getSelection()!.addRange(caret);
  document.dispatchEvent(new Event("selectionchange"));
  await userEvent.keyboard("!");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("Use a 25 A! breaker"),
  );
  expect(box.querySelector('[data-annotation="c1"]')?.textContent).toBe("25 A");
  expect(
    box.querySelector("[data-annotation-count]")?.previousSibling?.textContent,
  ).toBe("25 A");

  // Copying across the highlight copies the text only.
  const nodes = textNodes();
  const all = document.createRange();
  all.setStart(nodes[0]!, 0);
  const last = nodes.at(-1)!;
  all.setEnd(last, last.data.length);
  window.getSelection()!.removeAllRanges();
  window.getSelection()!.addRange(all);
  document.dispatchEvent(new Event("selectionchange"));
  await new Promise((resolve) => setTimeout(resolve, 20));
  const data = new DataTransfer();
  box.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(data.getData("text/plain")).toBe("Use a 25 A! breaker");
  expect(data.getData("text/html")).not.toContain("comment");
});

// ---- Hidden and shown again; table cells take no block commands ------------------------------

test.each([
  ["emoji", ":smil"],
  ["slash", "/head"],
])(
  "a click still waiting on the old text's %s menu writes nothing into the text `setValue` puts in",
  async (menu, typed) => {
    const thrown = vi.fn();
    window.addEventListener("error", thrown);
    onTestFinished(() => window.removeEventListener("error", thrown));
    const handleRef = React.createRef<TextEditHandle>();
    const screen = await render(
      <TextEdit
        format="markdown"
        aria-label="Notes"
        emoji
        handleRef={handleRef}
      />,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const editor = screen.container.querySelector<HTMLElement>(".ProseMirror")!;
    await userEvent.click(editor);
    await userEvent.keyboard(typed);
    const row = () =>
      document.querySelector<HTMLElement>(
        `[data-menu="text-edit-${menu}"] [role="option"]`,
      );
    await vi.waitFor(() => expect(row()).not.toBeNull());
    const old = row()!;
    handleRef.current!.setValue("Another note, longer");
    // The pointer still over the old list keeps its row the active one.
    old.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
    old.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    old.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(editor.innerHTML).toBe("<p>Another note, longer</p>");
    expect(row()).toBeNull();
    expect(thrown).not.toHaveBeenCalled();
  },
);

test("hidden and shown again (React Activity): the live document survives, and an upload still lands", async () => {
  const onImageUpload = vi.fn(async () => ({ src: "/api/files/f2" }));
  const onCommit = vi.fn();
  function Harness() {
    const [shown, setShown] = React.useState(true);
    return (
      <>
        <button type="button" onClick={() => setShown((next) => !next)}>
          Switch
        </button>
        <React.Activity mode={shown ? "visible" : "hidden"}>
          <TextEdit
            format="markdown"
            aria-label="Notes"
            defaultValue="Start"
            onImageUpload={onImageUpload}
            onCommit={onCommit}
          />
        </React.Activity>
      </>
    );
  }
  const screen = await render(<Harness />);
  const editorOf = () =>
    screen.container.querySelector<HTMLElement>(".ProseMirror");
  await vi.waitFor(() => expect(editorOf()).not.toBeNull());
  await new Promise((resolve) => setTimeout(resolve, 50));
  await userEvent.click(editorOf()!);
  await userEvent.keyboard(`${END} typed`);
  await vi.waitFor(() => expect(editorOf()!.textContent).toBe("Start typed"));

  // Hidden long enough for Tiptap to destroy the editor, then shown: it is rebuilt.
  const first = editorOf();
  await screen.getByRole("button", { name: "Switch" }).click();
  await new Promise((resolve) => setTimeout(resolve, 100));
  await screen.getByRole("button", { name: "Switch" }).click();
  await vi.waitFor(() => {
    expect(editorOf()).not.toBeNull();
    expect(editorOf()).not.toBe(first);
  });
  await vi.waitFor(() => expect(editorOf()!.textContent).toBe("Start typed"));

  await userEvent.click(editorOf()!);
  await userEvent.keyboard(END);
  pasteFiles(editorOf()!, [png()]);
  await vi.waitFor(() =>
    expect(editorOf()!.querySelector("img")?.getAttribute("src")).toBe(
      "/api/files/f2",
    ),
  );
  await vi.waitFor(() =>
    expect(onCommit).toHaveBeenLastCalledWith(
      "Start typed\n\n![](/api/files/f2)",
    ),
  );
});

test("inside a table cell the slash menu and Turn into offer no block commands", async () => {
  const screen = await markdownEditor({ defaultValue: TABLE });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelectorAll("td")[0]!);
  await userEvent.keyboard(`{End} /`);
  await vi.waitFor(() => expect(slashMenu()).not.toBeNull());
  const labels = [
    ...slashMenu()!.querySelectorAll('[data-slot="suggestion-menu-option"]'),
  ].map((item) => item.textContent ?? "");
  for (const label of ["Text", "Image", "Link"])
    expect(labels.some((text) => text.startsWith(label))).toBe(true);
  for (const label of [
    "Heading",
    "Bullet list",
    "Numbered list",
    "Checklist",
    "Quote",
    "Callout",
    "Toggle",
    "Code block",
    "Table",
    "Divider",
  ])
    expect(labels.some((text) => text.startsWith(label))).toBe(false);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(slashMenu()).toBeNull());

  // A selection in a cell: the bar keeps its marks, and More has no Text style.
  selectText(box.querySelectorAll("td")[1]!, "2");
  await vi.waitFor(() => expect(moreButton()).toBeDefined());
  expect(document.querySelector('[aria-label="Bold"]')).not.toBeNull();
  await userEvent.click(moreButton()!);
  await vi.waitFor(() =>
    expect(
      page.getByRole("menuitemcheckbox", { name: /Strikethrough/ }).query(),
    ).not.toBeNull(),
  );
  expect(page.getByRole("menuitem", { name: /Text style/ }).query()).toBeNull();
});

const nameOf = (element: Element | null) =>
  element?.getAttribute("aria-label") ?? element?.textContent ?? "";

/** The bubble that is on screen now, if any. */
const shownBar = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="text-edit-bubble-menu"]',
    ),
  ].find(
    (bar) =>
      bar.getClientRects().length > 0 &&
      getComputedStyle(bar).visibility !== "hidden",
  );

test("the calm bar: arrows walk it, ↓ opens More with the words kept, a style in More shows on More, Escape closes the menu first", async () => {
  const onValueChange = vi.fn();
  const asked = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "The ~~lamps~~ above the door",
    onValueChange,
    onCreateAnnotation: () => {},
    bubbleLead: () => <button type="button">Edit</button>,
    bubbleActions: () => (
      <button type="button" aria-label="Request information">
        ?
      </button>
    ),
    bubbleMore: ({ text }) => [
      { id: "ask", label: "Ask Assistant", onSelect: () => asked(text) },
    ],
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const line = box.querySelector("p")!;
  await userEvent.click(line);
  selectText(line, "lamps");
  // Strikethrough sits in More: More looks pressed and says which.
  await vi.waitFor(() =>
    expect(nameOf(moreButton() ?? null)).toBe("More formatting: Strikethrough"),
  );
  expect(moreButton()!.hasAttribute("data-styled")).toBe(true);
  expect(document.querySelector('[aria-label="Strikethrough"]')).toBeNull();

  await userEvent.keyboard("{Alt>}{F10}{/Alt}");
  await vi.waitFor(() => expect(nameOf(document.activeElement)).toBe("Edit"));
  const walked: string[] = [];
  for (let step = 0; step < 7; step++) {
    await userEvent.keyboard("{ArrowRight}");
    walked.push(nameOf(document.activeElement));
  }
  expect(walked).toEqual([
    "Bold",
    "Italic",
    "Link",
    "Comment",
    "Request information",
    "More formatting: Strikethrough",
    "Edit",
  ]);
  await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
  const menu = () =>
    document.querySelector<HTMLElement>(
      '[role="menu"][aria-label="More formatting"]',
    );
  await vi.waitFor(() => expect(menu()).not.toBeNull());
  // The words stay selected (drawn) while the menu has the focus.
  expect(box.querySelector(".text-edit-held-selection")?.textContent).toBe(
    "lamps",
  );
  await vi.waitFor(() =>
    expect(menu()!.contains(document.activeElement)).toBe(true),
  );
  await userEvent.keyboard("{ArrowDown}");
  expect(menu()!.contains(document.activeElement)).toBe(true);

  // Escape: the menu first, back on More with the bar still there; then the words.
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(menu()).toBeNull());
  await vi.waitFor(() =>
    expect(nameOf(document.activeElement)).toBe(
      "More formatting: Strikethrough",
    ),
  );
  expect(shownBar()).toBeDefined();
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(document.activeElement).toBe(box));

  // The host's row gets the words selected when More opened, although the menu took the focus.
  await userEvent.click(moreButton()!);
  await userEvent.click(
    await vi.waitFor(() =>
      page.getByRole("menuitem", { name: "Ask Assistant" }),
    ),
  );
  expect(asked).toHaveBeenCalledWith("lamps");
  // The row took no focus: it goes back to the words.
  await vi.waitFor(() => expect(document.activeElement).toBe(box));

  // Strikethrough from More takes it off the words; the shortcut still works too.
  selectText(line, "lamps");
  await vi.waitFor(() => expect(moreButton()).toBeDefined());
  await userEvent.click(moreButton()!);
  await userEvent.click(
    await vi.waitFor(() =>
      page.getByRole("menuitemcheckbox", { name: /Strikethrough/ }),
    ),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("The lamps above the door"),
  );
  selectText(line, "door");
  await userEvent.keyboard(`{${MOD}>}{Shift>}x{/Shift}{/${MOD}}`);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("The lamps above the ~~door~~"),
  );
});

test("More in a table's header cell offers what Markdown keeps there; a code block gets no bar", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: `${TABLE}\n\n\`\`\`\ncode here\n\`\`\``,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const header = () => box.querySelectorAll("th")[1]!;
  const pick = async (...names: [string, string?]) => {
    await userEvent.click(box.querySelectorAll("td")[0]!);
    selectText(header(), "B");
    await vi.waitFor(() => expect(moreButton()).toBeDefined());
    await userEvent.click(moreButton()!);
    await userEvent.click(
      await vi.waitFor(() =>
        page
          .getByRole("menuitemcheckbox", { name: new RegExp(names[0]) })
          .query()
          ? page.getByRole("menuitemcheckbox", { name: new RegExp(names[0]) })
          : page.getByRole("menuitem", { name: new RegExp(names[0]) }),
      ),
    );
    if (names[1])
      await userEvent.click(
        await vi.waitFor(() =>
          page.getByRole("menuitemradio", { name: names[1] }),
        ),
      );
  };
  await userEvent.click(box.querySelectorAll("td")[0]!);
  selectText(header(), "B");
  await vi.waitFor(() => expect(moreButton()).toBeDefined());
  await userEvent.click(moreButton()!);
  await vi.waitFor(() =>
    expect(
      page.getByRole("menuitemcheckbox", { name: /Inline code/ }).query(),
    ).not.toBeNull(),
  );
  expect(page.getByRole("menuitem", { name: /Text style/ }).query()).toBeNull();
  await userEvent.keyboard("{Escape}");
  const menuGone = () =>
    vi.waitFor(() =>
      expect(document.querySelector('[role="menu"]')).toBeNull(),
    );
  await menuGone();

  await pick("Strikethrough");
  await menuGone();
  await pick("Highlight", "Green");
  await menuGone();
  await pick("Inline code");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(
      /\| A +\| ==~~`B`~~==\{green\} *\|/,
    ),
  );
  // Read back: the header cell keeps all three.
  const again = await markdownEditor({
    defaultValue: lastValue(onValueChange),
    "aria-label": "Again",
  });
  const cell = again
    .getByRole("textbox", { name: "Again" })
    .element()
    .querySelectorAll("th")[1]!;
  expect(cell.querySelector('mark[data-color="green"] s code')).not.toBeNull();

  // A code block holds no marks: no bar over a selection in it.
  selectText(box.querySelector("pre code")!, "code");
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(shownBar()).toBeUndefined();
});

// ---- Images: resize, the ⋯ menu, the viewer --------------------------------------------------

const PIXEL =
  "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%22400%22%20height=%22200%22/%3E";

test("image: dragging a side handle resizes it and stores the width in the Markdown", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: `![Chart|200](${PIXEL})`,
    onValueChange,
  });
  const node = screen.container.querySelector<HTMLElement>(
    "[data-slot=text-edit-image-node]",
  )!;
  const handle = node.querySelector<HTMLElement>("[data-resize-handle=right]")!;
  const start = handle.getBoundingClientRect();
  handle.dispatchEvent(
    new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
      clientX: start.x,
      clientY: start.y,
    }),
  );
  expect(
    screen.container.querySelectorAll("[data-slot=text-edit-image-guide]"),
  ).toHaveLength(4);
  document.dispatchEvent(
    new MouseEvent("mousemove", { clientX: start.x + 61, clientY: start.y }),
  );
  document.dispatchEvent(new MouseEvent("mouseup"));
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`![Chart|261](${PIXEL})`),
  );
  expect(
    screen.container.querySelectorAll("[data-slot=text-edit-image-guide]"),
  ).toHaveLength(0);
});

test("image: the toolbar has Replace and Alt text (the rest in ⋯, BlockToolbar's four-button rule); Alt text saves on Enter", async () => {
  const onValueChange = vi.fn();
  const md = `Before\n\n![Chart](${PIXEL})`;
  const screen = await markdownEditor({
    defaultValue: md,
    onValueChange,
    onImageUpload: async () => ({ src: PIXEL }),
  });
  // Download and Copy link sit in ⋯ (UXP-08): at most four buttons show.
  expect(
    document.querySelector('[aria-label="More image actions"]'),
  ).not.toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Replace" }))
    .toBeInTheDocument();
  // Alt text: edited in place, saved on Enter.
  await screen.getByRole("button", { name: "Alt text" }).click();
  const field = await vi.waitFor(() => {
    const input = document.querySelector<HTMLInputElement>(
      'input[placeholder="Describe the image for screen readers"]',
    );
    expect(input).not.toBeNull();
    return input!;
  });
  await userEvent.clear(field);
  await userEvent.type(field, "Sales chart{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Before\n\n![Sales chart](${PIXEL})`),
  );
});

test("image: Backspace on the selected image removes it, and undo brings it back", async () => {
  const onValueChange = vi.fn();
  const md = `Before\n\n![Chart](${PIXEL})`;
  const screen = await markdownEditor({ defaultValue: md, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("img")!);
  await userEvent.keyboard("{Backspace}");
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe("Before"));
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}");
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe(md));
});

test("image: Open shows it in the file viewer", async () => {
  const screen = await markdownEditor({
    defaultValue: `![Chart](${PIXEL})`,
  });
  await screen.getByRole("button", { name: "Open" }).click();
  await vi.waitFor(() =>
    expect(document.querySelector("[role=dialog]")?.textContent).toContain(
      "Chart",
    ),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(document.querySelector("[role=dialog]")).toBeNull(),
  );
});

test("image: a read-only document opens its images on a click", async () => {
  const view = await render(
    <TextEdit
      format="markdown"
      readOnly
      defaultValue="![Diagram|120](/diagram.png)"
      aria-label="Doc"
    />,
  );
  const image = view.getByRole("button", { name: "Open image: Diagram" });
  expect(image.element().getAttribute("width")).toBe("120");
  await image.click();
  await vi.waitFor(() =>
    expect(document.querySelector("[role=dialog]")?.textContent).toContain(
      "Diagram",
    ),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(document.querySelector("[role=dialog]")).toBeNull(),
  );
});

test("code wrap, open toggles and every callout tone round-trip through markdown", async () => {
  const source = [
    "```ts wrap\nconst a = 1;\n```",
    "```text wrap\nplain\n```",
    "<details open><summary>Open</summary>\n\nBody\n\n</details>",
    "> [!IMPORTANT]\n> Read this.",
    "> [!CAUTION]\n> Careful.",
  ].join("\n\n");
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange, defaultValue: source });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(box.querySelectorAll("pre[data-wrap]")).toHaveLength(2),
  );
  expect(
    box.querySelector('[data-slot="toggle"]')?.hasAttribute("data-open"),
  ).toBe(true);
  // The wrap icon turns wrapping off: the fence loses its flag.
  await userEvent.click(
    box.querySelector<HTMLElement>('[data-slot="code-block-wrap"]')!,
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      source.replace("```ts wrap", "```ts"),
    ),
  );
  // The chevron closes the toggle: `<details>` without `open`.
  await userEvent.click(
    box.querySelector<HTMLElement>('[data-slot="toggle-chevron"]')!,
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      "<details><summary>Open</summary>",
    ),
  );
});

test("file chip: a double-click opens the file in the viewer", async () => {
  const screen = await markdownEditor({
    defaultValue: "See [data.csv](/api/files/abc/download)",
  });
  const chip = await vi.waitFor(() => {
    const found = screen.container.querySelector<HTMLElement>(
      ".tiptap a[data-slot=file-chip]",
    );
    expect(found).not.toBeNull();
    return found!;
  });
  await userEvent.dblClick(chip);
  await vi.waitFor(() =>
    expect(document.querySelector("[role=dialog]")?.textContent).toContain(
      "data.csv",
    ),
  );
});

test("file chip: an app that opens its own files is asked, not the link's own viewer", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <InlineChipProvider value={{ onOpen }}>
      <TextEdit
        aria-label="Notes"
        format="markdown"
        defaultValue="See [data.csv](/api/files/abc/download)"
      />
    </InlineChipProvider>,
  );
  const chip = await vi.waitFor(() => {
    const found = screen.container.querySelector<HTMLElement>(
      ".tiptap a[data-slot=file-chip]",
    );
    expect(found).not.toBeNull();
    return found!;
  });
  await userEvent.dblClick(chip);
  await vi.waitFor(() =>
    expect(onOpen.mock.calls[0]?.[0]).toMatchObject({
      kind: "file",
      label: "data.csv",
      href: "/api/files/abc/download",
    }),
  );
  expect(document.querySelector("[role=dialog]")).toBeNull();
});

test("images are blocks: an inline image is lifted out of its paragraph", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Before ![Chart](/api/files/f1) after",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(box.querySelector("p [data-slot=text-edit-image-node]")).toBeNull(),
  );
  expect(box.querySelectorAll("p")).toHaveLength(2);
  expect(box.querySelector("[data-slot=text-edit-image-node]")).not.toBeNull();
});

test("unsupported file paste preserves the selected document text", async () => {
  const onCommit = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Keep this text",
    onCommit,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await selectAllOf(box);
  pasteFiles(box, [png()]);
  expect(box.textContent).toBe("Keep this text");
  expect(window.getSelection()?.toString()).toBe("Keep this text");
  expect(onCommit).not.toHaveBeenCalled();
});

// ---- Regent new-task review (2026-10-07): bubble menu and block grip ------------------------

const bubble = () =>
  document.querySelector<HTMLElement>('[data-slot="text-edit-bubble-menu"]');

// ---- Citations: the read view stands in whenever the document is not being edited ------------

const cite = (n: number) => ({ label: `Source ${n}` });
const readView = (screen: Awaited<ReturnType<typeof render>>) =>
  screen.container.querySelector<HTMLElement>('[data-slot="text-edit-read"]');
/** `element`'s place once two frames agree on it: the test's stylesheet can land after the text. */
const settledRect = async (element: Element) => {
  const frame = () =>
    new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  let last = element.getBoundingClientRect();
  for (let same = 0; same < 5;) {
    await frame();
    const now = element.getBoundingClientRect();
    same = now.top === last.top && now.left === last.left ? same + 1 : 0;
    last = now;
  }
  return last;
};
const visibleEditor = (screen: Awaited<ReturnType<typeof render>>) =>
  screen.container.querySelector<HTMLElement>(
    '[data-slot="text-edit-content"]:not([hidden]) .ProseMirror',
  );

test("the press that brings the editor in is heard outside, and what it selects stays selected", async () => {
  const heard = vi.fn();
  document.addEventListener("click", heard);
  // `citation` keeps the read view standing until it is pressed, its editor loaded behind it.
  const mount = async () => {
    const screen = await render(
      <TextEdit
        format="markdown"
        aria-label="Summary"
        defaultValue="The amber lamps hang low"
        citation={cite}
      />,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const text = readView(screen)!.querySelector("p")!;
    const node = document
      .createTreeWalker(text, NodeFilter.SHOW_TEXT)
      .nextNode()!;
    const box = text.getBoundingClientRect();
    /** Before the letter at `index`, within the paragraph. */
    const before = (index: number) => {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const letter = range.getBoundingClientRect();
      return {
        x: letter.left - box.left + 1,
        y: letter.top - box.top + letter.height / 2,
      };
    };
    return { screen, text, before };
  };
  const write = async (
    screen: Awaited<ReturnType<typeof render>>,
    result: string,
  ) => {
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(visibleEditor(screen)),
    );
    document.execCommand("insertText", false, "Z");
    expect(visibleEditor(screen)!.textContent).toBe(result);
    await screen.unmount();
  };

  const click = await mount();
  await userEvent.click(click.text, { position: click.before(4) });
  expect(heard).toHaveBeenCalledTimes(1);
  await write(click.screen, "The Zamber lamps hang low");

  for (const [from, to] of [
    [4, 15],
    [15, 4],
  ] as const) {
    heard.mockClear();
    const drag = await mount();
    await userEvent.dragAndDrop(drag.text, drag.text, {
      sourcePosition: drag.before(from),
      targetPosition: drag.before(to),
    });
    expect(heard).toHaveBeenCalledTimes(1);
    await write(drag.screen, "The Z hang low");
  }
  document.removeEventListener("click", heard);

  // Letters typed before the button is up go where it pressed, on a gap too, and never into a
  // later edit; a scrolled text keeps the lines in sight.
  const lines = Array.from({ length: 30 }, (_, i) => `Line${i} stands`);
  for (const [value, pick, scrolled, result] of [
    ["Dear [name](gap://n), hello", "[data-slot$=-gap]", 0, "Dear Zed, hello"],
    [lines.join("\n\n"), "p:nth-of-type(20)", 400, "Line19 stands"],
  ] as const) {
    const screen = await render(
      <>
        <style>{geometryCss}</style>
        <TextEdit
          format="markdown"
          aria-label="Summary"
          defaultValue={value}
          citation={cite}
          maxHeight={120}
        />
      </>,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const view = readView(screen)!;
    const area = view.closest("[data-slot=text-edit-content]")!;
    const target = view.querySelector(pick)!;
    await settledRect(target);
    area.scrollTop = scrolled;
    if (scrolled) target.scrollIntoView({ block: "center" });
    const box = await settledRect(target);
    const at = { clientX: box.left + 4, clientY: box.top + box.height / 2 };
    const press = { ...at, bubbles: true, cancelable: true, buttons: 1 };
    target.dispatchEvent(new MouseEvent("mousedown", press));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(readView(screen)).toBe(view);
    view.dispatchEvent(
      new InputEvent("beforeinput", {
        inputType: "insertText",
        data: "Zed",
        bubbles: true,
        cancelable: true,
      }),
    );
    // Let go over a frame: this window hears no mouseup, only the next move.
    window.dispatchEvent(new MouseEvent("mousemove", { ...at, buttons: 0 }));
    await vi.waitFor(() => expect(visibleEditor(screen)).not.toBeNull());
    const changed = [...visibleEditor(screen)!.querySelectorAll("p")].filter(
      (line) => line.textContent!.includes("Zed"),
    );
    expect(changed).toHaveLength(1);
    expect(
      scrolled
        ? changed[0]!.textContent!.replace("Zed", "")
        : changed[0]!.textContent,
    ).toBe(result);
    await screen.unmount();
  }
});

test("Select all before the editor is in holds for the editor: what is typed replaces the text", async () => {
  const lines = Array.from({ length: 80 }, (_, i) => `Line${i} stands`);
  const picture = `![Lamp](${icon})`;
  const type = (target: Element, data: string) =>
    target.dispatchEvent(
      new InputEvent("beforeinput", {
        inputType: "insertText",
        data,
        bubbles: true,
        cancelable: true,
      }),
    );
  for (const [value, early, again, result] of [
    ["The amber lamps hang low", "", false, "Z"],
    [lines.join("\n\n"), "", false, "Z"],
    [`${picture}\n\nThe lamps\n\n${picture}`, "", false, "Z"],
    // Letters typed before the swap, too, and those a second Select all takes in.
    [lines.join("\n\n"), "New ", false, "New Z"],
    ["The amber lamps hang low", "New ", true, "Z"],
    ["", "New ", true, "Z"],
    ["", "New ", "typed", "LateZ"],
  ] as const) {
    const screen = await render(
      <>
        <style>{geometryCss}</style>
        <TextEdit
          format="markdown"
          aria-label="Summary"
          defaultValue={value}
          citation={cite}
          maxHeight={120}
        />
      </>,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const view = readView(screen)!;
    const target = view.querySelector("p")!;
    const box = await settledRect(target);
    const at = { clientX: box.left + 4, clientY: box.top + box.height / 2 };
    // The press holds the read view, as an editor still on its way does.
    target.dispatchEvent(
      new MouseEvent("mousedown", {
        ...at,
        bubbles: true,
        cancelable: true,
        buttons: 1,
      }),
    );
    view.focus();
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
    if (early) type(view, early);
    if (again) {
      await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
      // A shortcut of the app's own leaves the selection standing.
      view.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "s",
          ctrlKey: true,
          bubbles: true,
        }),
      );
    }
    if (again === "typed") type(view, "Late");
    expect(readView(screen)).toBe(view);
    window.dispatchEvent(new MouseEvent("mouseup", at));
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(visibleEditor(screen)),
    );
    // A real key: over pictures an inserted text is not the same.
    await userEvent.keyboard("Z");
    await vi.waitFor(() =>
      expect(visibleEditor(screen)!.textContent).toBe(result),
    );
    expect(visibleEditor(screen)!.querySelector("img[src]")).toBeNull();
    await screen.unmount();
  }
});

test("an edit before the editor is in replaces what was selected then, and nothing else", async () => {
  const mount = async (value: string) => {
    const screen = await render(
      <>
        <style>{geometryCss}</style>
        <TextEdit
          format="markdown"
          aria-label="Summary"
          defaultValue={value}
          citation={cite}
        />
      </>,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const view = readView(screen)!;
    await vi.waitFor(() =>
      expect(
        [...view.querySelectorAll("img")].every((image) => image.naturalWidth),
      ).toBe(true),
    );
    await settledRect(view.lastElementChild!);
    return { screen, view };
  };
  const typed = (inputType: string, data: string | null) =>
    new InputEvent("beforeinput", {
      inputType,
      data,
      bubbles: true,
      cancelable: true,
    });
  // Focused from the keyboard, all before React can bring the editor in.
  for (const [undone, result] of [
    [false, "The Zed lamps hang low"],
    [true, "The  lamps hang low"],
  ] as const) {
    const { screen, view } = await mount("The amber lamps hang low");
    const words = view.querySelector("p")!.firstChild!;
    view.focus();
    getSelection()!.setBaseAndExtent(words, 4, words, 9);
    view.dispatchEvent(typed("insertText", undone ? "Z" : "Zed"));
    if (undone) view.dispatchEvent(typed("deleteContentBackward", null));
    // Another word selected afterwards is not what the letters replace.
    else getSelection()!.setBaseAndExtent(words, 10, words, 15);
    await vi.waitFor(() =>
      expect(visibleEditor(screen)?.textContent).toBe(result),
    );
    await screen.unmount();
  }
  // Select all, then narrowed to the words: the pictures around them stay.
  const picture = `![Lamp](${icon})`;
  const { screen, view } = await mount(`${picture}\n\nThe lamps\n\n${picture}`);
  const words = [...view.querySelectorAll("p")].find(
    (line) => line.textContent === "The lamps",
  )!.firstChild!;
  view.focus();
  for (const key of ["a", "ArrowLeft"])
    view.dispatchEvent(
      new KeyboardEvent("keydown", { key, ctrlKey: key === "a" }),
    );
  getSelection()!.setBaseAndExtent(words, 0, words, 9);
  view.dispatchEvent(typed("insertText", "Zed"));
  await vi.waitFor(() =>
    expect(visibleEditor(screen)?.textContent).toBe("Zed"),
  );
  expect(visibleEditor(screen)!.querySelectorAll("img[src]")).toHaveLength(2);
});

test("citations: a loaded editor waits for a click; leaving commits, then the read view returns", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <>
      <TextEdit
        format="markdown"
        aria-label="Summary"
        defaultValue="Ship it [[1]]"
        citation={cite}
        onCommit={onCommit}
      />
      <button type="button">Outside</button>
    </>,
  );
  // Preloaded, the editor mounts hidden — the read view and its citation stay.
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(readView(screen)).not.toBeNull();
  expect(
    screen.container.querySelector('[data-slot="markdown-citation"]'),
  ).not.toBeNull();
  expect(visibleEditor(screen)).toBeNull();

  // A click swaps the editor in with focus, and the markers read as raw text there.
  await userEvent.click(readView(screen)!.querySelector("p")!);
  await vi.waitFor(() => expect(visibleEditor(screen)).not.toBeNull());
  const editor = visibleEditor(screen)!;
  await vi.waitFor(() => expect(editor).toHaveFocus());
  expect(editor.textContent).toContain("[[1]]");

  await userEvent.keyboard(`${END} now`);
  await screen.getByRole("button", { name: "Outside" }).click();
  await vi.waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1));
  // The Markdown serializer escapes the brackets; the read view still reads them as a citation.
  expect(onCommit.mock.calls[0]?.[0]).toMatch(
    /^Ship it \\?\[\\?\[1\\?\]\\?\] now$/,
  );
  // The read view is back, showing the edit with its citation rendered.
  await vi.waitFor(() => expect(readView(screen)).not.toBeNull());
  expect(visibleEditor(screen)).toBeNull();
  expect(readView(screen)!.textContent).toContain("now");
  expect(
    screen.container.querySelector('[data-slot="markdown-citation"]'),
  ).not.toBeNull();
});

test("citations: focus moving into the editor's link panel keeps the editor", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Summary"
      defaultValue="Text [[1]]"
      citation={cite}
    />,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await userEvent.click(readView(screen)!.querySelector("p")!);
  await vi.waitFor(() => expect(visibleEditor(screen)).toHaveFocus());
  await userEvent.keyboard(`{${MOD}>}k{/${MOD}}`);
  const panel = await vi.waitFor(() => {
    const node = document.querySelector<HTMLElement>(
      '[data-slot="text-edit-link"]',
    );
    expect(node).not.toBeNull();
    return node!;
  });
  await vi.waitFor(() =>
    expect(panel.contains(document.activeElement)).toBe(true),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(visibleEditor(screen)).not.toBeNull();
  expect(readView(screen)).toBeNull();
});

test.for(["taken", "refused, then dropped"] as const)(
  "citations: the read view shows what the editor holds once a waiting value is in (%s)",
  async (how) => {
    const handleRef = React.createRef<TextEditHandle>();
    let answer!: (taken: boolean) => void;
    const onCommit = vi.fn(
      () => new Promise<boolean>((resolve) => (answer = resolve)),
    );
    const ui = (value: string) => (
      <>
        <TextEdit
          format="markdown"
          aria-label="Summary"
          value={value}
          citation={cite}
          onCommit={onCommit}
          handleRef={handleRef}
        />
        <button type="button">Outside</button>
      </>
    );
    const screen = await render(ui("Theirs [[1]]"));
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    await userEvent.click(readView(screen)!.querySelector("p")!);
    await vi.waitFor(() => expect(visibleEditor(screen)).toHaveFocus());
    await userEvent.keyboard(`${END} and mine`);
    await screen.getByRole("button", { name: "Outside" }).click();
    await vi.waitFor(() => expect(readView(screen)).not.toBeNull());
    // It waits behind the words, which the read view keeps showing.
    await screen.rerender(ui("Newer [[1]]"));
    expect(readView(screen)!.textContent).toContain("and mine");
    answer(how === "taken");
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (how !== "taken") {
      expect(readView(screen)!.textContent).toContain("and mine");
      handleRef.current!.markSaved();
    }
    await vi.waitFor(() =>
      expect(readView(screen)!.textContent).toContain("Newer"),
    );
    expect(readView(screen)!.textContent).not.toContain("mine");
    expect(
      screen.container.querySelector(".ProseMirror")!.textContent,
    ).toContain("Newer");
  },
);

test("citations: a host's own echo never closes the editor, nor takes words typed since", async () => {
  function Host({ late }: { late?: string }) {
    const [value, setValue] = React.useState("Text [[1]]");
    return (
      <TextEdit
        format="markdown"
        aria-label="Summary"
        value={late ?? value}
        citation={cite}
        autosave={100}
        onCommit={(next) => {
          setValue(next);
          return new Promise<boolean>((resolve) =>
            setTimeout(() => resolve(true), 150),
          );
        }}
      />
    );
  }
  const screen = await render(<Host />);
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await userEvent.click(readView(screen)!.querySelector("p")!);
  await vi.waitFor(() => expect(visibleEditor(screen)).toHaveFocus());
  await userEvent.keyboard(`${END} typed{${MOD}>}k{/${MOD}}`);
  await vi.waitFor(() =>
    expect(
      document
        .querySelector('[data-slot="text-edit-link"]')
        ?.contains(document.activeElement),
    ).toBe(true),
  );
  // Autosaved, echoed and answered, with the address still being typed.
  await userEvent.keyboard("https://exa");
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(visibleEditor(screen)).not.toBeNull();
  expect(readView(screen)).toBeNull();
  // Another's text that lands now waits for the edit to end too.
  await screen.rerender(<Host late="Someone else's" />);
  expect(visibleEditor(screen)!.textContent).toContain("typed");
});

test("citations: an upload still in flight keeps the editor until it lands", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const onCommit = vi.fn();
  const screen = await render(
    <>
      <TextEdit
        format="markdown"
        aria-label="Summary"
        defaultValue="Before [[1]]"
        citation={cite}
        onImageUpload={onImageUpload}
        onCommit={onCommit}
      />
      <button type="button">Outside</button>
    </>,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await userEvent.click(readView(screen)!.querySelector("p")!);
  await vi.waitFor(() => expect(visibleEditor(screen)).toHaveFocus());
  await userEvent.keyboard(END);
  pasteFiles(visibleEditor(screen)!, [png()]);
  await vi.waitFor(() =>
    expect(screen.container.querySelector("[data-uploading]")).not.toBeNull(),
  );
  await screen.getByRole("button", { name: "Outside" }).click();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(visibleEditor(screen)).not.toBeNull();

  land({ src: "/api/files/f1" });
  await vi.waitFor(() =>
    expect(onCommit.mock.lastCall?.[0]).toMatch(/!\[\]\(\/api\/files\/f1\)$/),
  );
  await vi.waitFor(() => expect(readView(screen)).not.toBeNull());
  expect(readView(screen)!.querySelector("img")?.getAttribute("src")).toBe(
    "/api/files/f1",
  );
});

/* --- B1: menus that take spaces and digits ---------------------------------------------------*/

test("slash menu: `/heading 2` and `/head2` both find Heading 2; a sentence past a space closes it (B1)", async () => {
  const screen = await markdownEditor();
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard("/heading 2");
  await vi.waitFor(() =>
    expect(slashMenu()?.textContent).toContain("Heading 2"),
  );
  expect(slashMenu()!.textContent).not.toContain("Heading 1");
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(box.element().querySelector("h2")).not.toBeNull(),
  );
  await userEvent.keyboard("{Enter}/head2");
  await vi.waitFor(() =>
    expect(slashMenu()?.textContent).toContain("Heading 2"),
  );
  await userEvent.keyboard("{Escape}");
  // and/or never opens a menu; a phrase that matches nothing closes at its next space.
  await userEvent.keyboard(" and/or");
  expect(slashMenu()).toBeNull();
  await userEvent.keyboard(" /nothing like this ");
  await vi.waitFor(() => expect(slashMenu()).toBeNull());
});

test("mentions: onPick runs on a pick from the menu, with where the chip sits, and only then", async () => {
  const search = vi.fn(async (): Promise<MentionOption[]> => [
    { kind: "user", id: "u1", label: "Asha Rao" },
  ]);
  const onPick = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Ask [@Ravi](mention://user/u2) ",
    mentions: { kinds: mentionKinds("user"), search, onPick },
    onValueChange,
  });
  // A chip already in the text was nobody's pick.
  expect(onPick).not.toHaveBeenCalled();
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("{Control>}{End}{/Control}@as");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Asha Rao"),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(onPick).toHaveBeenCalledOnce());
  const [option, at] = onPick.mock.calls[0]! as [
    MentionOption,
    { top: number; left: number },
  ];
  expect(option).toMatchObject({ kind: "user", id: "u1" });
  expect(at.top).toBeGreaterThan(0);
  expect(at.left).toBeGreaterThan(0);
});

test("mentions: `@Asha Rao` searches the whole name; two spaces close the menu (B1)", async () => {
  const search = vi.fn(async (query: string): Promise<MentionOption[]> =>
    "asha rao".startsWith(query.toLowerCase())
      ? [{ kind: "user", id: "u1", label: "Asha Rao" }]
      : [],
  );
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: { kinds: mentionKinds("user"), search },
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@Asha Ra");
  await vi.waitFor(() =>
    expect(search).toHaveBeenLastCalledWith("Asha Ra", {
      signal: expect.any(AbortSignal),
    }),
  );
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Asha Rao"),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("[@Asha Rao](mention://user/u1)"),
  );
  await userEvent.keyboard("@a  ");
  await vi.waitFor(() => expect(mentionMenu()).toBeNull());
});

test("mentions: placeholder rows until the first answer; a query asked before shows at once", async () => {
  let answer!: (options: MentionOption[]) => void;
  const search = vi.fn((query: string): Promise<MentionOption[]> =>
    query === ""
      ? new Promise((resolve) => {
          answer = resolve;
        })
      : Promise.resolve([{ kind: "family", id: "f1", label: "Linear" }]),
  );
  const screen = await markdownEditor({
    mentions: { kinds: mentionKinds("user", "family"), search },
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@");
  await vi.waitFor(() =>
    expect(
      mentionMenu()?.querySelector('[data-slot="suggestion-menu-skeleton"]'),
    ).not.toBeNull(),
  );
  // No listbox until there are options: only the rows' shape.
  expect(mentionMenu()!.getAttribute("role")).toBeNull();
  answer(
    Array.from({ length: 10 }, (_, at) => ({
      kind: at < 5 ? ("user" as const) : ("family" as const),
      id: `id${at}`,
      label: `Option ${at}`,
    })),
  );
  await vi.waitFor(() =>
    expect(mentionMenu()?.getAttribute("role")).toBe("listbox"),
  );
  expect(
    [...mentionMenu()!.querySelectorAll('[role="group"]')].map(
      (group) => group.firstElementChild?.textContent,
    ),
  ).toEqual(["People", "Families"]);

  await userEvent.keyboard("lin");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Linear"),
  );
  const asked = search.mock.calls.length;
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(mentionMenu()).toBeNull());
  await userEvent.keyboard(" @lin");
  // Shown from this editor's answers before any search could answer.
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Linear"),
  );
  expect(search.mock.calls.slice(asked).map(([query]) => query)).not.toContain(
    "lin",
  );
});

test("mentions: groups follow the kinds' order under their plural; an option's own group (Recent) comes first", async () => {
  const search = vi.fn(async (): Promise<MentionOption[]> => [
    { kind: "page", id: "p1", label: "Q3 plan" },
    { kind: "user", id: "u1", label: "Asha Rao" },
    { kind: "subfamily", id: "s1", label: "Linear 2", group: "Recent" },
    { kind: "family", id: "f1", label: "Linear" },
    { kind: "page", id: "p2", label: "Spec", group: "Recent" },
    // A kind the menu does not offer is not shown, in its group or another.
    { kind: "meeting", id: "m1", label: "Kick-off", group: "Recent" },
  ]);
  const screen = await markdownEditor({
    mentions: {
      kinds: [
        { id: "user", noun: "Person", plural: "People", order: 0 },
        { id: "family", noun: "Family", plural: "Families", order: 2 },
        { id: "page", noun: "Page", plural: "Pages", order: 1 },
        {
          id: "subfamily",
          noun: "Sub-family",
          plural: "Sub-families",
          order: 2,
        },
      ],
      search,
    },
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@");
  await vi.waitFor(() =>
    expect(mentionMenu()?.getAttribute("role")).toBe("listbox"),
  );
  const groups = [...mentionMenu()!.querySelectorAll('[role="group"]')];
  expect(groups.map((group) => group.firstElementChild?.textContent)).toEqual([
    "Recent",
    "People",
    "Pages",
    "Families",
  ]);
  expect(groups[0]!.textContent).toContain("Linear 2");
  expect(groups[0]!.textContent).toContain("Spec");
  expect(mentionMenu()!.textContent).not.toContain("Kick-off");
  // A host kind without its own icon shows the link glyph.
  expect(
    groups[0]!
      .querySelector('[data-slot="text-edit-mention-icon"] svg')
      ?.getAttribute("class"),
  ).toContain("lucide-link-2");
});

test("mentions: with a query, groups sit by their best match on the name, ties in the kinds' order", async () => {
  const search = vi.fn(async (): Promise<MentionOption[]> => [
    // A task found by its description, then one whose name has a word starting "arc".
    { kind: "task", id: "t1", label: "Fix the lamp", description: "Arc lamp" },
    { kind: "task", id: "t2", label: "Order arc lamps" },
    { kind: "page", id: "p1", label: "Search notes" },
    { kind: "company", id: "c1", label: "Arcadia Architects" },
  ]);
  const screen = await markdownEditor({
    mentions: {
      kinds: [
        { id: "user", noun: "Person", plural: "People", order: 0 },
        { id: "task", noun: "Task", plural: "Tasks", order: 1 },
        { id: "page", noun: "Page", plural: "Pages", order: 2 },
        { id: "company", noun: "Company", plural: "Companies", order: 3 },
      ],
      search,
    },
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("@Arc");
  await vi.waitFor(() =>
    expect(search).toHaveBeenLastCalledWith("Arc", {
      signal: expect.any(AbortSignal),
    }),
  );
  const headings = () =>
    [...(mentionMenu()?.querySelectorAll('[role="group"]') ?? [])].map(
      (group) => group.firstElementChild?.textContent,
    );
  // Companies (a name's start) before Tasks (a word's start), before Pages (inside a word).
  await vi.waitFor(() =>
    expect(headings()).toEqual(["Companies", "Tasks", "Pages"]),
  );
  // A group keeps its options in the order they arrive.
  const tasks = mentionMenu()!.querySelectorAll('[role="group"]')[1]!;
  expect(tasks.textContent!.indexOf("Fix the lamp")).toBeLessThan(
    tasks.textContent!.indexOf("Order arc lamps"),
  );
  // The first option is the best match.
  expect(
    mentionMenu()!.querySelector('[role="option"]')?.textContent,
  ).toContain("Arcadia Architects");
});

test("mentions: while the next query's answer is on its way, the rows kept are grouped for it", async () => {
  const search = vi.fn((query: string): Promise<MentionOption[]> =>
    query === "A"
      ? Promise.resolve([
          { kind: "task", id: "t1", label: "Approve Arc invoice" },
          { kind: "company", id: "c1", label: "Arcadia Architects" },
        ])
      : new Promise(() => {}),
  );
  const screen = await markdownEditor({
    mentions: {
      kinds: [
        { id: "task", noun: "Task", plural: "Tasks", order: 1 },
        { id: "company", noun: "Company", plural: "Companies", order: 2 },
      ],
      search,
    },
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  const headings = () =>
    [...(mentionMenu()?.querySelectorAll('[role="group"]') ?? [])].map(
      (group) => group.firstElementChild?.textContent,
    );
  await userEvent.keyboard("@A");
  // Both names start with "A": the kinds' order.
  await vi.waitFor(() => expect(headings()).toEqual(["Tasks", "Companies"]));
  await userEvent.keyboard("rc");
  // A name's start ("Arcadia…") before a word's start ("…Arc invoice"), before "arc" answers.
  await vi.waitFor(() => expect(headings()).toEqual(["Companies", "Tasks"]));
});

test("mentions: a remembered empty answer for a phrase past a space closes the menu again, pasted or typed", async () => {
  const search = vi.fn(async (_query: string): Promise<MentionOption[]> => []);
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: { kinds: mentionKinds("user"), search },
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard("@nobody ");
  await vi.waitFor(() =>
    expect(search).toHaveBeenLastCalledWith("nobody ", {
      signal: expect.any(AbortSignal),
    }),
  );
  await vi.waitFor(() => expect(mentionMenu()).toBeNull());
  const asked = search.mock.calls.length;
  // The same phrase again, all at once: answered from memory, and the menu closes cleanly.
  pasteData(box.element(), { "text/plain": "@nobody " });
  await vi.waitFor(() => expect(mentionMenu()).toBeNull());
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(mentionMenu()).toBeNull();
  expect(search.mock.calls.slice(asked).map(([query]) => query)).not.toContain(
    undefined,
  );
  await userEvent.keyboard("{Enter}x");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(/^@nobody @nobody\s*\n\nx$/),
  );
});

/* --- uploads pending (A7) ---------------------------------------------------------------------*/

test("dictation: words not yet settled are never sent, saved or undone; settled ones are text", async () => {
  const onSubmit = vi.fn();
  const onValueChange = vi.fn();
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "Hello",
    onSubmit,
    onValueChange,
    handleRef,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(END);
  handleRef.current!.setInterim("wor");
  const interim = () =>
    box.element().querySelector<HTMLElement>('[data-slot="text-edit-interim"]');
  await vi.waitFor(() => expect(interim()?.textContent).toBe(" wor"));
  handleRef.current!.setInterim("world is");
  await vi.waitFor(() => expect(interim()?.textContent).toBe(" world is"));
  // A send while they show carries only what is settled.
  box.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
  expect(onSubmit.mock.calls.at(-1)?.[0]).toBe("Hello");
  for (const [value] of onValueChange.mock.calls)
    expect(value).not.toContain("wor");
  // Settled: the words become text, with a space, and the unsettled ones go.
  handleRef.current!.setInterim("wor");
  handleRef.current!.commitInterim("world");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("Hello world"),
  );
  expect(interim()).toBeNull();
  // The settled words are one undo step; the unsettled ones were never in the history.
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}");
  await vi.waitFor(() => expect(box.element().textContent).toBe("Hello"));
  await userEvent.keyboard("{ControlOrMeta>}{Shift>}z{/Shift}{/ControlOrMeta}");
  await vi.waitFor(() => expect(box.element().textContent).toBe("Hello world"));
  // Cleared: nothing is inserted.
  handleRef.current!.setInterim("again");
  await vi.waitFor(() => expect(interim()).not.toBeNull());
  handleRef.current!.clearInterim();
  await vi.waitFor(() => expect(interim()).toBeNull());
  expect(box.element().textContent).toBe("Hello world");
});

test("dictation: ✕ takes back only what was said; words typed among them, or into one of them, stay", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({ handleRef });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const text = () => box.element().textContent;
  await box.click();
  const say = async (words: string, caretBack: number, typed: string) => {
    handleRef.current!.beginDictation();
    handleRef.current!.commitInterim(words);
    await vi.waitFor(() => expect(text()).toContain(words));
    await userEvent.keyboard(`{ArrowLeft>${caretBack}/}${typed}`);
  };
  await userEvent.keyboard("Hi");
  await say("meet Jon tomorrow", 9, " at the Pune office");
  await vi.waitFor(() =>
    expect(text()).toBe("Hi meet Jon at the Pune office tomorrow"),
  );
  handleRef.current!.discardDictation();
  await vi.waitFor(() => expect(text()).toBe("Hi at the Pune office"));
  // Typed between two spoken words: the space between what is left stays one space.
  await userEvent.keyboard(END);
  await say("call Ana now", 3, "today ");
  await vi.waitFor(() =>
    expect(text()).toBe("Hi at the Pune office call Ana today now"),
  );
  handleRef.current!.discardDictation();
  await vi.waitFor(() =>
    expect(text()?.trimEnd()).toBe("Hi at the Pune office today"),
  );
  // A spoken word someone typed into is theirs now, whole.
  await userEvent.keyboard(`${END}.`);
  await say("ask Jon first", 6, "as");
  await vi.waitFor(() => expect(text()).toContain("ask Jonas first"));
  handleRef.current!.discardDictation();
  await vi.waitFor(() => expect(text()).toMatch(/^Hi at .* Jonas$/));
});

test("dictation before a word keeps a space to it, and ✕ or one undo takes that space back too", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "Buy milk today",
    handleRef,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const reads = (text: string) =>
    vi.waitFor(() => expect(box.element().textContent).toBe(text));
  await box.click();
  // ProseMirror puts its caret back once, 20 ms after the focus: a key in that moment is lost.
  await new Promise((resolve) => setTimeout(resolve, 60));
  await userEvent.keyboard(`${END}{ArrowLeft>5/}`);
  // The browser tells the editor of its caret a moment later.
  await vi.waitFor(() =>
    expect(suggestionEditor(box.element()).state.selection.from).toBe(10),
  );
  handleRef.current!.beginDictation();
  handleRef.current!.setInterim("and bread");
  await reads("Buy milk and bread today");
  handleRef.current!.commitInterim("and bread");
  await reads("Buy milk and bread today");
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}");
  await reads("Buy milk today");
  handleRef.current!.commitInterim("and bread.");
  handleRef.current!.commitInterim("Not rolls");
  await reads("Buy milk and bread. Not rolls today");
  handleRef.current!.discardDictation();
  await reads("Buy milk today");
  // Typed between two sentences: it stays, and keeps the space to the word after it.
  handleRef.current!.commitInterim("and bread");
  await userEvent.keyboard(".");
  handleRef.current!.commitInterim("Not rolls");
  await reads("Buy milk and bread. Not rolls today");
  handleRef.current!.discardDictation();
  await reads("Buy milk . today");
});

for (const [typed, caretBack, said, then, left] of [
  // Next to typed text or a full stop.
  ["Call Bob.", 1, "tomorrow", "", "Call Bob."],
  ["Call Bob", 3, "please", "", "Call Bob"],
  ["Call Bob", 3, "my friend", "", "Call Bob"],
  ["Call Bob", 3, "please", ".", "Call . Bob"],
  // Something typed straight after it.
  ["", 0, "meet Jon tomorrow", ".", "."],
  ["Hi", 0, "meet Jon tomorrow", ", not before nine", "Hi, not before nine"],
  ["Hi", 0, "meet Jon tomorrow", "{Shift>}{Enter}{/Shift}typed", "Hi\ntyped"],
  // Among it: a line break is not typing into a word, and what stays keeps one space.
  [
    "Hi",
    0,
    "meet Jon tomorrow",
    "{ArrowLeft>9/}{Shift>}{Enter}{/Shift}typed",
    "Hi\ntyped",
  ],
  ["Call Bob", 3, "meet Jon now", "{ArrowLeft>4/}as", "Call Jonas Bob"],
  // "|": settled in two goes; where they meet is inside what was said, not its edge.
  ["Hi", 0, "meet Jon|tomorrow", "{ArrowLeft>9/}as", "Hi Jonas"],
] as const)
  test(`dictation: ✕ leaves no spoken word: "${typed}", said "${said}", then "${then}"`, async () => {
    const handleRef = React.createRef<TextEditHandle>();
    const screen = await markdownEditor({ handleRef });
    const box = screen.getByRole("textbox", { name: "Notes" });
    await box.click();
    if (typed) await userEvent.keyboard(typed);
    if (caretBack) await userEvent.keyboard(`{ArrowLeft>${caretBack}/}`);
    handleRef.current!.beginDictation();
    for (const words of said.split("|")) {
      handleRef.current!.commitInterim(words);
      await vi.waitFor(() =>
        expect(box.element().textContent).toContain(words),
      );
    }
    if (then) await userEvent.keyboard(then);
    handleRef.current!.discardDictation();
    await vi.waitFor(() =>
      expect((box.element() as HTMLElement).innerText.trimEnd()).toBe(left),
    );
  });

test("pendingUploads counts uploads still landing, and onPendingUploadsChange reports each change (A7)", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const onPendingUploadsChange = vi.fn();
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    onImageUpload,
    onPendingUploadsChange,
    handleRef,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteFiles(box.element(), [png()]);
  await vi.waitFor(() =>
    expect(onPendingUploadsChange).toHaveBeenLastCalledWith(1),
  );
  expect(handleRef.current!.pendingUploads()).toBe(1);
  land({ src: "/files/shot.png" });
  await vi.waitFor(() =>
    expect(onPendingUploadsChange).toHaveBeenLastCalledWith(0),
  );
  expect(handleRef.current!.pendingUploads()).toBe(0);
});

/* --- linked task items and section marks (release C) -------------------------------------------*/

test("linkedTaskId: a task item whose first inline is a task mention, else null", () => {
  const list = markdownToDoc(
    [
      "- [x] [@Order glass](mention://task/t1) — by Friday",
      "- [ ] Order hinges",
      "- [ ] Ask [@Order glass](mention://task/t2)",
      "- [ ] [@Q3 plan](mention://page/p1)",
    ].join("\n"),
  ).firstChild!;
  expect(list.type.name).toBe("taskList");
  expect(linkedTaskId(list.child(0))).toBe("t1");
  expect(linkedTaskId(list.child(1))).toBeNull();
  // Only the FIRST inline links the line; a page mention never does.
  expect(linkedTaskId(list.child(2))).toBeNull();
  expect(linkedTaskId(list.child(3))).toBeNull();
  // Anything but a task item is never linked, even when it starts with a task mention.
  const paragraph = markdownToDoc(
    "[@Order glass](mention://task/t1)",
  ).firstChild!;
  expect(linkedTaskId(paragraph)).toBeNull();
  expect(linkedTaskId(null)).toBeNull();
});

test("onTaskItemToggle: a person's tick on a linked line reaches the host; setTaskItemChecked never echoes", async () => {
  const onTaskItemToggle = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "- [ ] [@Order glass](mention://task/t1)\n- [ ] Plain line",
    onTaskItemToggle,
    handleRef: handle,
  });
  const boxes = () =>
    screen.container.querySelectorAll<HTMLElement>(
      '.ProseMirror [data-slot="checkbox"]',
    );
  boxes()[0]!.click();
  await vi.waitFor(() =>
    expect(onTaskItemToggle).toHaveBeenCalledWith("t1", true),
  );
  // An unlinked line is the document's own business.
  boxes()[1]!.click();
  await vi.waitFor(() =>
    expect(boxes()[1]).toHaveAttribute("aria-checked", "true"),
  );
  expect(onTaskItemToggle).toHaveBeenCalledTimes(1);
  // The task changed elsewhere: the host sets the box, and is not told about its own change.
  expect(handle.current!.setTaskItemChecked("t1", false)).toBe(1);
  await vi.waitFor(() =>
    expect(boxes()[0]).toHaveAttribute("aria-checked", "false"),
  );
  expect(handle.current!.setTaskItemChecked("t1", false)).toBe(0);
  expect(onTaskItemToggle).toHaveBeenCalledTimes(1);
});

test("onTaskItemToggle: a collaborator's tick is never reported to this viewer", async () => {
  const toggledA = vi.fn();
  const toggledB = vi.fn();
  const { screen } = await twoEditors(
    "- [ ] [@Order glass](mention://task/t1)",
    { a: { onTaskItemToggle: toggledA }, b: { onTaskItemToggle: toggledB } },
  );
  const box = (name: string) =>
    screen
      .getByRole("textbox", { name })
      .element()
      .querySelector<HTMLElement>('[data-slot="checkbox"]');
  await vi.waitFor(() => expect(box("B")).not.toBeNull());
  box("B")!.click();
  await vi.waitFor(() =>
    expect(box("A")).toHaveAttribute("aria-checked", "true"),
  );
  expect(toggledB).toHaveBeenCalledExactlyOnceWith("t1", true);
  expect(toggledA).not.toHaveBeenCalled();
});

test("Create N tasks: the block menu offers the selected unlinked lines; linkTaskItems writes linked lines", async () => {
  const onMakeTask = vi.fn();
  const onTaskItemToggle = vi.fn();
  const onValueChange = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass — by Friday\n- [x] Fix scaffolding",
    onMakeTask,
    onTaskItemToggle,
    onValueChange,
    handleRef: handle,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const lines = box.element().querySelectorAll("li p");
  await userEvent.click(lines[0]!);
  // From inside the first line's text into the second's.
  editorOf(box.element()).commands.setTextSelection({ from: 3, to: 31 });
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await screen.getByRole("menuitem", { name: "Create 2 tasks" }).click();
  await vi.waitFor(() => expect(onMakeTask).toHaveBeenCalledTimes(1));
  const items = onMakeTask.mock.calls[0]![0] as { key: string; text: string }[];
  expect(items.map((item) => item.text)).toEqual([
    "Order glass — by Friday",
    "Fix scaffolding",
  ]);
  // The host created T-1 ("Order glass") and T-2: the title becomes the chip, the rest stays.
  expect(
    handle.current!.linkTaskItems([
      { key: items[0]!.key, id: "t1", label: "Order glass" },
      { key: items[1]!.key, id: "t2", label: "Fix scaffolding" },
    ]),
  ).toBe(2);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [ ] [@Order glass](mention://task/t1) — by Friday\n- [x] [@Fix scaffolding](mention://task/t2)",
    ),
  );
  // The written Markdown reads back as linked lines.
  const list = markdownToDoc(lastValue(onValueChange)!).firstChild!;
  expect([linkedTaskId(list.child(0)), linkedTaskId(list.child(1))]).toEqual([
    "t1",
    "t2",
  ]);
  expect(onTaskItemToggle).not.toHaveBeenCalled();
  // A linked line no longer offers Create task, and linking it again does nothing.
  await userEvent.click(lines[0]!);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await expect
    .element(screen.getByRole("menuitem", { name: /Duplicate/ }))
    .toBeInTheDocument();
  expect(
    [...document.querySelectorAll('[role="menuitem"]')].some((item) =>
      /Make/.test(item.textContent ?? ""),
    ),
  ).toBe(false);
  expect(
    handle.current!.linkTaskItems([
      { key: items[0]!.key, id: "t9", label: "Order glass" },
    ]),
  ).toBe(0);
});

/** Create task on the `index`th checklist line through the block menu: the line it offered. */
async function makeTaskOn(
  screen: Awaited<ReturnType<typeof markdownEditor>>,
  onMakeTask: ReturnType<typeof vi.fn>,
  index: number,
) {
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  onMakeTask.mockClear();
  await userEvent.click(box.querySelectorAll("li p")[index]!);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await screen.getByRole("menuitem", { name: "Create task" }).click();
  await vi.waitFor(() => expect(onMakeTask).toHaveBeenCalledTimes(1));
  return (onMakeTask.mock.lastCall![0] as { key: string; text: string }[])[0]!;
}

/** The position of the `index`th checklist line (its task item) in `editor`'s document. */
function itemPos(editor: Editor, index: number) {
  const line = editor.view.dom.querySelectorAll("li p")[index]!;
  return editor.view.posAtDOM(line, 0) - 2;
}

test("linkTaskItems follows the offered line through edits made meanwhile, and never links a changed one", async () => {
  const onMakeTask = vi.fn();
  const onValueChange = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass — by Friday\n- [ ] Fix scaffolding",
    onMakeTask,
    onValueChange,
    handleRef: handle,
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  const offered = await makeTaskOn(screen, onMakeTask, 0);
  // While the host's dialog is open, a new unlinked line lands where the offered one was.
  editor.commands.insertContentAt(itemPos(editor, 0), {
    type: "taskItem",
    attrs: { checked: false },
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Call Bob" }] },
    ],
  });
  expect(
    handle.current!.linkTaskItems([
      { key: offered.key, id: "t1", label: "Order glass" },
    ]),
  ).toBe(1);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [ ] Call Bob\n- [ ] [@Order glass](mention://task/t1) — by Friday\n- [ ] Fix scaffolding",
    ),
  );
  // A line edited after it was offered is left as it is.
  const second = await makeTaskOn(screen, onMakeTask, 2);
  expect(second.text).toBe("Fix scaffolding");
  editor.commands.insertContentAt(itemPos(editor, 2) + 2, "Not ");
  expect(
    handle.current!.linkTaskItems([
      { key: second.key, id: "t2", label: "Fix scaffolding" },
    ]),
  ).toBe(0);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain("- [ ] Not Fix scaffolding"),
  );
  expect(lastValue(onValueChange)).not.toContain("t2");
});

test("linkTaskItems never drops a mention on the line or the text after it", async () => {
  const onMakeTask = vi.fn();
  const onValueChange = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue:
      "- [ ] Ask [@Asha Rao](mention://user/u1) — Friday\n- [ ] Ship [@Q3 plan](mention://page/p1) soon",
    onMakeTask,
    onValueChange,
    handleRef: handle,
  });
  // The title runs into a mention: the whole line stays after the chip.
  const ask = await makeTaskOn(screen, onMakeTask, 0);
  expect(
    handle.current!.linkTaskItems([
      { key: ask.key, id: "t1", label: "Ask Asha Rao" },
    ]),
  ).toBe(1);
  // A plain-text title before a mention: only the title goes.
  const ship = await makeTaskOn(screen, onMakeTask, 1);
  expect(
    handle.current!.linkTaskItems([{ key: ship.key, id: "t2", label: "Ship" }]),
  ).toBe(1);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [ ] [@Ask Asha Rao](mention://task/t1) Ask [@Asha Rao](mention://user/u1) — Friday\n- [ ] [@Ship](mention://task/t2) [@Q3 plan](mention://page/p1) soon",
    ),
  );
});

test("onTaskItemToggle: typing inside nested lines of one task whose boxes differ is not a toggle", async () => {
  const onTaskItemToggle = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue:
      "- [ ] [@Order glass](mention://task/t1)\n  - [x] [@Order glass](mention://task/t1) again",
    onTaskItemToggle,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() =>
    expect(box.querySelectorAll("li li p")).toHaveLength(1),
  );
  await userEvent.click(box.querySelector("li li p")!);
  await userEvent.keyboard("{End}!");
  await vi.waitFor(() => expect(lastValue(onValueChange)).toContain("again!"));
  expect(onTaskItemToggle).not.toHaveBeenCalled();
  // The outer line's own tick still is one.
  box.querySelector<HTMLElement>('[data-slot="checkbox"]')!.click();
  await vi.waitFor(() =>
    expect(onTaskItemToggle).toHaveBeenCalledExactlyOnceWith("t1", true),
  );
});

test("linkTaskItems: an offered line deleted meanwhile is skipped, never a line with the same text", async () => {
  const onMakeTask = vi.fn();
  const onValueChange = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass\n- [ ] Order glass",
    onMakeTask,
    onValueChange,
    handleRef: handle,
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  const first = await makeTaskOn(screen, onMakeTask, 0);
  const at = itemPos(editor, 0);
  editor.commands.deleteRange({
    from: at,
    to: at + editor.state.doc.nodeAt(at)!.nodeSize,
  });
  await vi.waitFor(() =>
    expect(editor.view.dom.querySelectorAll("li p")).toHaveLength(1),
  );
  expect(
    handle.current!.linkTaskItems([
      { key: first.key, id: "t1", label: "Order glass" },
    ]),
  ).toBe(0);
  expect(editor.view.dom.querySelector('[data-slot="inline-chip"]')).toBeNull();
});

test("linkTaskItems: two offers never take each other's task, whatever moved between them", async () => {
  const onMakeTask = vi.fn();
  const onValueChange = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass",
    onMakeTask,
    onValueChange,
    handleRef: handle,
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  const glass = await makeTaskOn(screen, onMakeTask, 0);
  // A new line lands where the offered one was, and is offered too.
  editor.commands.insertContentAt(itemPos(editor, 0), {
    type: "taskItem",
    attrs: { checked: false },
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Call Bob" }] },
    ],
  });
  const bob = await makeTaskOn(screen, onMakeTask, 0);
  expect(bob.text).toBe("Call Bob");
  expect(bob.key).not.toBe(glass.key);
  expect(
    handle.current!.linkTaskItems([
      { key: glass.key, id: "t1", label: "Order glass" },
    ]),
  ).toBe(1);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [ ] Call Bob\n- [ ] [@Order glass](mention://task/t1)",
    ),
  );
  expect(
    handle.current!.linkTaskItems([
      { key: bob.key, id: "t2", label: "Call Bob" },
    ]),
  ).toBe(1);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [ ] [@Call Bob](mention://task/t2)\n- [ ] [@Order glass](mention://task/t1)",
    ),
  );
});

test("onTaskItemToggle: a checked line of the same task pasted over an unchecked one is not a toggle", async () => {
  const onTaskItemToggle = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue:
      "- [ ] [@Order glass](mention://task/t1)\n- [x] [@Order glass](mention://task/t1) copy",
    onTaskItemToggle,
    onValueChange,
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  await vi.waitFor(() =>
    expect(editor.view.dom.querySelectorAll("li p")).toHaveLength(2),
  );
  editor.commands.setNodeSelection(itemPos(editor, 1));
  const { dom } = editor.view.serializeForClipboard(
    editor.state.selection.content(),
  );
  editor.commands.setNodeSelection(itemPos(editor, 0));
  editor.view.pasteHTML(dom.innerHTML);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).not.toContain("- [ ]"),
  );
  expect(onTaskItemToggle).not.toHaveBeenCalled();
});

/** The clipboard HTML of the `index`th checklist line, as copying it writes it. */
function copyLine(editor: Editor, index: number) {
  editor.commands.setNodeSelection(itemPos(editor, index));
  return editor.view.serializeForClipboard(editor.state.selection.content()).dom
    .innerHTML;
}

test("onTaskItemToggle: a copy of the line pasted back over it after a tick is a new line, not a toggle", async () => {
  const onTaskItemToggle = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "- [x] [@Order glass](mention://task/t1)",
    onTaskItemToggle,
    onValueChange,
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  await vi.waitFor(() =>
    expect(editor.view.dom.querySelectorAll("li p")).toHaveLength(1),
  );
  // The line has an id, as one linked through Create task does.
  editor.view.dispatch(
    editor.state.tr.setNodeAttribute(itemPos(editor, 0), "blockId", "line1"),
  );
  const copy = copyLine(editor, 0);
  expect(copy).toContain('data-blockid="line1"');
  editor.view.dom.querySelector<HTMLElement>('[data-slot="checkbox"]')!.click();
  await vi.waitFor(() =>
    expect(onTaskItemToggle).toHaveBeenCalledExactlyOnceWith("t1", false),
  );
  editor.commands.setNodeSelection(itemPos(editor, 0));
  editor.view.pasteHTML(copy);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [x] [@Order glass](mention://task/t1)",
    ),
  );
  expect(onTaskItemToggle).toHaveBeenCalledTimes(1);
});

test("linkTaskItems: a pasted copy of an offered line is never linked through the offer", async () => {
  const onMakeTask = vi.fn();
  const onValueChange = vi.fn();
  const handle = React.createRef<TextEditHandle>();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass\n- [ ] Fix scaffolding",
    onMakeTask,
    onValueChange,
    handleRef: handle,
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  const offered = await makeTaskOn(screen, onMakeTask, 0);
  const copy = copyLine(editor, 0);
  const at = itemPos(editor, 0);
  editor.commands.deleteRange({
    from: at,
    to: at + editor.state.doc.nodeAt(at)!.nodeSize,
  });
  editor.commands.setNodeSelection(itemPos(editor, 0));
  editor.view.pasteHTML(copy);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("- [ ] Order glass"),
  );
  expect(
    handle.current!.linkTaskItems([
      { key: offered.key, id: "t1", label: "Order glass" },
    ]),
  ).toBe(0);
  expect(editor.view.dom.querySelector('[data-slot="inline-chip"]')).toBeNull();
});

test("Create task is absent without onMakeTask", async () => {
  const screen = await markdownEditor({ defaultValue: "- [ ] Order glass" });
  await userEvent.click(
    screen
      .getByRole("textbox", { name: "Notes" })
      .element()
      .querySelector("p")!,
  );
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await expect
    .element(screen.getByRole("menuitem", { name: /Duplicate/ }))
    .toBeInTheDocument();
  expect(
    [...document.querySelectorAll('[role="menuitem"]')].some((item) =>
      /Make/.test(item.textContent ?? ""),
    ),
  ).toBe(false);
});

test("sectionMarks: the marked heading's section to the next # to ### heading of any level wears the bar; the marker calls onSectionMark", async () => {
  const onSectionMark = vi.fn();
  const onValueChange = vi.fn();
  const marks = [
    { key: "s1", tone: "warning" as const, label: "May be out of date" },
  ];
  const html =
    '<p>Intro</p><h2 data-blockid="s1">Pricing</h2><p>Glass</p><h4>Note</h4><p>Ink</p><h3>Detail</h3><p>Frames</p><h2 data-blockid="s2">Scope</h2><p>Later</p>';
  const screen = await render(
    <TextEdit
      aria-label="Doc"
      defaultValue={html}
      sectionMarks={marks}
      onSectionMark={onSectionMark}
      onValueChange={onValueChange}
    />,
  );
  const box = () =>
    screen.getByRole("textbox", { name: "Doc" }).element() as HTMLElement;
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  const marked = () =>
    [...box().querySelectorAll<HTMLElement>(":scope > *")]
      .filter((block) => block.hasAttribute("data-section-mark"))
      .map((block) => block.textContent);
  // Flat sections: a #### is a block of its section; the ### under it starts the next one.
  await vi.waitFor(() =>
    expect(marked()).toEqual(["Pricing", "Glass", "Note", "Ink"]),
  );
  const marker = box().querySelector<HTMLElement>(
    '[data-slot="text-edit-section-mark"]',
  )!;
  expect(marker).toHaveAttribute("aria-label", "May be out of date");
  expect(marker.closest("h2")?.textContent).toBe("Pricing");
  // A decoration: the heading's text starts where an unmarked heading's does.
  const pricing = box().querySelector("h2")!;
  const scope = box().querySelectorAll("h2")[1]!;
  expect(
    pricing.getBoundingClientRect().left - scope.getBoundingClientRect().left,
  ).toBe(0);
  await userEvent.click(marker);
  expect(onSectionMark).toHaveBeenCalledExactlyOnceWith("s1");
  // A new block typed inside the section joins it; nothing reaches the document.
  // The end of "Ink", the section's last block.
  const ink = box().querySelectorAll("p")[2]!;
  await userEvent.click(ink);
  await userEvent.keyboard("{End}");
  await userEvent.keyboard("{Enter}More");
  await vi.waitFor(() =>
    expect(marked()).toEqual(["Pricing", "Glass", "Note", "Ink", "More"]),
  );
  expect(lastValue(onValueChange)).not.toContain("section");
  // No marks: no decorations.
  await screen.rerender(
    <TextEdit
      aria-label="Doc"
      defaultValue={html}
      sectionMarks={[]}
      onSectionMark={onSectionMark}
      onValueChange={onValueChange}
    />,
  );
  await vi.waitFor(() => expect(marked()).toEqual([]));
  expect(
    box().querySelector('[data-slot="text-edit-section-mark"]'),
  ).toBeNull();
});

test("headingLinkHref: the hovered heading's # sits in the gutter before its text, the grip beyond it; a press copies the absolute link", async () => {
  const writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  onTestFinished(() => writeText.mockRestore());
  const screen = await render(
    <TextEdit
      aria-label="Doc"
      defaultValue="<h2>Pricing</h2><p>Text</p>"
      headingLinkHref={(anchor) => `#${anchor.slug}`}
    />,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror h2")).not.toBeNull(),
  );
  const heading =
    screen.container.querySelector<HTMLElement>(".ProseMirror h2")!;
  // Move onto the paragraph first: a pointer already resting where the heading lands sends no
  // move of its own.
  await userEvent.hover(
    screen.container.querySelector<HTMLElement>(".ProseMirror p")!,
  );
  await userEvent.hover(heading);
  const link = screen.getByRole("button", { name: "Copy link to “Pricing”" });
  await expect.element(link).toBeVisible();
  // The harness compiles no Tailwind: read the placement the editor writes (a 24px box, 2px clear).
  const text = heading.getBoundingClientRect();
  const left = Number.parseFloat((link.element() as HTMLElement).style.left);
  expect(left).toBe(text.left - 26);
  const grip = document.querySelector<HTMLElement>(
    '[data-slot="text-edit-block-handle"]',
  );
  if (grip)
    expect(
      Number.parseFloat(grip.style.left) + Number.parseFloat(grip.style.width),
    ).toBeLessThanOrEqual(left);
  await link.click();
  expect(writeText).toHaveBeenCalledWith(
    new URL("#pricing", window.location.href).href,
  );
});

test("a modal over the editor hides its floating layer; an editor inside the modal keeps its own live, in the modal's portal", async () => {
  function Page({ open }: { open: boolean }) {
    return (
      <>
        <TextEdit aria-label="Behind" defaultValue="<p>One</p>" />
        <Dialog open={open}>
          <DialogContent>
            <DialogTitle>Note</DialogTitle>
            <TextEdit aria-label="Inside" defaultValue="<p>Two</p>" />
          </DialogContent>
        </Dialog>
      </>
    );
  }
  const screen = await render(<Page open={false} />);
  // The editor behind the modal portals its layer to <body>; the one inside, into the modal's
  // portal.
  const layerOf = (name: "Behind" | "Inside") =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="text-edit-layer"]',
      ),
    ].find(
      (layer) =>
        (layer.closest("[data-base-ui-portal]") !== null) ===
        (name === "Inside"),
    );
  await vi.waitFor(() => expect(layerOf("Behind")).toBeDefined());
  expect(layerOf("Behind")!.hidden).toBe(false);
  await screen.rerender(<Page open />);
  await vi.waitFor(() => expect(layerOf("Inside")).toBeDefined());
  // The editor behind the modal: its layer hides.
  await vi.waitFor(() => expect(layerOf("Behind")!.hidden).toBe(true));
  // The editor in the modal: its layer sits in the modal's portal, shown and never inert.
  const inside = layerOf("Inside")!;
  expect(inside.hidden).toBe(false);
  expect(inside.closest("[inert]")).toBeNull();
  expect(inside.closest('[aria-hidden="true"]')).toBeNull();
  await screen.rerender(<Page open={false} />);
  await vi.waitFor(() => expect(layerOf("Behind")!.hidden).toBe(false));
});

/* --- collaboration ----------------------------------------------------------------------------*/

/** Two Yjs documents kept in sync in memory, as a server would, each with its own awareness. */
function sharedDocument(markdown = "") {
  const a = new Y.Doc();
  const b = new Y.Doc();
  // Updates relay at once, or — while `hold` is on — wait for `flush`, as on a slow network.
  let hold = false;
  const queued: [Y.Doc, Uint8Array][] = [];
  const send = (to: Y.Doc, update: Uint8Array) => {
    if (hold) queued.push([to, update]);
    else Y.applyUpdate(to, update, "peer");
  };
  a.on("update", (update: Uint8Array, origin: unknown) => {
    if (origin !== "peer") send(b, update);
  });
  b.on("update", (update: Uint8Array, origin: unknown) => {
    if (origin !== "peer") send(a, update);
  });
  const network = {
    hold: (on: boolean) => {
      hold = on;
    },
    flush: () => {
      for (const [to, update] of queued.splice(0))
        Y.applyUpdate(to, update, "peer");
    },
  };
  if (markdown)
    prosemirrorToYXmlFragment(
      markdownToDoc(markdown),
      a.getXmlFragment("default"),
    );
  // Each side's awareness (carets, names) relayed to the other, as a server relays it.
  const awareness = { a: new Awareness(a), b: new Awareness(b) };
  const relay = (from: Awareness, to: Awareness) =>
    from.on(
      "update",
      (
        {
          added,
          updated,
          removed,
        }: Record<"added" | "updated" | "removed", number[]>,
        origin: unknown,
      ) => {
        if (origin === "peer") return;
        const changed = [...added, ...updated, ...removed];
        applyAwarenessUpdate(to, encodeAwarenessUpdate(from, changed), "peer");
      },
    );
  relay(awareness.a, awareness.b);
  relay(awareness.b, awareness.a);
  onTestFinished(() => {
    awareness.a.destroy();
    awareness.b.destroy();
  });
  const asha = { id: "u1", name: "Asha Rao", hue: "green" as const };
  const ben = { id: "u2", name: "Ben Ito", hue: "orange" as const };
  return {
    a,
    b,
    network,
    awareness,
    collaboration: (side: "a" | "b") => ({
      document: side === "a" ? a : b,
      provider: {
        awareness: awareness[side],
        on: () => undefined,
        off: () => undefined,
      },
      user: side === "a" ? asha : ben,
      // The server's word on who each connection is (by awareness client id).
      peer: (clientId: number) =>
        clientId === a.clientID ? asha : clientId === b.clientID ? ben : null,
    }),
  };
}

/** An editor's text without collaborators' caret labels (they sit in the editor's DOM). */
function visibleText(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  for (const caret of copy.querySelectorAll('[data-slot="text-edit-caret"]'))
    caret.remove();
  return copy.textContent ?? "";
}

/** The shared document's text, read from Yjs. */
const sharedText = (doc: Y.Doc) =>
  yXmlFragmentToProseMirrorRootNode(
    doc.getXmlFragment("default"),
    textEditSchema(),
  ).textContent;

async function twoEditors(
  markdown: string,
  props: {
    a?: Partial<React.ComponentProps<typeof TextEdit>>;
    b?: Partial<React.ComponentProps<typeof TextEdit>>;
  } = {},
) {
  const shared = sharedDocument(markdown);
  const screen = await render(
    <>
      <TextEdit
        format="markdown"
        aria-label="A"
        collaboration={shared.collaboration("a")}
        {...props.a}
      />
      <TextEdit
        format="markdown"
        aria-label="B"
        collaboration={shared.collaboration("b")}
        {...props.b}
      />
      <button type="button">Outside</button>
    </>,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelectorAll(".ProseMirror")).toHaveLength(2),
  );
  return { screen, shared };
}

test("collaboration: two editors share one document live; ⌘Z undoes only this viewer's own typing", async () => {
  const { screen, shared } = await twoEditors("Hello");
  const a = screen.getByRole("textbox", { name: "A" });
  const b = screen.getByRole("textbox", { name: "B" });
  await vi.waitFor(() => expect(visibleText(b.element())).toBe("Hello"));
  await a.click();
  await userEvent.keyboard(`${END} from A`);
  await vi.waitFor(() => expect(visibleText(b.element())).toBe("Hello from A"));
  await b.click();
  await userEvent.keyboard(`${END} and B`);
  await vi.waitFor(() =>
    expect(visibleText(a.element())).toBe("Hello from A and B"),
  );
  // A collaborator's caret shows in their hue, named — never a colour string.
  await vi.waitFor(() =>
    expect(
      a.element().querySelector('[data-slot="text-edit-caret"]')?.className,
    ).toContain("border-tag-orange"),
  );
  await a.click();
  // Typing is grouped into undo steps by time (Yjs's 500 ms capture window); on a loaded machine
  // " from A" can span two steps. Undo until A's typing is gone: once A's own history is empty,
  // another ⌘Z must change nothing, and B's typing stays.
  for (let press = 0; press < 3; press++)
    await userEvent.keyboard(`{${MOD}>}z{/${MOD}}`);
  await vi.waitFor(() => expect(sharedText(shared.a)).toBe("Hello and B"));
  expect(sharedText(shared.b)).toBe("Hello and B");
});

/** An editor's top-level blocks' text, collaborators' caret labels left out. */
const blockTexts = (element: Element) =>
  [...element.children].map((block) => visibleText(block));

test("collaboration: a key pressed before the editor read a click's caret acts at that caret, not at the document's start", async () => {
  const { screen } = await twoEditors("First\n\nSecond\n\nThird");
  const a = screen.getByRole("textbox", { name: "A" });
  await vi.waitFor(() =>
    expect(blockTexts(a.element())).toEqual(["First", "Second", "Third"]),
  );
  // As a click leaves it: focus in the editor and the browser's caret at the end of "Second",
  // its `selectionchange` still queued — Enter arrives in the same task, before it runs.
  const second = a.element().children[1]!.firstChild!;
  (a.element() as HTMLElement).focus();
  window.getSelection()!.collapse(second, second.textContent!.length);
  a.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      code: "Enter",
      keyCode: 13,
      bubbles: true,
      cancelable: true,
    }),
  );
  await userEvent.keyboard("Fourth");
  await vi.waitFor(() =>
    expect(blockTexts(a.element())).toEqual([
      "First",
      "Second",
      "Fourth",
      "Third",
    ]),
  );
});

test("dictation in a shared document: a collaborator's change keeps the unsettled words where they were", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen } = await twoEditors("Hello", { a: { handleRef } });
  const a = screen.getByRole("textbox", { name: "A" });
  const b = screen.getByRole("textbox", { name: "B" });
  await a.click();
  await userEvent.keyboard(END);
  handleRef.current!.setInterim("wor");
  await b.click();
  await userEvent.keyboard("{ControlOrMeta>}{ArrowUp}{/ControlOrMeta}X");
  const docOf = () =>
    (editorOf(a.element()) as unknown as Editor).state.doc.textContent;
  await vi.waitFor(() => expect(docOf()).toBe("XHello"));
  // The words still follow "Hello", and are not in the shared text.
  const interim = a.element().querySelector('[data-slot="text-edit-interim"]')!;
  expect(interim.previousSibling?.textContent).toMatch(/Hello$/);
  handleRef.current!.commitInterim("world");
  await vi.waitFor(() => expect(docOf()).toBe("XHello world"));
});

test("a shortcut pressed before the editor read a moved caret acts where the caret is now (⌘A out of a code block)", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue={"```\ncode\n```\n\nPara"}
    />,
  );
  await screen.getByRole("textbox", { name: "Doc" }).click();
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector<HTMLElement>(".ProseMirror");
    expect(pm?.querySelector("pre")).toBeTruthy();
    return pm!;
  });
  const editor = editorOf(root) as unknown as Editor;
  // The editor's caret in the code block…
  editor.commands.setTextSelection(2);
  // …then the browser's caret moved into "Para", its `selectionchange` still queued.
  const para = [...root.querySelectorAll("p")].at(-1)!.firstChild!;
  window.getSelection()!.collapse(para, 2);
  root.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "a",
      code: "KeyA",
      keyCode: 65,
      metaKey: MAC,
      ctrlKey: !MAC,
      bubbles: true,
      cancelable: true,
    }),
  );
  // ⌘A from "Para" selects the whole document, not the code block the caret had left.
  const { from, to } = editor.state.selection;
  expect([from, to]).toEqual([0, editor.state.doc.content.size]);
});

test("collaboration: clearHistory leaves ⌘Z nothing to undo once the text was replaced underneath", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("v1 alpha", { a: { handleRef } });
  const a = screen.getByRole("textbox", { name: "A" });
  await vi.waitFor(() => expect(visibleText(a.element())).toBe("v1 alpha"));
  // A's own edits: "v1 alpha" becomes "v2 one".
  await a.click();
  await userEvent.keyboard(
    `${END}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}one`,
  );
  await userEvent.keyboard("{Home}{ArrowRight}{Delete}2");
  await vi.waitFor(() => expect(sharedText(shared.b)).toBe("v2 one"));
  // B puts the old text back, changing only what differs — as a version restore does.
  shared.b.transact(() =>
    prosemirrorToYXmlFragment(
      markdownToDoc("v1 alpha"),
      shared.b.getXmlFragment("default"),
    ),
  );
  await vi.waitFor(() => expect(sharedText(shared.a)).toBe("v1 alpha"));
  handleRef.current!.clearHistory();
  await a.click();
  await userEvent.keyboard(`{${MOD}>}z{/${MOD}}{${MOD}>}z{/${MOD}}`);
  // Undoing A's edits onto the restored text would splice "v2"/"one" into "v1 alpha".
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(sharedText(shared.a)).toBe("v1 alpha");
  expect(sharedText(shared.b)).toBe("v1 alpha");
});

test("collaboration: Escape blurs, and a read-only viewer sees live text in a document, not a field", async () => {
  const { screen } = await twoEditors("Shared", { b: { readOnly: true } });
  const a = screen.getByRole("textbox", { name: "A" });
  const viewer = screen.getByRole("document", { name: "B" });
  await a.click();
  await userEvent.keyboard(`${END} text`);
  await userEvent.keyboard("{Escape}");
  // Tiptap's blur lands a frame later (requestAnimationFrame): wait for it.
  await vi.waitFor(() =>
    expect(a.element().contains(document.activeElement)).toBe(false),
  );
  expect(visibleText(a.element())).toBe("Shared text");
  await vi.waitFor(() =>
    expect(visibleText(viewer.element())).toBe("Shared text"),
  );
  expect(screen.container.querySelectorAll('[role="textbox"]')).toHaveLength(1);
});

test("collaboration: a viewer folds a toggle for themselves only — no change reaches the document (B7)", async () => {
  const { screen, shared } = await twoEditors(
    "<details open><summary>Title</summary>\n\nBody\n\n</details>",
    { b: { readOnly: true } },
  );
  await vi.waitFor(() =>
    expect(
      screen.container.querySelectorAll('[data-slot="toggle"][data-open]'),
    ).toHaveLength(2),
  );
  const updates = vi.fn();
  shared.b.on("update", updates);
  const [, viewerToggle] = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="toggle"]',
  );
  await userEvent.click(
    viewerToggle!.querySelector<HTMLElement>('[data-slot="toggle-chevron"]')!,
  );
  await vi.waitFor(() => expect(viewerToggle).not.toHaveAttribute("data-open"));
  const [editorToggle] = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="toggle"]',
  );
  expect(editorToggle).toHaveAttribute("data-open");
  expect(updates).not.toHaveBeenCalled();
  // "Open by default" is the author's choice for everyone: a document change, from the block menu
  // (the toggle has no menu of its own).
  expect(
    editorToggle!.querySelector('[data-slot="toggle-options"]'),
  ).toBeNull();
  await screen.getByRole("textbox", { name: "A" }).click();
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await userEvent.click(
    await vi.waitFor(() => {
      const item = [
        ...document.querySelectorAll('[role="menuitemcheckbox"]'),
      ].find((each) => each.textContent?.includes("Open by default"));
      expect(item).toBeDefined();
      return item as HTMLElement;
    }),
  );
  await vi.waitFor(() => expect(updates).toHaveBeenCalled());
  await vi.waitFor(() => expect(editorToggle).not.toHaveAttribute("data-open"));
});

test("collaboration: a record mention is stored without its title, and each reader's chip labels it", async () => {
  const search = async (): Promise<MentionOption[]> => [
    { kind: "page", id: "p1", label: "Q3 plan" },
  ];
  const { screen, shared } = await twoEditors("", {
    a: {
      mentions: { kinds: mentionKinds("page"), search },
      mentionLabel: () => "Q3 plan",
    },
    b: { mentionLabel: () => null },
  });
  await screen.getByRole("textbox", { name: "A" }).click();
  await userEvent.keyboard("@Q3");
  await vi.waitFor(() =>
    expect(mentionMenu()?.textContent).toContain("Q3 plan"),
  );
  await userEvent.keyboard("{Enter}");
  const mention = () =>
    yXmlFragmentToProseMirrorRootNode(
      shared.b.getXmlFragment("default"),
      textEditSchema(),
    ).firstChild?.firstChild;
  await vi.waitFor(() => expect(mention()?.type.name).toBe("mention"));
  expect(mention()!.attrs).toMatchObject({ kind: "page", id: "p1", label: "" });
  const chips = screen.container.querySelectorAll('[data-slot="inline-chip"]');
  await vi.waitFor(() => expect(chips[0]?.textContent).toContain("Q3 plan"));
  // A reader the host gives no label sees a placeholder, never someone else's title.
  await vi.waitFor(() =>
    expect(
      screen.container.querySelectorAll('[data-slot="inline-chip"]')[1]
        ?.textContent,
    ).toContain("…"),
  );
});

test("collaboration: a highlight placed by Yjs positions follows a collaborator's edit before it", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("alpha beta gamma", {
    a: { handleRef },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  // Select "beta" (offsets 6–10 in the paragraph).
  const anchor = await anchorOf(a.element(), handleRef, 6, 10, "beta");
  expect(anchor.y?.start).toBeInstanceOf(Uint8Array);
  // A third viewer of the same document draws the highlight from its Yjs positions.
  const viewer = await render(
    <TextEdit
      format="markdown"
      aria-label="C"
      readOnly
      collaboration={{
        document: shared.b,
        provider: {
          awareness: new Awareness(shared.b),
          on: () => undefined,
          off: () => undefined,
        },
        user: { id: "u3", name: "Cal", hue: "blue" },
      }}
      annotations={[{ id: "c1", anchor }]}
    />,
  );
  const highlight = () =>
    viewer.container.querySelector('[data-annotation="c1"]')?.textContent;
  await vi.waitFor(() => expect(highlight()).toBe("beta"));
  // A collaborator types before it: the highlight stays on its words.
  await a.click();
  await userEvent.keyboard(`{${MOD}>}{ArrowUp}{/${MOD}}`);
  await userEvent.keyboard("{Home}new ");
  await vi.waitFor(() =>
    expect(viewer.container.querySelector(".ProseMirror")?.textContent).toBe(
      "new alpha beta gamma",
    ),
  );
  await vi.waitFor(() => expect(highlight()).toBe("beta"));
});

/** The shared document's first paragraph's text, as Yjs holds it. */
const sharedParagraph = (doc: Y.Doc) =>
  (doc.getXmlFragment("default").get(0) as Y.XmlElement).get(0) as Y.XmlText;

test("collaboration: a Yjs highlight takes text typed inside it, and is orphaned once its quote is deleted", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("alpha beta gamma", {
    a: { handleRef },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  const anchor = await anchorOf(a.element(), handleRef, 6, 10, "beta");
  const onAnnotationsLayout = vi.fn();
  const viewer = await render(
    <TextEdit
      format="markdown"
      aria-label="C"
      readOnly
      collaboration={{
        document: shared.b,
        provider: {
          awareness: new Awareness(shared.b),
          on: () => undefined,
          off: () => undefined,
        },
        user: { id: "u3", name: "Cal", hue: "blue" },
      }}
      annotations={[{ id: "c1", anchor }]}
      onAnnotationsLayout={onAnnotationsLayout}
    />,
  );
  const highlight = () =>
    viewer.container.querySelector('[data-annotation="c1"]')?.textContent;
  await vi.waitFor(() => expect(highlight()).toBe("beta"));
  // The layout's anchor keeps its Yjs positions: persisting it never drops them.
  await vi.waitFor(() =>
    expect(
      onAnnotationsLayout.mock.calls.at(-1)?.[0]?.[0]?.anchor?.y?.end,
    ).toBeInstanceOf(Uint8Array),
  );
  // A collaborator types before the quote's last character: it is inside the highlight.
  sharedParagraph(shared.a).insert(9, "XYZ");
  await vi.waitFor(() => expect(highlight()).toBe("betXYZa"));
  // The whole quote deleted: the highlight is orphaned, never moved onto the next word.
  sharedParagraph(shared.a).delete(6, 7);
  await vi.waitFor(() =>
    expect(viewer.container.querySelector(".ProseMirror")?.textContent).toBe(
      "alpha  gamma",
    ),
  );
  await vi.waitFor(() => expect(highlight()).toBeUndefined());
});

test("collaboration: a pasted record mention keeps no title in the shared document", async () => {
  const { screen, shared } = await twoEditors("", {
    a: { mentionLabel: () => null },
    b: { mentionLabel: () => null },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  const data = new DataTransfer();
  data.setData("text/plain", "See [@Secret acquisition](mention://page/p1)");
  a.element().dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    }),
  );
  const mention = () => {
    let found: { attrs: Record<string, unknown> } | null = null;
    yXmlFragmentToProseMirrorRootNode(
      shared.b.getXmlFragment("default"),
      textEditSchema(),
    ).descendants((node) => {
      if (node.type.name === "mention") found = node;
    });
    return found as { attrs: Record<string, unknown> } | null;
  };
  await vi.waitFor(() => expect(mention()).not.toBeNull());
  expect(mention()!.attrs).toMatchObject({ kind: "page", id: "p1", label: "" });
  expect(screen.container.textContent).not.toContain("Secret");
});

test("collaboration: an upload lands even when a collaborator changes its paragraph meanwhile", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("alpha beta", {
    a: { onImageUpload, handleRef },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  await userEvent.keyboard(END);
  pasteFiles(a.element(), [png()]);
  await vi.waitFor(() =>
    expect(a.element().querySelector("[data-uploading]")).not.toBeNull(),
  );
  // A collaborator edits the same paragraph: Yjs replaces it in this editor.
  sharedParagraph(shared.b).insert(0, "new ");
  await vi.waitFor(() =>
    expect(visibleText(a.element())).toContain("new alpha beta"),
  );
  expect(a.element().querySelector("[data-uploading]")).not.toBeNull();
  expect(handleRef.current!.pendingUploads()).toBe(1);
  land({ src: "/api/files/f1" });
  await vi.waitFor(() => {
    let image = false;
    yXmlFragmentToProseMirrorRootNode(
      shared.b.getXmlFragment("default"),
      textEditSchema(),
    ).descendants((node) => {
      if (node.type.name === "image") image = true;
    });
    expect(image).toBe(true);
  });
  expect(handleRef.current!.pendingUploads()).toBe(0);
});

test("collaboration: a caret's name comes from the server's identity, never from what a client claims", async () => {
  const { screen, shared } = await twoEditors("Hello");
  await screen.getByRole("textbox", { name: "B" }).click();
  // B claims to be Asha, and an agent.
  shared.awareness.b.setLocalStateField("user", {
    id: "u1",
    name: "Asha Rao",
    hue: "green",
    kind: "agent",
  });
  const a = screen.getByRole("textbox", { name: "A" }).element();
  await vi.waitFor(() =>
    expect(
      a.querySelector('[data-slot="text-edit-caret-label"]')?.textContent,
    ).toBe("Ben Ito"),
  );
  expect(a.querySelector('[data-slot="text-edit-caret"]')?.className).toContain(
    "border-tag-orange",
  );
});

test("collaboration: a read-only viewer never assigns block ids — the server owns them", async () => {
  const shared = sharedDocument();
  prosemirrorToYXmlFragment(
    textEditSchema().nodeFromJSON({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "No id" }] },
      ],
    }),
    shared.a.getXmlFragment("default"),
  );
  const updates = vi.fn();
  shared.b.on("update", updates);
  const collaboration = {
    ...shared.collaboration("b"),
    provider: {
      awareness: new Awareness(shared.b),
      on: (_event: "synced", listener: () => void) => setTimeout(listener, 0),
      off: () => undefined,
    },
  };
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="C"
      readOnly
      collaboration={collaboration}
    />,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")?.textContent).toBe(
      "No id",
    ),
  );
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(updates).not.toHaveBeenCalled();
});

test("collaboration: a collaborator's edit leaves an open slash menu open", async () => {
  const { screen, shared } = await twoEditors("First\n\nSecond");
  await screen.getByRole("textbox", { name: "A" }).click();
  await userEvent.keyboard(`${END}{Enter}/hea`);
  await vi.waitFor(() => expect(slashMenu()).not.toBeNull());
  sharedParagraph(shared.b).insert(0, "B ");
  await vi.waitFor(() =>
    expect(
      visibleText(screen.getByRole("textbox", { name: "A" }).element()),
    ).toContain("B First"),
  );
  expect(slashMenu()).not.toBeNull();
  expect(slashMenu()!.textContent).toMatch(/Heading/);
});

/** The Tiptap editor behind an editor surface (Tiptap keeps it on its contenteditable). */
function editorOf(box: Element) {
  return (
    (box.closest(".ProseMirror") ??
      box.querySelector(".ProseMirror")) as unknown as {
      editor: {
        commands: {
          setTextSelection: (
            at: number | { from: number; to: number },
          ) => boolean;
          insertContent: (text: string) => boolean;
        };
        chain: () => {
          setTextSelection: (pos: number) => {
            setNode: (
              type: string,
              attrs: Record<string, unknown>,
            ) => { run: () => boolean };
          };
        };
      };
    }
  ).editor;
}

/**
 * Select `from`–`to` of an editor's first paragraph text and read its anchor from `handleRef`.
 * The selection is set through the editor's commands: a DOM selection reaches it asynchronously.
 */
async function anchorOf(
  box: Element,
  handleRef: React.RefObject<TextEditHandle | null>,
  from: number,
  to: number,
  quote: string,
) {
  editorOf(box).commands.setTextSelection({ from: from + 1, to: to + 1 });
  return vi.waitFor(() => {
    const found = handleRef.current!.getAnchorForSelection();
    expect(found?.quote).toBe(quote);
    return found!;
  });
}

/** A read-only third viewer of `doc` drawing one highlight (`c1`) from `anchor`. */
async function highlightViewer(doc: Y.Doc, anchor: TextEditAnchor) {
  const viewer = await render(
    <TextEdit
      format="markdown"
      aria-label="C"
      readOnly
      collaboration={{
        document: doc,
        provider: {
          awareness: new Awareness(doc),
          on: () => undefined,
          off: () => undefined,
        },
        user: { id: "u3", name: "Cal", hue: "blue" },
      }}
      annotations={[{ id: "c1", anchor }]}
    />,
  );
  return {
    text: () => viewer.container.querySelector(".ProseMirror")?.textContent,
    highlight: () =>
      viewer.container.querySelector('[data-annotation="c1"]')?.textContent,
  };
}

test("collaboration: a highlight on the document's first word survives a collaborator's edit", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("beta gamma", {
    a: { handleRef },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  const anchor = await anchorOf(a.element(), handleRef, 0, 4, "beta");
  const viewer = await highlightViewer(shared.b, anchor);
  await vi.waitFor(() => expect(viewer.highlight()).toBe("beta"));
  sharedParagraph(shared.a).insert(10, " delta");
  await vi.waitFor(() => expect(viewer.text()).toBe("beta gamma delta"));
  await vi.waitFor(() => expect(viewer.highlight()).toBe("beta"));
});

test("collaboration: a reopened highlight whose quote was deleted stays orphaned — never moved to another occurrence", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("one beta two beta", {
    a: { handleRef },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  const anchor = await anchorOf(a.element(), handleRef, 4, 8, "beta");
  sharedParagraph(shared.a).delete(4, 4);
  const viewer = await highlightViewer(shared.b, anchor);
  await vi.waitFor(() => expect(viewer.text()).toBe("one  two beta"));
  await vi.waitFor(() => expect(viewer.highlight()).toBeUndefined());
});

test("collaboration: an upload survives its paragraph turned heading here, then a collaborator's edit", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const { screen, shared } = await twoEditors("intro\n\nalpha beta", {
    a: { onImageUpload },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await a.click();
  // The editor's own commands place the caret and change the block: keyboard shortcuts for
  // "end of line" differ by platform, and a DOM selection reaches the editor asynchronously.
  const editor = editorOf(a.element());
  editor.commands.setTextSelection(18); // the end of "alpha beta"
  pasteFiles(a.element(), [png()]);
  await vi.waitFor(() =>
    expect(
      a.element().querySelectorAll("p")[1]?.querySelector("[data-uploading]"),
    ).not.toBeNull(),
  );
  // This person turns the paragraph into a heading: Yjs rebuilds the block.
  editor.chain().setTextSelection(9).setNode("heading", { level: 1 }).run();
  await vi.waitFor(() =>
    expect(a.element().querySelector("h1")).not.toBeNull(),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  (
    (shared.b.getXmlFragment("default").get(1) as Y.XmlElement).get(
      0,
    ) as Y.XmlText
  ).insert(0, "new ");
  await vi.waitFor(() =>
    expect(visibleText(a.element())).toContain("new alpha beta"),
  );
  // Still where it was put: at the end of the heading's text, not pushed out of the block.
  await vi.waitFor(() =>
    expect(a.element().querySelector("h1 [data-uploading]")).not.toBeNull(),
  );
  land({ src: "/api/files/f1" });
  await vi.waitFor(() => {
    let image = false;
    yXmlFragmentToProseMirrorRootNode(
      shared.b.getXmlFragment("default"),
      textEditSchema(),
    ).descendants((node) => {
      if (node.type.name === "image") image = true;
    });
    expect(image).toBe(true);
  });
});

for (const [block, markdown] of [
  ["paragraph", "Go"],
  ["heading", "# Go"],
] as const)
  test(`collaboration: two people typing at the same place in a ${block} each keep their own characters in order`, async () => {
    const { screen, shared } = await twoEditors(markdown);
    const a = editorOf(screen.getByRole("textbox", { name: "A" }).element());
    const b = editorOf(screen.getByRole("textbox", { name: "B" }).element());
    // Both carets at the end of the paragraph.
    a.commands.setTextSelection(3);
    b.commands.setTextSelection(3);
    // Each types a character before seeing the other's, eight times over.
    shared.network.hold(true);
    for (const [mine, theirs] of [..."abcdefgh"].map((ch, i) => [
      ch,
      String(i + 1),
    ])) {
      a.commands.insertContent(mine!);
      b.commands.insertContent(theirs!);
      shared.network.flush();
    }
    shared.network.hold(false);
    const text = sharedText(shared.a);
    expect(sharedText(shared.b)).toBe(text);
    // Interleaved however Yjs orders them, but each person's own characters in typing order.
    expect(text.replace(/[^a-h]/g, "")).toBe("abcdefgh");
    expect(text.replace(/[^1-8]/g, "")).toBe("12345678");
  });

/* --- version diff -----------------------------------------------------------------------------*/

test("diff: node views carry their change, nothing is ever saved, `value` never replaces it, Copy code skips removed lines", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  onTestFinished(() => writeText.mockRestore());
  const toggle = markdownToDoc(
    "<details open><summary>Steps</summary>\n\nBody\n\n</details>",
  ).toJSON().content![0]!;
  const doc = {
    type: "doc",
    content: [
      {
        type: "codeBlock",
        attrs: { language: null },
        content: [
          { type: "text", text: "kept();\n" },
          {
            type: "text",
            text: "removed();",
            marks: [
              { type: "ychange", attrs: { type: "removed", user: null } },
            ],
          },
        ],
      },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Ask " },
          {
            type: "mention",
            attrs: {
              kind: "user",
              id: "u1",
              label: "Asha Rao",
              ychange: { type: "removed", user: null },
            },
          },
        ],
      },
      {
        ...toggle,
        attrs: { ...toggle.attrs, ychange: { type: "added", user: null } },
      },
    ],
  };
  const onValueChange = vi.fn();
  const onCommit = vi.fn();
  const screen = await render(
    <>
      <TextEdit
        format="markdown"
        aria-label="Changes"
        value="Some other text"
        onValueChange={onValueChange}
        onCommit={onCommit}
        diff={{ doc }}
      />
      <button type="button">Outside</button>
    </>,
  );
  const root = screen.container;
  await vi.waitFor(() =>
    expect(root.querySelector('[data-slot="code-block"]')).not.toBeNull(),
  );
  // A node view's own element carries the change, as `renderHTML` would.
  expect(
    root.querySelector('[data-ychange="removed"] [data-slot="inline-chip"]'),
  ).not.toBeNull();
  expect(
    root.querySelector(
      '[data-ychange="added"] [data-slot="toggle"], [data-slot="toggle"][data-ychange="added"]',
    ),
  ).not.toBeNull();
  expect(root.textContent).not.toContain("Some other text");
  // Copy code: the code as it is now, without the removed line.
  await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
  await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith("kept();\n"));
  // Folding a toggle is the viewer's own; leaving, and another `value`, change nothing.
  const chevron = root.querySelector<HTMLElement>(
    '[data-slot="toggle-chevron"]',
  );
  if (chevron) await userEvent.click(chevron);
  await screen.getByRole("button", { name: "Outside" }).click();
  await screen.rerender(
    <>
      <TextEdit
        format="markdown"
        aria-label="Changes"
        value="Yet another text"
        onValueChange={onValueChange}
        onCommit={onCommit}
        diff={{ doc }}
      />
      <button type="button">Outside</button>
    </>,
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(root.textContent).not.toContain("Yet another text");
  expect(onValueChange).not.toHaveBeenCalled();
  expect(onCommit).not.toHaveBeenCalled();
});

// ---- Embeds (YouTube, Loom) and external images (B.2) ------------------------------------------

const YOUTUBE = "https://youtu.be/dQw4w9WgXcQ?si=tracking";

function pasteData(target: Element, data: Record<string, string>) {
  const transfer = new DataTransfer();
  for (const [type, value] of Object.entries(data))
    transfer.setData(type, value);
  target.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: transfer,
      bubbles: true,
      cancelable: true,
    }),
  );
}

test("mentions: a click on a chip leaves the caret beside it — Escape closes its card and typing goes on there; End and Enter start the next line", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "First line\n\nOwner [@Asha Rao](mention://user/u1)",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  const chip = () =>
    box.element().querySelector<HTMLElement>('[data-slot="inline-chip"]')!;
  await userEvent.click(chip());
  const card = () => document.querySelector('[data-slot="hover-card-content"]');
  // The person's card opens on the click (after its delay); Escape closes only it.
  await vi.waitFor(() => expect(card()).not.toBeNull());
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(card()).toBeNull());
  expect(document.activeElement).toBe(box.element());
  await userEvent.keyboard("x");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "First line\n\nOwner [@Asha Rao](mention://user/u1)x",
    ),
  );
  // Q-page-26: the click opens the person's card; the line's end, Enter and typing go on below.
  await userEvent.click(chip());
  await new Promise((resolve) => setTimeout(resolve, 600));
  await userEvent.keyboard(`${MAC ? "{Meta>}{ArrowRight}{/Meta}" : "{End}"}`);
  await userEvent.keyboard("{Enter}y");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "First line\n\nOwner [@Asha Rao](mention://user/u1)x\n\ny",
    ),
  );
});

const pastePopover = () =>
  document.querySelector<HTMLElement>('[data-slot="text-edit-paste"]');
const pasteChoice = (name: string) =>
  [...(pastePopover()?.querySelectorAll("button") ?? [])].find(
    (button) => button.textContent === name,
  );

test("embeds: a lone YouTube link pasted into an empty paragraph is a facade; the paste popover makes it a link", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Intro",
    embeds: EMBED_PROVIDERS,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END}{Enter}`);
  pasteData(box.element(), { "text/plain": YOUTUBE });
  // The URL as written is the Markdown; the facade loads nothing from YouTube until Play.
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Intro\n\n${YOUTUBE}`),
  );
  const play = screen.getByRole("button", { name: "Play YouTube video" });
  await expect.element(play).toBeInTheDocument();
  expect(box.element().querySelector("iframe")).toBeNull();
  // Embed · Link, Embed in effect.
  await vi.waitFor(() => expect(pastePopover()).not.toBeNull());
  expect(
    [...pastePopover()!.querySelectorAll("button")].map((b) => [
      b.textContent,
      b.getAttribute("aria-pressed"),
    ]),
  ).toEqual([
    ["Embed", "true"],
    ["Link", "false"],
  ]);
  pasteChoice("Link")!.click();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Intro\n\n[${YOUTUBE}](${YOUTUBE})`),
  );
  expect(pastePopover()).toBeNull();
  // Pasted beside text, the same link stays a link — and Embed puts the player after the line.
  const LOOM = "https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184";
  await userEvent.keyboard(`${END}{Enter}See `);
  pasteData(box.element(), { "text/plain": LOOM });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(`See [${LOOM}](${LOOM})`),
  );
  expect(
    box.element().querySelector('[data-slot="markdown-embed"]'),
  ).toBeNull();
  await vi.waitFor(() => expect(pasteChoice("Embed")).toBeDefined());
  expect(pasteChoice("Link")!.getAttribute("aria-pressed")).toBe("true");
  pasteChoice("Embed")!.click();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(
      /See\s*\n\nhttps:\/\/www\.loom\.com\/share\/\w+$/,
    ),
  );
});

test("paste: an app link becomes its mention, Link turns it back, ⌘Z right after a paste leaves the URL as text", async () => {
  const APP = "https://app.test/products/families/f1";
  const fromUrl = vi.fn((url: string) =>
    url.startsWith("https://app.test/")
      ? Promise.resolve<MentionOption>({
          kind: "family",
          id: "f1",
          label: "Linear",
        })
      : null,
  );
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "family"),
      search: async () => [],
      fromUrl,
    },
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), { "text/plain": APP });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("[@Linear](mention://family/f1)"),
  );
  expect(fromUrl).toHaveBeenCalledWith(APP, {
    signal: expect.any(AbortSignal),
  });
  await vi.waitFor(() => expect(pasteChoice("Mention")).toBeDefined());
  expect(pasteChoice("Mention")!.getAttribute("aria-pressed")).toBe("true");
  // From the keyboard: Tab moves onto the choice in effect, the arrows to the other, Enter picks.
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(pasteChoice("Mention"));
  await userEvent.keyboard("{ArrowRight}{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`[${APP}](${APP})`),
  );
  expect(pastePopover()).toBeNull();
  // The pick hands focus back to the editor through Tiptap's focus, a frame later: wait for it
  // before typing, or the space goes nowhere.
  await vi.waitFor(() =>
    expect(box.element().contains(document.activeElement)).toBe(true),
  );

  // A fresh paste: ⌘Z right after takes back the mention, not the paste — the URL stays as text.
  await userEvent.keyboard(" ");
  pasteData(box.element(), { "text/plain": APP });
  await vi.waitFor(() =>
    expect(
      box.element().querySelectorAll('[data-slot="inline-chip"]'),
    ).toHaveLength(1),
  );
  // Any keystroke closes the popover; Escape only that.
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(pastePopover()).toBeNull());
  await userEvent.keyboard(`{${MOD}>}z{/${MOD}}`);
  await vi.waitFor(() =>
    expect(box.element().querySelector('[data-slot="inline-chip"]')).toBeNull(),
  );
  const paragraph = box.element().querySelector("p")!;
  expect(paragraph.textContent).toBe(`${APP} ${APP}`);
  expect(paragraph.querySelectorAll("a")).toHaveLength(1);
});

test("paste: plain-text paste (⌘⇧V), a link to another target and rich content are never converted", async () => {
  const APP = "https://app.test/tasks/t1";
  const fromUrl = vi.fn(() =>
    Promise.resolve<MentionOption>({
      kind: "task",
      id: "t1",
      label: "Order glass",
    }),
  );
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "task"),
      search: async () => [],
      fromUrl,
    },
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  // The shortcut alone: a real one would also paste the system clipboard, which differs by OS.
  box.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "V",
      shiftKey: true,
      metaKey: MAC,
      ctrlKey: !MAC,
      bubbles: true,
      cancelable: true,
    }),
  );
  // Shift released (the editor pastes plain text while it is held).
  await userEvent.keyboard("{Shift}");
  pasteData(box.element(), { "text/plain": APP });
  await vi.waitFor(() => expect(box.element().textContent).toContain(APP));
  // A link whose text is the URL but whose target is another pastes as that link.
  pasteData(box.element(), {
    "text/plain": APP,
    "text/html": `<a href="https://app.test/tasks/other">${APP}</a>`,
  });
  // A URL inside richer content (a table cell) pastes as that content.
  pasteData(box.element(), {
    "text/plain": APP,
    "text/html": `<table><tr><td>${APP}</td></tr></table>`,
  });
  await vi.waitFor(() =>
    expect(box.element().querySelector("table")).not.toBeNull(),
  );
  expect(fromUrl).not.toHaveBeenCalled();
  expect(box.element().querySelector('[data-slot="inline-chip"]')).toBeNull();
  expect(pastePopover()).toBeNull();
});

test("a typed file name stays words; a site, www. or a path becomes a link", async () => {
  const screen = await markdownEditor({});
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(
    "lamps.md main.py:42 plans.zip vegastack.ai www.notes.md bun.sh/docs ",
  );
  await vi.waitFor(() =>
    expect(
      [...box.element().querySelectorAll("a")].map((a) => a.textContent),
    ).toEqual(["vegastack.ai", "www.notes.md", "bun.sh/docs"]),
  );
});

test("paste: typing on while the answer is on its way keeps the conversion (a space may autolink the URL to itself)", async () => {
  const APP = "https://app.test/tasks/t1";
  let answer!: (option: MentionOption | null) => void;
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "task"),
      search: async () => [],
      fromUrl: () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    },
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), { "text/plain": APP });
  await userEvent.keyboard(" next");
  answer({ kind: "task", id: "t1", label: "Order glass" });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "[@Order glass](mention://task/t1) next",
    ),
  );

  // Made inline code before the answer: it stays code.
  await userEvent.keyboard(" ");
  pasteData(box.element(), { "text/plain": APP });
  // Select exactly the pasted URL (the last copy of it), then make it code.
  const walker = document.createTreeWalker(box.element(), NodeFilter.SHOW_TEXT);
  let last: Text | null = null;
  for (let n = walker.nextNode(); n; n = walker.nextNode())
    if (n.textContent?.includes(APP)) last = n as Text;
  const at = last!.textContent!.lastIndexOf(APP);
  const range = document.createRange();
  range.setStart(last!, at);
  range.setEnd(last!, at + APP.length);
  document.getSelection()!.removeAllRanges();
  document.getSelection()!.addRange(range);
  await new Promise((resolve) => setTimeout(resolve, 50));
  await userEvent.keyboard(`{${MOD}>}e{/${MOD}}{ArrowRight}`);
  answer({ kind: "task", id: "t1", label: "Order glass" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(
    box.element().querySelectorAll('[data-slot="inline-chip"]'),
  ).toHaveLength(1);
  expect(box.element().querySelector("code")?.textContent).toBe(APP);

  // Typed straight onto the URL's end, it is another address: no mention of the first.
  await userEvent.keyboard(" ");
  pasteData(box.element(), { "text/plain": APP });
  await userEvent.keyboard("2");
  answer({ kind: "task", id: "t1", label: "Order glass" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(
    box.element().querySelectorAll('[data-slot="inline-chip"]'),
  ).toHaveLength(1);
  expect(box.element().textContent).toContain(`${APP}2`);
});

test("paste: submitting before the answer submits a link, and a late answer changes nothing", async () => {
  const APP = "https://app.test/tasks/t1";
  let answer!: (option: MentionOption | null) => void;
  const onSubmit = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "task"),
      search: async () => [],
      fromUrl: () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    },
    onSubmit,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), { "text/plain": APP });
  await userEvent.keyboard(`{${MOD}>}{Enter}{/${MOD}}`);
  expect(onSubmit).toHaveBeenLastCalledWith(`[${APP}](${APP})`);
  answer({ kind: "task", id: "t1", label: "Order glass" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(lastValue(onValueChange)).toBe(`[${APP}](${APP})`);
});

test("paste: leaving before the answer commits a link, and a late answer changes nothing", async () => {
  const APP = "https://app.test/tasks/t1";
  let answer!: (option: MentionOption | null) => void;
  const onCommit = vi.fn();
  const screen = await markdownEditor({
    mentions: {
      kinds: mentionKinds("user", "task"),
      search: async () => [],
      fromUrl: () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    },
    onCommit,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), { "text/plain": APP });
  // Focus moves on (the popover under the paste covers the button a click would hit).
  (
    screen.getByRole("button", { name: "Outside" }).element() as HTMLElement
  ).focus();
  await vi.waitFor(() =>
    expect(onCommit).toHaveBeenLastCalledWith(`[${APP}](${APP})`),
  );
  const commits = onCommit.mock.calls.length;
  answer({ kind: "task", id: "t1", label: "Order glass" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(onCommit.mock.calls.length).toBe(commits);
  expect(box.element().querySelector('[data-slot="inline-chip"]')).toBeNull();
});

test("paste: another site's link takes its page's title and the link card shows its icon; an edited link keeps its text", async () => {
  let answer!: (preview: { title: string; icon: string }) => void;
  const linkPreview = vi.fn(
    (url: string) =>
      new Promise<{ title: string; icon: string } | null>((resolve) => {
        if (url.includes("later")) answer = resolve;
        else resolve({ title: "Example  Domain", icon });
      }),
  );
  const onValueChange = vi.fn();
  const screen = await render(
    <InlineChipProvider value={{ linkPreview }}>
      <TextEdit
        format="markdown"
        aria-label="Notes"
        onValueChange={onValueChange}
      />
    </InlineChipProvider>,
  );
  const box = screen.getByRole("textbox", { name: "Notes" });
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await box.click();
  pasteData(box.element(), { "text/plain": "https://example.com/" });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "[Example Domain](https://example.com/)",
    ),
  );
  // A link has nothing else to be: no popover.
  expect(pastePopover()).toBeNull();
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-link-card"]')?.textContent,
    ).toContain("Example Domain"),
  );
  expect(
    document
      .querySelector('[data-slot="text-edit-link-icon"]')
      ?.getAttribute("src"),
  ).toBe(icon);

  // The URL waits as text for its title (link and title are one undo step); edited meanwhile,
  // the reader's text stays as typed.
  await userEvent.keyboard(`${END} `);
  pasteData(box.element(), { "text/plain": "https://example.com/later" });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(/ https:\/\/example\.com\/later$/),
  );
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}x");
  answer({ title: "Later", icon });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(lastValue(onValueChange)).toMatch(/ https:\/\/example\.com\/latxer$/);
});

test("embeds: Play builds the player from the video id, sandboxed, with its own referrer policy", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Notes"
      defaultValue={
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m2s&utm_source=x"
      }
      embeds={EMBED_PROVIDERS}
      readOnly
    />,
  );
  const play = screen.getByRole("button", { name: "Play YouTube video" });
  await play.click();
  const frame = screen.container.querySelector("iframe")!;
  expect(frame.getAttribute("src")).toBe(
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=62",
  );
  expect(frame.getAttribute("title")).toBe("YouTube video");
  expect(frame.getAttribute("loading")).toBe("lazy");
  expect(frame.getAttribute("referrerpolicy")).toBe(
    "strict-origin-when-cross-origin",
  );
  expect(frame.getAttribute("sandbox")).toBe(
    "allow-scripts allow-same-origin allow-popups allow-presentation",
  );
  expect(frame.getAttribute("allow")).toBe(
    "fullscreen; picture-in-picture; encrypted-media",
  );
});

test("embeds: the Video slash item embeds a YouTube or Loom link, and refuses a page link", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    embeds: EMBED_PROVIDERS,
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/youtube{Enter}");
  await focusedField("Video URL");
  await userEvent.keyboard("https://example.com/page{Enter}");
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-media"] [role="alert"]')
        ?.textContent,
    ).toBe("Paste a YouTube or Loom link"),
  );
  await userEvent.clear(
    document.querySelector<HTMLInputElement>('[aria-label="Video URL"]')!,
  );
  await userEvent.keyboard(
    "https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184{Enter}",
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184",
    ),
  );
  await expect
    .element(screen.getByRole("button", { name: "Play Loom video" }))
    .toBeInTheDocument();
});

test("external images: another site's image imports through onExternalImage; a failed one lands as a link", async () => {
  const { toast } = await import("./toast");
  const add = vi.spyOn(toast, "add");
  onTestFinished(() => add.mockRestore());
  const resolvers = new Map<string, (value: { src: string }) => void>();
  const onExternalImage = vi.fn(
    (url: string) =>
      new Promise<{ src: string }>((resolve, reject) => {
        if (url.includes("dog")) reject(new Error("blocked"));
        else resolvers.set(url, resolve);
      }),
  );
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Intro",
    onExternalImage,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END}{Enter}`);
  pasteData(box.element(), {
    "text/html":
      '<p>Look</p><img src="https://cdn.example.com/cat.png" alt="Cat"><img src="https://cdn.example.com/dog.png" alt="Dog">',
    "text/plain": "Look",
  });
  await vi.waitFor(() =>
    expect(onExternalImage).toHaveBeenCalledWith(
      "https://cdn.example.com/cat.png",
      { signal: expect.any(AbortSignal) },
    ),
  );
  // The other site's address never enters the document as an image.
  expect(box.element().querySelector('img[src^="https://cdn"]')).toBeNull();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      "[Dog](https://cdn.example.com/dog.png)",
    ),
  );
  expect(add).toHaveBeenCalledWith({
    title: "Couldn't import that image. A link was added instead.",
  });
  expect(
    box.element().querySelector('[data-slot="text-edit-upload"]'),
  ).not.toBeNull();
  resolvers.get("https://cdn.example.com/cat.png")!({ src: "/api/files/cat" });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain("![Cat](/api/files/cat)"),
  );
  expect(lastValue(onValueChange)).not.toContain("cat.png");
  expect(
    box.element().querySelector('[data-slot="text-edit-upload"]'),
  ).toBeNull();
});

test("external images: the image panel's Link imports another site's image through onExternalImage", async () => {
  const onExternalImage = vi.fn(async () => ({ src: "/api/files/linked" }));
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onExternalImage, onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/image{Enter}");
  await focusedField("Image URL");
  await userEvent.keyboard("cdn.example.com/cat.png{Enter}");
  await vi.waitFor(() =>
    expect(onExternalImage).toHaveBeenCalledWith(
      "https://cdn.example.com/cat.png",
      { signal: expect.any(AbortSignal) },
    ),
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("![](/api/files/linked)"),
  );
});

test("external images: Replace with another site's link swaps the image in place once imported; a failed import keeps it", async () => {
  let fail = false;
  const onExternalImage = vi.fn(async () => {
    if (fail) throw new Error("blocked");
    return { src: "/api/files/new" };
  });
  const onValueChange = vi.fn();
  const md = `![Old](${PIXEL})\n\nAfter`;
  const screen = await markdownEditor({
    defaultValue: md,
    onExternalImage,
    onValueChange,
  });
  const replace = async (url: string) => {
    await screen.getByRole("button", { name: "Replace" }).click();
    await focusedField("Image URL");
    await userEvent.keyboard(`${url}{Enter}`);
  };
  fail = true;
  await replace("https://cdn.example.com/broken.png");
  await vi.waitFor(() => expect(onExternalImage).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(lastValue(onValueChange) ?? md).toBe(md);
  fail = false;
  await replace("https://cdn.example.com/new.png");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("![Old](/api/files/new)\n\nAfter"),
  );
});

test("external images: a replacement whose image is deleted while it imports lands nowhere", async () => {
  let resolve: (value: { src: string }) => void = () => {};
  const onExternalImage = vi.fn(
    () => new Promise<{ src: string }>((done) => (resolve = done)),
  );
  const onValueChange = vi.fn();
  const md = `Before\n\n![Old](${PIXEL})\n\n![Old](${PIXEL})`;
  const screen = await markdownEditor({
    defaultValue: md,
    onExternalImage,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const editor = editorOf(box.element()) as unknown as Editor;
  const second = () => {
    let at = -1;
    editor.state.doc.forEach((node, offset) => {
      if (node.type.name === "image") at = offset;
    });
    return at;
  };
  editor.chain().focus().setNodeSelection(second()).run();
  const replace = [
    ...document.querySelectorAll<HTMLElement>('[aria-label="Replace"]'),
  ].at(-1)!;
  await userEvent.click(replace);
  await focusedField("Image URL");
  await userEvent.keyboard("https://cdn.example.com/new.png{Enter}");
  await vi.waitFor(() => expect(onExternalImage).toHaveBeenCalled());
  editor.chain().setNodeSelection(second()).deleteSelection().run();
  resolve({ src: "/api/files/new" });
  await new Promise((done) => setTimeout(done, 100));
  expect(editor.getHTML()).not.toContain("/api/files/new");
  expect(editor.getHTML().match(/<img/g)?.length).toBe(1);
});

test("inserting a callout or a code block logs no React error (stable editor props)", async () => {
  const errors: string[] = [];
  const spy = vi
    .spyOn(console, "error")
    .mockImplementation((...args) => void errors.push(String(args[0])));
  onTestFinished(() => spy.mockRestore());
  const screen = await markdownEditor();
  await screen.getByRole("textbox", { name: "Notes" }).click();
  for (const name of ["callout", "code"]) {
    await userEvent.keyboard(`/${name}`);
    await vi.waitFor(() => expect(slashMenu()).not.toBeNull());
    await userEvent.keyboard("{Enter}");
    await new Promise((resolve) => setTimeout(resolve, 50));
    await userEvent.keyboard(`${END}{Enter}{Enter}{Enter}`);
  }
  expect(errors.filter((each) => /flushSync/.test(each))).toEqual([]);
});

test("image caption: Markdown's title shows under the image and is edited from the toolbar", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: `![Chart](${PIXEL} "Q3 sales")`,
    onValueChange,
  });
  const caption = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="text-edit-image-caption"]',
    )!;
  await vi.waitFor(() => expect(caption().textContent).toBe("Q3 sales"));
  expect(caption().hidden).toBe(false);
  expect(document.querySelector("img[title]")).toBeNull();
  await screen.getByRole("button", { name: "Caption" }).click();
  const field = await vi.waitFor(() => {
    const input = document.querySelector<HTMLInputElement>(
      'input[placeholder="Add a caption"]',
    );
    expect(input).not.toBeNull();
    return input!;
  });
  await userEvent.clear(field);
  await userEvent.type(field, "Q4 sales{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`![Chart](${PIXEL} "Q4 sales")`),
  );
  await vi.waitFor(() => expect(caption().textContent).toBe("Q4 sales"));
});

test("paste from Notion: its to-do list is a checklist and its callout a callout", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html":
      '<ul class="to-do-list"><li><div class="checkbox checkbox-on"></div> <span class="to-do-children-checked">Ship it</span></li><li><div class="checkbox checkbox-off"></div> <span class="to-do-children-unchecked">Tell the group</span></li></ul><figure class="callout"><div style="font-size:1.5em"><span class="icon">💡</span></div><div style="width:100%">Remember the deadline</div></figure>',
    "text/plain": "Ship it\nTell the group\nRemember the deadline",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [x] Ship it\n- [ ] Tell the group\n\n> [!TIP]\n> Remember the deadline",
    ),
  );
});

test("paste from Word and Google Docs: their lists are lists and their checklists checklists", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const word = (level: number, mark: string, text: string) =>
    `<p class=MsoListParagraph style='mso-list:l0 level${level} lfo1'><![if !supportLists]><span style='mso-list:Ignore'>${mark}<span>&nbsp;&nbsp; </span></span><![endif]>${text}</p>`;
  await box.click();
  pasteData(box.element(), {
    "text/html": `<p class=MsoNormal>Before you go:</p>${word(1, "·", "Lamps")}${word(2, "o", "Spare drivers")}${word(1, "·", "Ladder")}<p class=MsoNormal>Then:</p>${word(1, "1.", "Fit")}${word(1, "2.", "Test")}`,
    "text/plain": "Before you go:",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "Before you go:\n\n- Lamps\n  - Spare drivers\n- Ladder\n\nThen:\n\n1. Fit\n2. Test",
    ),
  );
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}{Backspace}");
  // A list goes on with its number after a note; a numbered heading and a real list stay.
  pasteData(box.element(), {
    "text/html": `<h2 style='mso-list:l0 level1 lfo1'>Site</h2>${word(1, "1.", "Fit")}<p>Wait.</p>${word(1, "2.", "Test")}<ul><li style='mso-list:l1 level1 lfo2'>Ladder</li></ul>`,
    "text/plain": "Site",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "## Site\n\n1. Fit\n\nWait.\n\n2. Test\n\n- Ladder",
    ),
  );
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}{Backspace}");
  const item = (done: boolean, text: string) =>
    `<li dir="ltr" role="checkbox" aria-checked="${done}"><img src="${PIXEL}" alt="" aria-roledescription="${done ? "checked checkbox" : "checkbox"}"><p dir="ltr" role="presentation"><span>${text}</span></p></li>`;
  pasteData(box.element(), {
    "text/html": `<b style="font-weight:normal;" id="docs-internal-guid-1"><ul>${item(true, "Measure")}<ul>${item(false, "Ceiling")}</ul>${item(false, "Order")}</ul></b>`,
    "text/plain": "Measure\nCeiling\nOrder",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [x] Measure\n  - [ ] Ceiling\n- [ ] Order",
    ),
  );
});

test("paste from Notion: a callout alone is a callout, keeps its image, and a nested checked item leaves its parent unchecked", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html":
      '<figure class="callout"><div><span class="icon">📝</span></div><div>Plain note</div></figure>',
    "text/plain": "Plain note",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("> [!NOTE]\n> Plain note"),
  );
  await userEvent.keyboard(`${END}{Enter}{Enter}{Enter}`);
  pasteData(box.element(), {
    "text/html":
      '<aside><p>Evidence:</p><img src="/a.png" alt="A"></aside><ul class="to-do-list"><li><div class="checkbox checkbox-off"></div> <span class="to-do-children-unchecked">Parent</span><ul class="to-do-list"><li><div class="checkbox checkbox-on"></div> <span class="to-do-children-checked">Child</span></li></ul></li></ul>',
    "text/plain": "Evidence:\nParent\nChild",
  });
  await vi.waitFor(() => {
    const value = lastValue(onValueChange) as string;
    expect(value).toContain("> Evidence:");
    expect(value).toContain("![A](/a.png)");
    expect(value).toContain("- [ ] Parent");
    expect(value).toContain("- [x] Child");
  });
});

test("paste from Notion: a callout inside a callout stays a callout", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html":
      "<aside><p>Outer</p><aside><p>Inner</p></aside><p>After</p></aside>",
    "text/plain": "Outer\nInner\nAfter",
  });
  await vi.waitFor(() =>
    expect(
      box
        .element()
        .querySelectorAll('[data-slot="callout"] [data-slot="callout"]'),
    ).toHaveLength(1),
  );
});

test("paste as Markdown: a callout inside a callout, and a closing tag in its code, stay where they belong", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/plain":
      "<aside>\nOuter\n<aside>\nInner\n</aside>\n```\n</aside>\n```\nStill outer\n</aside>",
  });
  await vi.waitFor(() => {
    const value = lastValue(onValueChange) as string;
    expect(value).toContain("> Outer");
    expect(value).toContain("> Still outer");
    expect(value).not.toMatch(/^Still outer/m);
  });
});

test("paste as Markdown: an <aside> inside a code fence stays code", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/plain":
      "Example:\n\n```md\n```html\n<aside>\nhi\n</aside>\n```\n\n<aside>First</aside>\n<aside>Second</aside>",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      // The serializer fences code that holds a ``` run with four backticks.
      "Example:\n\n````md\n```html\n<aside>\nhi\n</aside>\n````\n\n> [!NOTE]\n> First\n\n> [!NOTE]\n> Second",
    ),
  );
});

test("paste from Notion as Markdown: an <aside> callout becomes a callout", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/plain": "- [ ] Draft\n\n<aside>\n💡 Keep it short\n</aside>",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "- [ ] Draft\n\n> [!NOTE]\n> Keep it short",
    ),
  );
});

test("code block: ⌘A selects the code first, a second ⌘A the whole document", async () => {
  const screen = await markdownEditor({
    defaultValue: "Before\n\n```\nline one\nline two\n```",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("pre")!);
  const editor = editorOf(box.element()) as unknown as Editor;
  await userEvent.keyboard(`{${MOD}>}a{/${MOD}}`);
  const text = () => {
    const { from, to } = editor.state.selection;
    return editor.state.doc.textBetween(from, to, "\n");
  };
  expect(text()).toBe("line one\nline two");
  await userEvent.keyboard(`{${MOD}>}a{/${MOD}}`);
  expect(text()).toContain("Before");
});

test("link card: the caret in a link shows where it goes, Edit and Remove", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Visit [the site](https://example.com/docs) today",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("a")!);
  const card = await vi.waitFor(() => {
    const found = document.querySelector('[data-slot="text-edit-link-card"]');
    expect(found).not.toBeNull();
    return found as HTMLElement;
  });
  expect(card.textContent).toContain("example.com/docs");
  await userEvent.click(
    card.querySelector<HTMLElement>('[aria-label="Remove link"]')!,
  );
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("Visit the site today"),
  );
});

test("file links side by side: a click on one's icon opens that file, not the one before it", async () => {
  const screen = await markdownEditor({
    defaultValue:
      "[plan.pdf](/api/files/f1/download)[costs.xlsx](/api/files/f2/download)",
    fileLinkPrefix: "/api/files/",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const icon = await vi.waitFor(() => {
    const found = box.element().querySelector('a[href*="f2"] svg');
    expect(found).not.toBeNull();
    return found!;
  });
  await userEvent.click(icon);
  // The card's Open is for the file whose icon was clicked.
  await vi.waitFor(() =>
    expect(
      document
        .querySelector('[data-slot="text-edit-link-card"] button')
        ?.getAttribute("title"),
    ).toBe("/api/files/f2/download"),
  );
});

test("external images: without onExternalImage a pasted image is kept as it is", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html": '<img src="https://cdn.example.com/cat.png" alt="Cat">',
    "text/plain": "",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "![Cat](https://cdn.example.com/cat.png)",
    ),
  );
});

test("embeds: without the embeds prop an embed is a link and a pasted video link stays a link", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: YOUTUBE,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await vi.waitFor(() =>
    expect(
      box.element().querySelector('[data-slot="markdown-embed-link"] a'),
    ).not.toBeNull(),
  );
  expect(box.element().querySelector("button")).toBeNull();
  await box.click();
  await userEvent.keyboard(`${END}{Enter}`);
  pasteData(box.element(), {
    "text/plain": "https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      `${YOUTUBE}\n\n[https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184](https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184)`,
    ),
  );
});

test("appEmbed: a pasted recording link is the host's card, stored as its URL alone on the line", async () => {
  const url =
    "https://app.vegastack.com/recordings/0b0e5e2a-7c1d-4f3e-9a8b-1c2d3e4f5a6b";
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Intro",
    appEmbed: {
      hosts: ["app.vegastack.com"],
      render: (href: string) => <span data-testid="card">{href}</span>,
    },
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END}{Enter}`);
  pasteData(box.element(), { "text/plain": url });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Intro\n\n${url}`),
  );
  await vi.waitFor(() =>
    expect(box.element().querySelector("[data-testid=card]")?.textContent).toBe(
      url,
    ),
  );
  expect(box.element().querySelector("iframe")).toBeNull();
});

// The read view before an edit starts (citations keep it in place: `readView`, `visibleEditor`).
const RECORDING =
  "https://app.vegastack.com/recordings/0b0e5e2a-7c1d-4f3e-9a8b-1c2d3e4f5a6b";
const linkCardEmbed = {
  hosts: ["app.vegastack.com"],
  render: (href: string) => <a href={href}>Open recording</a>,
};
/** Whether the next click reached the page cancelled; the test page itself never navigates. */
const nextClickCancelled = () =>
  new Promise<boolean>((resolve) =>
    document.addEventListener(
      "click",
      (event) => {
        resolve(event.defaultPrevented);
        event.preventDefault();
      },
      { once: true },
    ),
  );

test("appEmbed: in the read view a click on the card's link is the card's own — it navigates and starts no edit", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Notes"
      defaultValue={`Intro\n\n${RECORDING}`}
      appEmbed={linkCardEmbed}
      // Citations keep the read view standing in until an edit starts.
      citation={cite}
    />,
  );
  const link = await vi.waitFor(() => {
    const found = readView(screen)?.querySelector<HTMLAnchorElement>(
      '[data-slot="markdown-app-embed"] a',
    );
    expect(found).toBeTruthy();
    return found!;
  });
  expect(
    link
      .closest('[data-slot="markdown-app-embed"]')
      ?.getAttribute("contenteditable"),
  ).toBe("false");
  const cancelled = nextClickCancelled();
  await userEvent.click(link);
  expect(await cancelled).toBe(false);
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(readView(screen)).not.toBeNull();
  expect(visibleEditor(screen)).toBeNull();
  expect(link.isConnected).toBe(true);
});

test("appEmbed: in the read view keyboard focus on the card's link stays there, and Enter follows it", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Notes"
      defaultValue={`Intro\n\n${RECORDING}`}
      appEmbed={linkCardEmbed}
      // Citations keep the read view standing in until an edit starts.
      citation={cite}
    />,
  );
  const link = await vi.waitFor(() => {
    const found = readView(screen)?.querySelector<HTMLAnchorElement>(
      '[data-slot="markdown-app-embed"] a',
    );
    expect(found).toBeTruthy();
    return found!;
  });
  link.focus();
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(document.activeElement).toBe(link);
  expect(readView(screen)).not.toBeNull();
  expect(visibleEditor(screen)).toBeNull();
  const cancelled = nextClickCancelled();
  await userEvent.keyboard("{Enter}");
  expect(await cancelled).toBe(false);
  expect(document.activeElement).toBe(link);
  expect(visibleEditor(screen)).toBeNull();
});

/* --- B.2: host slash items, emoji, find & replace, block menu, stats --------------------------- */

const suggestionMenu = (name: string) =>
  document.querySelector(
    `[data-slot="suggestion-menu"][data-menu="text-edit-${name}"]`,
  );

test("slashActions: a host item follows the built-in ones, inserts a mention chip; a disabled one says why and does nothing", async () => {
  const onSelect = vi.fn(
    (ctx: {
      insertMention: (m: { kind: string; id: string; label: string }) => void;
    }) => ctx.insertMention({ kind: "page", id: "p9", label: "Launch plan" }),
  );
  const blocked = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    onValueChange,
    slashActions: [
      {
        id: "page",
        label: "Page",
        keywords: ["subpage", "child"],
        icon: <span data-testid="page-glyph" />,
        onSelect,
      },
      {
        id: "locked",
        label: "Locked page",
        icon: <span />,
        disabled: true,
        disabledReason: "Archived pages can't hold pages",
        onSelect: blocked,
      },
    ],
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/");
  await vi.waitFor(() => expect(suggestionMenu("slash")).not.toBeNull());
  const labels = [
    ...suggestionMenu("slash")!.querySelectorAll(
      '[data-slot="suggestion-menu-label"]',
    ),
  ].map((label) => label.textContent);
  // After every built-in item.
  expect(labels.slice(-2)).toEqual(["Page", "Locked page"]);
  expect(
    suggestionMenu("slash")!.querySelector('[data-testid="page-glyph"]'),
  ).not.toBeNull();

  // The disabled one: muted, its reason shown, Enter does nothing.
  await userEvent.keyboard("locked");
  await vi.waitFor(() =>
    expect(suggestionMenu("slash")?.textContent).toContain(
      "Archived pages can't hold pages",
    ),
  );
  expect(
    suggestionMenu("slash")!.querySelector('[aria-disabled="true"]'),
  ).not.toBeNull();
  await userEvent.keyboard("{Enter}");
  expect(blocked).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  await userEvent.keyboard(
    "{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}",
  );

  // A keyword finds it; choosing it drops the typed query and inserts the chip.
  await userEvent.keyboard("/subpage");
  await vi.waitFor(() =>
    expect(suggestionMenu("slash")?.textContent).toContain("Page"),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("[@Launch plan](mention://page/p9)"),
  );
});

test("emoji: `:` and two letters after a space opens the menu and inserts the character; 10:30 and Note: never do", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ emoji: true, onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("10:30 Note:x ");
  // No menu: the colon follows a digit or a letter.
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(suggestionMenu("emoji")).toBeNull();
  await userEvent.keyboard(":smi");
  await vi.waitFor(() =>
    expect(suggestionMenu("emoji")?.textContent).toContain("grinning face"),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("10:30 Note:x 😀"),
  );
  expect(suggestionMenu("emoji")).toBeNull();
});

test("find & replace: ⌘F opens the bar, Enter steps the matches, Replace all is one undo step, Esc closes", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    findReplace: true,
    defaultValue: "alpha beta\n\nalpha gamma",
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  const bar = screen.getByRole("search", { name: "Find in page" });
  await expect.element(bar).toBeInTheDocument();
  await userEvent.keyboard("alpha");
  await vi.waitFor(() => expect(bar.element().textContent).toMatch(/of 2/));
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(bar.element().textContent).toMatch(/\d of 2/));

  // DOM clicks: the bar re-renders on every transaction, which a pointer click's stability wait
  // can read as movement on a slow runner.
  (
    screen
      .getByRole("button", { name: "Replace", exact: true })
      .element() as HTMLElement
  ).click();
  await screen.getByRole("textbox", { name: "Replace with" }).fill("omega");
  await vi.waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Replace all" }).element(),
    ).not.toBeDisabled(),
  );
  (
    screen.getByRole("button", { name: "Replace all" }).element() as HTMLElement
  ).click();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("omega beta\n\nomega gamma"),
  );

  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(document.querySelector('[data-slot="text-edit-find"]')).toBeNull(),
  );
  // Esc gives the caret back to the editor: undo only once it is there.
  const editor = screen.getByRole("textbox", { name: "Notes" }).element();
  await vi.waitFor(() => expect(document.activeElement).toBe(editor));
  // One undo step brings both back.
  await userEvent.keyboard(`{${MOD}>}z{/${MOD}}`);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("alpha beta\n\nalpha gamma"),
  );
});

test("block menu: ⇧F10 opens it for the caret's block; Duplicate copies the block below", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "# Plan\n\nBody",
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard(END);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  // Named by its trigger, the handle.
  const menu = screen.getByRole("menu", { name: "Block options" });
  await expect.element(menu).toBeInTheDocument();
  await expect
    .element(screen.getByRole("menuitem", { name: /Move down/ }))
    .toHaveAttribute("aria-disabled", "true");
  await screen.getByRole("menuitem", { name: /Duplicate/ }).click();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("# Plan\n\nBody\n\nBody"),
  );
});

test("getStats: words, characters, reading time and the selection's words", async () => {
  const handle = React.createRef<TextEditHandle>();
  const onStatsChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "One two three\n\nfour five",
    handleRef: handle,
    onStatsChange,
  });
  await vi.waitFor(() =>
    expect(onStatsChange).toHaveBeenCalledWith({
      words: 5,
      characters: 22,
      readingMinutes: 1,
      selectedWords: 0,
    }),
  );
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard(`{${MOD}>}a{/${MOD}}`);
  expect(handle.current?.getStats()?.selectedWords).toBe(5);
});

test("collaboration: toggleState keeps a viewer's folded toggles (read on load, told on a chevron click)", async () => {
  const closed = new Set<string>();
  const onToggle = vi.fn((id: string, open: boolean) => {
    if (open) closed.delete(id);
    else closed.add(id);
  });
  const isOpen = vi.fn((id: string, fallback: boolean) =>
    closed.has(id) ? false : fallback,
  );
  const { screen } = await twoEditors(
    "<details open><summary>Title</summary>\n\nBody\n\n</details>",
    { b: { readOnly: true, toggleState: { isOpen, onToggle } } },
  );
  const viewerToggle = () =>
    screen.container.querySelectorAll<HTMLElement>('[data-slot="toggle"]')[1]!;
  await vi.waitFor(() => expect(viewerToggle()).toHaveAttribute("data-open"));
  expect(isOpen).toHaveBeenCalled();
  await userEvent.click(
    viewerToggle().querySelector<HTMLElement>('[data-slot="toggle-chevron"]')!,
  );
  await vi.waitFor(() =>
    expect(onToggle).toHaveBeenCalledWith(expect.any(String), false),
  );
  expect(viewerToggle()).not.toHaveAttribute("data-open");
});

test("find: ⌘F with words selected searches for them, and typing replaces the term", async () => {
  const screen = await markdownEditor({
    findReplace: true,
    defaultValue: "alpha beta gamma",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  selectTail(box.element().querySelector("p")!, 5);
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  const field = screen.getByRole("textbox", { name: "Find" });
  await expect.element(field).toHaveValue("gamma");
  // The term is selected a frame after the bar opens.
  await vi.waitFor(() => {
    const input = field.element() as HTMLInputElement;
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 5]);
  });
  await userEvent.keyboard("beta");
  await expect.element(field).toHaveValue("beta");
});

test("slashActions: insertContent puts a block at the caret", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    onValueChange,
    slashActions: [
      {
        id: "quote",
        label: "Saved quote",
        icon: <span />,
        onSelect: ({ insertContent }) =>
          insertContent({
            type: "blockquote",
            content: [
              { type: "paragraph", content: [{ type: "text", text: "Hi" }] },
            ],
          }),
      },
    ],
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/saved");
  await vi.waitFor(() =>
    expect(suggestionMenu("slash")?.textContent).toContain("Saved quote"),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(lastValue(onValueChange)).toBe("> Hi"));
});

test("slash menu: a host item whose label is the query comes before a built-in matched only by keyword", async () => {
  const onSelect = vi.fn();
  const screen = await markdownEditor({
    // Diagram is offered only with a view that draws ```mermaid.
    blockViews: {
      mermaid: { label: "Diagram", render: (source) => <p>{source}</p> },
    },
    slashActions: [{ id: "chart", label: "Chart", icon: <span />, onSelect }],
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  // Diagram's keywords say "chart"; Chart's label is the query.
  await userEvent.keyboard("/chart");
  await vi.waitFor(() => {
    const options = [
      ...suggestionMenu("slash")!.querySelectorAll(
        '[data-slot="suggestion-menu-option"]',
      ),
    ].map((each) => each.textContent ?? "");
    expect(options).toHaveLength(2);
    expect(options[0]).toMatch(/^Chart/);
    expect(options[1]).toMatch(/^Diagram/);
  });
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(onSelect).toHaveBeenCalledOnce());
});

const TASK_ROWS =
  "- [ ] [@Order glass](mention://task/t1) — To do\n- [x] [@Fix scaffolding](mention://task/t2) — Done";
const TASK_LIST = `:::tasks{id="lb_9f2c" v="1" status="open" x-new="kept"}\n${TASK_ROWS}\n:::`;

test("taskQuery: renderTaskQuery draws the live list; it is an atom and its Markdown round-trips byte for byte", async () => {
  const draw = vi.fn(() => <p>Live list</p>);
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: `Intro\n\n${TASK_LIST}`,
    renderTaskQuery: draw,
    onValueChange,
  });
  await expect.element(screen.getByText("Live list")).toBeInTheDocument();
  expect(draw).toHaveBeenLastCalledWith({
    blockId: "lb_9f2c",
    query: { v: "1", status: "open", "x-new": "kept" },
    snapshot: TASK_ROWS,
    editable: true,
    setQuery: expect.any(Function),
    remove: expect.any(Function),
  });
  const view = screen.container.querySelector(
    '[data-slot="text-edit-task-query"]',
  );
  expect(view).toHaveAttribute("contenteditable", "false");
  expect(view).toHaveAttribute("data-drag-handle", "");
  const spec = textEditSchema().nodes.taskQuery!.spec;
  expect([spec.atom, spec.selectable, spec.draggable]).toEqual([
    true,
    true,
    true,
  ]);
  const box = screen.getByRole("textbox", { name: "Notes" });
  const editor = editorOf(box.element());
  editor.commands.setTextSelection(6);
  editor.commands.insertContent("!");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Intro!\n\n${TASK_LIST}`),
  );
});

test("taskQuery: a host's live block kind reads with its kind, renderLiveBlock draws it, and both kinds round-trip byte for byte", async () => {
  const TABLE = ':::table{id="b1" view="v1"}\n:::';
  const draw = vi.fn((kind: string) => <p>Live {kind}</p>);
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: `Intro\n\n${TABLE}\n\n${TASK_LIST}`,
    liveBlockKinds: TABLE_KINDS,
    renderLiveBlock: draw,
    onValueChange,
  });
  await expect.element(screen.getByText("Live table")).toBeInTheDocument();
  await expect.element(screen.getByText("Live tasks")).toBeInTheDocument();
  expect(draw).toHaveBeenCalledWith(
    "table",
    expect.objectContaining({ blockId: "b1", query: { view: "v1" } }),
  );
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  const kinds: unknown[] = [];
  editor.state.doc.descendants((node) => {
    if (node.type.name === "taskQuery") kinds.push(node.attrs.kind);
  });
  // A task list stores no kind (`null`), so its shared state is what it always was.
  expect(kinds).toEqual(["table", null]);
  // A task list's HTML is unchanged: only another kind writes `data-kind`.
  expect(editor.getHTML()).toContain('data-kind="table"');
  expect(editor.getHTML().match(/data-kind="tasks"/g)).toBeNull();
  editor.commands.setTextSelection(6);
  editor.commands.insertContent("!");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Intro!\n\n${TABLE}\n\n${TASK_LIST}`),
  );
});

test("taskQuery: a task list's shared state carries no kind; another kind's does", async () => {
  const attrsOf = (markdown: string, kinds?: readonly LiveBlockKind[]) => {
    const doc = markdownToDoc(markdown, kinds ? { liveBlockKinds: kinds } : {});
    const y = new Y.Doc();
    const fragment = y.getXmlFragment("default");
    prosemirrorToYXmlFragment(doc, fragment);
    const element = fragment
      .toArray()
      .find(
        (node): node is Y.XmlElement =>
          node instanceof Y.XmlElement && node.nodeName === "taskQuery",
      )!;
    return element.getAttributes();
  };
  expect(attrsOf(TASK_LIST)).not.toHaveProperty("kind");
  expect(attrsOf(':::table{id="b1"}\n:::', TABLE_KINDS)).toMatchObject({
    kind: "table",
  });
});

test("taskQuery: a name the host does not read stays text, and a paragraph opening like one is escaped", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: ':::table{id="b1"}',
    onValueChange,
  });
  expect(
    screen.container.querySelector('[data-slot="text-edit-task-query"]'),
  ).toBeNull();
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as Editor;
  editor.commands.setTextSelection(editor.state.doc.content.size - 1);
  editor.commands.insertContent("!");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe('\\:::table{id="b1"}!'),
  );
});

test("taskQuery: setQuery rewrites the list's filter as one local edit; read views get none", async () => {
  let set: ((query: Record<string, string>) => void) | undefined;
  const onValueChange = vi.fn();
  await markdownEditor({
    defaultValue: TASK_LIST,
    onValueChange,
    renderTaskQuery: (props) => {
      set = props.setQuery;
      return <p>Live list</p>;
    },
  });
  expect(set).toBeTypeOf("function");
  set!({ v: "1", status: "done", assignee: "me", Bad: "x", "x-note": "a\nb" });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      `:::tasks{id="lb_9f2c" v="1" status="done" assignee="me" x-note="a b"}\n${TASK_ROWS}\n:::`,
    ),
  );
  const read = vi.fn((_props: { setQuery?: unknown }) => <p>Read</p>);
  const view = await render(
    <TextEdit
      format="markdown"
      aria-label="Read"
      readOnly
      defaultValue={TASK_LIST}
      renderTaskQuery={read}
    />,
  );
  await expect.element(view.getByText("Read")).toBeInTheDocument();
  expect(read.mock.calls.every(([props]) => props.setQuery === undefined)).toBe(
    true,
  );
});

test("node views follow the editor's editability: checkboxes and live task lists redraw when it changes", async () => {
  const seen: boolean[] = [];
  const screen = await markdownEditor({
    defaultValue: `- [ ] One\n\n${TASK_LIST}`,
    renderTaskQuery: ({ editable }) => {
      seen.push(editable);
      return <p>Live list</p>;
    },
  });
  const editor = editorOf(
    screen.getByRole("textbox", { name: "Notes" }).element(),
  ) as unknown as { setEditable: (on: boolean, emitUpdate?: boolean) => void };
  const box = () => screen.container.querySelector('[role="checkbox"]')!;
  await vi.waitFor(() => expect(box()).not.toHaveAttribute("data-disabled"));
  editor.setEditable(false);
  await vi.waitFor(() => expect(box()).toHaveAttribute("data-disabled"));
  expect(seen.at(-1)).toBe(false);
  editor.setEditable(true);
  await vi.waitFor(() => expect(box()).not.toHaveAttribute("data-disabled"));
  expect(seen.at(-1)).toBe(true);
  // Silent changes (no `update` event, no transaction) are followed too.
  editor.setEditable(false, false);
  await vi.waitFor(() => expect(box()).toHaveAttribute("data-disabled"));
  expect(seen.at(-1)).toBe(false);
  editor.setEditable(true, false);
  await vi.waitFor(() => expect(box()).not.toHaveAttribute("data-disabled"));
  expect(seen.at(-1)).toBe(true);
});

test("taskQuery: a new renderTaskQuery redraws the list (no stale rows after a data or access change)", async () => {
  const screen = await markdownEditor({
    defaultValue: TASK_LIST,
    renderTaskQuery: () => <p>Old rows</p>,
  });
  await expect.element(screen.getByText("Old rows")).toBeInTheDocument();
  await screen.rerender(
    <>
      <TextEdit
        format="markdown"
        aria-label="Notes"
        defaultValue={TASK_LIST}
        renderTaskQuery={() => <p>New rows</p>}
      />
      <button type="button">Outside</button>
    </>,
  );
  await expect.element(screen.getByText("New rows")).toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("Old rows");
});

test("taskQuery: a JSON insert without a blockId lands; Markdown writes it without an id", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ defaultValue: "Intro", onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  const editor = editorOf(box.element()) as unknown as {
    commands: {
      setTextSelection: (at: number) => boolean;
      insertContent: (content: unknown) => boolean;
    };
  };
  editor.commands.setTextSelection(6);
  editor.commands.insertContent({
    type: "taskQuery",
    attrs: { query: { v: "1", status: "open" }, snapshot: "" },
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      'Intro\n\n:::tasks{v="1" status="open"}\n:::',
    ),
  );
  await expect
    .element(screen.getByText("No matching tasks"))
    .toBeInTheDocument();
});

/* --- adversarial review fixes (20-10-2026) ----------------------------------------------------*/

/** A Yjs paragraph holding `text`, as a collaborator's client would add it. */
function yParagraph(text: string) {
  const paragraph = new Y.XmlElement("paragraph");
  paragraph.insert(0, [new Y.XmlText(text)]);
  return paragraph;
}

/** The shared document's top-level blocks, as text. */
const sharedBlocks = (doc: Y.Doc) => {
  const blocks: string[] = [];
  yXmlFragmentToProseMirrorRootNode(
    doc.getXmlFragment("default"),
    textEditSchema(),
  ).forEach((node) =>
    blocks.push(node.type.name === "image" ? "[image]" : node.textContent),
  );
  return blocks;
};

test("collaboration: a block menu left open acts on its own block after a collaborator adds one before it", async () => {
  const { screen, shared } = await twoEditors("AAA\n\nBBB\n\nCCC");
  const a = screen.getByRole("textbox", { name: "A" });
  await vi.waitFor(() => expect(visibleText(a.element())).toContain("CCC"));
  await userEvent.click(a.element().querySelectorAll("p")[1]!);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  const remove = screen.getByRole("menuitem", { name: /Delete/ });
  await expect.element(remove).toBeInTheDocument();
  shared.b.getXmlFragment("default").insert(0, [yParagraph("ZZZ")]);
  await vi.waitFor(() => expect(visibleText(a.element())).toContain("ZZZ"));
  (remove.element() as HTMLElement).click();
  await vi.waitFor(() =>
    expect(sharedBlocks(shared.b)).toEqual(["ZZZ", "AAA", "CCC"]),
  );
});

test("collaboration: the block grip acts on the hovered block after a collaborator adds one before it", async () => {
  const { screen, shared } = await twoEditors("AAA\n\nBBB\n\nCCC");
  const a = screen.getByRole("textbox", { name: "A" });
  await vi.waitFor(() => expect(visibleText(a.element())).toContain("CCC"));
  await userEvent.hover(a.element().querySelectorAll("p")[1]!);
  const grip = () =>
    document.querySelector<HTMLElement>('[data-slot="text-edit-block-handle"]');
  await vi.waitFor(() => expect(grip()).not.toBeNull());
  shared.b.getXmlFragment("default").insert(0, [yParagraph("ZZZ")]);
  await vi.waitFor(() => expect(visibleText(a.element())).toContain("ZZZ"));
  const box = grip()!.getBoundingClientRect();
  pointer("pointerdown", grip()!, box.left + 2, box.top + 2);
  pointer("pointerup", window, box.left + 2, box.top + 2);
  const remove = screen.getByRole("menuitem", { name: /Delete/ });
  await expect.element(remove).toBeInTheDocument();
  (remove.element() as HTMLElement).click();
  await vi.waitFor(() =>
    expect(sharedBlocks(shared.b)).toEqual(["ZZZ", "AAA", "CCC"]),
  );
});

test("collaboration: a row drag across a collaborator's new row moves nothing — never another row", async () => {
  const { toast } = await import("./toast");
  const add = vi.spyOn(toast, "add");
  onTestFinished(() => add.mockRestore());
  const { screen, shared } = await twoEditors(TABLE);
  const a = screen.getByRole("textbox", { name: "A" }).element();
  await vi.waitFor(() => expect(a.querySelectorAll("td")).toHaveLength(4));
  await userEvent.hover(a.querySelectorAll("td")[0]!);
  const grip = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="text-edit-table-grip"][data-axis="row"]',
    );
  await vi.waitFor(() => expect(grip()).not.toBeNull());
  const handle = grip()!;
  const box = handle.getBoundingClientRect();
  pointer("pointerdown", handle, box.left + 4, box.top + 4);
  pointer("pointermove", window, box.left + 20, box.top + 20);
  // A collaborator adds a row "N1" above the dragged row "1".
  const table = shared.b.getXmlFragment("default").get(0) as Y.XmlElement;
  const copy = (table.get(1) as Y.XmlElement).clone();
  shared.b.transact(() => {
    table.insert(1, [copy]);
    const cell = copy.get(0) as Y.XmlElement;
    ((cell.get(0) as Y.XmlElement).get(0) as Y.XmlText).insert(0, "N");
  });
  await vi.waitFor(() => expect(a.textContent).toContain("N1"));
  const lastRow = a.querySelectorAll("tr")[3]!.getBoundingClientRect();
  pointer("pointermove", window, lastRow.left + 4, lastRow.bottom - 2);
  pointer("pointerup", window, lastRow.left + 4, lastRow.bottom - 2);
  await vi.waitFor(() =>
    expect(add).toHaveBeenCalledWith({
      title: "That table changed while you moved it. Try again.",
    }),
  );
  const rows = () =>
    [...a.querySelectorAll("tr")].map((row) => row.cells[0]!.textContent);
  expect(rows()).toEqual(["A", "N1", "1", "3"]);
});

test("image: Replace by Upload keeps the image until the upload lands; a failed upload leaves it", async () => {
  let fail = true;
  const onImageUpload = vi.fn(async () => {
    if (fail) throw new Error("offline");
    return { src: "/api/files/new" };
  });
  const onValueChange = vi.fn();
  const md = `![Old](${PIXEL})\n\nAfter`;
  const screen = await markdownEditor({
    defaultValue: md,
    onImageUpload,
    onValueChange,
  });
  const upload = async () => {
    await screen.getByRole("button", { name: "Replace" }).click();
    const input = await vi.waitFor(() => {
      const found = document.querySelector<HTMLInputElement>(
        '[data-slot="tabs-content"] input[type="file"]',
      );
      expect(found).not.toBeNull();
      return found!;
    });
    await userEvent.upload(input, png());
  };
  await upload();
  await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 50));
  // The original is still there; the failed upload only shows its own Retry.
  expect(lastValue(onValueChange) ?? md).toBe(md);
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  expect(box.querySelector(`img[src="${PIXEL}"]`)).not.toBeNull();
  fail = false;
  await userEvent.click(box.querySelector(`img[src="${PIXEL}"]`)!);
  await upload();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(
      /^!\[Old\]\(\/api\/files\/new.*\n\nAfter$/,
    ),
  );
  // The picture changed; its alt text stayed.
  expect(lastValue(onValueChange)).not.toContain(PIXEL);
});

test("external images: a pasted image imports in its own place among the pasted blocks", async () => {
  const onExternalImage = vi.fn(async (url: string) => ({
    src: url.endsWith("y.png") ? "/api/files/y" : "/api/files/x",
  }));
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onExternalImage, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html":
      '<p>Alpha</p><img src="https://cdn.example.com/100%.png" alt="X"><img src="https://cdn.example.com/y.png" alt="Y"><p>Beta</p>',
    "text/plain": "Alpha Beta",
  });
  // A name that is not valid percent-encoding still imports.
  await vi.waitFor(() => expect(onExternalImage).toHaveBeenCalledTimes(2));
  // Side by side, they keep their order.
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(
      /^Alpha\n\n!\[X\]\(\/api\/files\/x[^)]*\)\n\n!\[Y\]\(\/api\/files\/y[^)]*\)\n\nBeta$/,
    ),
  );
});

test("external images: every pasted data: image uploads — past the import limit too", async () => {
  const onImageUpload = vi.fn(async () => ({ src: "/api/files/p" }));
  const onExternalImage = vi.fn(async () => ({ src: "/api/files/x" }));
  const screen = await markdownEditor({ onExternalImage, onImageUpload });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  const image = '<img src="data:image/png;base64,iVBORw0KGgo=">';
  pasteData(box.element(), {
    "text/html": `<p>Shots</p>${image.repeat(21)}`,
    "text/plain": "Shots",
  });
  await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(21));
});

test("find: reopened, the Replace field shows what Replace all would insert (nothing left over)", async () => {
  const { FindAndReplacePluginKey } =
    await import("@tiptap/extension-find-and-replace");
  const screen = await markdownEditor({
    findReplace: true,
    defaultValue: "alpha beta",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  await expect
    .element(screen.getByRole("search", { name: "Find in page" }))
    .toBeInTheDocument();
  await userEvent.keyboard("alpha");
  (
    screen
      .getByRole("button", { name: "Replace", exact: true })
      .element() as HTMLElement
  ).click();
  await screen.getByRole("textbox", { name: "Replace with" }).fill("omega");
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(document.querySelector('[data-slot="text-edit-find"]')).toBeNull(),
  );
  const editor = editorOf(box.element()) as unknown as Editor;
  expect(FindAndReplacePluginKey.getState(editor.state)?.replaceTerm).toBe("");
  // Esc gives the caret back to the editor: reopen only once it is there.
  await vi.waitFor(() => expect(document.activeElement).toBe(box.element()));
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  const toggle = screen.getByRole("button", { name: "Replace", exact: true });
  await expect.element(toggle).toBeInTheDocument();
  (toggle.element() as HTMLElement).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Replace with" }))
    .toHaveValue("");
});

test("find: Escape closes the bar when focus is back in the text", async () => {
  const screen = await markdownEditor({
    findReplace: true,
    defaultValue: "alpha beta",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  await userEvent.keyboard("alpha");
  await expect
    .element(screen.getByRole("search", { name: "Find in page" }))
    .toBeInTheDocument();
  await userEvent.click(box.element().querySelector("p")!);
  await vi.waitFor(() => expect(document.activeElement).toBe(box.element()));
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(document.querySelector('[data-slot="text-edit-find"]')).toBeNull(),
  );
});

test("a read-only editor folds a toggle for its reader only — the document never changes", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Read"
      readOnly
      annotations={[]}
      defaultValue={
        "<details open><summary>Title</summary>\n\nBody\n\n</details>"
      }
      onValueChange={onValueChange}
    />,
  );
  const toggle = () =>
    screen.container.querySelector<HTMLElement>(
      '.ProseMirror [data-slot="toggle"]',
    );
  await vi.waitFor(() => expect(toggle()).toHaveAttribute("data-open"));
  const editor = editorOf(toggle()!) as unknown as Editor;
  const before = editor.state.doc;
  await userEvent.click(
    toggle()!.querySelector<HTMLElement>('[data-slot="toggle-chevron"]')!,
  );
  await vi.waitFor(() => expect(toggle()).not.toHaveAttribute("data-open"));
  expect(editor.state.doc).toBe(before);
  expect(onValueChange).not.toHaveBeenCalled();
});

test("collaboration: files picked while a collaborator adds a block before the caret land after the caret's block", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("alpha\n\nbeta", {
    a: { onImageUpload, handleRef },
  });
  const a = screen.getByRole("textbox", { name: "A" });
  await vi.waitFor(() => expect(visibleText(a.element())).toContain("beta"));
  await userEvent.click(a.element().querySelector("p")!);
  await userEvent.keyboard("{End}");
  const root = a.element().closest('[data-slot="text-edit"]')!;
  const input = root.querySelector<HTMLInputElement>('input[type="file"]')!;
  // The dialog never opens in a test: the input is what accepts the files.
  const open = vi.spyOn(input, "click").mockImplementation(() => {});
  onTestFinished(() => open.mockRestore());
  handleRef.current!.pickFiles();
  shared.b
    .getXmlFragment("default")
    .insert(0, [yParagraph("a much longer first block")]);
  await vi.waitFor(() =>
    expect(visibleText(a.element())).toContain("a much longer"),
  );
  await userEvent.upload(input, png());
  await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1));
  land({ src: "/api/files/f1" });
  await vi.waitFor(() =>
    expect(sharedBlocks(shared.b)).toEqual([
      "a much longer first block",
      "alpha",
      "[image]",
      "beta",
    ]),
  );
});

test("flush() waits for files handed to uploadFiles before the editor was in", async () => {
  let land!: (result: { src: string }) => void;
  const onImageUpload = vi.fn(
    () =>
      new Promise<{ src: string }>((resolve) => {
        land = resolve;
      }),
  );
  const onValueChange = vi.fn();
  let flushed = false;
  let flushing: Promise<void> | undefined;
  function Harness() {
    const handle = React.useRef<TextEditHandle>(null);
    // Runs right after the handle is attached, before the editor has mounted.
    React.useLayoutEffect(() => {
      handle.current!.uploadFiles([png()]);
      flushing = handle.current!.flush().then(() => {
        flushed = true;
      });
    }, []);
    return (
      <TextEdit
        format="markdown"
        aria-label="Notes"
        handleRef={handle}
        onImageUpload={onImageUpload}
        onValueChange={onValueChange}
      />
    );
  }
  await render(<Harness />);
  await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(flushed).toBe(false);
  land({ src: "/api/files/f1" });
  await flushing;
  expect(lastValue(onValueChange)).toContain("/api/files/f1");
});

test("handleRef.focus() takes the key pressed in the same moment", async () => {
  const handle = React.createRef<TextEditHandle>();
  await preloadTextEdit();
  const screen = await render(
    <TextEdit
      handleRef={handle}
      format="markdown"
      aria-label="Notes"
      defaultValue="middle"
    />,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  handle.current!.focus("end");
  document.execCommand("insertText", false, ".");
  (document.activeElement as HTMLElement).blur();
  handle.current!.focus("start");
  document.execCommand("insertText", false, "The ");
  await vi.waitFor(() =>
    expect(
      screen.getByRole("textbox", { name: "Notes" }).element().textContent,
    ).toBe("The middle."),
  );
});

test("the editor coming in never takes focus back from what the reader moved on to", async () => {
  // `citation` keeps the read view standing in until it is focused, so the swap is ours to time.
  const mount = async () => {
    const handle = React.createRef<TextEditHandle>();
    const screen = await render(
      <div>
        <TextEdit
          format="markdown"
          aria-label="Message"
          defaultValue="Ship it"
          citation={cite}
          handleRef={handle}
        />
        <button type="button">Close</button>
      </div>,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const close = screen
      .getByRole("button", { name: "Close" })
      .element() as HTMLElement;
    return { screen, handle, close };
  };
  const settled = () => new Promise((resolve) => setTimeout(resolve, 150));

  // Before the swap: the read view had focus, then the button.
  const before = await mount();
  before.handle.current!.focus();
  before.close.focus();
  await settled();
  expect(document.activeElement).toBe(before.close);
  await before.screen.unmount();

  // Right after it: a second, later focus must not follow the first.
  const after = await mount();
  after.screen.container
    .querySelector(".ProseMirror")!
    .addEventListener(
      "focus",
      () => queueMicrotask(() => after.close.focus()),
      {
        once: true,
      },
    );
  after.handle.current!.focus();
  await vi.waitFor(() => expect(document.activeElement).toBe(after.close));
  await settled();
  expect(document.activeElement).toBe(after.close);
});

test("typing, Enter, Backspace and a paste on the read view while the editor loads all reach the editor", async () => {
  const onValueChange = vi.fn();
  const onImageUpload = vi.fn(() => new Promise<{ src: string }>(() => {}));
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Summary"
      defaultValue="Ship it [[1]]"
      citation={cite}
      onValueChange={onValueChange}
      onImageUpload={onImageUpload}
    />,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  const view = readView(screen)!;
  const input = (inputType: string, data?: string) =>
    view.dispatchEvent(
      new InputEvent("beforeinput", {
        inputType,
        data: data ?? null,
        bubbles: true,
        cancelable: true,
      }),
    );
  input("insertText", "ab");
  input("insertParagraph");
  input("insertText", "c");
  input("deleteContentBackward");
  pasteData(view, { "text/plain": "d " });
  // A copied image: its HTML and its file — the file uploads, as a paste into the editor does.
  const image = new DataTransfer();
  image.setData("text/html", '<img src="https://cdn.example.com/shot.png">');
  image.items.add(png());
  view.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: image,
      bubbles: true,
      cancelable: true,
    }),
  );
  view.focus();
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(/^ab\n\nd Ship it/),
  );
  await vi.waitFor(() => expect(onImageUpload).toHaveBeenCalledTimes(1));
});

test.each([
  [
    "a line break",
    "Ship it",
    ["ab", "insertLineBreak", "c "],
    "ab\\\nc Ship it",
  ],
  [
    "a code block opened and closed",
    "",
    [
      "a",
      "insertLineBreak",
      "```",
      "insertParagraph",
      "b",
      "insertLineBreak",
    ].concat(["```", "insertParagraph", "c"]),
    "a\n\n```\nb\n```\n\nc",
  ],
])(
  "submitOnEnter: keys on the read view while the editor loads do there what they do in the editor, and submit nothing: %s",
  async (_name, defaultValue, inputs, markdown) => {
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();
    const screen = await render(
      <TextEdit
        format="markdown"
        aria-label="Message"
        defaultValue={defaultValue}
        citation={cite}
        submitOnEnter
        onSubmit={onSubmit}
        onValueChange={onValueChange}
      />,
    );
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    const view = readView(screen)!;
    for (const input of inputs)
      view.dispatchEvent(
        new InputEvent("beforeinput", {
          ...(input.startsWith("insert")
            ? { inputType: input }
            : { inputType: "insertText", data: input }),
          bubbles: true,
          cancelable: true,
        }),
      );
    view.focus();
    await vi.waitFor(() => expect(lastValue(onValueChange)).toBe(markdown));
    expect(onSubmit).not.toHaveBeenCalled();
  },
);

test("a read-only document opens Find from the handle — without Replace", async () => {
  const handle = React.createRef<TextEditHandle>();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Summary"
      defaultValue="Ship it [[1]]"
      citation={cite}
      readOnly
      findReplace
      handleRef={handle}
    />,
  );
  handle.current!.openFind();
  await expect
    .element(screen.getByRole("search", { name: "Find in page" }))
    .toBeInTheDocument();
  expect(
    document.querySelector(
      '[data-slot="text-edit-find"] [aria-label="Replace"]',
    ),
  ).toBeNull();
});

test("the handle's focus() follows editability turned on after mounting", async () => {
  const handle = React.createRef<TextEditHandle>();
  function Harness({ readOnly }: { readOnly: boolean }) {
    return (
      <TextEdit
        format="markdown"
        aria-label="Summary"
        defaultValue="Ship it [[1]]"
        citation={cite}
        readOnly={readOnly}
        handleRef={handle}
      />
    );
  }
  const screen = await render(<Harness readOnly />);
  await screen.rerender(<Harness readOnly={false} />);
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(visibleEditor(screen)).toBeNull();
  handle.current!.focus();
  await vi.waitFor(() => expect(visibleEditor(screen)).not.toBeNull());
});

test("read-only: comments, heading links and task lists show without the editor", async () => {
  onTestFinished(() => window.getSelection()?.removeAllRanges());
  const onCreateAnnotation = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Read"
      readOnly
      defaultValue={"# Plan\n\nShip the glass order"}
      onCreateAnnotation={onCreateAnnotation}
      headingLinkHref={(anchor) => `#${anchor.slug}`}
    />,
  );
  await expect
    .element(screen.getByText("Ship the glass order"))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="markdown-heading-link"]'),
  ).not.toBeNull();
  selectText(screen.getByText("Ship the glass order").element(), "glass");
  // The menu opens on the next frame: 24 to 158 ms measured, the most at a 20× CPU throttle. The
  // default 1 s ran out once on a CI runner with four browser pages drawing at the same time.
  const comment = await vi.waitFor(
    () => {
      const button = document.querySelector<HTMLButtonElement>(
        '[data-slot="markdown-selection-menu"] button',
      );
      expect(button).not.toBeNull();
      return button!;
    },
    { timeout: 5000 },
  );
  comment.click();
  expect(onCreateAnnotation).toHaveBeenCalledWith(
    expect.objectContaining({ quote: "glass" }),
  );

  // An HTML document holding only a live task list is not empty.
  const { DOMSerializer } = await import("@tiptap/pm/model");
  const holder = document.createElement("div");
  holder.append(
    DOMSerializer.fromSchema(textEditSchema()).serializeFragment(
      markdownToDoc(TASK_LIST).content,
    ),
  );
  const draw = vi.fn(() => <p>Live list</p>);
  const html = await render(
    <TextEdit
      aria-label="Html"
      readOnly
      defaultValue={holder.innerHTML}
      renderTaskQuery={draw}
    />,
  );
  await expect.element(html.getByText("Live list")).toBeInTheDocument();
});

test("uploads: the signal says why it aborted — placeholder deleted, or editor unmounted", async () => {
  const signals: AbortSignal[] = [];
  let land: ((result: { src: string }) => void) | undefined;
  const onImageUpload = vi.fn(
    (_file: File, { signal }: { signal: AbortSignal }) => {
      signals.push(signal);
      return new Promise<{ src: string }>((resolve) => {
        land = resolve;
      });
    },
  );
  const screen = await markdownEditor({
    defaultValue: "Intro",
    onImageUpload,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(END);
  pasteFiles(box.element(), [png()]);
  await vi.waitFor(() => expect(signals).toHaveLength(1));
  await vi.waitFor(() =>
    expect(box.element().querySelector("[data-uploading]")).not.toBeNull(),
  );
  // The person deletes the text the placeholder sat in.
  await userEvent.keyboard(`{${MOD}>}a{/${MOD}}{Backspace}`);
  await vi.waitFor(() => expect(signals[0]!.aborted).toBe(true));
  expect(signals[0]!.reason).toBe(TEXT_EDIT_UPLOAD_ABORT.removed);

  await userEvent.keyboard("Again");
  // One that lands is never aborted: its placeholder giving way is not a removal.
  pasteFiles(box.element(), [png()]);
  await vi.waitFor(() => expect(signals).toHaveLength(2));
  land!({ src: "/api/files/landed" });
  await vi.waitFor(() =>
    expect(
      box.element().querySelector('img[src="/api/files/landed"]'),
    ).not.toBeNull(),
  );
  expect(signals[1]!.aborted).toBe(false);

  pasteFiles(box.element(), [png()]);
  await vi.waitFor(() => expect(signals).toHaveLength(3));
  expect(signals[2]!.aborted).toBe(false);
  await screen.unmount();
  expect(signals[2]!.aborted).toBe(true);
  expect(signals[2]!.reason).toBe(TEXT_EDIT_UPLOAD_ABORT.unmounted);
});

/* --- page QA (21-10-2026) ---------------------------------------------------------------------*/

test("block menu: after Turn into, the grip still shows on the next hovered block", async () => {
  const screen = await markdownEditor({ defaultValue: "One\n\nTwo\n\nThree" });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await screen.getByRole("menuitem", { name: /Turn into/ }).click();
  await screen.getByRole("menuitemcheckbox", { name: "Heading 1" }).click();
  await vi.waitFor(() =>
    expect(box.element().querySelector("h1")?.textContent).toBe("One"),
  );
  await vi.waitFor(() =>
    expect(document.querySelector("[data-text-edit-menu]")).toBeNull(),
  );
  await userEvent.hover(box.element().querySelectorAll("p")[1]!);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-block-handle"]'),
    ).not.toBeNull(),
  );
  // And the keyboard opens the menu again (⌘/ as ⇧F10).
  await userEvent.click(box.element().querySelectorAll("p")[1]!);
  await userEvent.keyboard(`{${MOD}>}/{/${MOD}}`);
  await expect
    .element(screen.getByRole("menu", { name: "Block options" }))
    .toBeInTheDocument();
});

test("block menu: Copy as Markdown confirms with a toast", async () => {
  const { toast } = await import("./toast");
  const add = vi.spyOn(toast, "add");
  onTestFinished(() => add.mockRestore());
  const write = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  onTestFinished(() => write.mockRestore());
  const screen = await markdownEditor({ defaultValue: "**Bold** words" });
  await userEvent.click(
    screen
      .getByRole("textbox", { name: "Notes" })
      .element()
      .querySelector("p")!,
  );
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await screen.getByRole("menuitem", { name: /Copy as Markdown/ }).click();
  await vi.waitFor(() =>
    expect(add).toHaveBeenCalledWith({ title: "Copied as Markdown" }),
  );
  expect(write).toHaveBeenCalledWith("**Bold** words");
});

test("⌘K refuses text that is not a link, inline, and keeps the panel open", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Visit",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  selectText(box.element(), "Visit");
  await userEvent.keyboard(`{${MOD}>}k{/${MOD}}`);
  const field = screen.getByRole("textbox", { name: "Link URL" });
  await field.fill("not a url at all");
  await userEvent.keyboard("{Enter}");
  const alert = await vi.waitFor(() => {
    const found = document.querySelector(
      '[data-slot="text-edit-link"] [role="alert"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  expect(alert.textContent).toMatch(/isn't a link/);
  // Another site dressed as a path is refused too.
  for (const sneaky of [
    "/\\evil.example/x",
    "//evil.example",
    "javascript:alert(1)",
  ]) {
    await field.fill(sneaky);
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() =>
      expect(
        document.querySelector('[data-slot="text-edit-link"] [role="alert"]'),
      ).not.toBeNull(),
    );
  }
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  expect(lastValue(onValueChange) ?? "Visit").toBe("Visit");
  // A bare domain, an email and a path are links.
  await field.fill("example.com/docs");
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("[Visit](https://example.com/docs)"),
  );
});

test("image: Replace by Link keeps the alt text and caption", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: `![A mountain](${PIXEL} "Sunrise over the ridge")\n\nAfter`,
    onValueChange,
    onImageUpload: async () => ({ src: "/api/files/unused" }),
  });
  await screen.getByRole("button", { name: "Replace" }).click();
  // Choosing the Link tab puts the caret in its field.
  const tab = await vi.waitFor(() => {
    const found = [
      ...document.querySelectorAll<HTMLElement>('[role="tab"]'),
    ].find((each) => each.textContent === "Link");
    expect(found).toBeDefined();
    return found!;
  });
  await userEvent.click(tab);
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "Image URL",
    ),
  );
  await userEvent.keyboard("/files/new.png{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(
      /^!\[A mountain\]\(\/files\/new\.png "Sunrise over the ridge"\)\n\nAfter$/,
    ),
  );
});

test("collaboration: a block menu whose block a collaborator deletes closes, and the grip comes back", async () => {
  const { screen, shared } = await twoEditors("AAA\n\nBBB\n\nCCC");
  const a = screen.getByRole("textbox", { name: "A" });
  await vi.waitFor(() => expect(visibleText(a.element())).toContain("CCC"));
  await userEvent.click(a.element().querySelectorAll("p")[1]!);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await expect
    .element(screen.getByRole("menu", { name: "Block options" }))
    .toBeInTheDocument();
  shared.b.getXmlFragment("default").delete(1, 1);
  await vi.waitFor(() => expect(visibleText(a.element())).not.toContain("BBB"));
  await vi.waitFor(() =>
    expect(document.querySelector("[data-text-edit-menu]")).toBeNull(),
  );
  await userEvent.hover(a.element().querySelectorAll("p")[1]!);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-block-handle"]'),
    ).not.toBeNull(),
  );
});

/* --- page QA, round 2 (21-10-2026) -------------------------------------------------------------*/

test("paste from Notion: a callout whose icon is a lone emoji element keeps no stray emoji line, and 💡 reads as a tip", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html":
      '<figure class="callout"><div>💡</div><div>Notion callout text</div></figure><figure class="callout"><div>⚠️</div><div>Mind the gap</div></figure>',
    "text/plain": "Notion callout text\nMind the gap",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "> [!TIP]\n> Notion callout text\n\n> [!WARNING]\n> Mind the gap",
    ),
  );
});

test('find: a regular expression that doesn\'t compile says so, not "No matches"', async () => {
  const screen = await markdownEditor({
    findReplace: true,
    defaultValue: "apple pie",
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  const bar = screen.getByRole("search", { name: "Find in page" });
  await expect.element(bar).toBeInTheDocument();
  (
    screen
      .getByRole("button", { name: "Regular expression" })
      .element() as HTMLElement
  ).click();
  await userEvent.keyboard("app(le");
  await vi.waitFor(() =>
    expect(bar.element().textContent).toMatch(/Not a valid pattern/),
  );
  expect(
    bar.element().querySelector("input")?.getAttribute("aria-invalid"),
  ).toBe("true");
});

test("embeds: inserting a video link puts the caret on a line after the embed — typing never replaces it", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "Intro",
    embeds: EMBED_PROVIDERS,
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END}{Enter}/youtube{Enter}`);
  // Typed into the field itself: its focus arrives a frame after it shows.
  await focusedField("Video URL");
  await userEvent.keyboard(`${YOUTUBE}{Enter}`);
  await vi.waitFor(() =>
    expect(
      box.element().querySelector('[data-slot="markdown-embed"]'),
    ).not.toBeNull(),
  );
  // The panel hands focus back to the text before anything is typed.
  await vi.waitFor(() => expect(document.activeElement).toBe(box.element()));
  await userEvent.keyboard("typed after");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(`Intro\n\n${YOUTUBE}\n\ntyped after`),
  );
});

test("paste from Notion: an emoji beside an image in a callout's first line is content, never removed as its icon", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  pasteData(box.element(), {
    "text/html":
      '<aside><p>💡<img src="/evidence.png" alt="Evidence"></p><p>Details</p></aside><aside><a href="/reference">💡</a><p>More</p></aside>',
    "text/plain": "Details",
  });
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain("/evidence.png"),
  );
  expect(lastValue(onValueChange)).toContain("Details");
  // A linked emoji is a link, kept.
  expect(lastValue(onValueChange)).toContain("/reference");
});

test("find: on a match, ⌘K still opens the link panel", async () => {
  const screen = await markdownEditor({
    findReplace: true,
    defaultValue: "alpha beta",
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`{${MOD}>}f{/${MOD}}`);
  await expect
    .element(screen.getByRole("search", { name: "Find in page" }))
    .toBeInTheDocument();
  await userEvent.keyboard("alpha");
  await userEvent.click(box.element().querySelector("p")!);
  await userEvent.keyboard(`{${MOD}>}g{/${MOD}}`);
  await userEvent.keyboard(`{${MOD}>}k{/${MOD}}`);
  await expect
    .element(screen.getByRole("textbox", { name: "Link URL" }))
    .toBeInTheDocument();
});

test("image: inserted by link into an empty list item, the caret moves past it — typing never replaces it", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "- one",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" });
  await box.click();
  await userEvent.keyboard(`${END}{Enter}/image{Enter}`);
  await focusedField("Image URL");
  await userEvent.keyboard("/files/pic.png{Enter}");
  await vi.waitFor(() =>
    expect(
      box.element().querySelector('img[src="/files/pic.png"]'),
    ).not.toBeNull(),
  );
  await vi.waitFor(() => expect(document.activeElement).toBe(box.element()));
  await userEvent.keyboard("after");
  await vi.waitFor(() => expect(lastValue(onValueChange)).toContain("after"));
  expect(lastValue(onValueChange)).toContain("/files/pic.png");
});

// ---- W1-DS3 · roomy menus: menuSize="lg", mention sections, phone sheets (UXP-03, 11, 21) -----

test('menuPresentation="auto" on a phone: / opens a sheet whose search filters, and Enter turns the line into the pick', async () => {
  const spy = vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("max-width: 639px"),
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
  onTestFinished(() => spy.mockRestore());
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    menuPresentation: "auto",
    menuSize: "lg",
    onValueChange,
  });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/");
  const search = await vi.waitFor(() => {
    const found = document.querySelector<HTMLInputElement>(
      '[data-slot="suggestion-menu-sheet"] [data-slot="suggestion-menu-search"]',
    );
    expect(found).not.toBeNull();
    expect(document.activeElement).toBe(found);
    return found!;
  });
  await userEvent.keyboard("heading 2");
  expect(search.value).toBe("heading 2");
  await vi.waitFor(() =>
    expect(
      [
        ...document.querySelectorAll(
          '[data-slot="suggestion-menu-sheet"] [data-slot="suggestion-menu-label"]',
        ),
      ].map((each) => each.textContent),
    ).toEqual(["Heading 2"]),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror h2")).not.toBeNull(),
  );
  expect(lastValue(onValueChange) ?? "").not.toContain("/");
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="suggestion-menu-sheet"]'),
    ).toBeNull(),
  );
});

test("a wish typed in the phone's / sheet: asked for the field's words, a late answer for older words dropped, chosen with the field's words", async () => {
  const spy = vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("max-width: 639px"),
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
  onTestFinished(() => spy.mockRestore());
  const asked = new Map<string, (answer: unknown) => void>();
  const chosen = vi.fn();
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    menuPresentation: "auto",
    onValueChange,
    slashWish: (query) =>
      new Promise((resolve) => asked.set(query, resolve as never)),
  });
  const wishOf = (label: string) => ({
    label,
    icon: <span />,
    onSelect: (_ctx: unknown, query: string) => chosen(query),
  });
  const labels = () =>
    [
      ...document.querySelectorAll(
        '[data-slot="suggestion-menu-sheet"] [data-slot="suggestion-menu-label"]',
      ),
    ].map((each) => each.textContent);
  const sheetSays = () =>
    document.querySelector('[data-slot="suggestion-menu-sheet"]')
      ?.textContent ?? "";
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/");
  await vi.waitFor(() =>
    expect(
      document.activeElement?.matches('[data-slot="suggestion-menu-search"]'),
    ).toBe(true),
  );
  await userEvent.keyboard("checklist of what");
  await vi.waitFor(() => expect(asked.has("checklist of what")).toBe(true));
  // Waiting for the wish: nothing is said to be missing yet.
  expect(sheetSays()).not.toContain("No results");
  await userEvent.keyboard(" to order");
  await vi.waitFor(() =>
    expect(asked.has("checklist of what to order")).toBe(true),
  );
  // The older words' answer comes late: dropped.
  asked.get("checklist of what")!(wishOf("Old words"));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(labels()).not.toContain("Old words");
  asked.get("checklist of what to order")!(wishOf("Checklist to order"));
  await vi.waitFor(() => expect(labels()).toEqual(["Checklist to order"]));
  // More words: the answer for the words before goes, never chosen for the new ones.
  await userEvent.keyboard(" today");
  await vi.waitFor(() => expect(labels()).toEqual([]));
  expect(sheetSays()).not.toContain("No results");
  await vi.waitFor(() =>
    expect(asked.has("checklist of what to order today")).toBe(true),
  );
  asked.get("checklist of what to order today")!(
    wishOf("Checklist to order today"),
  );
  await vi.waitFor(() =>
    expect(labels()).toEqual(["Checklist to order today"]),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(chosen).toHaveBeenCalledWith("checklist of what to order today"),
  );
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="suggestion-menu-sheet"]'),
    ).toBeNull(),
  );
  expect(
    screen.getByRole("textbox", { name: "Notes" }).element().textContent,
  ).not.toContain("/");

  // A wish that answers nothing: only then "No results".
  await userEvent.keyboard("/");
  await vi.waitFor(() =>
    expect(
      document.activeElement?.matches('[data-slot="suggestion-menu-search"]'),
    ).toBe(true),
  );
  await userEvent.keyboard("zebra crossing sign");
  await vi.waitFor(() => expect(asked.has("zebra crossing sign")).toBe(true));
  expect(sheetSays()).not.toContain("No results");
  asked.get("zebra crossing sign")!(null);
  await vi.waitFor(() => expect(sheetSays()).toContain("No results"));
});

// ---- W1-DS3 · TaskInline lines, Create task in place, bookmarks (UXP-22, UXP-09, UXP-04) --------

// ---- Restricted mentions: one sweep over every surface that draws or hands out a mention -------

const SWEEP = [
  "## Plan [@Secret plan](mention://task/restricted:t8) and [@Board plan](mention://task/t9)",
  "",
  "See [@Secret plan](mention://task/restricted:t8) and [@Board plan](mention://task/t9) here.",
  "",
  "- [ ] [@Board plan](mention://task/t9)",
  "- [ ] plain",
  "- [ ] Call [@Board plan](mention://task/t9)",
  "",
  ':::tasks{id="a"}',
  "- [ ] [@Public](mention://task/t1) — [@Secret plan](mention://task/restricted:t8)",
  "- [ ] [@Board plan](mention://task/t9) extra",
  ":::",
].join("\n");
// The stored labels, their slugs, and the real ids: `t9` (restricted by the provider) and `t8` (sent
// as the opaque `restricted:t8` token, which may appear only as that token).
const LEAK =
  /Secret plan|Board plan|secret-plan|board-plan|\bt9\b|(?<!restricted:)\bt8\b/;

test("a restricted mention — by its id or by the provider — is never named or linked on any surface: chips, headings, outline, live rows and status, comment names and anchors, the clipboard", async () => {
  const resolver = {
    href: (kind: string, id: string) => `/${kind}s/${id}`,
    state: (_kind: string, id: string) =>
      id === "t9"
        ? { restricted: true, label: "Board plan", status: "Canceled" }
        : null,
  };
  const emitted: unknown[] = [];
  const record = (value: unknown) => emitted.push(value);
  // A comment over the paragraph's mentions, stored by a reader who could see them.
  const annotations = [
    {
      id: "c1",
      anchor: {
        start: -1,
        end: -1,
        quote: "@Board plan here.",
        prefix: "@Secret plan and ",
        suffix: "",
      },
    },
  ];
  // The read view.
  const read = await render(
    <InlineChipProvider value={resolver}>
      <MarkdownView
        headingLinkHref={(anchor) => `#${anchor.slug}`}
        onOutlineChange={record}
        onTaskOpen={() => undefined}
        annotations={annotations}
        onAnnotationClick={() => undefined}
      >
        {SWEEP}
      </MarkdownView>
    </InlineChipProvider>,
  );
  // The editor.
  const handleRef = React.createRef<TextEditHandle>();
  const onValueChange = vi.fn();
  const editor = await render(
    <InlineChipProvider value={resolver}>
      <TextEdit
        format="markdown"
        aria-label="Notes"
        handleRef={handleRef}
        defaultValue={SWEEP}
        headingLinkHref={(anchor) => `#${anchor.slug}`}
        onOutlineChange={record}
        onTaskOpen={record}
        onMakeTask={(items) => record(items)}
        onValueChange={onValueChange}
        annotations={[
          {
            id: "c2",
            anchor: anchorFromRange(
              "See @Restricted item and @Board plan here.",
              0,
              20,
            ),
          },
        ]}
        onAnnotationsLayout={record}
      />
    </InlineChipProvider>,
  );
  const box = await vi.waitFor(() => {
    const found = editor.container.querySelector<HTMLElement>(".ProseMirror");
    expect(found).not.toBeNull();
    return found!;
  });
  await vi.waitFor(() => expect(emitted.length).toBeGreaterThan(2));
  // A highlight over a mention is named through the provider: it reads as the mention's kind.
  const name = read.container.querySelector(
    '[data-slot="markdown-annotation-name"]',
  );
  expect.soft(name?.textContent).toBe("Comment on “@Restricted item here.”");
  // The copy link's name, shown on hover.
  await userEvent.hover(box.querySelector("p")!);
  await userEvent.hover(box.querySelector("h2")!);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-heading-link"]'),
    ).not.toBeNull(),
  );
  // Alt+Enter on the restricted task line opens nothing.
  const items = box.querySelectorAll("li[data-type=taskItem]");
  await userEvent.click(items[1]!.querySelector("p")!);
  await userEvent.keyboard("{ArrowUp}{End}{Alt>}{Enter}{/Alt}");
  // Create task on the line with a restricted mention: its name and the title handed over.
  const line = items[2]!.querySelector("p")!;
  await userEvent.hover(line);
  // A change to the document hides the hover controls until the pointer moves again (by design),
  // and the keystrokes above can still be landing a transaction under load: keep moving over the
  // line until Create task shows, as a real pointer would.
  const make = await vi.waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-slot="text-edit-make-task"]',
    );
    if (!found)
      line.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(found).not.toBeNull();
    return found!;
  });
  record(make.getAttribute("aria-label"));
  // A DOM click: the hint follows its line, so it may still be settling into place.
  make.click();
  // Copy as Markdown on the heading.
  const write = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  onTestFinished(() => write.mockRestore());
  await userEvent.click(box.querySelector("h2")!);
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await editor.getByRole("menuitem", { name: /Copy as Markdown/ }).click();
  await vi.waitFor(() => expect(write).toHaveBeenCalled());
  record(write.mock.calls);
  // A selection's comment anchor, and the clipboard's text and HTML.
  await userEvent.click(box.querySelector("p")!);
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
  record(handleRef.current!.getAnchorForSelection());
  const clipboard = new DataTransfer();
  box.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  );
  const text = clipboard.getData("text/plain");
  const html = clipboard.getData("text/html");
  expect.soft(text).toContain("@Restricted");
  expect.soft(html).toContain("restricted:t8");
  record({ text, html });

  const surfaces = {
    read: read.container.innerHTML,
    editor: editor.container.innerHTML,
    layer: document.body.innerHTML,
    emitted: JSON.stringify(emitted),
  };
  for (const [surface, value] of Object.entries(surfaces))
    expect.soft(value, surface).not.toMatch(LEAK);
  // The status a provider-restricted target carries never shows.
  expect.soft(surfaces.read).not.toContain("Canceled");
  expect.soft(surfaces.editor).not.toContain("Canceled");
  // Saving: the opaque token round-trips, so the mention stays for readers who may open it.
  await userEvent.click(box.querySelector("p")!);
  await userEvent.keyboard("{End} ok");
  await vi.waitFor(() => expect(onValueChange).toHaveBeenCalled());
  const saved = String(onValueChange.mock.lastCall![0]);
  expect
    .soft(saved)
    .toContain("[@Restricted item](mention://task/restricted:t8)");
  expect.soft(saved).not.toContain("Secret plan");
  // One sweep over many surfaces in a row: more than the default per-test budget.
}, 30_000);

test("onTaskOpen: a linked line is one round box and a TaskInline — title opens the task, avatar, due, ↗", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const onTaskOpen = vi.fn();
  const onTaskItemToggle = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "- [ ] [@Order glass](mention://task/t1)\n- [ ] Plain line",
    onTaskOpen,
    onTaskItemToggle,
    mentionHref: (kind, id) => `/${kind}s/${id}`,
    mentionStatus: (kind) =>
      kind === "task"
        ? {
            assignee: { name: "Asha Rao", hue: "blue" },
            due: "Fri 31 Oct",
          }
        : null,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const items = box.querySelectorAll("li[data-type=taskItem]");
  // One box on the linked line, the round one; the plain line keeps its square box.
  expect(items[0]!.querySelectorAll('[role="checkbox"]')).toHaveLength(1);
  expect(
    items[0]!
      .querySelector('[data-slot="checkbox"]')
      ?.getAttribute("data-shape"),
  ).toBe("circle");
  expect(
    items[1]!
      .querySelector('[data-slot="checkbox"]')
      ?.getAttribute("data-shape"),
  ).toBe("square");
  const inline = items[0]!.querySelector('[data-slot="task-inline"]')!;
  expect(inline).not.toBeNull();
  expect(items[0]!.querySelector('[data-slot="inline-chip"]')).toBeNull();
  expect(
    inline.querySelector('[data-slot="task-inline-due"]')?.textContent,
  ).toBe("Due Fri 31 Oct");
  expect(
    inline
      .querySelector('[data-slot="task-inline-open"]')
      ?.getAttribute("href"),
  ).toBe("/tasks/t1");
  await userEvent.click(
    inline.querySelector<HTMLElement>('[data-slot="task-inline-title"]')!,
  );
  expect(onTaskOpen).toHaveBeenCalledWith("t1");
  // Alt+Enter with the caret on the line opens it too.
  onTaskOpen.mockClear();
  await userEvent.click(items[1]!.querySelector("p")!);
  await vi.waitFor(() => expect(document.activeElement).toBe(box));
  await new Promise((resolve) => setTimeout(resolve, 50));
  await userEvent.keyboard("{ArrowUp}{End}");
  await new Promise((resolve) => setTimeout(resolve, 50));
  await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
  await vi.waitFor(() => expect(onTaskOpen).toHaveBeenCalledWith("t1"));
  // The line's own box is the task's.
  await userEvent.click(
    box.querySelector('li[data-type=taskItem] [role="checkbox"]')!,
  );
  await vi.waitFor(() =>
    expect(onTaskItemToggle).toHaveBeenCalledWith("t1", true),
  );
});

test("→ Task on a hovered unlinked line calls onMakeTask with the line and its element", async () => {
  const onMakeTask = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass\n- [ ] [@Linked](mention://task/t9)",
    onMakeTask,
    onTaskOpen: () => {},
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  const lines = box.querySelectorAll<HTMLElement>("li[data-type=taskItem]");
  await userEvent.hover(lines[0]!.querySelector("p")!);
  const hint = await vi.waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-slot="text-edit-make-task"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  expect(hint.getAttribute("aria-label")).toBe(
    "Create a task from “Order glass”",
  );
  await userEvent.click(hint);
  await vi.waitFor(() => expect(onMakeTask).toHaveBeenCalledOnce());
  const [items, context] = onMakeTask.mock.lastCall! as [
    { key: string; text: string }[],
    { anchor: HTMLElement | null },
  ];
  expect(items.map((item) => item.text)).toEqual(["Order glass"]);
  expect(context.anchor).toBe(lines[0]);
  // A linked line offers nothing.
  await userEvent.hover(lines[1]!);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="text-edit-make-task"]'),
    ).toBeNull(),
  );
});

test("the block menu's Create task hands over the line's element too", async () => {
  const onMakeTask = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass",
    onMakeTask,
  });
  await makeTaskOn(screen, onMakeTask, 0);
  const context = onMakeTask.mock.lastCall![1] as { anchor: HTMLElement };
  expect(context.anchor.matches("li[data-type=taskItem]")).toBe(true);
});

test("bookmarks round-trip as a link titled bookmark, and draw as a card with the host's preview", async () => {
  const linkPreview = vi.fn(async () => ({
    title: "Example guide",
    siteName: "Example",
    description: "How to do the thing.",
  }));
  const onValueChange = vi.fn();
  const markdown =
    'Read this:\n\n[https://example.com/guide](https://example.com/guide "bookmark")\n\nThen go.';
  const screen = await render(
    <InlineChipProvider value={{ linkPreview }}>
      <TextEdit
        format="markdown"
        aria-label="Notes"
        defaultValue={markdown}
        onValueChange={onValueChange}
      />
    </InlineChipProvider>,
  );
  const card = await vi.waitFor(() => {
    const found = screen.container.querySelector<HTMLAnchorElement>(
      '[data-slot="markdown-bookmark"]',
    );
    expect(found).not.toBeNull();
    expect(found!.textContent).toContain("Example guide");
    return found!;
  });
  expect(card.textContent).toContain("How to do the thing.");
  expect(card.textContent).toContain("example.com/guide");
  expect(card.getAttribute("href")).toBe("https://example.com/guide");
  expect(linkPreview).toHaveBeenCalledWith(
    "https://example.com/guide",
    expect.anything(),
  );
  const doc = markdownToDoc(markdown).toJSON();
  expect(doc.content?.[1]).toEqual({
    type: "bookmark",
    attrs: expect.objectContaining({ url: "https://example.com/guide" }),
  });
});

test("bookmarks: the slash menu's Bookmark asks for the address and makes the card", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ bookmarks: true, onValueChange });
  await screen.getByRole("textbox", { name: "Notes" }).click();
  await userEvent.keyboard("/bookm");
  await vi.waitFor(() =>
    expect(slashMenu()?.textContent).toContain("Bookmark"),
  );
  await userEvent.keyboard("{Enter}");
  const field = await vi.waitFor(() => {
    const found = document.querySelector<HTMLInputElement>(
      'input[aria-label="Bookmark address"]',
    );
    expect(found).not.toBeNull();
    expect(document.activeElement).toBe(found);
    return found!;
  });
  await userEvent.keyboard("example.com/a{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      '[https://example.com/a](https://example.com/a "bookmark")',
    ),
  );
  expect(field.isConnected).toBe(false);
  // The caret is on the line below: what is typed next never replaces the card.
  await userEvent.keyboard("next");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      '[https://example.com/a](https://example.com/a "bookmark")\n\nnext',
    ),
  );
});

test("a selection over several blocks moves them all, and stays on them", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "one\n\ntwo\n\nthree\n\nfour",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelectorAll("p")[0]!);
  await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
  const move = `{${MOD}>}{Shift>}{ArrowDown}{/Shift}{/${MOD}}`;
  await userEvent.keyboard(move);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("three\n\none\n\ntwo\n\nfour"),
  );
  await userEvent.keyboard(move);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("three\n\nfour\n\none\n\ntwo"),
  );
});

test("a selection ending at the start of the next block moves only what it covers, twice", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "one\n\ntwo\n\nthree\n\nfour",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelectorAll("p")[0]!);
  await userEvent.keyboard(
    `${LINE_START}{Shift>}{ArrowDown}{ArrowDown}{/Shift}`,
  );
  const move = `{${MOD}>}{Shift>}{ArrowDown}{/Shift}{/${MOD}}`;
  await userEvent.keyboard(move + move);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("three\n\nfour\n\none\n\ntwo"),
  );
});

test("bookmarks: a lone link pasted on its own line offers Link · Bookmark, and Bookmark makes the card", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({ bookmarks: true, onValueChange });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box);
  pasteData(box.querySelector("p") ?? box, {
    "text/plain": "https://example.com/b",
  });
  await vi.waitFor(() =>
    expect(
      [...(pastePopover()?.querySelectorAll("button") ?? [])].map(
        (each) => each.textContent,
      ),
    ).toEqual(["Link", "Bookmark"]),
  );
  await userEvent.click(pasteChoice("Bookmark")!);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      '[https://example.com/b](https://example.com/b "bookmark")',
    ),
  );
  expect(box.querySelector('[data-slot="markdown-bookmark"]')).not.toBeNull();
  // Undo puts the URL back as text, as for every paste choice.
  await userEvent.keyboard(
    `${MAC ? "{Meta>}" : "{Control>}"}z${MAC ? "{/Meta}" : "{/Control}"}`,
  );
  await vi.waitFor(() =>
    expect(box.querySelector('[data-slot="markdown-bookmark"]')).toBeNull(),
  );
});

test("bookmarks: a link pasted right above another card gets a line below, so typing on keeps that card", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    bookmarks: true,
    defaultValue:
      'x\n\n[https://example.com/a](https://example.com/a "bookmark")',
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelector("p")!);
  await userEvent.keyboard(`${LINE_START}{Delete}`);
  pasteData(box.querySelector("p")!, { "text/plain": "https://example.com/b" });
  await vi.waitFor(() => expect(pasteChoice("Bookmark")).toBeTruthy());
  await userEvent.click(pasteChoice("Bookmark")!);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain('b "bookmark"'),
  );
  await userEvent.keyboard("next");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      '[https://example.com/b](https://example.com/b "bookmark")\n\nnext\n\n[https://example.com/a](https://example.com/a "bookmark")',
    ),
  );
});

test("bookmarks: Bookmark from the slash menu in a list lands after the list, where Markdown holds it", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    bookmarks: true,
    defaultValue: "- one",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelector("li p")!);
  await userEvent.keyboard(`${END}{Enter}/bookm`);
  await vi.waitFor(() =>
    expect(slashMenu()?.textContent).toContain("Bookmark"),
  );
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "Bookmark address",
    ),
  );
  await userEvent.keyboard("example.com/z{Enter}");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      '\n\n[https://example.com/z](https://example.com/z "bookmark")',
    ),
  );
  expect(lastValue(onValueChange)!.startsWith("- one")).toBe(true);
});

// ---- W1-DS3 · editor ergonomics (UXP-06, 07, 08, 09, 10, 18, 21) -------------------------------

const MOD_ENTER = MAC ? "{Meta>}{Enter}{/Meta}" : "{Control>}{Enter}{/Control}";

test("code blocks: ⌘↵ and ↓ on the last line leave the block for a line below; the footer says how", async () => {
  const onValueChange = vi.fn();
  const screen = await markdownEditor({
    defaultValue: "```js\nconst a = 1;\nconst b = 2;\n```",
    onValueChange,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelector("pre code")!);
  await vi.waitFor(() =>
    expect(
      box.querySelector('[data-slot="text-edit-code-hint"]')?.textContent,
    ).toMatch(/to exit$/),
  );
  await userEvent.keyboard(`${MOD_ENTER}x`);
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "```js\nconst a = 1;\nconst b = 2;\n```\n\nx",
    ),
  );
  expect(box.querySelector('[data-slot="text-edit-code-hint"]')).toBeNull();
  // ↓ on the last line: into the paragraph below.
  await userEvent.click(box.querySelector("pre code")!);
  caretAt(box.querySelector("pre code")!, 0);
  await new Promise((resolve) => setTimeout(resolve, 50));
  await userEvent.keyboard("{ArrowDown}{ArrowDown}y");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe(
      "```js\nconst a = 1;\nconst b = 2;\n```\n\nyx",
    ),
  );
});

test("the bubble: Create task(s) for selected checklist lines, and the host's bubbleActions", async () => {
  const onMakeTask = vi.fn();
  const bubbleActions = vi.fn(({ text }: { text: string }) => (
    <button type="button" data-testid="ask">
      Ask about {text.length} chars
    </button>
  ));
  const screen = await markdownEditor({
    defaultValue: "- [ ] Order glass\n- [ ] Book crane\n\nAfter",
    onMakeTask,
    bubbleActions,
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box);
  await selectAllOf(box.querySelector("ul")!);
  const make = await vi.waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-slot="text-edit-bubble-make-task"]',
    );
    expect(found?.textContent).toBe("Create 2 tasks");
    return found!;
  });
  expect(document.querySelector('[data-testid="ask"]')).not.toBeNull();
  expect(bubbleActions).toHaveBeenCalled();
  await userEvent.click(make);
  await vi.waitFor(() => expect(onMakeTask).toHaveBeenCalledOnce());
  expect(
    (onMakeTask.mock.lastCall![0] as { text: string }[]).map((l) => l.text),
  ).toEqual(["Order glass", "Book crane"]);
});

test('touchBlockMenu="longPress": no grip on touch; a long press on a block opens its menu sheet', async () => {
  const spy = vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("pointer: coarse"),
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
  onTestFinished(() => spy.mockRestore());
  const screen = await markdownEditor({
    defaultValue: "Hold me",
    touchBlockMenu: "longPress",
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelector("p")!);
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(
    document.querySelector('[data-slot="text-edit-block-handle"]'),
  ).toBeNull();
  const target = box.querySelector("p")!;
  const rect = target.getBoundingClientRect();
  const touch = new Touch({
    identifier: 1,
    target,
    clientX: rect.left + 5,
    clientY: rect.top + 5,
  });
  target.dispatchEvent(
    new TouchEvent("touchstart", {
      touches: [touch],
      targetTouches: [touch],
      changedTouches: [touch],
      bubbles: true,
    }),
  );
  await vi.waitFor(
    () =>
      expect(
        document.querySelector('[data-slot="drawer-popup"]')?.textContent,
      ).toContain("Duplicate"),
    { timeout: 2000 },
  );
});

test('inset="none" on touch: no grip, and a long press opens the block menu with the default touchBlockMenu', async () => {
  const spy = vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("pointer: coarse"),
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
  onTestFinished(() => spy.mockRestore());
  const screen = await markdownEditor({
    defaultValue: "Hold me",
    inset: "none",
  });
  const box = screen.getByRole("textbox", { name: "Notes" }).element();
  await userEvent.click(box.querySelector("p")!);
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(
    document.querySelector('[data-slot="text-edit-block-handle"]'),
  ).toBeNull();
  const target = box.querySelector("p")!;
  const rect = target.getBoundingClientRect();
  const touch = new Touch({
    identifier: 1,
    target,
    clientX: rect.left + 5,
    clientY: rect.top + 5,
  });
  target.dispatchEvent(
    new TouchEvent("touchstart", {
      touches: [touch],
      targetTouches: [touch],
      changedTouches: [touch],
      bubbles: true,
    }),
  );
  await vi.waitFor(
    () =>
      expect(
        document.querySelector('[data-slot="drawer-popup"]')?.textContent,
      ).toContain("Duplicate"),
    { timeout: 2000 },
  );
});

const BREAK = "{Shift>}{Enter}{/Shift}";
test.each([
  [
    "a new line, then Enter",
    `Run this:${BREAK}\`\`\`ts{Enter}const a = 1;{Enter}const b = 2;`,
    "Run this:\n\n```ts\nconst a = 1;\nconst b = 2;\n```",
  ],
  [
    "Shift+Enter throughout, closed with ```",
    `Run this:${BREAK}\`\`\`c++${BREAK}int a;${BREAK}\`\`\`{Enter}done`,
    "Run this:\n\n```c++\nint a;\n```\n\ndone",
  ],
  [
    "a line between others",
    `one${BREAK}\`\`\`${BREAK}{ArrowDown}two{ArrowUp}code`,
    "one\n\n```\ncode\n```\n\ntwo",
  ],
  [
    "a heading's new line",
    `# Title${BREAK}\`\`\`{Enter}code`,
    "# Title\n\n```\ncode\n```",
  ],
  // A list item can't start with a code block: the text stays, and still nothing is sent.
  ["a list item's first line", "- \`\`\`ts{Enter}x", "- \\`\\`\\`ts\n- x"],
])(
  "submitOnEnter: ``` on a line of its own is a code block, never a submit: %s",
  async (_name, keys, markdown) => {
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();
    const screen = await render(
      <TextEdit
        format="markdown"
        aria-label="Message"
        submitOnEnter
        onSubmit={onSubmit}
        onValueChange={onValueChange}
      />,
    );
    const box = screen.getByRole("textbox", { name: "Message" });
    await userEvent.click(box);
    await userEvent.keyboard(keys);
    await vi.waitFor(() =>
      expect(onValueChange.mock.lastCall?.[0]).toBe(markdown),
    );
    expect(onSubmit).not.toHaveBeenCalled();
    // ⌘Enter sends from here, so the line under the block names the key that does leave it.
    const hint = box
      .element()
      .querySelector('[data-slot="text-edit-code-hint"]');
    if (hint) expect(hint.textContent).toBe("↓ to exit");
  },
);

test("submitOnEnter: ``` after words, or where `blocks` leaves code out, is text and Enter submits it", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <>
      <TextEdit
        format="markdown"
        aria-label="Any"
        submitOnEnter
        onSubmit={onSubmit}
      />
      <TextEdit
        format="markdown"
        aria-label="Few"
        blocks={["bold"]}
        submitOnEnter
        onSubmit={onSubmit}
      />
    </>,
  );
  await userEvent.click(screen.getByRole("textbox", { name: "Any" }));
  await userEvent.keyboard(`a${BREAK}see \`\`\`{Enter}`);
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole("textbox", { name: "Few" }));
  await userEvent.keyboard(`a${BREAK}\`\`\`{Enter}`);
  expect(onSubmit).toHaveBeenCalledTimes(2);
  expect(onSubmit.mock.lastCall?.[0]).toContain("\\`\\`\\`");
});

test("without submitOnEnter, ``` behind a fence left as text opens no empty block", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Page"
      onValueChange={onValueChange}
    />,
  );
  const box = screen.getByRole("textbox", { name: "Page" });
  await userEvent.click(box);
  await userEvent.keyboard(
    `Run:${BREAK}\`\`\`ts${BREAK}x${BREAK}\`\`\`{Enter}after`,
  );
  await vi.waitFor(() =>
    expect(onValueChange.mock.lastCall?.[0]).toMatch(/\n\nafter$/),
  );
  expect(box.element().querySelector("pre")).toBeNull();
});

test("without submitOnEnter, Enter still breaks the line", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <TextEdit format="markdown" aria-label="Body" onSubmit={onSubmit} />,
  );
  const box = screen.getByRole("textbox", { name: "Body" });
  await userEvent.click(box);
  await userEvent.keyboard("One{Enter}two");
  expect(onSubmit).not.toHaveBeenCalled();
});

/* --- sectionHints: a document of fixed ## sections ---------------------------------------------*/

const SECTION_HINTS = {
  Summary: "A short description of you.",
  Role: "What you own and answer for.",
  Now: "What is on your plate this week.",
};
const SECTIONED = "## Summary\n\n## Role\n\nI lead sales.\n\n## Now\n";

async function renderSectioned(
  props: Partial<React.ComponentProps<typeof TextEdit>> = {},
) {
  const onValueChange = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Memory"
      defaultValue={SECTIONED}
      sectionHints={SECTION_HINTS}
      onValueChange={onValueChange}
      {...props}
    />,
  );
  // The editor's own root (read-only, it is no textbox).
  const box = () =>
    screen.container.querySelector<HTMLElement>(".ProseMirror")!;
  await vi.waitFor(() => expect(box()).not.toBeNull());
  const heading = (text: string) =>
    [...box().querySelectorAll("h2")].find((h) => h.textContent === text)!;
  const hints = () =>
    [
      ...box().querySelectorAll<HTMLElement>(
        "[data-slot=text-edit-section-hint],[data-section-hint]",
      ),
    ].map((line) => line.textContent || line.dataset.sectionHint);
  return { screen, box, heading, hints, onValueChange };
}

test("sectionHints: a fixed heading can't be edited, merged into or deleted", async () => {
  const { box, heading, onValueChange } = await renderSectioned();
  await userEvent.click(heading("Role"));
  caretAt(heading("Role"), "Role".length);
  await userEvent.keyboard("{Backspace}{Backspace}{Delete}");
  expect(heading("Role")).toBeDefined();
  // Backspace at the start of the section's first line never joins it into the heading.
  const line = [...box().querySelectorAll("p")].find(
    (p) => p.textContent === "I lead sales.",
  )!;
  await userEvent.click(line);
  caretAt(line, 0);
  await userEvent.keyboard("{Backspace}");
  expect(heading("Role")).toBeDefined();
  expect(
    [...box().querySelectorAll("p")].some(
      (p) => p.textContent === "I lead sales.",
    ),
  ).toBe(true);
  // Select everything and delete: the fixed headings stay.
  await userEvent.keyboard(
    "{ControlOrMeta>}a{/ControlOrMeta}{ControlOrMeta>}a{/ControlOrMeta}{Backspace}",
  );
  expect([...box().querySelectorAll("h2")].map((h) => h.textContent)).toEqual([
    "Summary",
    "Role",
    "Now",
  ]);
  // Never wrapped into another block (where it would be unguarded), and never duplicated.
  const editor = (box() as unknown as { editor: Editor }).editor;
  // The caret inside "Now", the last block.
  editor.commands.setTextSelection(editor.state.doc.content.size - 2);
  editor.commands.toggleBlockquote();
  expect(heading("Now").closest("blockquote")).toBeNull();
  editor.commands.insertContent("<h2>Now</h2>");
  expect(box().querySelectorAll("h2")).toHaveLength(3);
  for (const call of onValueChange.mock.calls)
    expect(call[0]).toContain("## Role\n");
});

test("sectionHints: Enter at the end of a fixed heading starts a line inside its section", async () => {
  const { heading, hints, onValueChange } = await renderSectioned();
  await userEvent.click(heading("Summary"));
  caretAt(heading("Summary"), "Summary".length);
  await userEvent.keyboard("{Enter}");
  // The new line is the section's empty first line: it draws the hint and takes the caret.
  await vi.waitFor(() =>
    expect(hints()).toEqual([SECTION_HINTS.Summary, SECTION_HINTS.Now]),
  );
  await userEvent.keyboard("Leads the west region");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      "## Summary\n\nLeads the west region\n\n## Role\n\nI lead sales.",
    ),
  );
  expect(hints()).toEqual([SECTION_HINTS.Now]);
});

test("sectionHints: text typed under a heading stays in its section, never in the next heading", async () => {
  const { box, heading, onValueChange } = await renderSectioned();
  // A click on the empty section's hint line opens the line.
  await userEvent.click(
    box().querySelector<HTMLElement>("[data-slot=text-edit-section-hint]")!,
  );
  await userEvent.keyboard("RV2 note");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toContain(
      "## Summary\n\nRV2 note\n\n## Role\n",
    ),
  );
  // Typing with the caret at the start of a fixed heading lands in that heading's section.
  await userEvent.click(heading("Now"));
  caretAt(heading("Now"), 0);
  await userEvent.keyboard("Q3 plan");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toMatch(/## Now\n\nQ3 plan$/),
  );
  expect(heading("Now")).toBeDefined();
  expect(heading("Role")).toBeDefined();
});

test("text typed on the read view is saved when the reader moves on before the editor comes in", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <div>
      <TextEdit
        format="markdown"
        aria-label="Message"
        defaultValue="Ship it"
        citation={cite}
        onCommit={onCommit}
      />
      <button type="button">Close</button>
    </div>,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  const view = readView(screen)!;
  const close = screen
    .getByRole("button", { name: "Close" })
    .element() as HTMLElement;
  // One task, so the editor cannot swap in between: focus, a key, and on to the button.
  view.focus();
  view.dispatchEvent(
    new InputEvent("beforeinput", {
      inputType: "insertText",
      data: "x",
      bubbles: true,
      cancelable: true,
    }),
  );
  close.focus();
  await vi.waitFor(() => expect(onCommit).toHaveBeenCalledOnce());
  expect(onCommit.mock.calls[0]![0]).toContain("x");
  expect(document.activeElement).toBe(close);
  // Its edit is over: the read view is back, with the text.
  await vi.waitFor(() => expect(readView(screen)).not.toBeNull());
  expect(readView(screen)!.textContent).toContain("x");
});

test("the hint comes back once everything typed is deleted again", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Message"
      placeholder="Ask anything"
    />,
  );
  const box = screen.getByRole("textbox", { name: "Message" });
  // The class its hint is drawn by.
  const hinted = () => box.element().querySelector("p.is-editor-empty");
  await userEvent.click(box);
  await userEvent.keyboard("ab");
  await vi.waitFor(() => expect(box.element().textContent).toBe("ab"));
  expect(hinted()).toBeNull();
  await userEvent.keyboard("{Backspace}{Backspace}");
  await vi.waitFor(() => expect(box.element().textContent).toBe(""));
  expect(hinted()?.getAttribute("data-placeholder")).toBe("Ask anything");
  // A second empty line: the first one's hint goes, as the caret is no longer there.
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(box.element().querySelectorAll("p")).toHaveLength(2),
  );
  expect(
    box.element().querySelector("p.is-editor-empty:first-child"),
  ).toBeNull();
});

/* --- suggested changes ------------------------------------------------------------------------ */

const suggestionEditor = (root: Element) =>
  (root as unknown as { editor: Editor }).editor;

const VISIT =
  "## Visit\n\nIt is on **Tuesday** at 11:30, [before noon](https://a.test).\n\n- Rooms first\n- Then corridors\n\nOld line.";

test("suggestions: unanswered they are in no saved text and no copy; Keep writes one undo step, and undone the text is exactly what it was", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const onValueChange = vi.fn();
  const onSuggestionsAnswer = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue={VISIT}
      handleRef={handleRef}
      onValueChange={onValueChange}
      onSuggestionsAnswer={onSuggestionsAnswer}
      suggestions={[
        { id: "day", from: "Tuesday", to: "Thursday" },
        { id: "noon", from: ", before noon", to: "" },
        {
          id: "floor",
          place: { after: { quote: "Rooms first" } },
          to: ", floor by floor",
        },
        {
          id: "last",
          place: { below: { quote: "Then corridors" } },
          to: "Reception *last*",
        },
        {
          id: "line",
          from: "Old line.",
          to: "| A | B |\n| --- | --- |\n| 1 | 2 |",
        },
        { id: "end", place: "end", to: "1. January" },
        { id: "ask", from: "11:30", to: "12:30", sure: "unknown" },
      ]}
    />,
  );
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.querySelectorAll("[data-suggestion=last]")).toHaveLength(1);
    return pm!;
  });
  const editor = suggestionEditor(root);
  const before = editor.getJSON();
  const markdown = () => editor.getMarkdown();
  expect(markdown().trim()).toBe(VISIT);
  // A copy of everything holds none of it.
  const { dom } = editor.view.serializeForClipboard(
    editor.state.doc.slice(0, editor.state.doc.content.size),
  );
  expect(dom.textContent).not.toMatch(/Thursday|floor by floor|Reception/);

  // Typed elsewhere, that text is saved without them, and they still fit.
  editor.view.dispatch(editor.state.tr.insertText("My ", 1));
  await vi.waitFor(() => expect(onValueChange).toHaveBeenCalled());
  expect(onValueChange.mock.calls.at(-1)![0]).not.toMatch(/Thursday|Reception/);
  editor.commands.undo();
  expect(editor.getJSON()).toEqual(before);

  expect(handleRef.current!.keepSuggestions()).toEqual([
    "day",
    "noon",
    "floor",
    "last",
    "line",
    "end",
  ]);
  expect(onSuggestionsAnswer).toHaveBeenCalledExactlyOnceWith(
    ["day", "noon", "floor", "last", "line", "end"],
    "keep",
  );
  expect(markdown().trim()).toBe(
    "## Visit\n\nIt is on **Thursday** at 11:30.\n\n- Rooms first, floor by floor\n- Then corridors\n- Reception *last*\n\n| A   | B   |\n| --- | --- |\n| 1   | 2   |\n\n1. January",
  );
  // The question waits for its own answer.
  expect(
    root.querySelectorAll("[data-suggestion]:not([data-suggestion=ask])"),
  ).toHaveLength(0);
  expect(root.querySelector("[data-suggestion=ask]")).not.toBeNull();

  editor.commands.undo();
  expect(editor.getJSON()).toEqual(before);
  expect(handleRef.current!.undoSuggestions()).toEqual(["ask"]);
  expect(root.querySelector("[data-suggestion]")).toBeNull();
  expect(editor.getJSON()).toEqual(before);
});

test("suggestions in a shared document: nobody else sees them, a colleague's edits move them, and one whose words changed is never written", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const onSuggestionsGone = vi.fn();
  const { screen, shared } = await twoEditors(
    "It is on Tuesday.\n\nBring two drivers.",
    {
      a: {
        handleRef,
        onSuggestionsGone,
        suggestions: [
          { id: "day", from: "Tuesday", to: "Thursday" },
          { id: "two", from: "two drivers", to: "four drivers" },
        ],
      },
    },
  );
  const a = screen.getByRole("textbox", { name: "A" }).element();
  const b = suggestionEditor(
    screen.getByRole("textbox", { name: "B" }).element(),
  );
  await vi.waitFor(() =>
    expect(a.querySelectorAll("ins[data-suggestion]")).toHaveLength(2),
  );
  expect(sharedText(shared.b)).toBe("It is on Tuesday.Bring two drivers.");

  // Before the words, then in them.
  b.view.dispatch(b.state.tr.insertText("The visit: ", 1));
  await vi.waitFor(() =>
    expect(a.querySelector("del[data-suggestion=day]")?.textContent).toBe(
      "Tuesday",
    ),
  );
  let at = 0;
  b.state.doc.descendants((node, pos) => {
    const found = node.text?.indexOf("two drivers") ?? -1;
    if (found >= 0) at = pos + found;
  });
  b.view.dispatch(b.state.tr.insertText("three", at, at + 3));
  await vi.waitFor(() =>
    expect(onSuggestionsGone).toHaveBeenLastCalledWith(["two"]),
  );
  expect(a.querySelector("[data-suggestion=two]")).toBeNull();

  expect(handleRef.current!.keepSuggestions()).toEqual(["day"]);
  await vi.waitFor(() =>
    expect(sharedText(shared.b)).toBe(
      "The visit: It is on Thursday.Bring three drivers.",
    ),
  );
  // One undo step of this person's, and only that.
  suggestionEditor(a).commands.undo();
  await vi.waitFor(() =>
    expect(sharedText(shared.b)).toBe(
      "The visit: It is on Tuesday.Bring three drivers.",
    ),
  );
});

test("suggestions: Alt+Enter in the words moves onto Keep, answering goes on to the next, and the last hands back to the text", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="It is on Tuesday at noon."
      suggestions={[
        { id: "day", from: "Tuesday", to: "Thursday" },
        { id: "noon", from: "noon", to: "11:30" },
      ]}
    />,
  );
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.querySelectorAll("ins")).toHaveLength(2);
    return pm!;
  });
  const editor = suggestionEditor(root);
  editor.view.focus();
  editor.commands.setTextSelection(12);
  await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
  const keep = () => screen.getByRole("button", { name: "Keep", exact: true });
  await vi.waitFor(() => expect(document.activeElement).toBe(keep().element()));
  await expect
    .element(screen.getByRole("toolbar"))
    .toHaveAccessibleName("Change “Tuesday” to “Thursday”");
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(
      screen.getByRole("toolbar").element().getAttribute("aria-label"),
    ).toBe("Change “noon” to “11:30”"),
  );
  expect(document.activeElement).toBe(keep().element());
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(document.activeElement).toBe(root));
  expect(editor.getMarkdown().trim()).toBe("It is on Thursday at 11:30.");
});

test("suggestions: any range at all, kept, changes only its own words", async () => {
  const text =
    "# One two\n\nThree **four** five six.\n\n- seven eight\n- nine\n  - ten\n\n> [!NOTE]\n> eleven twelve\n\n<details open><summary>Title words</summary>\n\nthirteen\n\nfourteen\n\n</details>\n\n| a b | c |\n| --- | --- |\n| d | e f |\n\nlast line";
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue={text}
      suggestions={[]}
    />,
  );
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm).not.toBeNull();
    return pm!;
  });
  const editor = suggestionEditor(root);
  const { state } = editor;
  const flat = docToText(state.doc);
  const words = (value: string) => value.replace(/\s+/g, "");
  // The same numbers every time.
  let seed = 7;
  const random = (below: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % below;
  };
  const NEW = [
    "",
    "x",
    "**b** c",
    "- p\n- q",
    "one\n\ntwo",
    "| m |\n| - |\n| n |",
  ];
  let inLine = 0;
  for (let round = 0; round < 3000; round++) {
    const start = random(flat.length - 1);
    const end = Math.min(flat.length, start + 1 + random(30));
    const quote = flat.slice(start, end);
    const to = NEW[random(NEW.length)]!;
    const fits = () => {
      setSuggestionsIn(editor, [
        {
          id: "x",
          place: anchorFromRange(flat, start, end),
          to,
        },
      ]);
      return keepSuggestionsIn(editor, undefined, (view, tr) =>
        view.dispatch(tr),
      );
    };
    const shown = `${JSON.stringify(quote)} → ${JSON.stringify(to)}`;
    let ids: string[] = [];
    expect(() => (ids = fits()), shown).not.toThrow();
    const now = words(docToText(editor.state.doc));
    // Words that stand in one line are always written.
    if (quote.trim() && !/[\n\t]/.test(quote) && !/[\n|]/.test(to)) {
      inLine += 1;
      expect(ids, shown).toEqual(["x"]);
    }
    if (ids.length === 0) expect(now, shown).toBe(words(flat));
    else {
      expect(now.startsWith(words(flat.slice(0, start))), shown).toBe(true);
      expect(now.endsWith(words(flat.slice(end))), shown).toBe(true);
      editor.state.doc.check();
    }
    editor.view.updateState(state);
  }
  expect(inLine).toBeGreaterThan(200);
}, 120_000);

test("suggestions: Keep changes only the letters that differ, takes the right space along, and writes what stands before a changed word too", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors(
    "Bring two spare drivers on Tuesday.\n\nFirst we meet.\n\nThen we eat.",
    {
      a: {
        handleRef,
        suggestions: [
          { id: "all", from: "two spare drivers", to: "four spare drivers" },
          { id: "first", from: "First", to: "" },
          { id: "then", from: "Then", to: "Later" },
          { id: "before", place: { before: { quote: "Then" } }, to: "Yes. " },
        ],
      },
    },
  );
  const a = screen.getByRole("textbox", { name: "A" }).element();
  const b = suggestionEditor(
    screen.getByRole("textbox", { name: "B" }).element(),
  );
  await vi.waitFor(() =>
    expect(a.querySelectorAll("[data-suggestion=before]")).toHaveLength(1),
  );
  // A colleague makes words of it bold meanwhile.
  const at = b.state.doc.textContent.indexOf("spare") + 1;
  b.chain()
    .setTextSelection({ from: at, to: at + 5 })
    .toggleBold()
    .run();
  await vi.waitFor(() => expect(a.querySelector("strong")).not.toBeNull());
  expect(handleRef.current!.keepSuggestions()).toEqual([
    "all",
    "first",
    "before",
    "then",
  ]);
  expect(suggestionEditor(a).getMarkdown().trim()).toBe(
    "Bring four **spare** drivers on Tuesday.\n\nwe meet.\n\nYes. Later we eat.",
  );
  await vi.waitFor(() =>
    expect(sharedText(shared.b)).toBe(sharedText(shared.a)),
  );
});

test("suggestions: words between two changes keep what a colleague made of them, and a toggle's title takes one line only", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen } = await twoEditors(
    "We bring four lamps on Tuesday.\n\nSee x [foo](https://a.test).\n\n<details open><summary>Plan for the hall</summary>\n\nInside\n\n</details>",
    {
      a: {
        handleRef,
        suggestions: [
          {
            id: "two",
            from: "bring four lamps on Tuesday",
            to: "take four lamps on Thursday",
          },
          { id: "title", from: "Plan", to: "First\n\nSecond" },
          { id: "linked", from: "x foo", to: "foo foo" },
        ],
      },
    },
  );
  const a = screen.getByRole("textbox", { name: "A" }).element();
  const b = suggestionEditor(
    screen.getByRole("textbox", { name: "B" }).element(),
  );
  await vi.waitFor(() =>
    expect(a.querySelectorAll("[data-suggestion=two]").length).toBeGreaterThan(
      0,
    ),
  );
  expect(a.querySelector("[data-suggestion=title]")).toBeNull();
  const at = b.state.doc.textContent.indexOf("four") + 1;
  b.chain()
    .setTextSelection({ from: at, to: at + 4 })
    .toggleBold()
    .run();
  await vi.waitFor(() => expect(a.querySelector("strong")).not.toBeNull());
  expect(handleRef.current!.keepSuggestions()).toEqual(["two", "linked"]);
  const kept = suggestionEditor(a).getMarkdown();
  expect(kept).toContain("We take **four** lamps on Thursday.");
  // The word that stayed at its place stays linked, not the new one before it.
  expect(kept).toContain("See foo [foo](https://a.test).");
  expect(kept).toContain("<summary>Plan for the hall</summary>");
});

test("suggestions: with a block's id they stand in that block or nowhere", async () => {
  const onSuggestionsGone = vi.fn();
  const doc = markdownToDoc("- Tuesday: one\n- Tuesday: one\n- Friday");
  const ids: string[] = [];
  doc.descendants((node) => {
    if (node.type.name === "listItem") ids.push(node.attrs.blockId as string);
  });
  const { screen } = await twoEditors("", {
    a: {
      onSuggestionsGone,
      suggestions: [
        {
          id: "second",
          place: { blockId: ids[1]!, quote: "Tuesday" },
          to: "Wednesday",
        },
        {
          id: "no",
          place: { blockId: ids[1]!, quote: "Friday" },
          to: "Monday",
        },
        {
          id: "side",
          place: { blockId: ids[0]!, quote: "Tuesday", prefix: "On " },
          to: "Monday",
        },
      ],
    },
  });
  const a = screen.getByRole("textbox", { name: "A" }).element();
  const b = suggestionEditor(
    screen.getByRole("textbox", { name: "B" }).element(),
  );
  b.view.dispatch(
    b.state.tr.replaceWith(
      0,
      b.state.doc.content.size,
      b.schema.nodeFromJSON(doc.toJSON()).content,
    ),
  );
  const struck = () =>
    [...a.querySelectorAll("li")].map(
      (line) => line.querySelectorAll("del").length,
    );
  await vi.waitFor(() => expect(struck()).toEqual([0, 1, 0]));
  await vi.waitFor(() =>
    expect(onSuggestionsGone).toHaveBeenLastCalledWith(["no", "side"]),
  );
  // The word is gone from its block, and is back as a colleague takes that back.
  const at = b.state.doc.textContent.indexOf("Tuesday", 9);
  let pos = 0;
  let seen = 0;
  b.state.doc.descendants((node, here) => {
    if (node.isText && (seen += 1) === 2) pos = here;
  });
  expect(at).toBeGreaterThan(0);
  // An undo step of its own: Yjs takes what follows within half a second together.
  await new Promise((next) => setTimeout(next, 700));
  b.view.dispatch(b.state.tr.insertText("Sunday", pos, pos + 7));
  await vi.waitFor(() => expect(struck()).toEqual([0, 0, 0]));
  b.commands.undo();
  await vi.waitFor(() => expect(struck()).toEqual([0, 1, 0]));
});

test("onSuggestionsKeep: asked instead of writing, the text stays as it is and nothing can be pressed until the host answers", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const onSuggestionsKeep = vi.fn();
  const onSuggestionsAnswer = vi.fn();
  const items = [
    { id: "day", from: "Tuesday", to: "Thursday" },
    { id: "noon", from: "noon", to: "11:30" },
  ];
  const editorWith = (suggestions: (typeof items)[number][]) => (
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="It is on Tuesday at noon."
      handleRef={handleRef}
      suggestions={suggestions}
      onSuggestionsKeep={onSuggestionsKeep}
      onSuggestionsAnswer={onSuggestionsAnswer}
    />
  );
  const screen = await render(editorWith(items));
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.querySelectorAll("ins")).toHaveLength(2);
    return pm!;
  });
  const editor = suggestionEditor(root);
  const before = editor.getJSON();
  const all = screen.getByRole("button", { name: "Keep all" });
  await userEvent.click(all);
  expect(onSuggestionsKeep).toHaveBeenCalledExactlyOnceWith(["day", "noon"]);
  expect(editor.getJSON()).toEqual(before);
  expect(onSuggestionsAnswer).not.toHaveBeenCalled();
  expect(root.querySelectorAll("ins")).toHaveLength(2);
  await expect.element(all).toBeDisabled();
  expect(handleRef.current!.keepSuggestions()).toEqual([]);
  expect(handleRef.current!.undoSuggestions()).toEqual([]);
  // One is taken away, the other comes back with why.
  const refused = { ...items[1]!, refused: "Someone is in this line" };
  await screen.rerender(editorWith([refused]));
  const toolbar = screen.getByRole("toolbar");
  await expect
    .element(toolbar)
    .toHaveAccessibleName("Change “noon” to “11:30”. Someone is in this line");
  await userEvent.click(
    screen.getByRole("button", { name: "Keep", exact: true }),
  );
  expect(onSuggestionsKeep).toHaveBeenLastCalledWith(["noon"]);
  await expect
    .element(screen.getByRole("button", { name: "Keep", exact: true }))
    .toBeDisabled();
  expect(editor.getJSON()).toEqual(before);
  // Undo is the editor's own, as ever.
  await screen.rerender(editorWith([{ ...refused }]));
  await userEvent.click(
    screen.getByRole("button", { name: "Undo", exact: true }),
  );
  expect(onSuggestionsAnswer).toHaveBeenCalledExactlyOnceWith(["noon"], "undo");
  // The host's answer is a new text: what it left alone stays where it was, never on other such words.
  const lines = (value: string, key = "lines") => (
    <TextEdit
      key={key}
      format="markdown"
      aria-label="Lines"
      value={value}
      suggestions={[
        {
          id: "second",
          place: { quote: "Friday", prefix: "b " },
          to: "Monday",
        },
      ]}
    />
  );
  await screen.rerender(lines("- a Friday\n- b Friday\n- c Friday"));
  const struck = () =>
    [...screen.container.querySelectorAll("li")].map(
      (line) => line.querySelectorAll("del").length,
    );
  await vi.waitFor(() => expect(struck()).toEqual([0, 1, 0]));
  await screen.rerender(lines("- a Saturday, all day\n- b Friday\n- c Friday"));
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("a Saturday, all day"),
  );
  expect(struck()).toEqual([0, 1, 0]);
  await screen.rerender(lines("- a Saturday, all day\n- c Friday"));
  await vi.waitFor(() => expect(struck()).toHaveLength(2));
  expect(struck()).toEqual([0, 0]);
  // Of two alike one is gone: it may have been this one.
  await screen.rerender(lines("- Friday\n- b Friday", "alike"));
  await vi.waitFor(() => expect(struck()).toEqual([0, 1]));
  await screen.rerender(lines("- Friday\n- Friday", "alike"));
  await vi.waitFor(() =>
    expect(screen.container.textContent).not.toContain("b Friday"),
  );
  expect(struck()).toEqual([0, 1]);
  await screen.rerender(lines("- Friday", "alike"));
  await vi.waitFor(() => expect(struck()).toHaveLength(1));
  expect(struck()).toEqual([0]);
  // Hidden by a person's own change, it doesn't come back on the host's words, only by undo.
  await screen.rerender(lines("- b Friday", "typed"));
  await vi.waitFor(() => expect(struck()).toEqual([1]));
  const typed = suggestionEditor(
    screen.container.querySelector(".ProseMirror")!,
  );
  const end = typed.state.doc.textContent.length + 3;
  typed.commands.deleteRange({ from: end - 3, to: end });
  expect(typed.state.doc.textContent).toBe("b Fri");
  expect(struck()).toEqual([0]);
  typed.commands.undo();
  expect(struck()).toEqual([1]);
  typed.commands.deleteRange({ from: end - 3, to: end });
  typed.commands.setContent("Friday", { emitUpdate: false });
  expect(typed.state.doc.textContent).toBe("Friday");
  expect(screen.container.querySelectorAll("del")).toHaveLength(0);
});

/* --- gaps ------------------------------------------------------------------------------------- */

test("a gap round-trips, and what is only written like one stays text", async () => {
  const markdown =
    "Hello **[company](gap://company.name)**, on [when \\[date\\]?](gap://).\n\n`[code](gap://a)` and \\[escaped](gap://b)\n\n| [Rooms](gap://rooms) | Floors |\n| -------------------- | ------ |\n| [how many?](gap://)  | 4      |\n\n```\n[fence](gap://c)\n```";
  const stored = normalizeMarkdown(markdown);
  expect(normalizeMarkdown(stored)).toBe(stored);
  expect(gapsIn(markdown).map(({ words, key }) => [words, key])).toEqual([
    ["company", "company.name"],
    ["when [date]?", null],
    ["Rooms", "rooms"],
    ["how many?", null],
  ]);
  expect(gapsIn(stored)).toHaveLength(4);
  // Where each one's Markdown is, and only those a reader sees.
  const quoted =
    "> see [x\n> y](gap://k)\n\n    [code](gap://z)\n\n[a &amp; **b**](gap://z)! [no](gap://a/b)";
  expect(
    gapsIn(quoted).map(({ words, from, to }) => [
      words,
      quoted.slice(from, to),
    ]),
  ).toEqual([
    ["x\ny", "[x\n> y](gap://k)"],
    ["a & b", "[a &amp; **b**](gap://z)"],
  ]);
  // The same look in another link's title is not it, and `<>` around the address changes nothing.
  const titled =
    '[external](https://a.test "[x](gap://a)") [x](gap://a) [y](<gap://b>)';
  expect(gapsIn(titled).map(({ from, to }) => [from, to])).toEqual([
    [42, 54],
    [55, 69],
  ]);
  expect(gapsIn("[[x](gap://a)](https://a.test)")).toMatchObject([
    { words: "x", from: 1, to: 13 },
  ]);
  expect(normalizeMarkdown("Wow\\![x](gap://k)")).toBe("Wow\\![x](gap://k)");
  const screen = await render(<MarkdownView>{stored}</MarkdownView>);
  expect(
    [...screen.container.querySelectorAll("[data-slot=markdown-gap]")].map(
      (gap) => gap.textContent,
    ),
  ).toEqual(["company", "when [date]?", "Rooms", "how many?"]);
});

test("a gap keeps its look when it is filled, takes no line break, goes whole, and refuses a key that is none", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      handleRef={handleRef}
      defaultValue="Hello **[company](gap://c)**, on [when?](gap://) and [who?](gap://)"
      gapOffer={() => ({ answers: [{ value: "Acme\nLtd" }] })}
    />,
  );
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.querySelectorAll("[data-type=gap]")).toHaveLength(3);
    return pm!;
  });
  const editor = suggestionEditor(root);
  const markdown = () => editor.getMarkdown().trim();
  editor.commands.setTextSelection(1);
  expect(handleRef.current!.selectGap()).toEqual({
    words: "company",
    key: "c",
  });
  await userEvent.click(screen.getByRole("button", { name: "Acme Ltd" }));
  expect(markdown()).toBe(
    "Hello **Acme Ltd**, on [when?](gap://) and [who?](gap://)",
  );
  // A caret set inside one, by whatever way, takes all of it.
  const at = editor.state.doc.textContent.indexOf("when?") + 1;
  editor.commands.setTextSelection(at + 2);
  expect(editor.state.selection.to - editor.state.selection.from).toBe(5);
  // Typed right after one, it is none of it; deleted from there, it goes whole.
  editor.commands.setTextSelection(at + 5);
  await userEvent.keyboard("!");
  expect(markdown()).toContain("[when?](gap://)! and");
  await userEvent.keyboard("{Backspace}{Backspace}");
  expect(markdown()).toBe("Hello **Acme Ltd**, on  and [who?](gap://)");
  editor.commands.setTextSelection({ from: 1, to: 6 });
  expect(handleRef.current!.setGap({ key: "a b" })).toBe(false);
  expect(handleRef.current!.setGap({ key: "greeting" })).toBe(true);
  expect(markdown()).toMatch(/^\[Hello\]\(gap:\/\/greeting\) /);
});

test("a gap stays when nothing takes its place: a refused file, letters given up, an answer after the text was closed", async () => {
  let late: ((markdown: string) => void) | undefined;
  const props = {
    format: "markdown",
    "aria-label": "Doc",
    defaultValue: "Hello **[company](gap://c)**",
    gapOffer: () => ({
      actions: [
        {
          label: "Ask",
          onSelect: (fill: (markdown: string) => void) => (late = fill),
        },
      ],
    }),
  } as const;
  const screen = await render(<TextEdit {...props} />);
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.querySelector("[data-type=gap]")).not.toBeNull();
    return pm!;
  });
  const editor = suggestionEditor(root);
  const before = editor.getMarkdown();
  await userEvent.click(root.querySelector("[data-type=gap]")!);
  const file = new DataTransfer();
  file.items.add(new File(["x"], "plan.pdf", { type: "application/pdf" }));
  root.dispatchEvent(
    new ClipboardEvent("paste", {
      clipboardData: file,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(editor.getMarkdown()).toBe(before);
  const compose = (type: string, data: string) =>
    root.dispatchEvent(new CompositionEvent(type, { data, bubbles: true }));
  compose("compositionstart", "");
  expect(editor.getMarkdown()).not.toBe(before);
  compose("compositionend", "");
  await vi.waitFor(() => expect(editor.getMarkdown()).toBe(before));
  // Given up in one, and at once begun and given up in the next: each is back in its own place.
  editor.commands.setContent("[one](gap://a) and [two](gap://b)", {
    contentType: "markdown",
  });
  const two = editor.getMarkdown();
  editor.commands.setTextSelection({ from: 1, to: 4 });
  compose("compositionstart", "");
  compose("compositionend", "");
  const from = editor.state.doc.textContent.indexOf("two") + 1;
  editor.commands.setTextSelection({ from, to: from + 3 });
  compose("compositionstart", "");
  compose("compositionend", "");
  await vi.waitFor(() => expect(editor.getMarkdown()).toBe(two));
  // Side by side, too: each goes back on its own side of the other.
  editor.commands.setContent("[one](gap://a)[two](gap://b)", {
    contentType: "markdown",
  });
  const beside = editor.getMarkdown();
  // The second first, then the first first.
  for (const turn of [
    [4, 1],
    [1, 1],
  ]) {
    for (const at of turn) {
      editor.commands.setTextSelection({ from: at, to: at + 3 });
      compose("compositionstart", "");
      compose("compositionend", "");
    }
    expect(editor.state.doc.textContent).toBe("");
    await vi.waitFor(() => expect(editor.getMarkdown()).toBe(beside));
  }
  editor.commands.setContent(before, { contentType: "markdown" });
  await userEvent.click(root.querySelector("[data-type=gap]")!);
  await userEvent.click(screen.getByRole("button", { name: "Ask" }));
  await screen.rerender(<TextEdit {...props} readOnly />);
  await vi.waitFor(() => expect(editor.isEditable).toBe(false));
  late!("Acme");
  expect(editor.getMarkdown()).toBe(before);
});

test("a gap is selected whole by a press or an arrow, typing replaces it as plain text, and Tab goes to the next", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="- Hello [company](gap://c), on [when?](gap://)"
      gapOffer={({ words, key }) =>
        key
          ? { answers: [{ value: "Acme *Ltd*", label: `The ${words}` }] }
          : { question: "On which day?" }
      }
    />,
  );
  const gap = await vi.waitFor(() => {
    const found = screen.container.querySelector("[data-slot$=-gap]");
    expect(found).not.toBeNull();
    return found!;
  });
  await userEvent.click(gap);
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(
      pm?.querySelector("[data-type=gap] [data-gap=active]"),
    ).not.toBeNull();
    return pm!;
  });
  const editor = suggestionEditor(root);
  const markdown = () => editor.getMarkdown().trim();
  // Tab, not the list's indent.
  await userEvent.keyboard("{Tab}");
  await expect
    .element(screen.getByRole("toolbar"))
    .toHaveAccessibleName("On which day?");
  await userEvent.keyboard("Friday");
  expect(markdown()).toBe("- Hello [company](gap://c), on Friday");
  // From the words that took its place too, as long as the caret is in them.
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(editor.state.selection.to - editor.state.selection.from).toBe(7);
  editor.commands.setTextSelection(9);
  await userEvent.keyboard("{ArrowRight}{Alt>}{Enter}{/Alt}");
  const ask = screen.getByRole("button", { name: "The company" });
  await vi.waitFor(() => expect(document.activeElement).toBe(ask.element()));
  await userEvent.keyboard("{Enter}");
  expect(markdown()).toBe("- Hello Acme *Ltd*, on Friday");
  expect(document.activeElement).toBe(root);
  editor.commands.undo();
  expect(markdown()).toBe("- Hello [company](gap://c), on Friday");
});

test("Tab right after a gap was typed over goes on to the next one, and the words that follow land there", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue={
        "Report for [company](gap://c)\n\nOn [when?](gap://) by [who?](gap://)"
      }
    />,
  );
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.querySelectorAll("[data-type=gap]")).toHaveLength(3);
    return pm!;
  });
  const editor = suggestionEditor(root);
  await userEvent.click(root.querySelector("[data-type=gap]")!);
  await userEvent.keyboard("Acme{Tab}Monday{Tab}Ben");
  expect(document.activeElement).toBe(root);
  expect(editor.getMarkdown().trim()).toBe(
    "Report for Acme\n\nOn Monday by Ben",
  );
});

/* --- text that arrives ------------------------------------------------------------------------- */

const ARRIVING =
  "## What is installed\n\n38 of **38 rooms** on [four floors](https://a.test), tested.\n\n- [ ] Two rooms on floor 2\n- [x] Stair B\n\n| Room | Lights |\n| ---- | ------ |\n| 27   | 4      |\n| 28   | 6      |\n\n1. Site office\n   - until 14 January";

test("arriving text: cut anywhere, it is never half a mark, ends as its Markdown and is one undo step", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const { screen, shared } = await twoEditors("Before.\n\nAfter.", {
    a: { handleRef },
  });
  const root = screen.getByRole("textbox", { name: "A" }).element();
  const editor = suggestionEditor(root);
  const other = suggestionEditor(
    screen.getByRole("textbox", { name: "B" }).element(),
  );
  await vi.waitFor(() => expect(visibleText(root)).toContain("After."));
  editor.commands.insertContentAt(editor.state.doc.content.size, " Mine");
  const before = editor.getMarkdown();
  editor.commands.setTextSelection(3);
  const seen = new Set<string>();
  editor.on("update", () => seen.add(editor.getText()));
  const writing = handleRef.current!.write()!;
  for (let at = 0; at < ARRIVING.length; at += 7) {
    writing.add(ARRIVING.slice(at, at + 7));
    await new Promise((next) => setTimeout(next, 10));
  }
  // Longer than an undo step waits for the next change.
  await new Promise((next) => setTimeout(next, 700));
  // A colleague types above it meanwhile.
  other.view.dispatch(other.state.tr.insertText("Well before. ", 1));
  writing.end();
  expect(await writing.done).toBe("done");
  const [first, ...rest] = before.split("\n\n");
  expect(editor.getMarkdown().trim()).toBe(
    [`Well before. ${first}`, ARRIVING, ...rest].join("\n\n").trim(),
  );
  expect(seen.size).toBeGreaterThan(10);
  for (const text of seen) expect(text).not.toMatch(/\*\*|\]\(|\[ |^#|\| ?-/m);
  editor.commands.undo();
  expect(editor.getMarkdown().trim()).toBe(`Well before. ${before}`.trim());
  await vi.waitFor(() =>
    expect(sharedText(shared.b)).toBe(sharedText(shared.a)),
  );
});

test("arriving text: Esc keeps the words that came, ⌘Z takes them all back, and typing meanwhile is a step of its own", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="Start."
      handleRef={handleRef}
    />,
  );
  const words = Array.from({ length: 60 }, (_, at) => `w${at}`).join(" ");
  // Asked for before the editor is in.
  const first = handleRef.current!.write({ at: "end", text: words })!;
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm?.textContent).toContain("w3");
    return pm!;
  });
  const editor = suggestionEditor(root);
  editor.view.focus();
  await userEvent.keyboard("{Escape}");
  expect(await first.done).toBe("stopped");
  const kept = editor.getMarkdown().trim();
  expect(kept).toMatch(/^Start\.\n\nw0 w1 w2 w3/);
  expect(kept).not.toContain("w59");
  await new Promise((next) => setTimeout(next, 120));
  expect(editor.getMarkdown().trim()).toBe(kept);
  editor.commands.undo();
  expect(editor.getMarkdown().trim()).toBe("Start.");

  const second = handleRef.current!.write({ at: "end", text: words })!;
  await vi.waitFor(() => expect(root.textContent).toContain("w2"));
  editor.view.dispatch(editor.state.tr.insertText("My ", 1));
  await vi.waitFor(() => expect(root.textContent).toContain("w6"));
  editor.commands.undo();
  expect(await second.done).toBe("stopped");
  editor.commands.undo();
  expect(editor.getMarkdown()).toMatch(/^Start\.\n\nw0 w1 w2/);
  editor.commands.undo();
  expect(editor.getMarkdown().trim()).toBe("Start.");
});

test("arriving text: a table with words after it is one table, however much comes at once", async () => {
  const rows = Array.from({ length: 30 }, (_, at) => `| Room ${at} | ${at} |`);
  const text = `Before it.\n\n| Room | Lights |\n| --- | --- |\n${rows.join("\n")}\n\n${"And then some more words. ".repeat(20).trim()}\n\n- one\n- two\n\n| A |\n| - |\n| b |\n\nEnd.`;
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="Start."
      handleRef={handleRef}
    />,
  );
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() => {
    const pm = screen.container.querySelector(".ProseMirror");
    expect(pm).not.toBeNull();
    return pm!;
  });
  const editor = suggestionEditor(root);
  // A tab in the background: its timers come late, and many words are due at once.
  const now = performance.now.bind(performance);
  let late = 0;
  const clock = vi
    .spyOn(performance, "now")
    .mockImplementation(() => now() + (late += 700));
  onTestFinished(() => clock.mockRestore());
  const writing = handleRef.current!.write({ at: "end" })!;
  for (let at = 0; at < text.length; at += 400) {
    writing.add(text.slice(at, at + 400));
    await new Promise((next) => setTimeout(next, 120));
  }
  writing.end();
  expect(await writing.done).toBe("done");
  expect(editor.getMarkdown().trim()).toBe(
    normalizeMarkdown(`Start.\n\n${text}`).trim(),
  );
});

const ARRIVING_WORDS =
  "Aa ab **ac ad** ae af ag.\n\n- [x] Ba bb bc\n- [ ] Bd be bf\n\n- Ca cb\n  - Cc cd ce\n  - Cf cg\n- Ch ci\n\n3. Da db\n4. Dc dd\n\n| Ea | Eb |\n| -- | -- |\n| Ec | Ed |\n| Ee | Ef |\n\nFa fb fc.";

const TYPED_MEANWHILE: [string, (editor: Editor, last: number) => void][] = [
  ["at its end", (ed, last) => type(ed, "!", last)],
  ["Enter and a line", (ed, last) => type(ed, "\nzz", last)],
  [
    "Enter in its middle",
    (ed, last) => {
      const $last = ed.state.doc.resolve(last);
      const line = $last.parent.textBetween(0, $last.parentOffset, "", " ");
      type(ed, "\n", $last.start() + line.lastIndexOf(" ") + 1);
    },
  ],
  [
    "at its beginning",
    (ed, last) => type(ed, "zz ", ed.state.doc.resolve(last).start()),
  ],
  ["in the first line", (ed) => type(ed, "zz", 9)],
];

/** Types there as keys do. */
function type(editor: Editor, keys: string, at: number) {
  editor.commands.setTextSelection(at);
  for (const key of keys) {
    if (key === "\n") editor.commands.keyboardShortcut("Enter");
    else editor.view.dispatch(editor.state.tr.insertText(key));
  }
}

for (const shared of [false, true])
  for (const [where, keys] of TYPED_MEANWHILE)
    test(`arriving text: typing ${where} at any point of it, no word comes twice or is lost${shared ? " (shared)" : ""}`, async () => {
      const count = ARRIVING_WORDS.match(/\b[A-F]?[a-i]{1,2}\b/gi)!.length;
      const words = (text: string) =>
        text
          .replace(/\s+/g, " ")
          .match(/\b[A-F][a-i]\b|\b[a-f][a-i]\b/g)
          ?.join(" ");
      const handleRef = React.createRef<TextEditHandle>();
      const editor = shared
        ? await twoEditors("Start.", { a: { handleRef } }).then(({ screen }) =>
            suggestionEditor(
              screen.getByRole("textbox", { name: "A" }).element(),
            ),
          )
        : await (async () => {
            const screen = await render(
              <TextEdit
                format="markdown"
                aria-label="Doc"
                defaultValue="Start."
                handleRef={handleRef}
              />,
            );
            await screen.getByRole("textbox").click();
            return suggestionEditor(
              await vi.waitFor(() => {
                const pm = screen.container.querySelector(".ProseMirror");
                expect(pm).not.toBeNull();
                return pm!;
              }),
            );
          })();
      const now = performance.now.bind(performance);
      let late = 0;
      const clock = vi
        .spyOn(performance, "now")
        .mockImplementation(() => now() + late);
      onTestFinished(() => clock.mockRestore());
      const wrong: string[] = [];
      for (let stop = 1; stop <= count; stop++) {
        editor.commands.setContent("Start.", { contentType: "markdown" });
        const writing = handleRef.current!.write({ at: "end" })!;
        writing.add(ARRIVING_WORDS);
        writing.end();
        // As many words at once as it should have by now, then it goes on at its own pace.
        late += 50 * stop;
        await vi.waitFor(() => expect(editor.getText()).toContain("Aa"), {
          interval: 1,
        });
        let last = 0;
        editor.state.doc.descendants((node, pos) => {
          if (node.isText) last = pos + node.nodeSize;
        });
        keys(editor, last);
        await new Promise((next) => setTimeout(next, 120));
        late += 10_000;
        const how = await writing.done;
        const got = words(
          editor.getText({ blockSeparator: "\n" }).replace(/zz|!/g, ""),
        );
        if (how !== "done" || got !== words(ARRIVING_WORDS))
          wrong.push(`${stop} ${how}: ${got}`);
      }
      expect(wrong).toEqual([]);
    }, 120_000);

test("arriving text settles whatever happens: only kinds the editor has, made read-only, two at once before it is in", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const props = {
    format: "markdown",
    "aria-label": "Doc",
    defaultValue: "Start.",
    blocks: ["bulletList", "bold"],
    handleRef,
  } as const;
  const screen = await render(<TextEdit {...props} />);
  const early = handleRef.current!.write({ at: "end", text: "never seen" })!;
  const next = handleRef.current!.write({
    at: "end",
    text: "# Big\n\n- one **two**\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\nEnd.",
  })!;
  expect(await early.done).toBe("stopped");
  expect(await next.done).toBe("done");
  const root = screen.container.querySelector(".ProseMirror")!;
  const editor = suggestionEditor(root);
  expect(editor.getMarkdown().trim()).toBe(
    "Start.\n\nBig\n\n- one **two**\n\nA · B\n\n1 · 2\n\nEnd.",
  );
  // In a line, a break is a space.
  editor.commands.setTextSelection(7);
  const nothing = handleRef.current!.write({ at: "end", text: "" })!;
  expect(await nothing.done).toBe("done");
  editor.commands.insertContentAt(editor.state.doc.content.size, {
    type: "paragraph",
  });
  const lines = editor.state.doc.childCount;
  const none = handleRef.current!.write({ at: "end", text: "" })!;
  expect(await none.done).toBe("done");
  expect(editor.state.doc.childCount).toBe(lines);
  editor.commands.undo();
  const started = performance.now();
  const spaces = handleRef.current!.write({
    at: "end",
    text: `\`\`\`\nx${" ".repeat(60_000)}\n\`\`\``,
  })!;
  expect(await spaces.done).toBe("done");
  expect(performance.now() - started).toBeLessThan(3000);
  editor.commands.undo();
  const line = handleRef.current!.write({ at: "inline", text: "1. a\n2. b" })!;
  expect(await line.done).toBe("done");
  expect(editor.getText()).toContain("Start. 1. a 2. b");
  const long = handleRef.current!.write({ at: "end", text: "w ".repeat(400) })!;
  await vi.waitFor(() => expect(editor.getText()).toContain("w w w"));
  await screen.rerender(<TextEdit {...props} readOnly />);
  expect(await long.done).toBe("stopped");
});

test("arriving text and gaps are read in time that grows with the text, whatever it is", () => {
  const started = performance.now();
  for (const text of [
    `${" ".repeat(60_000)}x `,
    `${"a".repeat(60_000)} b`,
    `${"\n".repeat(60_000)}| a `,
    `${"*".repeat(20_000)} ${"* ".repeat(10_000)}`,
  ])
    settledMarkdown(text);
  gapsIn(`${"`a ".repeat(20_000)}\n\n${"```\n".repeat(10_000)}[a](gap://b)`);
  expect(performance.now() - started).toBeLessThan(4000);
});

test("blockAdd: + adds a line below, above with ⌥, a list line in a list, and never a second empty one", async () => {
  const screen = await render(
    <div style={{ padding: "0 80px" }}>
      <TextEdit
        format="markdown"
        aria-label="Doc"
        blockAdd
        defaultValue={
          "One\n\n- Two\n- Three\n\n| A | B |\n| - | - |\n| 1 | 2 |"
        }
      />
    </div>,
  );
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() =>
    screen.container.querySelector<HTMLElement>(".ProseMirror")!,
  );
  const editor = suggestionEditor(root);
  const add = async (words: string, init?: MouseEventInit) => {
    [...root.querySelectorAll("p")]
      .find((each) => each.textContent === words)!
      .dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    const button = await vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-slot="text-edit-block-add"]',
      );
      expect(found).not.toBeNull();
      return found!;
    });
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, ...init }));
    await vi.waitFor(() =>
      expect(
        document.querySelector('[data-slot="text-edit-block-add"]'),
      ).toBeNull(),
    );
  };
  await add("One");
  await add("One");
  editor.view.dispatch(editor.state.tr.insertText("Below"));
  await add("One", { altKey: true });
  editor.view.dispatch(editor.state.tr.insertText("Above"));
  await add("Two");
  editor.view.dispatch(editor.state.tr.insertText("Between"));
  await add("1");
  editor.view.dispatch(editor.state.tr.insertText("After the table"));
  expect(editor.getMarkdown().trim()).toMatch(
    /^Above\n\nOne\n\nBelow\n\n- Two\n- Between\n- Three\n\n\|[^]*\|\n\nAfter the table$/,
  );
});

/* --- small repairs ----------------------------------------------------------------------------- */

test("Backspace under a table only goes into its last cell; tabKey keeps the caret in the text", async () => {
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      tabKey="stay"
      defaultValue={"| A | B |\n| - | - |\n| 1 | 2 |\n\nUnder"}
    />,
  );
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() =>
    screen.container.querySelector<HTMLElement>(".ProseMirror")!,
  );
  const editor = suggestionEditor(root);
  const before = editor.getMarkdown();
  const under = editor.state.doc.content.size - 1 - "Under".length;
  editor.chain().focus().setTextSelection(under).run();
  await vi.waitFor(() => expect(document.activeElement).toBe(root));
  await userEvent.keyboard("{Backspace}");
  expect(editor.getMarkdown()).toBe(before);
  expect(editor.state.selection.empty).toBe(true);
  await userEvent.keyboard("3");
  expect(editor.getMarkdown()).toContain("| 23 ");
  editor.commands.setTextSelection(editor.state.doc.content.size - 1);
  await userEvent.keyboard("{Tab}!");
  expect(editor.getMarkdown().trim()).toMatch(/Under!$/);
  // An empty line there goes, as an empty line does anywhere.
  editor.commands.setTextSelection(editor.state.doc.content.size - 1);
  await userEvent.keyboard("{Backspace>7/}");
  await vi.waitFor(() => expect(editor.state.doc.childCount).toBe(1));
  expect(editor.state.selection.$from.node(-1).type.name).toBe("tableCell");
});

test("a dragged block goes into a toggle and out again, a list line out of its list, and each reads back", async () => {
  const screen = await render(
    <div style={{ padding: "0 80px" }}>
      <TextEdit
        format="markdown"
        aria-label="Doc"
        defaultValue={
          "Alone\n\n<details open><summary>Title</summary>\n\nInside\n\n</details>\n\n- Two\n- Three\n\nLast"
        }
      />
    </div>,
  );
  await screen.getByRole("textbox").click();
  const root = await vi.waitFor(() =>
    screen.container.querySelector<HTMLElement>(".ProseMirror")!,
  );
  const editor = suggestionEditor(root);
  const line = (words: string) =>
    [...root.querySelectorAll("p")].find((each) => each.textContent === words)!;
  let meanwhile: (() => void) | undefined;
  const drag = async (words: string, to: string, part: number) => {
    await userEvent.hover(line(words));
    const grip = await vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-slot="text-edit-block-handle"]',
      );
      expect(found).not.toBeNull();
      // The harness compiles no Tailwind: the place the editor writes.
      const top = Number.parseFloat(found!.style.top);
      expect(
        Math.abs(top - line(words).getBoundingClientRect().top),
      ).toBeLessThan(16);
      return found!;
    });
    const from = grip.getBoundingClientRect();
    const at = () => {
      const box = line(to).getBoundingClientRect();
      return [box.left + 40, box.top + box.height * part] as const;
    };
    const send = (type: string, target: EventTarget, x: number, y: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          button: 0,
          clientX: x,
          clientY: y,
        }),
      );
    send("pointerdown", grip, from.left + 4, from.top + 4);
    send("pointermove", window, from.left + 14, from.top + 14);
    send("pointermove", window, ...at());
    if (meanwhile) {
      meanwhile();
      send("pointermove", window, ...at());
    }
    send("pointerup", window, ...at());
    // What is written is read back the same.
    const written = editor.getMarkdown();
    const read = editor.markdown!.parse(written);
    expect(editor.markdown!.serialize(read)).toBe(written);
    return written.trim();
  };
  expect(await drag("Alone", "Inside", 0.9)).toMatch(
    /^<details open><summary>Title<\/summary>\n\nInside\n\nAlone\n\n<\/details>/,
  );
  expect(await drag("Two", "Last", 0.9)).toMatch(/- Three\n\nLast\n\n- Two$/);
  expect(await drag("Inside", "Last", 0.1)).toMatch(
    /<\/summary>\n\nAlone\n\n<\/details>\n\n- Three\n\nInside\n\nLast\n\n- Two$/,
  );
  // Words that arrive above it while it is held: it still lands between blocks.
  meanwhile = () => {
    const words = "Some words. ".repeat(5).trim();
    editor.commands.insertContentAt(0, `<p>${words}</p><p>${words}</p>`);
  };
  expect(await drag("Alone", "Last", 0.9)).toMatch(
    /\n\nLast\n\nAlone\n\n- Two$/,
  );
});

test("a drag takes only the blocks that were selected, and none a colleague is writing in", async () => {
  const { screen, shared } = await twoEditors(
    "One\n\nTwo\n\nThree\n\nFour\n\nLast",
  );
  // Room for the grip.
  screen.container.style.padding = "0 80px";
  const root = screen.getByRole("textbox", { name: "A" }).element();
  const editor = suggestionEditor(root);
  const line = (words: string) =>
    [...root.querySelectorAll("p")].find(
      (each) => visibleText(each).replace(/\u2060/g, "") === words,
    )!;
  const hover = (words: string) => {
    line(words).dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    return vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-slot="text-edit-block-handle"]',
      );
      expect(found).not.toBeNull();
      const top = Number.parseFloat(found!.style.top);
      expect(
        Math.abs(top - line(words).getBoundingClientRect().top),
      ).toBeLessThan(16);
      return found!;
    });
  };
  const drag = async (words: string, meanwhile?: () => void) => {
    const grip = await hover(words);
    const from = grip.getBoundingClientRect();
    const send = (type: string, target: EventTarget, x: number, y: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          button: 0,
          clientX: x,
          clientY: y,
        }),
      );
    send("pointerdown", grip, from.left + 4, from.top + 4);
    send("pointermove", window, from.left + 14, from.top + 14);
    meanwhile?.();
    const box = line("Last").getBoundingClientRect();
    const at = [box.left + 40, box.top + box.height * 0.9] as const;
    send("pointermove", window, ...at);
    send("pointerup", window, ...at);
  };
  const blocks = () =>
    editor.state.doc.content.content.map((each) => each.textContent);
  await screen.getByRole("textbox", { name: "A" }).click();
  editor.commands.setTextSelection({ from: 2, to: 8 });
  await drag("One", () => {
    const b = shared.b.getXmlFragment("default");
    const added = new Y.XmlElement("paragraph");
    added.insert(0, [new Y.XmlText("Between")]);
    b.insert(1, [added]);
  });
  expect(blocks()).toEqual(["One", "Between", "Two", "Three", "Four", "Last"]);
  // A colleague's caret is in it.
  await screen.getByRole("textbox", { name: "B" }).click();
  const b = suggestionEditor(
    screen.getByRole("textbox", { name: "B" }).element(),
  );
  b.commands.setTextSelection(b.state.doc.content.size - 8);
  await vi.waitFor(() =>
    expect(
      line("Four")?.querySelector('[data-slot="text-edit-caret"]'),
    ).toBeTruthy(),
  );
  // The drag takes this browser's focus; the caret in theirs stays where it is.
  const { b: theirs } = shared.awareness;
  const { cursor } = theirs.getLocalState()!;
  const stay = () => theirs.setLocalStateField("cursor", cursor);
  await drag("Four", stay);
  expect(blocks()).toEqual(["One", "Between", "Two", "Three", "Four", "Last"]);
  // Also right after a change here, before their caret is drawn again.
  await drag("Four", () => {
    editor.commands.insertContentAt(0, { type: "paragraph" });
    stay();
  });
  expect(blocks().slice(-2)).toEqual(["Four", "Last"]);
  // The new line put "Three" where the grip still stands for "Four".
  await hover("One");
  await drag("Three");
  expect(blocks().slice(-3)).toEqual(["Four", "Last", "Three"]);
});

test("mentions.fields: the name goes in and a field takes its place in one undo step; writing on keeps the name", async () => {
  clearMentionCache();
  const handle = React.createRef<TextEditHandle>();
  const picked = vi.fn();
  const onValueChange = vi.fn();
  const screen = await render(
    <InlineChipProvider
      value={{
        kinds: { value: { noun: "Value", look: "value" } },
        state: (kind, id) =>
          kind !== "value"
            ? null
            : id.endsWith(".margin")
              ? { restricted: true, label: "12%" }
              : { label: "€18,900" },
      }}
    >
      <TextEdit
        format="markdown"
        aria-label="Offer"
        handleRef={handle}
        onValueChange={onValueChange}
        mentions={{
          kinds: mentionKinds("deal"),
          search: async () => [
            { kind: "deal", id: "d1", label: "Office move" },
          ],
          fields: async () => [
            {
              mention: { kind: "value", id: "deal.d1.value", label: "Value" },
              label: "Value",
              now: "€18,900",
            },
          ],
          onPick: picked,
        }}
      />
    </InlineChipProvider>,
  );
  await screen.getByRole("textbox").click();
  const pick = async () => {
    await userEvent.keyboard("@off");
    await vi.waitFor(() =>
      expect(mentionMenu()?.textContent).toContain("Office move"),
    );
    // Past the pause that would start an undo step of its own.
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(fields()?.textContent).toContain("18,900"));
  };
  const fields = () =>
    document.querySelector('[data-menu="text-edit-mention-fields"]');
  const written = () => (lastValue(onValueChange) as string).trim();
  const value = "[@Value](mention://value/deal.d1.value)";
  await pick();
  expect(written()).toBe("[@Office move](mention://deal/d1)");
  expect(picked).not.toHaveBeenCalled();
  await new Promise((resolve) => setTimeout(resolve, 600));
  // The first field is ready to be taken.
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(written()).toBe(value));
  expect(fields()).toBeNull();
  expect(picked).not.toHaveBeenCalled();
  // Plain words in its place, and back.
  expect(handle.current!.replaceMention("deal.d1.other", "x")).toBe(false);
  expect(handle.current!.replaceMention("deal.d1.value", "€18,900")).toBe(true);
  await vi.waitFor(() => expect(written()).toBe("€18,900"));
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}");
  await vi.waitFor(() => expect(written()).toBe(value));
  // The field and the name it took the place of go together.
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}");
  await vi.waitFor(() => expect(written()).toBe("@off"));
  await userEvent.keyboard("{Escape}{ControlOrMeta>}a{/ControlOrMeta}{Delete}");
  await pick();
  await userEvent.keyboard("is late");
  await vi.waitFor(() =>
    expect(written()).toBe("[@Office move](mention://deal/d1) is late"),
  );
  expect(fields()).toBeNull();
  expect(picked).toHaveBeenCalledTimes(1);
});

test("a value leaves as what this reader reads: no @, and a restricted one never says what it holds", async () => {
  const screen = await render(
    <InlineChipProvider
      value={{
        kinds: { value: { noun: "Margin", look: "value" } },
        state: (_kind, id) =>
          id.endsWith(".margin")
            ? { restricted: true, label: "12%" }
            : { label: "€18,900" },
      }}
    >
      <TextEdit
        format="markdown"
        aria-label="Offer"
        defaultValue="Offer [@Value](mention://value/deal.d1.value) at [@Value](mention://value/deal.d1.margin)"
      />
    </InlineChipProvider>,
  );
  await screen.getByRole("textbox").click();
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
  const root = screen.container.querySelector<HTMLElement>(".ProseMirror")!;
  const { view } = suggestionEditor(root);
  const { dom, text } = view.serializeForClipboard(
    view.state.selection.content(),
  );
  expect(text).toBe("Offer €18,900 at Restricted");
  expect(dom.textContent).toBe("Offer €18,900 at Restricted");
  expect(dom.innerHTML).not.toMatch(/12%|deal\.d1\.margin/);
  expect(visibleText(root)).toBe("Offer €18,900 at Restricted");
});

test("arriving text: a link's address that comes after someone typed in its line cuts nothing off what follows", async () => {
  const handleRef = React.createRef<TextEditHandle>();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="Start."
      suggestions={[]}
      handleRef={handleRef}
    />,
  );
  const editor = suggestionEditor(
    await vi.waitFor(() => {
      const pm = screen.container.querySelector(".ProseMirror");
      expect(pm).not.toBeNull();
      return pm!;
    }),
  );
  const writing = handleRef.current!.write({ at: "end" })!;
  writing.add("See [the plan][floor-plan] for it.\n\nSecond");
  writing.add(" line goes");
  const text = () => editor.getText({ blockSeparator: "\n" });
  await vi.waitFor(() => expect(text()).toContain("Second line"));
  editor.view.dispatch(
    editor.state.tr.insertText("mine ", placeOf(editor, "Second")),
  );
  writing.add(
    " on here.\n\n[floor-plan]: https://a.test/plan\n\nAll these words remain.",
  );
  writing.end();
  expect(await writing.done).toBe("done");
  expect(text()).toBe(
    "Start.\nSee [the plan][floor-plan] for it.\nmine Second line \ngoes on here.\n[floor-plan]: https://a.test/plan\nAll these words remain.",
  );
});

/* --- nobody's words are lost, doubled or pulled apart ------------------------------------------*/

/** Two people's editors of one shared document. */
async function twoPeople(
  markdown: string,
  a: Partial<React.ComponentProps<typeof TextEdit>> = {},
) {
  const { screen, shared } = await twoEditors(markdown, { a });
  const [asha, ben] = ["A", "B"].map((name) =>
    suggestionEditor(screen.getByRole("textbox", { name }).element()),
  ) as [Editor, Editor];
  await vi.waitFor(() => {
    expect(asha.state.doc.textContent).toBe(sharedText(shared.a));
    expect(ben.state.doc.textContent).toBe(sharedText(shared.b));
  });
  return { screen, shared, asha, ben };
}

/** Where `words` stand in an editor's text. */
function placeOf(editor: Editor, words: string): number {
  let at = -1;
  editor.state.doc.descendants((node, pos) => {
    const found = node.isText ? node.text!.indexOf(words) : -1;
    if (at < 0 && found >= 0) at = pos + found;
  });
  expect(at).toBeGreaterThanOrEqual(0);
  return at;
}
const linesOfText = (editor: Editor) =>
  editor.state.doc.textBetween(0, editor.state.doc.content.size, "\n");
const boldWords = (editor: Editor) => {
  const words: string[] = [];
  editor.state.doc.descendants((node) => {
    if (node.marks.some(({ type }) => type.name === "bold"))
      words.push(node.text!);
  });
  return words;
};

/** What changes "blue" to "green" in two places of a line at once. */
const BLUE_LINE = "The blue wall and the blue door";
const TO_GREEN: Record<string, (editor: Editor) => void> = {
  "Replace all": (editor) => {
    editor.commands.setSearchTerm("blue");
    editor.commands.goToNextResult();
    editor.commands.setReplaceTerm("green");
    editor.commands.replaceAll();
  },
  "a paste over the line": (editor) => {
    editor.commands.setTextSelection({ from: 1, to: BLUE_LINE.length + 1 });
    pasteData(editor.view.dom, {
      "text/plain": BLUE_LINE.replaceAll("blue", "green"),
    });
  },
  "kept suggestions": (editor) => {
    setSuggestionsIn(editor, [
      { id: "1", from: "blue wall", to: "green wall" },
      { id: "2", from: "blue door", to: "green door" },
    ]);
    keepSuggestionsIn(editor, undefined, (view, tr) => view.dispatch(tr));
  },
};
for (const [name, toGreen] of Object.entries(TO_GREEN))
  test(`collaboration: ${name} leaves what a colleague did between its places, offline or while typing, and is one undo step`, async () => {
    const { shared, asha, ben } = await twoPeople(BLUE_LINE, {
      findReplace: true,
    });
    const settled = (text: string) => {
      expect(linesOfText(asha)).toBe(text);
      expect(linesOfText(ben)).toBe(text);
    };
    shared.network.hold(true);
    // Typed, half a word so far; taken out; made bold.
    ben.view.dispatch(ben.state.tr.insertText("zeb", placeOf(ben, "wall") + 5));
    const and = placeOf(ben, "and ");
    ben.view.dispatch(ben.state.tr.delete(and, and + 4));
    const the = placeOf(ben, "the ");
    ben.commands.setTextSelection({ from: the, to: the + 3 });
    ben.commands.setBold();
    ben.commands.setTextSelection(placeOf(ben, "zeb") + 3);
    toGreen(asha);
    shared.network.hold(false);
    shared.network.flush();
    settled("The green wall zebthe green door");
    // The rest of the word stands behind its start.
    ben.view.dispatch(ben.state.tr.insertText("ra "));
    settled("The green wall zebra the green door");
    expect(boldWords(asha)).toEqual(["the"]);
    asha.commands.undo();
    settled("The blue wall zebra the blue door");
    expect(boldWords(ben)).toEqual(["the"]);
  });

test("collaboration: a block two people left incomplete is completed, with everything in it", async () => {
  const { shared, asha, ben } = await twoPeople(
    "- One\n\n  Two\n\n  ```\n  code\n  ```\n- Room",
  );
  const cut = (editor: Editor, words: string) => {
    const $at = editor.state.doc.resolve(placeOf(editor, words));
    editor.view.dispatch(editor.state.tr.delete($at.before(), $at.after()));
  };
  shared.network.hold(true);
  cut(asha, "One");
  cut(ben, "Two");
  ben.view.dispatch(ben.state.tr.insertText("!", placeOf(ben, "code") + 4));
  shared.network.hold(false);
  shared.network.flush();
  await vi.waitFor(() => expect(linesOfText(asha)).toMatch(/code!\nRoom$/));
  expect(ben.getJSON()).toEqual(asha.getJSON());
  expect(asha.isEditable && ben.isEditable).toBe(true);
  asha.view.dispatch(asha.state.tr.insertText("s", placeOf(asha, "Room") + 4));
  expect(linesOfText(ben)).toMatch(/code!\nRooms$/);
});

test("collaboration: a page with something newer in it is not changed at all, its incomplete blocks neither", async () => {
  // A block of its own, and one inside a mention.
  for (const inside of [false, true]) {
    const shared = sharedDocument("- One\n- Two\n\nLast");
    const fragment = shared.b.getXmlFragment("default");
    shared.b.transact(() => {
      const item = (fragment.get(0) as Y.XmlElement).get(0) as Y.XmlElement;
      item.delete(0, item.length);
      const newer = new Y.XmlElement("someNewerBlock");
      if (inside) {
        const mention = new Y.XmlElement("mention");
        mention.insert(0, [newer]);
        const last = fragment.get(1) as Y.XmlElement;
        last.insert(last.length, [mention]);
      } else fragment.insert(2, [newer]);
    }, "newer");
    const before = Y.encodeStateAsUpdate(shared.a);
    const screen = await render(
      <TextEdit
        format="markdown"
        aria-label="A"
        collaboration={shared.collaboration("a")}
      />,
    );
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(Y.encodeStateAsUpdate(shared.a)).toEqual(before);
    await screen.unmount();
  }
});

test("collaboration: two people open a page with an incomplete block, one of them completes it", async () => {
  const shared = sharedDocument("- One\n- Two\n\nLast");
  shared.b.transact(() => {
    const list = shared.b.getXmlFragment("default").get(0) as Y.XmlElement;
    (list.get(0) as Y.XmlElement).delete(0, 1);
  }, "broken");
  shared.network.hold(true);
  const screen = await render(
    <>
      {(["a", "b"] as const).map((who) => (
        <TextEdit
          key={who}
          format="markdown"
          aria-label={who}
          collaboration={shared.collaboration(who)}
        />
      ))}
    </>,
  );
  await vi.waitFor(() =>
    expect(screen.container.querySelectorAll(".ProseMirror")).toHaveLength(2),
  );
  await new Promise((resolve) => setTimeout(resolve, 500));
  shared.network.hold(false);
  shared.network.flush();
  const editors = [...screen.container.querySelectorAll(".ProseMirror")].map(
    suggestionEditor,
  );
  await vi.waitFor(() => {
    for (const editor of editors)
      expect(linesOfText(editor)).toBe("\nTwo\nLast");
  });
});

test("collaboration: what a newer version wrote stays in the document, and this one stops writing until it is reloaded", async () => {
  const { shared, asha } = await twoPeople("First line\n\nSecond line");
  const fragment = shared.b.getXmlFragment("default");
  asha.view.dispatch(asha.state.tr.insertText("typed ", placeOf(asha, "line")));
  shared.b.transact(() => {
    const kind = new Y.XmlElement("someNewerBlock");
    const text = new Y.XmlText();
    text.insert(0, "of a newer kind");
    kind.insert(0, [text]);
    fragment.insert(1, [kind]);
    const second = fragment.get(2) as Y.XmlElement;
    (second.get(0) as Y.XmlText).format(0, 6, { someNewerMark: {} });
  }, "newer");
  const kept = () => shared.a.getXmlFragment("default").toString();
  expect(kept()).toContain("First typed line");
  expect(kept()).toContain("of a newer kind");
  expect(kept()).toMatch(/Second.* line/);
  expect(asha.isEditable).toBe(false);
  expect(linesOfText(asha)).toContain("First typed line");
  // A colleague of the newer version takes it out again: writing goes on.
  shared.b.transact(() => {
    fragment.delete(1, 1);
    ((fragment.get(1) as Y.XmlElement).get(0) as Y.XmlText).format(0, 6, {
      someNewerMark: null,
    });
  }, "newer");
  await vi.waitFor(() => expect(asha.isEditable).toBe(true));
  expect(linesOfText(asha)).toBe("First typed line\nSecond line");
});

test("a gap at the start of a line keeps its words, and all that is typed before it; its note never gets into the text", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <TextEdit
      format="markdown"
      aria-label="Doc"
      onValueChange={onValueChange}
      suggestions={[]}
      defaultValue={
        "[Who](gap://who) sends the notes.\n\n- [ ] [Who](gap://who) calls"
      }
    />,
  );
  const editor = suggestionEditor(
    await vi.waitFor(() => {
      const root = screen.container.querySelector(".ProseMirror");
      expect(root).not.toBeNull();
      return root!;
    }),
  );
  for (const at of [placeOf(editor, " calls") - 3, 1]) {
    await vi.waitFor(() => {
      editor.view.focus();
      expect(document.activeElement).toBe(editor.view.dom);
    });
    editor.commands.setTextSelection(at);
    await userEvent.keyboard("Ask ");
  }
  await vi.waitFor(() =>
    expect((lastValue(onValueChange) as string).trim()).toBe(
      "Ask [Who](gap://who) sends the notes.\n\n- [ ] Ask [Who](gap://who) calls",
    ),
  );
  // The browser, or an extension of it, touches the gap's element while the caret is in its line.
  for (const gap of editor.view.dom.querySelectorAll<HTMLElement>(
    "[data-type=gap]",
  )) {
    gap.style.caretColor = "transparent";
    for (const part of gap.querySelectorAll<HTMLElement>("*"))
      part.style.caretColor = "transparent";
  }
  await new Promise((resolve) => setTimeout(resolve, 60));
  expect(linesOfText(editor)).toBe("Ask Who sends the notes.\nAsk Who calls");
});

for (const order of ["together", "the list first", "the text first"])
  test(`onSuggestionsKeep: what the host wrote shows and stays when the person types on (${order})`, async () => {
    const seen: string[] = [];
    const handleRef = React.createRef<TextEditHandle>();
    const kept = "Wednesday: the hall and the stairs\n\nSecond";
    function Host() {
      const [value, setValue] = React.useState("Tuesday: the hall\n\nSecond");
      const [list, setList] = React.useState([
        { id: "day", from: "Tuesday", to: "Wednesday" },
        {
          id: "add",
          place: { after: { quote: "the hall" } },
          to: " and the stairs",
        },
      ]);
      return (
        <TextEdit
          format="markdown"
          aria-label="Doc"
          value={value}
          onValueChange={(next) => {
            seen.push(next);
            setValue(next);
          }}
          suggestions={list as never}
          onSuggestionsKeep={() => {
            const text = () => setValue(kept);
            const taken = () => setList([]);
            const [first, second] =
              order === "the list first" ? [taken, text] : [text, taken];
            setTimeout(() => {
              first();
              if (order === "together") second();
              else setTimeout(second, 50);
            });
          }}
          handleRef={handleRef}
        />
      );
    }
    const screen = await render(<Host />);
    const editor = suggestionEditor(
      await vi.waitFor(() => {
        const root = screen.container.querySelector(".ProseMirror");
        expect(root?.querySelectorAll("ins")).toHaveLength(2);
        return root!;
      }),
    );
    // The caret goes to the text's end by a click: `focus()` waits for the browser's next frame.
    const last = editor.view.dom.lastElementChild!;
    await userEvent.click(last, {
      position: { x: last.clientWidth - 2, y: last.clientHeight / 2 },
    });
    await vi.waitFor(() => {
      expect(editor.isFocused).toBe(true);
      expect(editor.state.selection.from).toBe(
        editor.state.doc.content.size - 1,
      );
    });
    expect(handleRef.current!.keepSuggestions()).toHaveLength(2);
    await vi.waitFor(() =>
      expect(linesOfText(editor)).toBe(
        "Wednesday: the hall and the stairs\nSecond",
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    await userEvent.keyboard("!");
    await vi.waitFor(() => expect(seen.at(-1)).toBe(`${kept}!`));
    expect(linesOfText(editor)).toBe(
      "Wednesday: the hall and the stairs\nSecond!",
    );
  });

test("a line copied here and pasted here is the same line: its mentions, values, gaps and marks", async () => {
  const lines = [
    "Ask [@Office move](mention://deal/d1) today",
    "Ask [@Ann Lee](mention://user/u1) today",
    "It is [@Value](mention://value/v1) now",
    "Ask [Who](gap://who) today",
    "Run `npm i` and ==mark== it",
    "[@Site](mention://value/site)",
  ];
  const kinds = { value: { noun: "Value", look: "value" as const } };
  const screen = await render(
    <InlineChipProvider
      value={{
        kinds,
        state: (_kind, id) =>
          id === "site" ? { label: "https://a.test/plan" } : null,
      }}
    >
      <TextEdit
        format="markdown"
        aria-label="Doc"
        defaultValue={`${lines.join("\n\n")}\n\nHere`}
        suggestions={[]}
      />
    </InlineChipProvider>,
  );
  const editor = suggestionEditor(
    await vi.waitFor(() => {
      const pm = screen.container.querySelector(".ProseMirror");
      expect(pm).not.toBeNull();
      return pm!;
    }),
  );
  const start = editor.getJSON();
  const wrong: string[] = [];
  lines.forEach((line, index) => {
    // The whole line, and a part of it.
    for (const cut of line.startsWith("[") ? [0] : [0, 2]) {
      editor.commands.setContent(start);
      const { doc } = editor.state;
      let from = 1;
      for (let at = 0; at < index; at++) from += doc.child(at).nodeSize;
      const to = from + doc.child(index).content.size;
      editor.commands.setTextSelection({ from: from + cut, to: to - cut });
      const copied = editor.state.selection.content().content.child(0).content;
      const clipboardData = new DataTransfer();
      const event = { clipboardData, bubbles: true, cancelable: true };
      editor.view.dom.dispatchEvent(new ClipboardEvent("copy", event));
      const last = editor.state.doc.lastChild!;
      const end = editor.state.doc.content.size;
      editor.commands.setTextSelection({
        from: end - last.nodeSize + 1,
        to: end - 1,
      });
      editor.commands.deleteSelection();
      editor.view.dom.dispatchEvent(new ClipboardEvent("paste", event));
      const pasted = editor.state.doc.lastChild!.content;
      if (!pasted.eq(copied)) wrong.push(`${line} (${cut}): ${pasted}`);
    }
  });
  expect(wrong).toEqual([]);
});

test("words typed on the server's HTML before the part is live never stand unsaved; the press made then carries its caret over", async () => {
  const onValueChange = vi.fn();
  const element = (
    <TextEdit
      aria-label="Notes"
      defaultValue="<p>Hello world</p>"
      onValueChange={onValueChange}
    />
  );
  const container = document.createElement("div");
  document.body.append(container);
  let root: ReturnType<typeof hydrateRoot> | undefined;
  onTestFinished(async () => {
    await React.act(async () => root?.unmount());
    container.remove();
  });
  container.innerHTML = renderToString(element);
  const view = container.querySelector<HTMLElement>(
    "[data-slot=text-edit-read]",
  )!;
  // Nothing listens yet: a press between "Hello " and "world", then a key.
  const text = view.querySelector("p")!.firstChild!;
  const range = document.createRange();
  range.setStart(text, 6);
  const caret = range.getClientRects()[0]!;
  const box = view.getBoundingClientRect();
  await userEvent.click(view, {
    position: {
      x: caret.left - box.left,
      y: caret.top - box.top + caret.height / 2,
    },
  });
  await userEvent.keyboard("X");
  expect(view.textContent).toBe("Hello world");
  const errors: unknown[] = [];
  await React.act(async () => {
    root = hydrateRoot(container, element, {
      onRecoverableError: (error) => errors.push(error),
    });
  });
  expect(errors).toEqual([]);
  await vi.waitFor(() =>
    expect(document.activeElement?.classList.contains("ProseMirror")).toBe(
      true,
    ),
  );
  await userEvent.keyboard("big ");
  await vi.waitFor(() =>
    expect(lastValue(onValueChange)).toBe("<p>Hello big world</p>"),
  );
});

const MENTION_LINE =
  "Start teh adress [@Page](mention://page/p1) wich is untill wensday end.";

/** Asha picks "teh … wensday" (a mention inside); `between` runs; then the answer comes and is kept. */
async function keepOverMention(between: (ben: Editor) => void) {
  const handleRef = React.createRef<TextEditHandle>();
  const { asha, ben } = await twoPeople(MENTION_LINE, { handleRef });
  await vi.waitFor(() =>
    expect(
      asha.view.dom.querySelector("[data-slot=inline-chip]"),
    ).not.toBeNull(),
  );
  asha.commands.setTextSelection({
    from: placeOf(asha, "teh"),
    to: placeOf(asha, "wensday") + "wensday".length,
  });
  const place = handleRef.current!.getAnchorForSelection()!;
  expect(place).not.toBeNull();
  between(ben);
  await vi.waitFor(() =>
    expect(asha.state.doc.textContent).toBe(ben.state.doc.textContent),
  );
  // The answer for the words as they were picked (a Try again after a failure).
  setSuggestionsIn(asha, [
    {
      id: "fix",
      place,
      show: "new",
      to: "the address [@Page](mention://page/p1) which is until Wednesday",
    },
  ]);
  keepSuggestionsIn(asha, undefined, (view, tr) => view.dispatch(tr));
  await vi.waitFor(() =>
    expect(ben.state.doc.textContent).toBe(asha.state.doc.textContent),
  );
  return asha.state.doc.textContent;
}

test("suggestions: words holding a mention that a colleague changed after they were picked are never written over on Keep", async () => {
  const text = await keepOverMention((ben) =>
    ben.view.dispatch(ben.state.tr.insertText("qzjkx ", placeOf(ben, "wich"))),
  );
  expect(text).toContain("qzjkx");
});

test("suggestions: words holding a mention, unchanged since they were picked, are still written on Keep", async () => {
  const text = await keepOverMention(() => {});
  expect(text).toContain("which is until Wednesday");
  expect(text).not.toContain("wich");
});

test("suggestions: words holding a mention that a colleague cut a word from after they were picked are never written over on Keep", async () => {
  const text = await keepOverMention((ben) => {
    const at = placeOf(ben, "wich ");
    ben.view.dispatch(ben.state.tr.delete(at, at + "wich ".length));
  });
  expect(text).not.toContain("which");
  expect(text).toContain("untill wensday");
});

test("suggestions: words still being made offer Stop only when the person asked for them; a Proofread find never answers undo while it works", async () => {
  const onSuggestionsAnswer = vi.fn();
  const editorWith = (asked: boolean) => (
    <TextEdit
      format="markdown"
      aria-label="Doc"
      defaultValue="It is on Tuesday at noon."
      suggestions={[
        { id: "day", from: "Tuesday", show: "new", state: "working", asked },
      ]}
      onSuggestionsAnswer={onSuggestionsAnswer}
    />
  );
  const screen = await render(editorWith(false));
  await vi.waitFor(() =>
    expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await new Promise((next) => setTimeout(next, 300));
  expect(document.querySelector("[data-slot=text-edit-suggestion]")).toBeNull();
  await screen.rerender(editorWith(true));
  const stop = screen.getByRole("button", { name: "Stop", exact: true });
  await userEvent.click(stop);
  expect(onSuggestionsAnswer).toHaveBeenCalledOnce();
});
