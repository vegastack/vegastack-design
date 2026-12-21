import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import { Button } from "./button";
import {
  TableOfContents,
  type TableOfContentsItem,
  useActiveHeading,
} from "./table-of-contents";

afterEach(async () => {
  await page.viewport(414, 896);
});

const ITEMS: TableOfContentsItem[] = [
  { id: "wiring", level: 1, text: "Wiring" },
  { id: "breakers", level: 2, text: "Breakers" },
  { id: "rcd", level: 3, text: "RCD" },
  { id: "labels", level: 4, text: "Labels" },
  { id: "sign-off", level: 2, text: "Sign-off" },
];

const link = (name: string) =>
  document.querySelector<HTMLAnchorElement>(
    `[data-slot="table-of-contents-link"][href="#${name}"]`,
  )!;
const root = () =>
  document.querySelector<HTMLElement>('[data-slot="table-of-contents"]')!;

test("a click calls onNavigate instead of following the hash; a modified click is left to the browser", async () => {
  const onNavigate = vi.fn();
  await render(<TableOfContents items={ITEMS} onNavigate={onNavigate} />);
  const click = new MouseEvent("click", { bubbles: true, cancelable: true });
  link("rcd").dispatchEvent(click);
  expect(onNavigate).toHaveBeenCalledWith("rcd");
  expect(click.defaultPrevented).toBe(true);

  const modified = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
  });
  modified.preventDefault(); // keep the test page where it is
  link("wiring").dispatchEvent(modified);
  expect(onNavigate).toHaveBeenCalledTimes(1);
});

test("keyboard: one tab stop landing on the active item; ↓/End/Home move; Enter and Space navigate", async () => {
  const onNavigate = vi.fn();
  const screen = await render(
    <>
      <Button>Before</Button>
      <TableOfContents
        items={ITEMS}
        activeId="breakers"
        onNavigate={onNavigate}
      />
    </>,
  );
  const tabStops = [
    ...document.querySelectorAll('[data-slot="table-of-contents-link"]'),
  ].filter((a) => a.getAttribute("tabindex") === "0");
  expect(tabStops).toEqual([link("breakers")]);

  screen.getByRole("button", { name: "Before" }).element().focus();
  await userEvent.tab();
  expect(document.activeElement).toBe(link("breakers"));
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(link("rcd"));
  await userEvent.keyboard("{Enter}");
  expect(onNavigate).toHaveBeenLastCalledWith("rcd");
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(link("sign-off"));
  await userEvent.keyboard(" ");
  expect(onNavigate).toHaveBeenLastCalledWith("sign-off");
  await userEvent.keyboard("{Home}");
  expect(document.activeElement).toBe(link("wiring"));
});

test("without onNavigate the heading is scrolled into view, smoothly", async () => {
  await render(
    <>
      <h2 id="breakers">Breakers</h2>
      <TableOfContents items={ITEMS} />
    </>,
  );
  const heading = document.getElementById("breakers")!;
  const scrollIntoView = vi
    .spyOn(heading, "scrollIntoView")
    .mockImplementation(() => {});
  link("breakers").click();
  expect(scrollIntoView).toHaveBeenCalledWith({
    block: "start",
    behavior: "smooth",
  });
});

const SECTIONS = [
  { id: "s-intro", text: "Intro", body: 400 },
  { id: "s-wiring", text: "Wiring", body: 400 },
  { id: "s-end", text: "End", body: 60 },
];

function SpyFixture({
  onActiveIdChange,
  items = SECTIONS.map(({ id, text }) => ({ id, level: 2, text })),
  explicit = true,
}: {
  onActiveIdChange?: (id: string | null) => void;
  items?: TableOfContentsItem[];
  /** Pass the scroller as `scrollContainer`; `false` leaves the spy to find it. */
  explicit?: boolean;
}) {
  const scroller = React.useRef<HTMLDivElement>(null);
  return (
    <div style={{ display: "flex" }}>
      <TableOfContents
        items={items}
        scrollContainer={explicit ? scroller : undefined}
        onActiveIdChange={onActiveIdChange}
        sticky={false}
      />
      <div
        ref={scroller}
        data-testid="scroller"
        style={{ height: 300, overflowY: "auto", flex: 1 }}
      >
        {SECTIONS.map((section) => (
          <section key={section.id}>
            <h2 id={section.id} style={{ margin: 0, height: 20 }}>
              {section.text}
            </h2>
            <div style={{ height: section.body }} />
          </section>
        ))}
      </div>
    </div>
  );
}

const active = () =>
  document.querySelector('[aria-current="location"]')?.textContent ?? null;

