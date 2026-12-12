/**
 * `list-page-01.test.tsx` — the block's browser contract: one `h1`; the grid and the list show the
 * same records and the view switch never empties; scrolling to the end appends; each empty tier shows its
 * copy; axe-clean in each view and tier. Compiled contrast is in `test/contrast.browser.test.tsx`.
 */

import { render } from "vitest-browser-react";
import { beforeEach, expect, test } from "vitest";

import { expectNoA11yViolations } from "../../../test/a11y";
import { CustomerList } from "./components/customer-list";
import { CUSTOMERS } from "./components/sample-customers";
import ListPage01 from "./page";

// `LoadMore` keeps fetching while its sentinel is near the viewport, and how near depends on where
// the browser puts the test frame, so the count on screen at any moment is not fixed. Scroll until
// every page is in (the sentinel is gone and nothing is in flight); after that no view can grow.
const loadAll = () =>
  expect
    .poll(
      () => {
        const sentinel = document.querySelector(
          '[data-slot="load-more-sentinel"]',
        );
        sentinel?.scrollIntoView({ block: "end" });
        return sentinel == null;
      },
      // The sample list's stand-in fetch takes 500ms a page.
      { timeout: 5000 },
    )
    .toBe(true);

// The list remembers its view for the session; start every test on the default view.
beforeEach(() => sessionStorage.clear());

const names = (selector: string) =>
  [...document.querySelectorAll(selector)].map(
    (el) =>
      el.querySelector('[data-slot="item-title"], .font-medium')?.textContent,
  );

test("grid and list show the same records, and the view switch never empties", async () => {
  const screen = await render(<ListPage01 />);
  expect(document.querySelectorAll("h1")).toHaveLength(1);
  await expect.element(screen.getByText("Skyline Hotels")).toBeInTheDocument();
  await loadAll();
  const listNames = names("tbody a");
  expect(listNames).toHaveLength(CUSTOMERS.length);
  await expectNoA11yViolations(document.body, ["color-contrast"]);

  const grid = screen.getByRole("button", { name: "Grid view", exact: true });
  // The view switch is the toolbar's one Layout button, not the page header.
  expect(
    grid.element().closest('[data-slot="list-toolbar-layout"]'),
  ).not.toBeNull();
  await grid.click();
  const gridNames = names('a[data-slot="media-card-link"]');
  expect(new Set(gridNames)).toEqual(new Set(listNames));
  // It now offers the list back.
  await expect
    .element(screen.getByRole("button", { name: "List view", exact: true }))
    .toBeVisible();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
});

test("scrolling to the end appends the next page", async () => {
  await render(<ListPage01 />);
  document
    .querySelector('[data-slot="load-more-sentinel"]')
    ?.scrollIntoView({ block: "end" });
  await expect
    .poll(() => document.querySelectorAll("tbody a").length)
    .toBeGreaterThanOrEqual(16);
  expect(document.querySelector('[data-slot="load-more"] button')).toBeNull();
});

test("each empty tier shows its copy", async () => {
  const screen = await render(<ListPage01 />);
  await screen.getByRole("searchbox", { name: "Search customers" }).fill("zzz");
  await expect.element(screen.getByText("No matches")).toBeInTheDocument();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
  await screen.getByRole("button", { name: "Clear filters" }).first().click();
  await expect.element(screen.getByText("Skyline Hotels")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("searchbox", { name: "Search customers" }))
    .toHaveFocus();
  await screen.unmount();

  const empty = await render(<CustomerList customers={[]} />);
  await expect
    .element(empty.getByRole("heading", { name: "No customers yet" }))
    .toBeInTheDocument();
  await expect
    .element(empty.getByRole("link", { name: "New customer" }))
    .toHaveAttribute("href", "/customers/new");
  await empty.unmount();

  const failed = await render(
    <CustomerList
      customers={CUSTOMERS}
      error="Check your connection, then try again."
      onRetry={() => {}}
    />,
  );
  await expect
    .element(failed.getByRole("heading", { name: "Couldn’t load customers" }))
    .toBeInTheDocument();
  await expect
    .element(failed.getByRole("button", { name: "Try again" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
});
