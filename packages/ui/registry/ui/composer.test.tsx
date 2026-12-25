import * as React from "react";
import { flushSync } from "react-dom";
import { render } from "vitest-browser-react";
import { beforeAll, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { InlineChipProvider } from "./inline-chip";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerActionsStart,
  ComposerAddButton,
  ComposerAttachments,
  ComposerDock,
  ComposerInput,
  ComposerMentionItem,
  ComposerMic,
  ComposerNotice,
  ComposerQuote,
  ComposerSubmit,
  type ComposerHandle,
  type ComposerInputProps,
  type ComposerMicProps,
  type ComposerProps,
} from "./composer";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "./message-scroller";
import { ModelEffortMenu } from "./model-effort-menu";
import { preloadTextEdit } from "./text-edit";
import "../../test/geometry.css";

beforeAll(() => preloadTextEdit());

const box = () => page.getByRole("textbox", { name: "Message" });
const send = () => page.getByRole("button", { name: "Send" });

/** Click into the box and wait for the editor, so the keys that follow reach it. */
async function typeInto(text: string) {
  await userEvent.click(box());
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
  await userEvent.keyboard(text);
}

type FullProps = Omit<ComposerProps, "children"> &
  Pick<ComposerInputProps, "placeholder" | "mentions" | "maxRows"> & {
    onAttach?: () => void;
    addMenu?: React.ReactNode;
    chips?: React.ReactNode;
    notice?: React.ReactNode;
    quote?: React.ReactNode;
    rest?: boolean;
  };

/** The composer laid out as a chat lays it out, held open unless a test lets it `rest`. */
function Full({
  rest = false,
  placeholder,
  mentions,
  maxRows,
  onAttach,
  addMenu,
  chips,
  notice,
  quote,
  ...props
}: FullProps) {
  return (
    <Composer holdOpen={!rest} {...props}>
      {notice}
      {quote}
      <ComposerAttachments>{chips}</ComposerAttachments>
      <ComposerInput
        placeholder={placeholder}
        mentions={mentions}
        maxRows={maxRows}
      />
      <ComposerActions>
        <ComposerActionsStart>
          {onAttach || addMenu ? (
            <ComposerAddButton onClick={onAttach} menu={addMenu} />
          ) : null}
        </ComposerActionsStart>
        <ComposerActionsEnd>
          <ComposerSubmit />
        </ComposerActionsEnd>
      </ComposerActions>
    </Composer>
  );
}

const mount = (props: FullProps = {}) =>
  render(<Full placeholder="Ask anything" {...props} />);

test("Enter sends and clears; Shift+Enter breaks the line", async () => {
  const onSubmit = vi.fn();
  const onValueChange = vi.fn();
  await mount({ onSubmit, onValueChange });
  await typeInto("Hello{Shift>}{Enter}{/Shift}there");
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0]![0]).toBe("Hello\\\nthere");
  await vi.waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(""));
  await expect.element(box()).toHaveTextContent("");
});

test("an empty box sends nothing, unless something is attached", async () => {
  const onSubmit = vi.fn();
  const screen = await mount({ onSubmit });
  await expect.element(send()).toHaveAttribute("aria-disabled", "true");
  await typeInto("{Enter}");
  expect(onSubmit).not.toHaveBeenCalled();
  await screen.rerender(
    <Full
      onSubmit={onSubmit}
      attachments={[{ id: "f", name: "a.pdf", mediaType: "application/pdf" }]}
    />,
  );
  await send().click();
  expect(onSubmit).toHaveBeenCalledWith("");
});

test("Send is the Stop button while the agent answers, and typing carries on", async () => {
  const onSubmit = vi.fn();
  const onStop = vi.fn();
  const screen = await mount({ onSubmit, onStop, state: "running" });
  const stop = page.getByRole("button", { name: "Stop" });
  await expect.element(stop).toBeVisible();
  expect(
    screen.container.querySelector("[data-slot=composer-send]"),
  ).toBeNull();
  await typeInto("Next question{Enter}");
  await expect.element(box()).toHaveTextContent("Next question");
  expect(onSubmit).not.toHaveBeenCalled();
  await stop.click();
  expect(onStop).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <Full onSubmit={onSubmit} onStop={onStop} state="idle" />,
  );
  await expect.element(send()).toBeVisible();
});

test("a running box the viewer can't stop keeps Send, held", async () => {
  await mount({ state: "running" });
  await expect.element(send()).toHaveAttribute("aria-disabled", "true");
});

test("a rejected send puts the text back and says so", async () => {
  const onSubmit = vi.fn(() => Promise.reject(new Error("HTTP 500")));
  await mount({ onSubmit });
  await typeInto("Keep me{Enter}");
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Couldn't send. Try again.");
  await expect.element(box()).toHaveTextContent("Keep me");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toBe("Keep me"),
  );
});

test("a synchronous throw puts the text back too", async () => {
  const onSubmit = vi.fn(() => {
    throw new Error("No");
  });
  await mount({ onSubmit });
  await typeInto("Keep me{Enter}");
  await expect.element(page.getByRole("alert")).toBeVisible();
  await expect.element(box()).toHaveTextContent("Keep me");
});

test("resolving false puts the text back with no error", async () => {
  const onSubmit = vi.fn(async () => false);
  await mount({ onSubmit });
  await typeInto("Ask first{Enter}");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
  await expect.element(box()).toHaveTextContent("Ask first");
  expect(document.querySelector("[role=alert]")).toBeNull();
});

test("the box stays live while a send is pending, and a failure loses neither text", async () => {
  let fail = (_: Error) => {};
  const onSubmit = vi.fn(
    () => new Promise<void>((_, reject) => (fail = reject)),
  );
  const screen = await mount({ onSubmit });
  await typeInto("First{Enter}");
  await expect
    .element(page.getByRole("button", { name: "Sending" }))
    .toHaveAttribute("data-face", "sending");
  await expect.element(box()).toHaveTextContent("");
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
  await userEvent.keyboard("Second{Enter}");
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await expect.element(box()).toHaveTextContent("Second");
  fail(new Error("No"));
  await expect.element(page.getByRole("alert")).toBeVisible();
  await vi.waitFor(() => {
    const text = screen.container.querySelector("[role=textbox]")!.textContent;
    expect(text).toContain("First");
    expect(text).toContain("Second");
  });
});

test("without onSubmit nothing is cleared", async () => {
  await mount({ defaultValue: "Draft" });
  await typeInto("{Enter}");
  await expect.element(box()).toHaveTextContent("Draft");
  await expect.element(send()).toHaveAttribute("aria-disabled", "true");
});

test("a box of spaces sends nothing, and edges are trimmed", async () => {
  const onSubmit = vi.fn();
  await mount({ onSubmit });
  await typeInto("   {Enter}");
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.keyboard("Hello{Enter}");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith("Hello"));
});

test("a held Send keeps the text", async () => {
  const onSubmit = vi.fn();
  await mount({ onSubmit, defaultValue: "Draft", submitDisabled: true });
  await expect.element(send()).toHaveAttribute("aria-disabled", "true");
  await typeInto("{Enter}");
  expect(onSubmit).not.toHaveBeenCalled();
  await expect.element(box()).toHaveTextContent("Draft");
});

