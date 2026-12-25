import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
// Real layout: the compact back name is measured against the room it is given.
import "../../test/geometry.css";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";
import {
  BreadcrumbDropTarget,
  BreadcrumbSiblings,
  BreadcrumbTrail,
  type BreadcrumbSibling,
} from "./breadcrumb-cascade";
import { DataList, type DataListColumn } from "./data-list";
import { LinkProvider } from "./link-provider";

const siblings: BreadcrumbSibling[] = [
  { id: "clients", label: "Clients", href: "#clients" },
  { id: "projects", label: "Projects", href: "#projects", current: true },
  { id: "archive", label: "Archive" },
];

function Trail(
  props: Partial<React.ComponentProps<typeof BreadcrumbSiblings>>,
) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#library">Library</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
          <BreadcrumbSiblings label="Projects" items={siblings} {...props} />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Q3</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

test("BreadcrumbSiblings is keyboard-operable: Enter opens, arrows move", async () => {
  const onSelect = vi.fn();
  const screen = await render(<Trail onSelect={onSelect} />);
  (
    screen
      .getByRole("button", { name: "Items next to Projects" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(screen.getByRole("menu")).toBeInTheDocument();
  // Opening from the keyboard highlights the first entry.
  await expect.poll(() => document.activeElement?.textContent).toBe("Clients");
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(() => document.activeElement?.textContent).toBe("Archive");
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith("archive");
});

interface FileRow {
  id: string;
  name: string;
}
const files: FileRow[] = [
  { id: "d1", name: "brief.pdf" },
  { id: "d2", name: "notes.md" },
];
const columns: DataListColumn<FileRow>[] = [{ key: "name", header: "Name" }];

function Browser({
  scope = "library",
  onDropInto,
  canDropInto,
}: {
  scope?: string;
  onDropInto: (move: { ids: string[]; targetId: string }) => void;
  canDropInto?: (move: { ids: string[]; targetId: string }) => boolean;
}) {
  const [selected, setSelected] = React.useState(() => new Set<string>());
  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbDropTarget
              href="#root"
              targetId="root"
              dragScope="library"
              onDropInto={onDropInto}
              canDropInto={canDropInto}
            >
              Library
            </BreadcrumbDropTarget>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Projects</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <DataList<FileRow>
        aria-label="Files"
        columns={columns}
        data={files}
        getRowId={(r) => r.id}
        getRowLabel={(r) => r.name}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        dragScope={scope}
        onDropInto={() => {}}
      />
    </>
  );
}

/** Drive a Pragmatic drag from `source` to the middle of `target`. */
async function dragTo(source: HTMLElement, target: HTMLElement) {
  const dt = new DataTransfer();
  const s = source.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const at = {
    bubbles: true,
    cancelable: true,
    dataTransfer: dt,
    clientX: t.left + t.width / 2,
    clientY: t.top + t.height / 2,
  };
  source.dispatchEvent(
    new DragEvent("dragstart", {
      ...at,
      clientX: s.left + s.width / 2,
      clientY: s.top + s.height / 2,
    }),
  );
  await new Promise((r) => setTimeout(r, 60));
  for (const type of ["dragenter", "dragover"] as const) {
    target.dispatchEvent(new DragEvent(type, at));
    await new Promise((r) => setTimeout(r, 60));
  }
  target.dispatchEvent(new DragEvent("drop", at));
  source.dispatchEvent(new DragEvent("dragend", at));
  await new Promise((r) => setTimeout(r, 60));
}

const rowOf = (id: string) =>
  document.querySelector<HTMLElement>(`[data-row-id="${id}"]`)!;
const crumb = () => document.querySelector<HTMLElement>("[data-drop-target]")!;
// The drag half loads on first mount; until then the crumb is the plain link (`data-drop-pending`).
async function dropReady() {
  await expect
    .poll(() =>
      document.querySelector("[data-drop-target]:not([data-drop-pending])"),
    )
    .not.toBeNull();
}

test("BreadcrumbDropTarget takes rows dragged from a DataList in the same scope", async () => {
  const onDropInto = vi.fn();
  const screen = await render(<Browser onDropInto={onDropInto} />);
  await expect
    .element(screen.getByRole("link", { name: "Library" }))
    .toHaveAttribute("href", "#root");

  await dropReady();
  await dragTo(rowOf("d1"), crumb());
  expect(onDropInto).toHaveBeenCalledWith({ ids: ["d1"], targetId: "root" });

  // A selected row carries the whole selection.
  onDropInto.mockClear();
  for (const name of ["brief.pdf", "notes.md"])
    document
      .querySelector<HTMLElement>(`[aria-label="Select ${name}"]`)!
      .click();
  await expect
    .poll(() =>
      document
        .querySelector(`[aria-label="Select notes.md"]`)
        ?.getAttribute("aria-checked"),
    )
    .toBe("true");
  await dragTo(rowOf("d2"), crumb());
  expect(onDropInto).toHaveBeenCalledWith({
    ids: ["d1", "d2"],
    targetId: "root",
  });
});

test("BreadcrumbDropTarget keeps one link while its drag code loads, so focus stays on it", async () => {
  await render(<Browser onDropInto={() => {}} />);
  const link = crumb();
  link.focus();
  await dropReady();
  expect(crumb()).toBe(link);
  expect(document.activeElement).toBe(link);
});

test("BreadcrumbDropTarget refuses what canDropInto refuses", async () => {
  const onDropInto = vi.fn();
  await render(<Browser onDropInto={onDropInto} canDropInto={() => false} />);
  await dropReady();
  await dragTo(rowOf("d1"), crumb());
  expect(onDropInto).not.toHaveBeenCalled();
});

test("BreadcrumbDropTarget ignores drags from another scope", async () => {
  const onDropInto = vi.fn();
  await render(<Browser scope="tasks" onDropInto={onDropInto} />);
  await dropReady();
  await dragTo(rowOf("d1"), crumb());
  expect(onDropInto).not.toHaveBeenCalled();
});

test("BreadcrumbTrail compact goes back through the app's router (LinkProvider) by default", async () => {
  const navigate = vi.fn();
  const screen = await render(
    <LinkProvider navigate={navigate} origin={window.location.origin}>
      <BreadcrumbTrail
        compact
        steps={[{ label: "Settings", href: "/settings" }, { label: "Members" }]}
      />
    </LinkProvider>,
  );
  await screen.getByRole("link", { name: "Back to Settings" }).click();
  expect(navigate).toHaveBeenCalledWith("/settings");
});

test("BreadcrumbTrail compact goes back to the parent even when linkRender carries an href of its own", async () => {
  const screen = await render(
    <BreadcrumbTrail
      compact
      linkRender={<a href="/" />}
      steps={[{ label: "Settings", href: "/settings" }, { label: "Members" }]}
    />,
  );
  await expect
    .element(screen.getByRole("link", { name: "Back to Settings" }))
    .toHaveAttribute("href", "/settings");
});

test("BreadcrumbTrail compact goes back past the record on one of its tabs", async () => {
  const screen = await render(
    <BreadcrumbTrail
      compact
      steps={[
        { label: "Leads", href: "/sales/leads" },
        {
          label: "Lobby relight for a 220-room business hotel",
          href: "/sales/leads/l1",
        },
        { label: "Activity", tab: true },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("link", { name: "Back to Leads" }))
    .toHaveAttribute("href", "/sales/leads");
});

test("BreadcrumbTrail compact goes back to the nearest step with a link, and shows its name whole or not at all", async () => {
  const trail = (width: number) => (
    <div style={{ width, display: "flex" }}>
      <BreadcrumbTrail
        compact
        backLabel={(parent) => `Up to ${parent}`}
        steps={[
          { label: "Companies", href: "#companies" },
          { label: "Acme Lighting Private Limited" },
          { label: "Site visit" },
        ]}
      />
    </div>
  );
  const screen = await render(trail(240));
  const back = screen.getByRole("link", { name: "Up to Companies" });
  await expect.element(back).toHaveAttribute("href", "#companies");
  await expect.element(back).toHaveTextContent("Companies");
  // Too tight for the whole name: ‹ alone, still named, never "Compa…".
  await screen.rerender(trail(60));
  await expect.element(back).toHaveAttribute("data-bare", "");
  await expect
    .element(back.element().querySelector("span[aria-hidden]") as HTMLElement)
    .not.toBeVisible();
  await expect.element(back).toHaveAccessibleName("Up to Companies");
});

test("BreadcrumbDropTarget takes files from the computer with onDropFiles", async () => {
  const onDropFiles = vi.fn();
  await render(
    <BreadcrumbDropTarget
      href="#root"
      targetId="root"
      dragScope="library"
      onDropInto={() => {}}
      onDropFiles={onDropFiles}
    >
      Library
    </BreadcrumbDropTarget>,
  );
  await dropReady();
  const target = crumb();
  const dt = new DataTransfer();
  dt.items.add(new File(["logo"], "logo.svg", { type: "image/svg+xml" }));
  const t = target.getBoundingClientRect();
  const at = {
    bubbles: true,
    cancelable: true,
    dataTransfer: dt,
    clientX: t.left + t.width / 2,
    clientY: t.top + t.height / 2,
  };
  for (const type of ["dragenter", "dragover"] as const) {
    target.dispatchEvent(new DragEvent(type, at));
    await new Promise((r) => setTimeout(r, 60));
  }
  target.dispatchEvent(new DragEvent("drop", at));
  await expect.poll(() => onDropFiles.mock.calls.length).toBe(1);
  expect(onDropFiles).toHaveBeenCalledWith("root", [
    { file: expect.any(File), relativePath: "logo.svg" },
  ]);
});
