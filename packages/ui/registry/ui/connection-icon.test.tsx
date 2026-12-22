import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import "../../test/geometry.css";
import { ConnectionIcon } from "./connection-icon";
import { Logo } from "./logo";

const tileOf = (c: HTMLElement) =>
  c.querySelector<HTMLElement>('[data-slot="connection-icon"]')!;

const BROKEN = "data:image/png;base64,AAAA";
const LOADS =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Whether the tile paints a plate: a background or a ring. */
const plated = (tile: HTMLElement) => {
  const { backgroundColor, boxShadow } = getComputedStyle(tile);
  return backgroundColor !== "rgba(0, 0, 0, 0)" || boxShadow !== "none";
};

/** No letter, no plug, no tile of any kind in the logo's place. */
const expectNoStandIn = (tile: HTMLElement) => {
  expect(tile.textContent).toBe("");
  expect(tile.querySelector("svg, [data-slot=icon-tile]")).toBeNull();
  expect(tile.hasAttribute("data-fallback")).toBe(false);
};

test("a custom connection's site is checked before it reaches the route; iconUrl points elsewhere", async () => {
  const screen = await render(
    <ConnectionIcon
      connectionKey="outside:linear"
      site="WWW.Linear.app"
      size="default"
      iconUrl={(host) => `https://icons.example/${host}`}
    />,
  );
  expect(screen.container.querySelector("img")!.getAttribute("src")).toBe(
    "https://icons.example/linear.app",
  );
  expect(tileOf(screen.container).getBoundingClientRect().width).toBe(20);
});

test("a custom MCP server with no usable site shows MCP's logo, never the site; a non-MCP one a plug", async () => {
  const mcp = await render(
    <ConnectionIcon connectionKey="outside:x" site="not a site/path" />,
  );
  const logo = tileOf(mcp.container);
  expect(logo.dataset.brand).toBe("mcp");
  for (const img of mcp.container.querySelectorAll("img"))
    expect(img.getAttribute("src")).not.toContain("not");
  const plug = await render(
    <ConnectionIcon connectionKey="outside:y" mcp={false} />,
  );
  const tile = tileOf(plug.container);
  expect(tile.dataset.slot).toBe("connection-icon");
  expect(tile.hasAttribute("data-fallback")).toBe(true);
});

test.each([
  ["google_workspace", "google"],
  ["microsoft_365", "microsoft"],
])("%s waits for its bundled mark with nothing drawn", async (key, brand) => {
  const { container } = await render(<ConnectionIcon connectionKey={key} />);
  const tile = tileOf(container);
  expect(tile.dataset.brand).toBe(brand);
  expectNoStandIn(tile);
  // The mark's module may or may not be here yet: the plate comes with it, never before.
  expect(plated(tile)).toBe(tile.querySelector("img") !== null);
  await vi.waitFor(() => expect(tile.querySelector("img")).not.toBeNull());
  expect(plated(tile)).toBe(true);
  expectNoStandIn(tile);
});

test.each([
  ["gmail", "gmail"],
  ["google_drive", "google-drive"],
  ["google_docs", "google-docs"],
  ["google_sheets", "google-sheets"],
  ["google_slides", "google-slides"],
  ["google_meet", "google-meet"],
  ["microsoft_teams", "microsoft-teams"],
  ["google_calendar", "google-calendar"],
  ["google_contacts", "google-contacts"],
  ["outlook", "outlook"],
  ["outlook_mail", "outlook"],
  ["outlook_calendar", "outlook"],
  ["outlook_contacts", "outlook"],
  ["microsoft_calendar", "outlook"],
  ["microsoft_contacts", "outlook"],
  ["onedrive", "onedrive"],
])(
  "%s shows its own logo or nothing: no letter, plug or blank plate",
  async (key, brand) => {
    const { container } = await render(
      <ConnectionIcon connectionKey={key} iconUrl={() => BROKEN} />,
    );
    const tile = tileOf(container);
    expect(tile.dataset.brand).toBe(brand);
    expectNoStandIn(tile);
    expect(plated(tile)).toBe(false);
    await vi.waitFor(() => expect(tile.querySelector("img")).toBeNull());
    expectNoStandIn(tile);
    expect(plated(tile)).toBe(false);
    expect(tile.getBoundingClientRect().width).toBe(16);
  },
);

test("a service's Logo keeps its name and size when it fails and takes a plate once loaded; other providers keep their letter", async () => {
  const logoOf = (c: HTMLElement) =>
    c.querySelector<HTMLElement>('[data-slot="logo"]')!;

  const failed = await render(
    <Logo provider="gmail" name="Gmail" size={32} iconUrl={() => BROKEN} />,
  );
  const empty = logoOf(failed.container);
  await vi.waitFor(() => expect(empty.querySelector("img")).toBeNull());
  expect(empty.dataset.state).toBe("empty");
  expect(empty.getAttribute("aria-label")).toBe("Gmail");
  expect(empty.getBoundingClientRect().width).toBe(32);
  expectNoStandIn(empty);
  expect(plated(empty)).toBe(false);

  const loaded = await render(
    <Logo provider="gmail" name="Gmail" size={32} iconUrl={() => LOADS} />,
  );
  const image = logoOf(loaded.container);
  await vi.waitFor(() => expect(image.dataset.state).toBe("image"));
  expect(plated(image)).toBe(true);

  const other = await render(
    <Logo provider="zoom" name="Zoom" size={32} iconUrl={() => BROKEN} />,
  );
  const letter = logoOf(other.container);
  await vi.waitFor(() => expect(letter.querySelector("img")).toBeNull());
  expect(letter.dataset.state).toBe("monogram");
  expect(letter.textContent).toBe("Z");
});