test("the spy marks the last heading above the activation line, and the last heading at the bottom", async () => {
  const onActiveIdChange = vi.fn();
  const screen = await render(
    <SpyFixture onActiveIdChange={onActiveIdChange} />,
  );
  const scroller = screen.getByTestId("scroller").element() as HTMLElement;
  await expect.poll(active).toBe("Intro");

  // The line sits min(180, 28% × 300 = 84) px below the scroller's top.
  const wiring = document.getElementById("s-wiring")!;
  const offsetOf = (el: HTMLElement) =>
    el.getBoundingClientRect().top -
    scroller.getBoundingClientRect().top +
    scroller.scrollTop;
  scroller.scrollTop = offsetOf(wiring) - 100; // 100px below the top: not reached yet
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await expect.poll(active).toBe("Intro");
  scroller.scrollTop = offsetOf(wiring) - 40; // 40px below the top: past the line
  await expect.poll(active).toBe("Wiring");

  // "End" never reaches the line (its section is short), but the bottom forces it.
  scroller.scrollTop = scroller.scrollHeight;
  await expect.poll(active).toBe("End");
  expect(
    document.getElementById("s-end")!.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top,
  ).toBeGreaterThan(84);
  expect(onActiveIdChange).toHaveBeenLastCalledWith("s-end");
});

test("a container that overflows by only 2px at its top still marks its first heading", async () => {
  function Fixture() {
    const scroller = React.useRef<HTMLDivElement>(null);
    return (
      <div style={{ display: "flex" }}>
        <TableOfContents
          items={[
            { id: "t-a", level: 2, text: "Alpha" },
            { id: "t-b", level: 2, text: "Beta" },
          ]}
          scrollContainer={scroller}
          sticky={false}
        />
        <div
          ref={scroller}
          data-testid="tight"
          style={{ height: 300, overflowY: "auto", flex: 1 }}
        >
          <h2 id="t-a" style={{ margin: 0, height: 20 }}>
            Alpha
          </h2>
          <div style={{ height: 200 }} />
          <h2 id="t-b" style={{ margin: 0, height: 20 }}>
            Beta
          </h2>
          <div style={{ height: 62 }} />
        </div>
      </div>
    );
  }
  const screen = await render(<Fixture />);
  const tight = screen.getByTestId("tight").element() as HTMLElement;
  expect(tight.scrollHeight - tight.clientHeight).toBe(2);
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await expect.poll(active).toBe("Alpha");
});

test("without scrollContainer the spy finds the headings' own scroller", async () => {
  const screen = await render(<SpyFixture explicit={false} />);
  await expect.poll(active).toBe("Intro");
  const scroller = screen.getByTestId("scroller").element() as HTMLElement;
  scroller.scrollTop = scroller.scrollHeight;
  await expect.poll(active).toBe("End");
});

test("the spy recomputes when the items change", async () => {
  const screen = await render(
    <SpyFixture items={[{ id: "s-wiring", level: 2, text: "Wiring" }]} />,
  );
  await expect.poll(active).toBe("Wiring");
  await screen.rerender(
    <SpyFixture
      items={[
        { id: "s-intro", level: 2, text: "Intro" },
        { id: "s-wiring", level: 2, text: "Wiring" },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("link", { name: "Intro" }))
    .toBeInTheDocument();
  await expect.poll(active).toBe("Intro");
});

test("the spy finds a heading by its block id when no element carries its id", async () => {
  await render(
    <>
      <h2 data-blockid="b-one">One</h2>
      <div style={{ height: 2000 }} />
      <h2 data-blockid="b-two">Two</h2>
      <div style={{ height: 2000 }} />
      <TableOfContents
        items={[
          { id: "one", level: 2, text: "One", blockId: "b-one" },
          { id: "two", level: 2, text: "Two", blockId: "b-two" },
        ]}
      />
    </>,
  );
  await expect.poll(active).toBe("One");
});

function HookProbe({ ids }: { ids: string[] }) {
  const id = useActiveHeading(ids);
  return <output>{id ?? "none"}</output>;
}

test("useActiveHeading reports null when no heading is in the DOM", async () => {
  const screen = await render(<HookProbe ids={["missing"]} />);
  await expect.element(screen.getByText("none")).toBeInTheDocument();
});

test("rail: a column of dashes; keyboard focus opens the panel of links, Escape closes it and keeps focus on the rail", async () => {
  const screen = await render(
    <>
      <Button>Before</Button>
      <TableOfContents items={ITEMS} variant="rail" activeId="rcd" />
    </>,
  );
  const nav = screen.getByRole("navigation", { name: "On this page" });
  await expect.element(nav).toHaveAttribute("data-variant", "rail");
  expect(root().hasAttribute("data-expanded")).toBe(false);
  const ticks = [
    ...document.querySelectorAll('[data-slot="table-of-contents-tick"]'),
  ];
  expect(ticks).toHaveLength(4);
  expect(ticks.map((tick) => tick.hasAttribute("data-active"))).toEqual([
    false,
    false,
    true,
    false,
  ]);
  const panel = document.querySelector<HTMLElement>(
    '[data-slot="table-of-contents-panel"]',
  )!;
  // Closed, the panel is inert: its links are no tab stops.
  expect(panel.inert).toBe(true);

  screen.getByRole("button", { name: "Before" }).element().focus();
  await userEvent.tab();
  const trigger = screen.getByRole("button", { name: "On this page" });
  expect(document.activeElement).toBe(trigger.element());
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-expanded")).toBe(true),
  );
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
  expect(panel.inert).toBe(false);
  // Tab moves into the list, landing on the reached heading.
  await userEvent.tab();
  expect(document.activeElement).toBe(link("rcd"));

  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-expanded")).toBe(false),
  );
  expect(document.activeElement).toBe(trigger.element());
  // ↓ on the rail opens it on the reached heading.
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(document.activeElement).toBe(link("rcd")));
  expect(root().hasAttribute("data-expanded")).toBe(true);
});

