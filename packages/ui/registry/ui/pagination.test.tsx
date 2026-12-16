import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "./pagination";

test("a numbered link forwards onClick, which is how a Next.js link is wired (Next.js)", async () => {
  const navigated: string[] = [];
  function RouterPager() {
    const [page, setPage] = React.useState(1);
    return (
      <>
        <Pagination>
          <PaginationContent>
            {[1, 2, 3].map((value) => (
              <PaginationItem key={value}>
                <PaginationLink
                  href={`#page-${value}`}
                  isActive={value === page}
                  onClick={(event) => {
                    // What `next/link` would do for you: intercept and route.
                    event.preventDefault();
                    navigated.push(`#page-${value}`);
                    setPage(value);
                  }}
                >
                  {value}
                </PaginationLink>
              </PaginationItem>
            ))}
          </PaginationContent>
        </Pagination>
      </>
    );
  }
  const screen = await render(<RouterPager />);
  await userEvent.click(screen.getByRole("link", { name: "3" }));
  expect(navigated).toEqual(["#page-3"]);
  await expect
    .element(screen.getByRole("link", { name: "3" }))
    .toHaveAttribute("aria-current", "page");
});
