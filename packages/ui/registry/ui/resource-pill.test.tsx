import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { InlineChipProvider } from "./inline-chip";
import { LinkProvider } from "./link-provider";
import { ResourcePill } from "./resource-pill";

test("a Doc is a link with its real title, named with what it is, opening in a new tab", async () => {
  const screen = await render(
    <p>
      Notes are in{" "}
      <ResourcePill
        data={{
          kind: "doc",
          url: "https://docs.google.com/document/d/1",
          title: "Q3 pricing",
        }}
      />
      .
    </p>,
  );
  const link = screen.getByRole("link", {
    name: "Q3 pricing, Google Doc (opens in new tab)",
  });
  await expect.element(link).toBeVisible();
  const element = link.element() as HTMLAnchorElement;
  expect(element.getAttribute("href")).toBe(
    "https://docs.google.com/document/d/1",
  );
  expect(element.target).toBe("_blank");
  expect(element.rel).toContain("noopener");
  expect(element.dataset.resourceKind).toBe("doc");
  expect(element.textContent).toBe("Q3 pricing");
  expect(element.textContent).not.toMatch(/\d+$/);
});

test("the host's onOpen is not asked: a resource is a link, an in-app one opens in place", async () => {
  const opened: string[] = [];
  const navigated: string[] = [];
  const screen = await render(
    <LinkProvider
      origin="https://app.vegastack.com"
      navigate={(path) => navigated.push(path)}
    >
      <InlineChipProvider
        value={{
          onOpen: (target) => {
            opened.push(target.id);
          },
        }}
      >
        <ResourcePill
          data={{
            kind: "record",
            url: "https://app.vegastack.com/tasks/t1",
            title: "Prospect research",
          }}
        />
      </InlineChipProvider>
    </LinkProvider>,
  );
  const link = screen.getByRole("link", { name: "Prospect research, Item" });
  (link.element() as HTMLElement).click();
  expect(opened).toEqual([]);
  expect(navigated).toEqual(["/tasks/t1"]);
});

test("a resource the reader may not open is the restricted pill: no title, URL, preview or name", async () => {
  const screen = await render(
    <InlineChipProvider
      value={{
        state: (kind, id) =>
          kind === "resource:doc" &&
          id === "https://docs.google.com/document/d/9"
            ? { restricted: true }
            : null,
      }}
    >
      <ResourcePill
        data={{
          kind: "doc",
          url: "https://docs.google.com/document/d/9",
          title: "Board pay review",
          meta: "Edited today",
        }}
      />
    </InlineChipProvider>,
  );
  const chip = screen.container.querySelector("[data-slot=inline-chip]")!;
  expect(chip).toHaveAttribute("data-restricted", "");
  expect(screen.container.querySelector("a")).toBeNull();
  expect(screen.container.innerHTML).not.toMatch(
    /Board pay review|docs\.google|Edited today/,
  );
});
