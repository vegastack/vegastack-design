import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { CheckInMic } from "./check-in-mic";

test("at rest: the mic, Tap to speak and the keyboard switch", async () => {
  const onToggle = vi.fn();
  const onKeyboard = vi.fn();
  const screen = await render(
    <CheckInMic state="idle" onToggle={onToggle} onKeyboard={onKeyboard} />,
  );
  await expect.element(screen.getByText("Tap to speak")).toBeVisible();
  await screen.getByRole("button", { name: "Speak" }).click();
  expect(onToggle).toHaveBeenCalledOnce();
  await screen.getByRole("button", { name: "Type instead" }).click();
  expect(onKeyboard).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container);
});

test("listening: the words above, the time under, no keyboard switch", async () => {
  const screen = await render(
    <CheckInMic
      state="listening"
      level={0.5}
      elapsedMs={7400}
      settled="Met Rao at the site,"
      interim="he wants samp"
      onToggle={() => {}}
      onKeyboard={() => {}}
    />,
  );
  const words = screen.container.querySelector(
    '[data-slot="check-in-mic-words"]',
  )!;
  expect(words.textContent).toBe("Met Rao at the site, he wants samp");
  // Announced once each: the settled words, never the unsettled ones.
  await vi.waitFor(() =>
    expect(screen.getByRole("status").element().textContent).toBe(
      "Met Rao at the site,",
    ),
  );
  expect(
    screen.container.querySelector('[data-slot="check-in-mic-interim"]')!
      .className,
  ).toContain("italic");
  await expect
    .element(screen.getByText("0:07 · Tap to stop and send"))
    .toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Stop and send" }))
    .toHaveAttribute("data-state", "listening");
  expect(
    screen.container.querySelector('[data-slot="check-in-mic-keyboard"]'),
  ).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("listening before a word says Listening; stopping is busy; off at rest is disabled", async () => {
  const screen = await render(
    <CheckInMic state="listening" onToggle={() => {}} onKeyboard={() => {}} />,
  );
  await expect
    .element(
      screen.container.querySelector<HTMLElement>(
        '[data-slot="check-in-mic-words"]',
      )!,
    )
    .toHaveTextContent("Listening");
  await vi.waitFor(() =>
    expect(screen.getByRole("status").element().textContent).toBe("Listening"),
  );
  await screen.rerender(
    <CheckInMic state="stopping" onToggle={() => {}} onKeyboard={() => {}} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Stop and send" }))
    .toHaveAttribute("aria-busy", "true");
  await screen.rerender(
    <CheckInMic
      state="idle"
      disabled
      onToggle={() => {}}
      onKeyboard={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Speak" }))
    .toHaveAttribute("data-disabled");
  await expectNoA11yViolations(screen.container);
});