test("rail: a pointer resting on it opens it, and choosing an item closes it", async () => {
  const onNavigate = vi.fn();
  await render(
    <TableOfContents items={ITEMS} variant="rail" onNavigate={onNavigate} />,
  );
  const trigger = document.querySelector<HTMLElement>(
    '[data-slot="table-of-contents-trigger"]',
  )!;
  await userEvent.hover(trigger);
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-expanded")).toBe(true),
  );
  link("breakers").click();
  expect(onNavigate).toHaveBeenCalledWith("breakers");
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-expanded")).toBe(false),
  );
});

test("rail: a tap opens it and a press elsewhere closes it", async () => {
  const screen = await render(
    <>
      <p>Elsewhere</p>
      <TableOfContents items={ITEMS} variant="rail" />
    </>,
  );
  await screen.getByRole("button", { name: "On this page" }).click();
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-expanded")).toBe(true),
  );
  await userEvent.click(screen.getByText("Elsewhere"));
  await vi.waitFor(() =>
    expect(root().hasAttribute("data-expanded")).toBe(false),
  );
});

test("trigger: opens a left sheet titled with the label; choosing an item closes it, then navigates", async () => {
  await page.viewport(1024, 768); // below 640px it is a bottom drawer
  const onNavigate = vi.fn();
  const screen = await render(
    <TableOfContents
      items={ITEMS}
      activeId="breakers"
      onNavigate={onNavigate}
      trigger={<Button variant="outline">Outline</Button>}
    />,
  );
  expect(document.querySelector('[data-slot="table-of-contents"]')).toBeNull();
  await screen.getByRole("button", { name: "Outline" }).click();
  const dialog = screen.getByRole("dialog", { name: "On this page" });
  await expect.element(dialog).toBeVisible();
  expect(
    document
      .querySelector('[data-slot="drawer-popup"]')
      ?.getAttribute("data-swipe-direction"),
  ).toBe("left");
  await expect
    .element(
      dialog
        .getByRole("navigation", { name: "On this page" })
        .getByRole("link", { name: "Breakers" }),
    )
    .toHaveAttribute("aria-current", "location");

  link("sign-off").click();
  await vi.waitFor(() => expect(onNavigate).toHaveBeenCalledWith("sign-off"));
  await vi.waitFor(() =>
    expect(document.querySelector('[data-slot="drawer-popup"]')).toBeNull(),
  );
});

test("open: the sheet opens and closes under the host's control, with no trigger of its own", async () => {
  const onNavigate = vi.fn();
  function Host() {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Menu item</Button>
        <TableOfContents
          items={ITEMS}
          open={open}
          onOpenChange={setOpen}
          onNavigate={onNavigate}
        />
      </>
    );
  }
  const screen = await render(<Host />);
  expect(document.querySelector('[data-slot="drawer-popup"]')).toBeNull();
  await screen.getByRole("button", { name: "Menu item" }).click();
  await expect
    .element(screen.getByRole("dialog", { name: "On this page" }))
    .toBeVisible();
  link("wiring").click();
  await vi.waitFor(() => expect(onNavigate).toHaveBeenCalledWith("wiring"));
  await vi.waitFor(() =>
    expect(document.querySelector('[data-slot="drawer-popup"]')).toBeNull(),
  );
});