test("text pasted with a picture of it stays text; a plain file goes to onFiles", async () => {
  const onFiles = vi.fn();
  await mount({ onFiles });
  await typeInto("x");
  const paste = (data: DataTransfer) =>
    document.activeElement!.dispatchEvent(
      new ClipboardEvent("paste", {
        bubbles: true,
        cancelable: true,
        clipboardData: data,
      }),
    );
  const both = new DataTransfer();
  both.setData("text/plain", "A1 B1");
  both.items.add(new File(["x"], "cells.png", { type: "image/png" }));
  paste(both);
  expect(onFiles).not.toHaveBeenCalled();
  const file = new DataTransfer();
  file.items.add(new File(["x"], "shot.png", { type: "image/png" }));
  paste(file);
  await vi.waitFor(() => expect(onFiles).toHaveBeenCalledTimes(1));
});

test("↑ in the empty box brings back the last message, and only there", async () => {
  const onEditLast = vi.fn();
  await mount({ onEditLast });
  await typeInto("{ArrowUp}");
  expect(onEditLast).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("text{ArrowUp}");
  expect(onEditLast).toHaveBeenCalledTimes(1);
});

test("↑ on a button stays the button's", async () => {
  const onEditLast = vi.fn();
  await mount({ onEditLast, onAttach: () => {} });
  (page.getByRole("button", { name: "Add" }).element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(onEditLast).not.toHaveBeenCalled();
});

test("the handle fills the box and focuses it", async () => {
  const handle = React.createRef<ComposerHandle>();
  const onValueChange = vi.fn();
  await mount({ handleRef: handle, onValueChange, onSubmit: () => {} });
  handle.current!.setValue("Plan my day");
  await expect.element(box()).toHaveTextContent("Plan my day");
  expect(onValueChange).toHaveBeenLastCalledWith("Plan my day");
  await expect.element(send()).not.toHaveAttribute("aria-disabled", "true");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toBe("Plan my day"),
  );
});

/** Exactly these words are in the box. */
const words = (text: string) =>
  vi.waitFor(() => expect(box().element().textContent).toBe(text));

/** A key pressed in this very moment, wherever the focus is: no frame passes first. */
const press = (key: string) => document.execCommand("insertText", false, key);

test("keys pressed straight after setValue land in the new text, and ⌘Z stops at it", async () => {
  const handle = React.createRef<ComposerHandle>();
  const onValueChange = vi.fn();
  await mount({ handleRef: handle, onValueChange, onSubmit: () => {} });
  await typeInto("old words");
  handle.current!.setValue("Plan my day");
  press("!");
  await words("Plan my day!");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith("Plan my day!"),
  );
  // What was typed since goes; the text it replaced (another draft, a sent message) never returns.
  await userEvent.keyboard("{ControlOrMeta>}zzz{/ControlOrMeta}");
  await words("Plan my day");
});

test("keys pressed straight after a send stay in the box, and are sent next", async () => {
  const onSubmit = vi.fn();
  await mount({ onSubmit });
  await typeInto("first");
  onSubmit.mockImplementationOnce(() => void press("s"));
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("econd");
  await words("second");
  await userEvent.keyboard("{Enter}");
  expect(onSubmit.mock.calls).toEqual([["first"], ["second"]]);
});

test("a draft set before the editor is in keeps the keys that follow it", async () => {
  function Arrives() {
    const handle = React.useRef<ComposerHandle>(null);
    React.useEffect(() => {
      handle.current!.setValue("Draft");
      // What a key sends: `execCommand` skips it, and the view that stands in listens for it.
      document.activeElement!.dispatchEvent(
        new InputEvent("beforeinput", {
          inputType: "insertText",
          data: "!",
          bubbles: true,
          cancelable: true,
        }),
      );
    }, []);
    return <Full handleRef={handle} placeholder="Ask anything" />;
  }
  await render(<Arrives />);
  await words("Draft!");
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
  await userEvent.keyboard("?");
  await words("Draft!?");
});

test("a new text empties the box whatever block was left in it: the next message is no heading", async () => {
  const handle = React.createRef<ComposerHandle>();
  const onValueChange = vi.fn();
  await mount({ handleRef: handle, onValueChange });
  for (const left of ["# ", "{Shift>}{Enter}{Enter}{/Shift}"]) {
    await typeInto(left);
    handle.current!.setValue("");
    await userEvent.keyboard("hello");
    await vi.waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith("hello"),
    );
    handle.current!.setValue("");
  }
});

test("a click still waiting on the old text's @ list writes nothing into the new text", async () => {
  const thrown = vi.fn();
  window.addEventListener("error", thrown);
  onTestFinished(() => window.removeEventListener("error", thrown));
  const handle = React.createRef<ComposerHandle>();
  const onValueChange = vi.fn();
  await mount({
    handleRef: handle,
    onValueChange,
    mentions: {
      kinds: [{ id: "agent", noun: "Agent", plural: "Agents", order: 0 }],
      search: async () => [{ kind: "agent", id: "a1", label: "Sam Lee" }],
    },
  });
  for (const [typed, next] of [
    ["@", ""],
    ["hi @s", ""],
    ["@", "A longer draft"],
  ] as const) {
    await typeInto(typed);
    const row = page.getByRole("option", { name: "Sam Lee" });
    await expect.element(row).toBeVisible();
    const old = row.element() as HTMLElement;
    handle.current!.setValue(next);
    old.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(box().element().textContent).toBe(next);
    expect(onValueChange).toHaveBeenLastCalledWith(next);
    expect(thrown).not.toHaveBeenCalled();
    handle.current!.setValue("");
  }
});

/** A menu beside the box, whose item runs `pick`, and another field of the page. */
const withMenu = async (pick: (box: ComposerHandle) => void) => {
  const handle = React.createRef<ComposerHandle>();
  await render(
    <>
      <DropdownMenu>
        <DropdownMenuTrigger>More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => pick(handle.current!)}>
            Ask
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input aria-label="Title" />
      <Full handleRef={handle} />
    </>,
  );
  await vi.waitFor(() =>
    expect(document.querySelector(".ProseMirror")).not.toBeNull(),
  );
};
const frames = async (count: number) => {
  for (let i = 0; i < count; i++)
    await new Promise((resolve) => requestAnimationFrame(resolve));
};

test.each(["mouse", "keyboard"])(
  "a menu item that fills or focuses the box leaves the caret there as the menu closes (%s)",
  async (by) => {
    const picks: [string, (handle: ComposerHandle) => void][] = [
      ["Ask: k", (handle) => handle.setValue("Ask: ")],
      ["Ask: kk", (handle) => handle.focus()],
    ];
    let pick = picks[0]![1];
    await withMenu((handle) => pick(handle));
    for (const [text, does] of picks) {
      pick = does;
      const trigger = page.getByRole("button", { name: "More" });
      if (by === "mouse") {
        await trigger.click();
        await page.getByRole("menuitem", { name: "Ask" }).click();
      } else {
        (trigger.element() as HTMLElement).focus();
        await userEvent.keyboard("{Enter}");
        await vi.waitFor(() =>
          expect(document.activeElement?.role).toBe("menuitem"),
        );
        await userEvent.keyboard("{Enter}");
      }
      await frames(3);
      await userEvent.keyboard("k");
      await words(text);
    }
  },
);

