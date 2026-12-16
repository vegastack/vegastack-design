import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import "../../test/geometry.css";
import { ConnectionIcon } from "./connection-icon";

const tileOf = (c: HTMLElement) =>
  c.querySelector<HTMLElement>(
    '[data-slot="connection-icon"], [data-slot="brand-logo"]',
  )!;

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
  expect(logo.dataset.slot).toBe("brand-logo");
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
