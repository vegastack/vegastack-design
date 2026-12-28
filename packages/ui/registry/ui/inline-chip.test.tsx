import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import {
  InlineChip,
  InlineChipProvider,
  inlineChipHeadingText,
  markdownAsShown,
  mentionDisplay,
  useShownText,
} from "./inline-chip";
import { mentionToken, setMentionKindNouns } from "../lib/text-edit-grammar";

test("a linked chip is an anchor; onOpen takes a plain click and Enter, not a ⌘-click", async () => {
  const onOpen = vi.fn(() => undefined);
  const screen = await render(
    <InlineChip
      kind="page"
      targetId="p1"
      label="Q3 plan"
      href="#p1"
      onOpen={onOpen}
    />,
  );
  const link = screen.getByRole("link", { name: "Q3 plan" });
  await expect.element(link).toHaveAttribute("href", "#p1");
  await link.click();
  expect(onOpen).toHaveBeenCalledWith(
    { kind: "page", id: "p1", label: "Q3 plan", href: "#p1" },
    expect.anything(),
  );
  await link.click({ modifiers: ["ControlOrMeta"] });
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test("a linked chip passes its keys to the caller's onKeyDown", async () => {
  const onKeyDown = vi.fn();
  const screen = await render(
    <InlineChip kind="page" label="Q3 plan" href="#p1" onKeyDown={onKeyDown} />,
  );
  const link = screen.getByRole("link", { name: "Q3 plan" });
  (link.element() as HTMLElement).focus();
  await userEvent.keyboard("x");
  expect(onKeyDown).toHaveBeenCalledTimes(1);
});

test("an unlinked chip with onOpen is a keyboard button", async () => {
  const onOpen = vi.fn(() => undefined);
  const screen = await render(
    <InlineChip kind="file" label="spec.pdf" onOpen={onOpen} />,
  );
  const button = screen.getByRole("button", { name: "spec.pdf" });
  (button.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test("a restricted or deleted chip never links or names its target, by prop or by the provider's state", async () => {
  const screen = await render(
    <InlineChipProvider
      value={{
        href: (kind, id) => `/${kind}s/${id}`,
        onOpen: () => undefined,
        state: (_kind, id) =>
          id === "p2" || id === "p5"
            ? { restricted: true, label: "Board plan" }
            : id === "p3"
              ? { deleted: true }
              : null,
      }}
    >
      <InlineChip
        kind="page"
        targetId="restricted:p9"
        label="Private"
        href="#p9"
      />
      <InlineChip kind="page" targetId="p2" label="Board plan" />
      <InlineChip kind="page" targetId="p3" label="Old plan" href="#p3" />
      <InlineChip kind="page" targetId="p4" label="Q3" deleted href="#p4" />
      {/* An explicit `restricted={false}` lifts neither the id's prefix nor the provider's answer,
          and a blocked chip drops every attribute the caller put on it that could name it. */}
      <InlineChip
        kind="page"
        targetId="restricted:p7"
        label="Private"
        restricted={false}
        href="#p7"
        title="Private"
        aria-label="Private"
        data-anchor-text="@Private"
      />
      <InlineChip
        kind="page"
        targetId="p5"
        label="Board plan"
        restricted={false}
        href="#p5"
        status="Board review"
        id="board-plan-chip"
        title="Board plan"
        data-anchor-text="@Board plan"
      />
    </InlineChipProvider>,
  );
  const chips = screen.container.querySelectorAll("[data-slot=inline-chip]");
  expect(chips).toHaveLength(6);
  expect(screen.container.querySelector("a, [role=button]")).toBeNull();
  // Not in the text, and not in any attribute, tooltip or accessible name either.
  expect(screen.container.innerHTML).not.toMatch(/Private|Board|board|Old|Q3/);
  expect(chips[1]).toHaveAttribute("data-restricted", "");
  expect(chips[2]).toHaveAttribute("data-deleted", "");
  expect(chips[4]).toHaveAttribute("data-restricted", "");
  expect(chips[5]).toHaveAttribute("data-restricted", "");
});

test("a key typed anywhere closes a chip's card, so it never covers what is being typed", async () => {
  const screen = await render(
    <p>
      <InlineChip
        kind="user"
        label="Asha Rao"
        person={{ name: "Asha Rao", email: "asha@acme.com" }}
        data-testid="chip"
      />
      <input aria-label="Reply" />
    </p>,
  );
  await userEvent.hover(screen.getByTestId("chip"));
  const card = () => document.querySelector('[data-slot="hover-card-content"]');
  await vi.waitFor(() => expect(card()).not.toBeNull());
  // Typing into a box the card would cover closes it.
  screen.getByRole("textbox", { name: "Reply" }).element().focus();
  await userEvent.keyboard("h");
  await vi.waitFor(() => expect(card()).toBeNull());
});

test("mentionDisplay: a target the provider restricts gives its kind's words and nothing else — no label, href, status or id", () => {
  const resolver = {
    href: (kind: string, id: string) => `/${kind}s/${id}`,
    state: (_kind: string, id: string) =>
      id === "t9"
        ? { restricted: true, label: "Board plan", status: "Canceled" }
        : { label: "Open plan", status: "To do" },
    kinds: { task: { noun: "Task" } },
  };
  const hidden = mentionDisplay(
    mentionToken("task", "t9", "Board plan"),
    resolver,
  );
  expect(hidden).toEqual({ label: "Restricted task", restricted: true });
  // A prefixed id is restricted without asking the provider.
  expect(
    mentionDisplay(mentionToken("task", "restricted:t8", "Secret"), null),
  ).toEqual({ label: "Restricted item", restricted: true });
  expect(mentionDisplay(mentionToken("task", "t1", "Old"), resolver)).toEqual({
    label: "Open plan",
    restricted: false,
    id: "t1",
    href: "/tasks/t1",
    status: "To do",
  });
});

test("markdownAsShown: a deleted or former mention leaves a copy or export with no real id, like a restricted one", () => {
  const resolver = {
    state: (_kind: string, id: string) =>
      id === "t9"
        ? { deleted: true }
        : id === "u4"
          ? { former: true, label: "Ravi Joshi" }
          : null,
    kinds: { task: { noun: "Task" } },
  };
  const out = markdownAsShown(
    "Ask [@Board plan](mention://task/t9) and [@Ravi](mention://user/u4) about [@Open](mention://task/t1)",
    resolver,
  );
  expect(out).not.toMatch(/\bt9\b|\bu4\b|Board plan/);
  expect(out).toContain("[@Deleted task](mention://task/restricted:)");
  // A former member keeps the name the reader already sees; only the id goes.
  expect(out).toContain("[@Ravi Joshi](mention://user/restricted:)");
  // An open mention is unchanged.
  expect(out).toContain("[@Open](mention://task/t1)");
});

test("useShownText: the provider's noun names a restricted mention, over the host's", async () => {
  setMentionKindNouns({ task: "Task" });
  try {
    function Shown() {
      return (
        <span>{useShownText()("See [@Secret](mention://task/t9) now")}</span>
      );
    }
    const screen = await render(
      <InlineChipProvider
        value={{
          state: () => ({ restricted: true }),
          kinds: { task: { noun: "Job" } },
        }}
      >
        <Shown />
      </InlineChipProvider>,
    );
    await expect
      .element(screen.getByText("See Restricted job now"))
      .toBeVisible();
  } finally {
    setMentionKindNouns({});
  }
});

test("inlineChipHeadingText: a deleted record reads its state words, never its name", () => {
  const resolver = {
    state: (_kind: string, id: string) =>
      id === "t9" ? { deleted: true } : null,
    kinds: { task: { noun: "Task" } },
  };
  const text = inlineChipHeadingText(
    ["Plan ", mentionToken("task", "t9", "Board plan")],
    resolver,
  );
  expect(text).toBe("Plan @Deleted task");
  expect(text).not.toContain("Board plan");
});

test("inlineChipHeadingText: a renamed record reads its current name, not the stored one", () => {
  const resolver = {
    state: (_kind: string, id: string) =>
      id === "t2" ? { label: "Launch plan" } : null,
  };
  expect(
    inlineChipHeadingText(
      ["Plan ", mentionToken("task", "t2", "Old plan")],
      resolver,
    ),
  ).toBe("Plan @Launch plan");
});

test("cell: a chip's words stand on the line of the cells beside it, and its row grows by nothing", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const base = (text: string) => (
    <span>
      {text}
      <i data-base={text} className="inline-block size-0" />
    </span>
  );
  await render(
    <div data-testid="row" className="flex items-center gap-4 py-1.5 text-sm">
      {base("plain")}
      <span className="flex items-center">
        <InlineChip
          cell
          kind="record"
          label={base("chip") as unknown as string}
        />
      </span>
    </div>,
  );
  const line = (name: string) =>
    document.querySelector(`[data-base="${name}"]`)!.getBoundingClientRect()
      .bottom;
  expect(line("chip")).toBeCloseTo(line("plain"), 1);
  const row = document.querySelector<HTMLElement>("[data-testid=row]")!;
  expect(row.offsetHeight).toBeLessThanOrEqual(35);
});