test("the box never takes the caret back once the page or the person moved it on", async () => {
  const handle = React.createRef<ComposerHandle>();
  await render(
    <>
      <button
        type="button"
        onClick={(event) => {
          handle.current!.setValue("Ask: ");
          // On to another field, or back to the button itself by way of one.
          document.querySelector<HTMLElement>('[aria-label="Title"]')!.focus();
          if (event.shiftKey) event.currentTarget.focus();
        }}
      >
        Fill
      </button>
      <input aria-label="Title" />
      <Full handleRef={handle} />
    </>,
  );
  await vi.waitFor(() =>
    expect(document.querySelector(".ProseMirror")).not.toBeNull(),
  );
  const fill = page.getByRole("button", { name: "Fill" });
  await fill.click();
  await frames(5);
  await expect
    .element(page.getByRole("textbox", { name: "Title" }))
    .toHaveFocus();
  await fill.click({ modifiers: ["Shift"] });
  await frames(5);
  await expect.element(fill).toHaveFocus();
});

test("on a page just hidden, the old editor's last words never reach the new text", async () => {
  const onSubmit = vi.fn();
  const onValueChange = vi.fn();
  let kept: ComposerHandle | null = null;
  let show = (_shown: boolean) => {};
  function Host() {
    const [shown, setShown] = React.useState(true);
    show = setShown;
    return (
      <React.Activity mode={shown ? "visible" : "hidden"}>
        <Full
          handleRef={(handle) => {
            if (handle) kept = handle;
          }}
          onSubmit={onSubmit}
          onValueChange={onValueChange}
        />
      </React.Activity>
    );
  }
  await render(<Host />);
  await typeInto("chat A words");
  await words("chat A words");
  const old = document.querySelector(".ProseMirror")!;
  flushSync(() => show(false));
  kept!.setValue("Chat B");
  old.querySelector("p")!.firstChild!.nodeValue = "chat A words late";
  await new Promise((resolve) => setTimeout(resolve, 50));
  show(true);
  await words("Chat B");
  expect(onValueChange).toHaveBeenLastCalledWith("Chat B");
  await send().click();
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit).toHaveBeenCalledWith("Chat B");
});

test("+ without a menu calls the host's picker; files dropped reach onFiles", async () => {
  const onAttach = vi.fn();
  const onFiles = vi.fn();
  const screen = await mount({ onAttach, onFiles });
  await page.getByRole("button", { name: "Add" }).click();
  expect(onAttach).toHaveBeenCalledTimes(1);
  const data = new DataTransfer();
  data.items.add(new File(["x"], "a.txt", { type: "text/plain" }));
  const target = screen.container.querySelector("[data-slot=composer-box]")!;
  target.dispatchEvent(
    new DragEvent("dragenter", { bubbles: true, dataTransfer: data }),
  );
  await expect.element(page.getByText("Drop to add to chat")).toBeVisible();
  target.dispatchEvent(
    new DragEvent("drop", {
      bubbles: true,
      cancelable: true,
      dataTransfer: data,
    }),
  );
  await vi.waitFor(() => expect(onFiles).toHaveBeenCalledTimes(1));
  expect(onFiles.mock.calls[0]![0][0].name).toBe("a.txt");
  expect(
    screen.container.querySelector("[data-slot=composer-drop]"),
  ).toBeNull();
});

test("a drop type the host takes reaches onDropData", async () => {
  const onDropData = vi.fn();
  const screen = await mount({ dropTypes: ["text/x-record"], onDropData });
  const data = new DataTransfer();
  data.setData("text/x-record", "task:12");
  screen.container.querySelector("[data-slot=composer-box]")!.dispatchEvent(
    new DragEvent("drop", {
      bubbles: true,
      cancelable: true,
      dataTransfer: data,
    }),
  );
  await vi.waitFor(() => expect(onDropData).toHaveBeenCalledTimes(1));
});

test("the handle opens the mention menu, after a word too", async () => {
  const search = vi.fn(async () => [
    { kind: "agent", id: "a1", label: "BOQ processor" },
  ]);
  const handle = React.createRef<ComposerHandle>();
  await mount({
    handleRef: handle,
    mentions: {
      kinds: [{ id: "agent", noun: "Agent", plural: "Agents", order: 0 }],
      search,
    },
  });
  handle.current!.openMentionMenu();
  await vi.waitFor(() => expect(search).toHaveBeenCalled());
  await expect.element(page.getByText("BOQ processor")).toBeVisible();
  // Enter picks the active option, so wait for the menu to make one active (slow under load).
  await vi.waitFor(() =>
    expect(
      document.activeElement?.getAttribute("aria-activedescendant"),
    ).toBeTruthy(),
  );
  await userEvent.keyboard("{Enter}");
  await expect.element(box()).toHaveTextContent("BOQ processor");
  await userEvent.keyboard("hello");
  handle.current!.openMentionMenu();
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="suggestion-menu"]'),
    ).not.toBeNull(),
  );
});

test("disabled turns the whole box off", async () => {
  await mount({
    disabled: true,
    onAttach: () => {},
    defaultValue: "Draft",
  });
  await expect.element(send()).toHaveAttribute("aria-disabled", "true");
  await expect
    .element(page.getByRole("button", { name: "Add" }))
    .toHaveAttribute("aria-disabled", "true");
});

test("no slash menu in a chat", async () => {
  await mount();
  await typeInto("/");
  await expect.element(box()).toHaveTextContent("/");
  await new Promise((done) => setTimeout(done, 150));
  expect(document.querySelector("[data-slot=suggestion-menu]")).toBeNull();
});

test("Enter stays a line in a code block, and ``` then Enter opens one", async () => {
  const onSubmit = vi.fn();
  const screen = await mount({ onSubmit });
  await typeInto("```js{Enter}");
  await vi.waitFor(() =>
    expect(screen.container.querySelector("pre")).not.toBeNull(),
  );
  await userEvent.keyboard("a{Enter}b");
  expect(onSubmit).not.toHaveBeenCalled();
});

test("on a coarse pointer return breaks the line and the button sends", async () => {
  const media = window.matchMedia;
  window.matchMedia = ((query: string) =>
    query === "(pointer: coarse)"
      ? { matches: true, addEventListener() {}, removeEventListener() {} }
      : media.call(window, query)) as typeof window.matchMedia;
  try {
    const onSubmit = vi.fn();
    await mount({ onSubmit });
    await typeInto("One{Enter}two");
    expect(onSubmit).not.toHaveBeenCalled();
    await send().click();
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  } finally {
    window.matchMedia = media;
  }
});

test("a live notice is a polite status", async () => {
  const screen = await mount({
    notice: (
      <ComposerNotice live tone="warning">
        Held.
      </ComposerNotice>
    ),
  });
  expect(
    screen.container
      .querySelector("[data-slot=composer-notice]")
      ?.getAttribute("role"),
  ).toBe("status");
});

