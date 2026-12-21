import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { PlaceCard } from "./place-card";

test("Join answers at once, runs once per press, and a failure puts Join back", async () => {
  let fail: (error: Error) => void = () => {};
  const onJoin = vi.fn(
    () =>
      new Promise<void>((_, reject) => {
        fail = reject;
      }),
  );
  const screen = await render(
    <PlaceCard place={{ name: "Purchase" }} onJoin={onJoin} />,
  );
  const button = screen.getByRole("button", { name: "Join Purchase" });
  await button.click();
  // The same button, so focus stays where it was.
  await expect
    .element(screen.getByRole("button", { name: "Joined Purchase" }))
    .toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{Enter}");
  expect(onJoin).toHaveBeenCalledTimes(1);
  fail(new Error("no"));
  await expect
    .element(screen.getByRole("button", { name: "Join Purchase" }))
    .toBeInTheDocument();
});

test("the name is the card's one link, and private says so", async () => {
  const screen = await render(
    <PlaceCard
      place={{ name: "Leadership", href: "/spaces/lead", access: "private" }}
      time="2h ago"
    />,
  );
  await expect
    .element(screen.getByRole("link", { name: "Leadership" }))
    .toHaveAttribute("href", "/spaces/lead");
  expect(screen.container.querySelectorAll("a")).toHaveLength(1);
  await expect
    .element(screen.getByRole("img", { name: "Private" }))
    .toBeInTheDocument();
});
