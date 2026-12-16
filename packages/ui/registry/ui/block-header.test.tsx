import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { BlockHeader, BlockHeaderOpen } from "./block-header";

test("Open merges with its router link: the caller's href wins and both click handlers run", async () => {
  const fromTemplate = vi.fn((event: React.MouseEvent) =>
    event.preventDefault(),
  );
  const fromCaller = vi.fn();
  const ref = React.createRef<HTMLAnchorElement>();
  const screen = await render(
    <BlockHeader
      title="Tasks"
      open={
        <BlockHeaderOpen
          ref={ref}
          href="/new-table"
          onClick={fromCaller}
          render={<a href="/old-table" onClick={fromTemplate} />}
        />
      }
    />,
  );
  const open = screen.getByRole("link", { name: "Open" });
  await expect.element(open).toHaveAttribute("href", "/new-table");
  (open.element() as HTMLElement).click();
  expect(fromTemplate).toHaveBeenCalledTimes(1);
  expect(fromCaller).toHaveBeenCalledTimes(1);
  expect(ref.current?.getAttribute("data-slot")).toBe("block-header-open");
});