test("Backspace in the empty box takes the last attachment off; with text it deletes text", async () => {
  const remove = vi.fn();
  await mount({
    attachments: [
      { id: "a", name: "a.pdf", mediaType: "application/pdf" },
      { id: "b", name: "b.pdf", mediaType: "application/pdf" },
    ],
    onRemoveAttachment: remove,
  });
  await userEvent.click(box());
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
  await userEvent.keyboard("{Backspace}");
  expect(remove).toHaveBeenCalledExactlyOnceWith("b");
  await userEvent.keyboard("ab{Backspace}");
  expect(remove).toHaveBeenCalledOnce();
});

test("while running with queues, Enter steers and a Send stands beside Stop", async () => {
  const onSubmit = vi.fn();
  await mount({ onSubmit, onStop: () => {}, state: "running", queues: true });
  await typeInto("use the 2025 list");
  await expect.element(send()).toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Stop" }))
    .toBeVisible();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith("use the 2025 list"),
  );
});

test("the first message to go next can be taken back; the others wait behind it", async () => {
  const takeBack = vi.fn();
  const steers = [
    { id: "1", text: "use the 2025 list" },
    { id: "2", text: "skip page 3" },
  ];
  const screen = await mount({ steers, onTakeBack: takeBack });
  const strip = screen.getByRole("list", { name: "Next" });
  await expect.element(strip).toBeVisible();
  expect(strip.element().textContent).toContain("skip page 3");
  await page.getByRole("button", { name: "Take back" }).click();
  expect(takeBack).toHaveBeenCalledWith("1");
  await screen.rerender(<Full steers={[]} onTakeBack={takeBack} />);
  await vi.waitFor(() =>
    expect(document.querySelector("[data-slot=composer-steers]")).toBeNull(),
  );
});

