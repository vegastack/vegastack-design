import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import { ConnectionIcon } from "./connection-icon";

const tileOf = (c: HTMLElement) =>
  c.querySelector<HTMLElement>(
    '[data-slot="connection-icon"], [data-slot="brand-logo"]',
  )!;

test("a built-in connection loads its service's icon through the favicon route", async () => {
  const screen = await render(<ConnectionIcon connectionKey="gmail" />);
  const img = screen.container.querySelector("img")!;
  expect(img.getAttribute("src")).toBe("/api/favicon?site=mail.google.com");
  expect(img.getAttribute("loading")).toBe("lazy");
  const tile = tileOf(screen.container);
  expect(tile.getAttribute("aria-hidden")).toBe("true");
  expect(tile.className).toContain("dark:bg-foreground");
  expect(tile.getBoundingClientRect().width).toBe(16);
  await expectNoA11yViolations(screen.container);
});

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

test("a custom MCP server with no usable site shows MCP's mark; a non-MCP one a plug", async () => {
  const mcp = await render(
    <ConnectionIcon connectionKey="outside:x" site="not a site/path" />,
  );
  expect(tileOf(mcp.container).dataset.slot).toBe("brand-logo");
  expect(mcp.container.querySelector("img")).toBeNull();
  const plug = await render(
    <ConnectionIcon connectionKey="outside:y" mcp={false} />,
  );
  const tile = tileOf(plug.container);
  expect(tile.dataset.slot).toBe("connection-icon");
  expect(tile.hasAttribute("data-fallback")).toBe(true);
  await expectNoA11yViolations(plug.container);
});

test("an icon that fails to load falls back", async () => {
  const screen = await render(<ConnectionIcon connectionKey="slack" />);
  screen.container.querySelector("img")!.dispatchEvent(new Event("error"));
  await expect.poll(() => screen.container.querySelector("img")).toBeNull();
  expect(tileOf(screen.container).hasAttribute("data-fallback")).toBe(true);
});

test("disabled dims the tile", async () => {
  const screen = await render(
    <ConnectionIcon connectionKey="github" disabled />,
  );
  const tile = tileOf(screen.container);
  expect(tile.hasAttribute("data-disabled")).toBe(true);
  expect(getComputedStyle(tile).opacity).toBe("0.5");
});
