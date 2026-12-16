import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { PageHeader } from "./page-header";

test("back button fires onBack", async () => {
  const onBack = vi.fn();
  const screen = await render(
    <PageHeader title="Plan" onBack={onBack} backLabel="Go back" />,
  );
  await screen.getByRole("button", { name: "Go back" }).click();
  expect(onBack).toHaveBeenCalledOnce();
});

test("DS-02: backRender wins over backHref, and onBack wins over both", async () => {
  const screen = await render(
    <PageHeader
      title="Family"
      backHref="/plain"
      backRender={<a href="/framework" />}
    />,
  );
  await expect
    .element(screen.getByRole("link", { name: "Go back" }))
    .toHaveAttribute("href", "/framework");
  await screen.rerender(
    <PageHeader
      title="Family"
      backHref="/plain"
      backRender={<a href="/framework" />}
      onBack={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Go back" }))
    .toBeInTheDocument();
  expect(screen.container.querySelector("a")).toBeNull();
});