test("the files of a message on its way send nothing again, and stopping takes none", async () => {
  let settle: () => void = () => {};
  const onSubmit = vi.fn(() => new Promise<void>((r) => (settle = r)));
  const screen = await mount({
    onSubmit,
    onStop: () => {},
    state: "running",
    queues: true,
    attachments: [{ id: "a", name: "a.pdf", mediaType: "application/pdf" }],
  });
  await send().click();
  expect(onSubmit).toHaveBeenCalledTimes(1);
  (send().element() as HTMLElement).click();
  expect(onSubmit).toHaveBeenCalledTimes(1);
  settle();
  await screen.rerender(
    <Full
      onSubmit={onSubmit}
      onStop={() => {}}
      state="stopping"
      queues
      defaultValue="more"
    />,
  );
  await typeInto("{Enter}");
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("with queues the next message goes while the first is on its way; refused, that one is back on top", async () => {
  let refuse: () => void = () => {};
  const onSubmit = vi.fn((text: string) =>
    text === "One"
      ? new Promise<void>((_, no) => (refuse = () => no(new Error("no"))))
      : Promise.resolve(),
  );
  const screen = await mount({ onSubmit, queues: true });
  await typeInto("One{Enter}");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  await screen.rerender(<Full onSubmit={onSubmit} queues state="sending" />);
  await userEvent.keyboard("two{Enter}");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
  expect(onSubmit).toHaveBeenLastCalledWith("two");
  await userEvent.keyboard("three");
  refuse();
  await vi.waitFor(() =>
    expect(box().element().textContent).toMatch(/^One\s*three$/),
  );
});

test("a turned-off box takes nothing off and takes no steer back", async () => {
  const remove = vi.fn();
  const cancel = vi.fn();
  await mount({
    disabled: true,
    attachments: [{ id: "a", name: "a.pdf", mediaType: "application/pdf" }],
    onRemoveAttachment: remove,
    steers: [{ id: "1", text: "x" }],
    onTakeBack: cancel,
  });
  await expect
    .element(page.getByRole("button", { name: "Remove a.pdf" }))
    .toHaveAttribute("aria-disabled", "true");
  await expect
    .element(page.getByRole("button", { name: "Take back" }))
    .toHaveAttribute("aria-disabled", "true");
  (
    page.getByRole("button", { name: "Remove a.pdf" }).element() as HTMLElement
  ).click();
  expect(remove).not.toHaveBeenCalled();
});

test("Mention in the + menu lists what typing @ lists, and puts the pick in the text", async () => {
  const search = vi.fn(async () => [
    { kind: "task", id: "t1", label: "Lobby boards", description: "Task" },
  ]);
  const onValueChange = vi.fn();
  const onPick = vi.fn();
  await mount({
    onValueChange,
    addMenu: <ComposerMentionItem />,
    mentions: {
      kinds: [{ id: "task", noun: "Task", plural: "Tasks", order: 0 }],
      search,
      onPick,
    },
  });
  await page.getByRole("button", { name: "Add" }).click();
  await page.getByRole("menuitem", { name: "Mention a page or task" }).click();
  await page.getByRole("menuitem", { name: /Lobby boards/ }).click();
  await vi.waitFor(() =>
    expect(onValueChange.mock.lastCall?.[0]).toContain("mention://task/t1"),
  );
  expect(onPick).toHaveBeenCalledTimes(1);
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
});

test("a press on the card's padding puts the caret in the text", async () => {
  const screen = await mount({ onSubmit: () => {} });
  const row = screen.container.querySelector<HTMLElement>(
    "[data-slot=composer-actions]",
  )!;
  const rect = row.getBoundingClientRect();
  await userEvent.click(row, {
    position: { x: rect.width / 2, y: rect.height / 2 },
  });
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
});

test("a steer shows a restricted mention only as its kind, in the strip", async () => {
  const text =
    "Ask [@Secret plan](mention://task/restricted:t8) about [@Board plan](mention://task/t9)";
  const screen = await render(
    <InlineChipProvider
      value={{
        state: (_kind, id) => (id === "t9" ? { restricted: true } : null),
      }}
    >
      <Full
        placeholder="Ask anything"
        steers={[{ id: "1", text }]}
        onTakeBack={() => {}}
      />
    </InlineChipProvider>,
  );
  const steer = screen.container.querySelector<HTMLElement>(
    "[data-slot=composer-steer]",
  )!;
  expect(steer.textContent).toContain("Restricted item");
  expect(steer.outerHTML).not.toMatch(
    /Secret plan|Board plan|\bt9\b|mention:\/\//,
  );
});

test("a quote says it is one, holds a resting card open, and its ✕ takes it off and leaves the caret in the text", async () => {
  const onSubmit = vi.fn();
  function Quoting() {
    const [on, setOn] = React.useState(true);
    return (
      <Full
        rest
        onSubmit={onSubmit}
        quote={
          on ? (
            <ComposerQuote
              author="Quote check"
              text="After 12% off the margin is 21.4%, above the 18% floor."
              onRemove={() => setOn(false)}
            />
          ) : null
        }
      />
    );
  }
  await render(<Quoting />);
  const quote = page.getByRole("group", { name: "Quote from Quote check" });
  await expect
    .element(quote)
    .toHaveTextContent(
      "After 12% off the margin is 21.4%, above the 18% floor.",
    );
  expect(
    document
      .querySelector("[data-slot=composer-box]")!
      .hasAttribute("data-rest"),
  ).toBe(false);
  // By keyboard: the hidden ✕ is in the Tab order, and removing never drops the focus.
  const remove = page.getByRole("button", { name: "Remove quote" });
  (remove.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(quote).not.toBeInTheDocument();
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
  expect(onSubmit).not.toHaveBeenCalled();
});

test("the handle never types a second @: pressed again it closes the menu, and then opens the same @", async () => {
  const handle = React.createRef<ComposerHandle>();
  await mount({
    handleRef: handle,
    mentions: {
      kinds: [{ id: "agent", noun: "Agent", plural: "Agents", order: 0 }],
      search: async () => [{ kind: "agent", id: "a1", label: "BOQ processor" }],
    },
  });
  const menu = () => document.querySelector('[data-slot="suggestion-menu"]');
  handle.current!.openMentionMenu();
  await vi.waitFor(() => expect(menu()).not.toBeNull());
  handle.current!.openMentionMenu();
  await vi.waitFor(() => expect(menu()).toBeNull());
  handle.current!.openMentionMenu();
  await vi.waitFor(() => expect(menu()).not.toBeNull());
  expect(box().element().textContent).toBe("@");
});

/**
 * A host's dictation: `state` as its engine moves it, and a stop the test ends itself. `bare` is a
 * host that gives the mic nothing but its state and toggle.
 */
function Speaking({
  onSubmit,
  bare = false,
}: {
  onSubmit: (text: string) => void;
  bare?: boolean;
}) {
  const [state, setState] = React.useState<ComposerMicProps["state"]>("idle");
  const box = React.useRef<ComposerHandle>(null);
  dictation = { box, setState };
  return (
    <Composer onSubmit={onSubmit} handleRef={box}>
      <ComposerInput />
      <ComposerActions>
        <ComposerActionsEnd>
          <ComposerMic
            state={state}
            onToggle={() =>
              setState((was) => (was === "idle" ? "listening" : "stopping"))
            }
            onCancel={bare ? undefined : () => setState("stopping")}
          />
          <ComposerSubmit />
        </ComposerActionsEnd>
      </ComposerActions>
    </Composer>
  );
}
let dictation: {
  box: React.RefObject<ComposerHandle | null>;
  setState: (state: ComposerMicProps["state"]) => void;
};

test("the line of sound fills the row from ✕ to the stop square, the same before and after the words wrap", async () => {
  await page.viewport(1440, 900);
  const screen = await render(
    <div className="w-210">
      <Speaking onSubmit={() => {}} />
    </div>,
  );
  await screen.getByRole("button", { name: "Speak" }).click();
  const at = (slot: string) =>
    document.querySelector(`[data-slot=${slot}]`)!.getBoundingClientRect();
  const room = () => {
    const line = at("composer-sound");
    return {
      before: line.left - at("composer-mic-cancel").right,
      after: at("composer-mic").left - line.right,
      width: line.width,
    };
  };
  const card = document.querySelector("[data-rest]")!;
  // The ✕ turns in, so its box settles first.
  const even = () => {
    const { before, after } = room();
    expect(before).toBeCloseTo(6, 0);
    expect(after).toBeCloseTo(6, 0);
  };
  await vi.waitFor(even);
  const { width } = room();
  dictation.box.current!.commitInterim("three hundred spots ".repeat(12));
  await vi.waitFor(() => expect(card).not.toHaveAttribute("data-rest"));
  // Reduced motion (this lane's CSS) gives the card's padding a transition of a frame or two.
  await vi.waitFor(() => {
    even();
    expect(room().width).toBeCloseTo(width, 0);
  });
});

test("✕ while speaking takes back only what was said, late words too", async () => {
  const onSubmit = vi.fn();
  const screen = await render(<Speaking onSubmit={onSubmit} />);
  await typeInto("Typed before");
  await screen.getByRole("button", { name: "Speak" }).click();
  dictation.box.current!.commitInterim("said one");
  dictation.box.current!.setInterim("said two");
  await vi.waitFor(() =>
    expect(box().element().textContent).toBe("Typed before said one said two"),
  );
  await screen.getByRole("button", { name: "Discard what you said" }).click();
  // The engine's last words land after the ✕.
  dictation.box.current!.commitInterim("said late");
  dictation.setState("idle");
  await vi.waitFor(() =>
    expect(box().element().textContent).toBe("Typed before"),
  );
  await expect
    .element(screen.getByRole("button", { name: "Speak" }))
    .toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("Send while speaking sends once, with the last words in", async () => {
  const onSubmit = vi.fn();
  const screen = await render(<Speaking onSubmit={onSubmit} />);
  await typeInto("Hello");
  await screen.getByRole("button", { name: "Speak" }).click();
  dictation.box.current!.setInterim("there");
  await screen.getByRole("button", { name: "Send" }).click();
  // A second Enter while the words settle is not a second message.
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).not.toHaveBeenCalled();
  dictation.box.current!.commitInterim("there");
  dictation.setState("idle");
  dictation.box.current!.clearInterim({ finished: true });
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0]![0]).toBe("Hello there");
  await expect.element(box()).toHaveTextContent("");
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("a new text drops a Send that waits for the mic: it was for the text it replaces", async () => {
  const onSubmit = vi.fn();
  const screen = await render(<Speaking onSubmit={onSubmit} />);
  await typeInto("Hello");
  await screen.getByRole("button", { name: "Speak" }).click();
  await screen.getByRole("button", { name: "Send" }).click();
  dictation.box.current!.setValue("Unsent draft of chat B");
  dictation.box.current!.clearInterim({ finished: true });
  dictation.setState("idle");
  await expect
    .element(screen.getByRole("button", { name: "Speak" }))
    .toBeInTheDocument();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(onSubmit).not.toHaveBeenCalled();
  await words("Unsent draft of chat B");
});

test("after ✕, Send waits for a mic that is still stopping, so the host can't add the words thrown away", async () => {
  const onSubmit = vi.fn();
  const screen = await render(<Speaking bare onSubmit={onSubmit} />);
  await screen.getByRole("button", { name: "Speak" }).click();
  dictation.box.current!.commitInterim("said");
  await screen.getByRole("button", { name: "Discard what you said" }).click();
  await typeInto("Typed");
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).not.toHaveBeenCalled();
  dictation.box.current!.commitInterim("said late");
  dictation.box.current!.clearInterim();
  dictation.setState("idle");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0]![0]).toBe("Typed");
});

test.each([
  ["the host says nothing", () => dictation.box.current!.clearInterim()],
  [
    "the host says it failed",
    () => dictation.box.current!.clearInterim({ finished: false }),
  ],
])(
  "Send while speaking keeps the text when the dictation ends and %s: it may be cut off",
  async (_case, end) => {
    const onSubmit = vi.fn();
    const screen = await render(<Speaking bare onSubmit={onSubmit} />);
    await screen.getByRole("button", { name: "Speak" }).click();
    dictation.box.current!.commitInterim("Send this to Bob");
    await screen.getByRole("button", { name: "Send" }).click();
    dictation.setState("idle");
    end();
    // The wait is over: Send is there again, for the person to press.
    await expect.element(send()).not.toHaveAttribute("aria-disabled", "true");
    expect(box().element().textContent).toBe("Send this to Bob");
    expect(onSubmit).not.toHaveBeenCalled();
    await send().click();
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  },
);

test("Enter keeps the caret when speaking began at rest and the person then clicked into the text", async () => {
  const onSubmit = vi.fn();
  const screen = await render(<Speaking onSubmit={onSubmit} />);
  await screen.getByRole("button", { name: "Speak" }).click();
  dictation.box.current!.commitInterim("said");
  await typeInto(" typed{Enter}");
  dictation.setState("idle");
  dictation.box.current!.clearInterim({ finished: true });
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  await vi.waitFor(() =>
    expect(document.activeElement?.className).toContain("ProseMirror"),
  );
});

/** A thread with the composer docked over its end, in the scroller's own defaults. */
function Docked({
  autoScroll = false,
  extra = 0,
  tall = 40,
  className,
}: {
  autoScroll?: boolean;
  extra?: number;
  tall?: number;
  className?: string;
}) {
  return (
    <MessageScrollerProvider autoScroll={autoScroll}>
      <MessageScroller className="h-96 w-80">
        <MessageScrollerViewport>
          <MessageScrollerContent className={className}>
            {Array.from({ length: 30 }, (_, at) => (
              <MessageScrollerItem key={at} messageId={`m${at}`}>
                <a href="#here">Message {at + 1}</a>
              </MessageScrollerItem>
            ))}
            <MessageScrollerItem messageId="last">
              <div style={{ height: 40 + extra }}>Last</div>
            </MessageScrollerItem>
          </MessageScrollerContent>
          <ComposerDock>
            <MessageScrollerButton direction="end" />
            <div style={{ height: tall }} />
            <Composer onSubmit={() => {}}>
              <ComposerInput />
            </Composer>
          </ComposerDock>
        </MessageScrollerViewport>
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
const viewport = () =>
  document.querySelector<HTMLElement>("[data-slot=message-scroller-viewport]")!;
const dock = () =>
  document.querySelector<HTMLElement>("[data-slot=composer-dock]")!;
const belowView = () => {
  const { scrollHeight, clientHeight, scrollTop } = viewport();
  return scrollHeight - clientHeight - scrollTop;
};
/** Layout, the observers and the scroller's own frame have all had their turn. */
const settled = async () => {
  for (let at = 0; at < 4; at += 1)
    await new Promise((resolve) => requestAnimationFrame(resolve));
};

test("a growing dock keeps a reader at the end there, and leaves one alone whose message grew under them", async () => {
  const screen = await render(<Docked />);
  await settled();
  // Opened at the end, in the scroller's own defaults, and held there as the dock grows.
  expect(belowView()).toBeLessThanOrEqual(8);
  await screen.rerender(<Docked tall={120} />);
  await settled();
  expect(belowView()).toBeLessThanOrEqual(8);
  // The last message opens under the reader: no scroll, so what they read stays where it is.
  await screen.rerender(<Docked tall={120} extra={800} />);
  await settled();
  const reading = viewport().scrollTop;
  expect(belowView()).toBeGreaterThan(700);
  await screen.rerender(<Docked tall={180} extra={800} />);
  await settled();
  expect(viewport().scrollTop).toBe(reading);
});

test("the room under the last message survives the content's own padding", async () => {
  await render(<Docked className="px-4 py-3" />);
  const content = dock().previousElementSibling!;
  expect(parseFloat(getComputedStyle(content).paddingBottom)).toBeGreaterThan(
    dock().offsetHeight,
  );
});

test("the dock follows its scroller when it changes: a thread that goes from the page to a panel", async () => {
  const thread = (panel: boolean, tall: number) => (
    <div style={{ height: 300, overflowY: panel ? "hidden" : "auto" }}>
      <div
        data-testid="panel"
        style={panel ? { height: 300, overflowY: "auto" } : {}}
      >
        <div style={{ height: 900, paddingBottom: "var(--composer-dock)" }}>
          <a href="#line" style={{ display: "block", marginTop: 760 }}>
            A line
          </a>
        </div>
        <ComposerDock>
          <div style={{ height: tall }} />
        </ComposerDock>
      </div>
    </div>
  );
  const screen = await render(thread(false, 40));
  await screen.rerender(thread(true, 40));
  await settled();
  const panel = screen.getByTestId("panel").element() as HTMLElement;
  const left = () => panel.scrollHeight - panel.clientHeight - panel.scrollTop;
  panel.scrollTop = panel.scrollHeight;
  await settled();
  expect(left()).toBeLessThanOrEqual(1);
  await screen.rerender(thread(true, 160));
  await settled();
  expect(left()).toBeLessThanOrEqual(1);
});

test("focus in the thread never lands behind the dock, and focus in the composer never scrolls the thread", async () => {
  await render(<Docked />);
  await settled();
  viewport().scrollTop = 400;
  await settled();
  const covered = [...viewport().querySelectorAll("a")].find(
    (link) =>
      link.getBoundingClientRect().top > dock().getBoundingClientRect().top + 4,
  )!;
  covered.focus();
  await settled();
  expect(covered.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    dock().getBoundingClientRect().top,
  );
  const reading = viewport().scrollTop;
  await typeInto("Hello");
  await settled();
  expect(viewport().scrollTop).toBe(reading);
});

for (const keys of ["a b", "{ArrowUp}"])
  test(`"${keys}" in the docked composer is not scrolling: the thread still follows its end`, async () => {
    // The scroller follows again whenever it measures itself at the end, so let the mount, then the
    // card's opening, finish first: only the keys may tell it anything.
    const quiet = () => new Promise((resolve) => setTimeout(resolve, 300));
    const screen = await render(<Docked autoScroll />);
    await quiet();
    await box().click();
    await quiet();
    await userEvent.keyboard(keys);
    await quiet();
    expect(belowView()).toBeLessThanOrEqual(8);
    await screen.rerender(<Docked autoScroll extra={400} />);
    await quiet();
    expect(belowView()).toBeLessThanOrEqual(8);
  });

test("a screen reader hears that the mic listens: the live region is never hidden", async () => {
  const screen = await render(<Speaking onSubmit={() => {}} />);
  await screen.getByRole("button", { name: "Speak" }).click();
  await vi.waitFor(() => {
    const live = [...document.querySelectorAll("[role=status]")].find(
      (each) => each.textContent === "Listening",
    );
    expect(live).toBeDefined();
    expect(getComputedStyle(live!).display).not.toBe("none");
  });
});

test("the model shows only in the open card, after +, and never pushes Send out of a narrow one", async () => {
  onTestFinished(() => page.viewport(414, 896));
  await page.viewport(320, 640);
  await render(
    <Composer onSubmit={() => {}}>
      <ComposerInput />
      <ComposerActions>
        <ComposerActionsStart>
          <ComposerAddButton />
          <ModelEffortMenu
            models={[
              {
                id: "a",
                name: "A model with a long name",
                provider: "openai",
              },
            ]}
            modelId="a"
            onModel={() => {}}
            efforts={["high"]}
            effort="high"
            onEffort={() => {}}
          />
        </ComposerActionsStart>
        <ComposerActionsEnd>
          <ComposerMic state="idle" onToggle={() => {}} />
          <ComposerSubmit />
        </ComposerActionsEnd>
      </ComposerActions>
    </Composer>,
  );
  const model = page.getByRole("button", { name: /^Model:/ });
  expect(model.query()).toBeNull();
  await box().click();
  await expect.element(model).toBeVisible();
  const at = (name: string | RegExp) =>
    page.getByRole("button", { name }).element().getBoundingClientRect();
  await vi.waitFor(() => {
    const card = document
      .querySelector("[data-slot=composer-box]")!
      .getBoundingClientRect();
    expect(at("Send").right).toBeLessThan(card.right);
    expect(at(/^Model:/).left).toBeGreaterThanOrEqual(at("Add").right);
    expect(at(/^Model:/).right).toBeLessThan(at("Speak").left);
  });
});

const MODEL_MENU = {
  models: [
    { id: "a", name: "Model A", provider: "openai" },
    { id: "b", name: "Model B", provider: "openai" },
  ],
  modelId: "a",
  onModel: () => {},
} as const;

/** An empty box that may rest, its model menu opened with the keyboard's focus in it. */
async function openModelMenu() {
  await render(
    <Composer onSubmit={() => {}}>
      <ComposerInput />
      <ComposerActions>
        <ComposerActionsStart>
          <ComposerAddButton />
          <ModelEffortMenu {...MODEL_MENU} />
        </ComposerActionsStart>
        <ComposerActionsEnd>
          <ComposerSubmit />
        </ComposerActionsEnd>
      </ComposerActions>
    </Composer>,
  );
  await userEvent.click(box());
  const model = page.getByRole("button", { name: /^Model:/ });
  await userEvent.click(model);
  await expect.element(page.getByRole("menu")).toBeVisible();
  await vi.waitFor(() =>
    expect(document.activeElement?.closest("[role=menu]")).not.toBeNull(),
  );
  return model;
}

test.each([
  [
    "a pick",
    () => userEvent.click(page.getByRole("menuitemradio", { name: "Model B" })),
  ],
  ["Enter", () => userEvent.keyboard("{ArrowDown}{Enter}")],
  ["Escape", () => userEvent.keyboard("{Escape}")],
])(
  "the model menu closed by %s leaves the empty box open with focus on its button",
  async (_, close) => {
    const model = await openModelMenu();
    const card = document.querySelector("[data-slot=composer-box]")!;
    let folded = false;
    const watch = new MutationObserver(
      () => (folded ||= card.hasAttribute("data-rest")),
    );
    watch.observe(card, { attributeFilter: ["data-rest"] });
    onTestFinished(() => watch.disconnect());
    await close();
    await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(model.element()),
    );
    expect(folded).toBe(false);
    // Focus gone from the card, it goes back to one line.
    (document.activeElement as HTMLElement).blur();
    await vi.waitFor(() => expect(card.hasAttribute("data-rest")).toBe(true));
  },
);

test("a menu that closes without giving focus back lets the empty box rest", async () => {
  function Host() {
    const [open, setOpen] = React.useState(false);
    return (
      <Composer onSubmit={() => {}}>
        <ComposerInput />
        <ComposerActions>
          <ComposerActionsStart>
            <DropdownMenu open={open} onOpenChange={setOpen}>
              <DropdownMenuTrigger>Tone</DropdownMenuTrigger>
              <DropdownMenuContent finalFocus={false}>
                <DropdownMenuItem>Plain</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ComposerActionsStart>
        </ComposerActions>
      </Composer>
    );
  }
  await render(<Host />);
  await userEvent.click(box());
  await userEvent.click(page.getByRole("button", { name: "Tone" }));
  await userEvent.click(page.getByRole("menuitem", { name: "Plain" }));
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
  await vi.waitFor(() =>
    expect(
      document
        .querySelector("[data-slot=composer-box]")!
        .hasAttribute("data-rest"),
    ).toBe(true),
  );
});

test("the + menu's mention list takes what is typed in its search field, however it opens", async () => {
  const search = vi.fn(async () => [
    { kind: "task", id: "t1", label: "Lobby boards" },
    { kind: "task", id: "t2", label: "Quote check" },
  ]);
  await mount({
    addMenu: <ComposerMentionItem />,
    mentions: {
      kinds: [{ id: "task", noun: "Task", plural: "Tasks", order: 0 }],
      search,
    },
  });
  const field = page.getByRole("searchbox", { name: "Search" });
  const row = page.getByRole("menuitem", { name: "Mention a page or task" });
  const shut = async () => {
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() =>
      expect(document.querySelector("[role=menu]")).toBeNull(),
    );
  };
  // Twice each way: the second time the answer is known and its rows are there at once.
  for (const open of [
    () => userEvent.click(row),
    () => userEvent.keyboard("{ArrowRight}"),
    () => userEvent.click(row),
    () => userEvent.keyboard("{ArrowRight}"),
  ]) {
    await page.getByRole("button", { name: "Add" }).click();
    await expect.element(row).toBeVisible();
    await userEvent.keyboard("{ArrowDown}");
    await vi.waitFor(() => expect(document.activeElement).toBe(row.element()));
    await open();
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(field.element()),
    );
    await expect
      .element(page.getByRole("menuitem", { name: "Quote check" }))
      .toBeVisible();
    await userEvent.keyboard("quo");
    await expect.element(field).toHaveValue("quo");
    await userEvent.keyboard("{ArrowDown}");
    const rows = () =>
      document.querySelectorAll("[data-slot=composer-mention-list] [role]");
    await vi.waitFor(() => expect(document.activeElement).toBe(rows()[0]));
    await userEvent.keyboard("{ArrowUp}");
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(field.element()),
    );
    // A row under the pointer has the focus; what is typed is still the search.
    await userEvent.hover(rows()[0]!);
    await userEvent.keyboard("t");
    await expect.element(field).toHaveValue("quot");
    await shut();
  }
});

