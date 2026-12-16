import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { DocumentLayoutFindBar } from "./document-layout";

test("the find bar steps with Enter and Shift+Enter, closes with Escape, and paints only valid highlight names", async () => {
  const onNext = vi.fn();
  const onPrevious = vi.fn();
  const onClose = vi.fn();
  const screen = await render(
    <DocumentLayoutFindBar
      value="seat"
      onValueChange={() => {}}
      status="1 of 3"
      hasMatches
      onNext={onNext}
      onPrevious={onPrevious}
      onClose={onClose}
      highlights={{ all: "doc-find", current: "doc-find-now" }}
    />,
  );
  const field = screen.getByRole("searchbox", { name: "Find in page" });
  await userEvent.click(field);
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  await userEvent.keyboard("{Escape}");
  expect(onNext).toHaveBeenCalledTimes(1);
  expect(onPrevious).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(document.head.innerHTML + document.body.innerHTML).toContain(
    "::highlight(doc-find-now)",
  );
  await screen.rerender(
    <DocumentLayoutFindBar
      value=""
      onValueChange={() => {}}
      hasMatches={false}
      onNext={onNext}
      onPrevious={onPrevious}
      onClose={onClose}
      highlights={{ all: "x}body{color:red", current: "y" }}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Next match" }))
    .toBeDisabled();
  expect(document.documentElement.innerHTML).not.toContain("x}body");
  // No matches: Enter steps nowhere, and the (empty) status region is already mounted.
  await userEvent.click(
    screen.getByRole("searchbox", { name: "Find in page" }),
  );
  await userEvent.keyboard("{Enter}");
  expect(onNext).toHaveBeenCalledTimes(1);
  expect(
    screen.container.querySelector("[data-slot=document-layout-find-status]"),
  ).not.toBeNull();
});
