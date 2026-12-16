import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { Reactions, toggleReaction, type ReactionData } from "./reactions";

const NEHA = { id: "neha", name: "Neha Kapoor" };
const ARJUN = { id: "arjun", name: "Arjun Mehta" };
const ME = { id: "me", name: "Asha Rao" };

const SAMPLE: ReactionData[] = [
  { emoji: "👍", count: 5, reacted: false, users: [NEHA, ARJUN] },
  { emoji: "🎉", count: 1, reacted: true, users: [ME] },
];

test("clicking a pill toggles that emoji", async () => {
  const onToggle = vi.fn();
  await render(<Reactions reactions={SAMPLE} onToggle={onToggle} />);
  (
    document.querySelector('[data-slot="reaction-pill"]') as HTMLElement
  ).click();
  expect(onToggle).toHaveBeenCalledWith("👍");
});

test("a pending toggle keeps the pill busy and ignores repeat clicks", async () => {
  let resolve!: () => void;
  const onToggle = vi.fn(() => new Promise<void>((r) => (resolve = r)));
  await render(<Reactions reactions={SAMPLE} onToggle={onToggle} />);
  const pill = document.querySelector(
    '[data-slot="reaction-pill"]',
  ) as HTMLElement;
  pill.click();
  await expect.poll(() => pill.getAttribute("aria-busy")).toBe("true");
  pill.click();
  expect(onToggle).toHaveBeenCalledOnce();
  resolve();
  await expect.poll(() => pill.getAttribute("aria-busy")).toBeNull();
});

test("picking an emoji the viewer already reacted with does nothing", async () => {
  const onToggle = vi.fn();
  const screen = await render(
    <Reactions reactions={SAMPLE} onToggle={onToggle} />,
  );
  await screen.getByRole("button", { name: "Add reaction" }).click();
  await screen
    .getByRole("group", { name: "Quick reactions" })
    .getByRole("button", { name: "party popper" })
    .click();
  expect(onToggle).not.toHaveBeenCalled();
});

test("toggleReaction adds, removes and drops an emoji at zero", () => {
  const added = toggleReaction(SAMPLE, "👍", ME);
  expect(added[0]).toMatchObject({ count: 6, reacted: true });
  const removed = toggleReaction(SAMPLE, "🎉", ME);
  expect(removed.map((r) => r.emoji)).toEqual(["👍"]);
  const fresh = toggleReaction([], "🙏", ME);
  expect(fresh).toEqual([
    { emoji: "🙏", count: 1, reacted: true, users: [ME] },
  ]);
});