test("Mention in the + menu goes after a restored draft nobody has focused", async () => {
  const onValueChange = vi.fn();
  await mount({
    defaultValue: "Compare with",
    onValueChange,
    addMenu: <ComposerMentionItem />,
    mentions: {
      kinds: [{ id: "task", noun: "Task", plural: "Tasks", order: 0 }],
      search: async () => [{ kind: "task", id: "t1", label: "Lobby boards" }],
    },
  });
  await vi.waitFor(() =>
    expect(document.querySelector(".ProseMirror")).not.toBeNull(),
  );
  await page.getByRole("button", { name: "Add" }).click();
  await page.getByRole("menuitem", { name: "Mention a page or task" }).click();
  await page.getByRole("menuitem", { name: /Lobby boards/ }).click();
  await vi.waitFor(() =>
    expect(onValueChange.mock.lastCall?.[0]).toMatch(
      /^Compare with \[.*mention:\/\/task\/t1/,
    ),
  );
});

test("a message taken back goes ahead of what is half typed, and nothing is lost", async () => {
  const handleRef = React.createRef<ComposerHandle>();
  const onValueChange = vi.fn();
  await mount({ handleRef, onValueChange });
  await typeInto("and the ramp");
  handleRef.current!.prepend("Check the lift");
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith(
      "Check the lift\n\nand the ramp",
    ),
  );
  handleRef.current!.setValue("");
  handleRef.current!.prepend("Check the lift");
  expect(onValueChange).toHaveBeenLastCalledWith("Check the lift");
});

