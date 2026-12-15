/**
 * `list-page-01.test.tsx` — the block's browser contract: one `h1`; the grid and the list show the
 * same records and the view switch never empties; scrolling to the end appends; each empty tier shows its
 * copy; axe-clean in each view and tier. Compiled contrast is in `test/contrast.browser.test.tsx`.
 */

import { render } from "vitest-browser-react";
import { beforeEach, expect, test } from "vitest";

import { expectNoA11yViolations } from "../../../test/a11y";
import { CompanyList } from "./components/company-list";
import { COMPANIES } from "./components/sample-companies";
import ListPage01 from "./page";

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
  const listNames = names("tbody a");
  expect(listNames).toHaveLength(8);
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
  await screen.getByRole("searchbox", { name: "Search companies" }).fill("zzz");
  await expect.element(screen.getByText("No matches")).toBeInTheDocument();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
  await screen.getByRole("button", { name: "Clear filters" }).first().click();
  await expect.element(screen.getByText("Skyline Hotels")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("searchbox", { name: "Search companies" }))
    .toHaveFocus();
  await screen.unmount();

  const empty = await render(<CompanyList companies={[]} />);
  await expect
    .element(empty.getByRole("heading", { name: "No companies yet" }))
    .toBeInTheDocument();
  await expect
    .element(empty.getByRole("link", { name: "New company" }))
    .toHaveAttribute("href", "/companies/new");
  await empty.unmount();

  const failed = await render(
    <CompanyList
      companies={COMPANIES}
      error="Check your connection, then try again."
      onRetry={() => {}}
    />,
  );
  await expect
    .element(failed.getByRole("heading", { name: "Couldn’t load companies" }))
    .toBeInTheDocument();
  await expect
    .element(failed.getByRole("button", { name: "Try again" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
});
