import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeEach, expect, onTestFinished, test, vi } from "vitest";
import { DeckPresenter, DeckSlideFace, type DeckSlide } from "./deck-preview";

// Present asks for a real full screen, which belongs to the browser's window: left on, the next test
// file can't size its page. Here it only has to be asked for.
beforeEach(() => {
  const ask = vi
    .spyOn(Element.prototype, "requestFullscreen")
    .mockResolvedValue();
  onTestFinished(() => ask.mockRestore());
});

const SLIDES: DeckSlide[] = [
  { title: "Cover", lines: ["Subtitle"] },
  { title: "Two", lines: ["a"] },
  { title: "Three", lines: ["b"] },
  { title: "Four", lines: ["c"] },
];

function Harness() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Present
      </button>
      <DeckPresenter
        slides={SLIDES}
        name="deck.pptx"
        open={open}
        onOpenChange={setOpen}
        startAt={1}
      />
    </>
  );
}

const shown = () =>
  document.querySelector('[data-slot="deck-presenter-count"]')?.textContent;

test("Present: the keys move through the deck, Esc ends it and focus returns", async () => {
  const screen = await render(<Harness />);
  const opener = screen.getByRole("button", { name: "Present" });
  await opener.click();
  await expect
    .element(page.getByRole("dialog", { name: "Presenting deck.pptx" }))
    .toBeVisible();
  // It starts where it was asked to.
  await expect.poll(shown).toBe("2 / 4");

  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(shown).toBe("3 / 4");
  await userEvent.keyboard(" ");
  await expect.poll(shown).toBe("4 / 4");
  // The last slide holds.
  await userEvent.keyboard("{PageDown}");
  await expect.poll(shown).toBe("4 / 4");
  await userEvent.keyboard("{ArrowLeft}");
  await expect.poll(shown).toBe("3 / 4");
  await userEvent.keyboard("{Home}");
  await expect.poll(shown).toBe("1 / 4");
  await userEvent.keyboard("{PageUp}");
  await expect.poll(shown).toBe("1 / 4");
  await userEvent.keyboard("{End}");
  await expect.poll(shown).toBe("4 / 4");
  await userEvent.keyboard("{Backspace}");
  await expect.poll(shown).toBe("3 / 4");

  await userEvent.keyboard("{Escape}");
  await expect
    .poll(() => document.querySelector('[data-slot="deck-presenter"]'))
    .toBeNull();
  expect(document.activeElement).toBe(opener.element());
});

test("Present asks for the full screen, and ends another part's when it is refused", async () => {
  const ask = vi
    .spyOn(Element.prototype, "requestFullscreen")
    .mockRejectedValue(new TypeError("refused"));
  const exit = vi.spyOn(document, "exitFullscreen").mockResolvedValue();
  const holder = vi
    .spyOn(document, "fullscreenElement", "get")
    .mockReturnValue(document.body);
  try {
    const screen = await render(<Harness />);
    await screen.getByRole("button", { name: "Present" }).click();
    await expect.poll(() => ask.mock.contexts.length).toBe(1);
    expect((ask.mock.contexts[0] as HTMLElement).dataset.slot).toBe(
      "deck-presenter",
    );
    // What held it would cover the presenter.
    await expect.poll(() => exit.mock.calls.length).toBe(1);
  } finally {
    holder.mockRestore();
    exit.mockRestore();
    ask.mockRestore();
  }
});

test("a slide picture's alternative text shows a restricted mention only as its kind", async () => {
  const screen = await render(
    <DeckSlideFace
      slide={{
        title: "Plan",
        image: {
          src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
          alt: "Chart for [@Secret plan](mention://task/restricted:t8)",
        },
      }}
    />,
  );
  const html = screen.container.innerHTML;
  expect(html).not.toContain("Secret plan");
  expect(html).not.toContain("t8");
  expect(screen.container.querySelector("img")?.alt).toContain("Restricted");
});