test("Backspace in a box of spaces or blank lines leaves the files alone", async () => {
  const remove = vi.fn();
  await mount({
    attachments: [{ id: "a", name: "a.pdf", mediaType: "application/pdf" }],
    onRemoveAttachment: remove,
  });
  await typeInto("  {Backspace}{Backspace}");
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}{Backspace}");
  expect(remove).not.toHaveBeenCalled();
  await userEvent.keyboard("{Backspace}");
  expect(remove).toHaveBeenCalledOnce();
});

test("a send that fails leaves the focus in a field the person has moved to", async () => {
  let fail!: () => void;
  const onSubmit = () =>
    new Promise<void>((_, reject) => (fail = () => reject(new Error("no"))));
  await render(
    <>
      <Full onSubmit={onSubmit} />
      <input aria-label="Title" />
    </>,
  );
  await typeInto("Hello{Enter}");
  const title = page.getByRole("textbox", { name: "Title" });
  await userEvent.click(title);
  fail();
  await expect.element(box()).toHaveTextContent("Hello");
  expect(document.activeElement).toBe(title.element());
});

test("disabled turns the model menu off with the rest of the card", async () => {
  await render(
    <Composer disabled holdOpen>
      <ComposerInput />
      <ComposerActions>
        <ComposerActionsStart>
          <ModelEffortMenu {...MODEL_MENU} shortcuts />
        </ComposerActionsStart>
      </ComposerActions>
    </Composer>,
  );
  await expect
    .element(page.getByRole("button", { name: /^Model:/ }))
    .toBeDisabled();
  await userEvent.keyboard("{Meta>}{Shift>}i{/Shift}{/Meta}");
  await userEvent.keyboard("{Control>}{Shift>}i{/Shift}{/Control}");
  expect(document.querySelector("[role=menu]")).toBeNull();
});

test("More models never covers the composer on a phone", async () => {
  onTestFinished(() => page.viewport(414, 896));
  await page.viewport(390, 844);
  await render(
    <div style={{ paddingTop: 560 }}>
      <Composer holdOpen>
        <ComposerInput />
        <ComposerActions>
          <ComposerActionsStart>
            <ModelEffortMenu
              {...MODEL_MENU}
              moreModels={[
                { id: "c", name: "Model C", provider: "google" },
                { id: "d", name: "Model D", provider: "google" },
              ]}
              efforts={["low", "high"]}
              effort="low"
            />
          </ComposerActionsStart>
        </ComposerActions>
      </Composer>
    </div>,
  );
  await userEvent.click(page.getByRole("button", { name: /^Model:/ }));
  await userEvent.click(page.getByRole("menuitem", { name: "More models" }));
  const list = page.getByRole("menu", { name: "More models" });
  await expect.element(list).toBeVisible();
  const card = document.querySelector("[data-slot=composer-box]")!;
  await vi.waitFor(() =>
    expect(list.element().getBoundingClientRect().bottom).toBeLessThan(
      card.getBoundingClientRect().top,
    ),
  );
});

for (const size of ["default", "sm"] as const)
  test(`at rest the words stand in the middle of the box, and start where they do once it is open (${size})`, async () => {
    const slot = (name: string) =>
      document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
    /** Where the line of words is, from the box's edges. */
    const line = () => {
      const card = slot("composer-box").getBoundingClientRect();
      const text = slot("text-edit");
      const { left, top, bottom } = text.getBoundingClientRect();
      const style = getComputedStyle(text);
      return {
        start: left + parseFloat(style.paddingInlineStart) - card.left,
        over: top + parseFloat(style.paddingTop) - card.top,
        under: card.bottom - bottom + parseFloat(style.paddingBottom),
      };
    };
    const view = await render(<Full rest size={size} placeholder="Reply…" />);
    await vi.waitFor(() => {
      expect(document.querySelector("[data-rest]")).not.toBeNull();
      expect(slot("text-edit")).not.toBeNull();
    });
    const resting = line();
    expect(resting.over).toBeCloseTo(resting.under, 0);
    await view.rerender(<Full size={size} placeholder="Reply…" />);
    await vi.waitFor(() =>
      expect(getComputedStyle(slot("composer-parts")).paddingTop).toBe("0px"),
    );
    // The words glide to their open place: where they come to stand counts.
    await Promise.all(
      slot("composer-input")
        .getAnimations()
        .map((glide) => glide.finished),
    );
    expect(line().start).toBeCloseTo(resting.start, 0);
  });

test("words with nothing before them at rest stay put as the box opens, and a narrow one keeps the model's name", async () => {
  const row = (open: boolean, width = 230) => (
    <div style={{ width }}>
      <Composer holdOpen={open}>
        <ComposerInput placeholder="Ask anything" />
        <ComposerActions>
          <ComposerActionsStart>
            <ComposerAddButton rest="hide" />
            <ModelEffortMenu
              models={[
                {
                  id: "s",
                  name: "Sonnet 5.5",
                  line: "Quick",
                  provider: "anthropic",
                },
              ]}
              modelId="s"
              onModel={() => {}}
              efforts={["low", "medium"]}
              effort="medium"
              onEffort={() => {}}
            />
          </ComposerActionsStart>
          <ComposerActionsEnd>
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
      </Composer>
    </div>
  );
  const slot = (name: string) =>
    document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
  const start = () => {
    const text = slot("text-edit");
    return (
      text.getBoundingClientRect().left +
      parseFloat(getComputedStyle(text).paddingInlineStart) -
      slot("composer").getBoundingClientRect().left
    );
  };
  const view = await render(row(false));
  await vi.waitFor(() => {
    expect(document.querySelector("[data-rest]")).not.toBeNull();
    expect(slot("text-edit")).not.toBeNull();
  });
  const resting = start();
  await view.rerender(row(true));
  await vi.waitFor(() =>
    expect(slot("model-effort-menu-model").offsetWidth).toBeGreaterThan(0),
  );
  // Measured once the box has finished opening: the line's own inset is gone.
  await vi.waitFor(() =>
    expect(getComputedStyle(slot("composer-parts")).paddingTop).toBe("0px"),
  );
  expect(start()).toBeCloseTo(resting, 0);
  // No room for both here: the name stays whole, and nothing of the effort is left.
  const name = slot("model-effort-menu-model");
  expect(name.scrollWidth).toBe(name.offsetWidth);
  const effort = slot("model-effort-menu-effort");
  const shown = () => {
    const line = effort.parentElement!.getBoundingClientRect();
    const own = effort.getBoundingClientRect();
    return own.width >= 1 && own.top < line.bottom;
  };
  expect(shown()).toBe(false);
  // In a wider box it comes back whole, never cut.
  for (let width = 235; width <= 340; width += 5) {
    await view.rerender(row(true, width));
    if (shown()) expect(effort.scrollWidth).toBe(effort.offsetWidth);
  }
  await vi.waitFor(() => expect(shown()).toBe(true));
});
