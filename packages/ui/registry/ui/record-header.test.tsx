import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { Button } from "@/components/ui/button";
import { RecordHeader, RecordHeaderSkeleton } from "./record-header";

test("onRename makes the title editable in place and saves on Enter", async () => {
  const onRename = vi.fn();
  const screen = await render(
    <RecordHeader
      title="Old title"
      titleLabel="Task title"
      onRename={onRename}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /Task title/ }));
  const field = screen.getByRole("textbox", { name: "Task title" });
  await userEvent.clear(field);
  await userEvent.type(field, "New title{Enter}");
  expect(onRename).toHaveBeenCalledWith("New title");
});

test("titleMaxLength: nothing is cut; past the limit the count and the host's message show and the rename waits", async () => {
  const onRename = vi.fn();
  const screen = await render(
    <RecordHeader
      title="Old"
      titleLabel="Task title"
      titleMaxLength={10}
      titleMaxLengthMessage={(n) =>
        `Title can be up to 10 characters. Remove ${n} to save.`
      }
      onRename={onRename}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /Task title/ }));
  const field = screen.getByRole("textbox", { name: "Task title" });
  await expect.element(field).not.toHaveAttribute("maxlength");
  await userEvent.clear(field);
  await userEvent.type(field, "abcdefghijkl");
  await expect.element(field).toHaveValue("abcdefghijkl");
  const count = () =>
    screen.container.querySelector('[data-slot="editable-cell-count"]');
  await expect
    .poll(() => count()?.textContent)
    .toBe("12/10 · Title can be up to 10 characters. Remove 2 to save.");
  expect(count()?.getAttribute("data-state")).toBe("over");
  await userEvent.keyboard("{Enter}");
  expect(onRename).not.toHaveBeenCalled();
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await userEvent.keyboard("{Backspace}{Backspace}{Enter}");
  expect(onRename).toHaveBeenCalledWith("abcdefghij");
});

test("a header is as high while it loads as when it is there, with and without buttons, wide and on a phone", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const words = ["Contact", "New quotation", "Log activity"];
  const screen = await render(
    <>
      {[358, 900].flatMap((width) =>
        [[], words].map((actions) => (
          <div key={`${width}-${actions.length}`} style={{ width }}>
            <RecordHeaderSkeleton eyebrow={false} actions={actions} />
            <RecordHeader
              title="Halo Hotels"
              description="Bengaluru"
              actions={
                actions.length
                  ? actions.map((label) => (
                      <Button key={label} variant="outline">
                        <svg aria-hidden />
                        {label}
                      </Button>
                    ))
                  : undefined
              }
            />
          </div>
        )),
      )}
    </>,
  );
  const heights = [...screen.container.children].map((pair) =>
    [...pair.children].map((el) => el.getBoundingClientRect().height),
  );
  for (const [loading, loaded] of heights) expect(loading).toBe(loaded);
  // Under the title on a phone, beside it on a wide page.
  expect(heights[1]![0]).toBeGreaterThan(heights[0]![0]!);
  expect(heights[3]![0]).toBe(heights[2]![0]);
});

test("a title that couldn't be saved stays with its record, and an open one never moves to the next", async () => {
  const onRename = vi.fn((_: string) => Promise.reject(new Error("Too long.")));
  const header = (id: number) => (
    <RecordHeader
      title={`Record ${id}`}
      titleSaveKey={`header:${id}`}
      onRename={onRename}
    />
  );
  const screen = await render(header(1));
  const heading = () => document.querySelector("h1")!;
  const field = () =>
    heading().querySelector<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    );
  await screen.getByRole("button", { name: "Edit Title" }).click();
  await expect.poll(field).not.toBeNull();
  await userEvent.fill(field()!, "Typed");
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => heading().textContent).toContain("Too long.");
  expect(heading().textContent).toContain("Typed");

  await screen.getByRole("button", { name: "Edit Title" }).click();
  await expect.poll(field).not.toBeNull();
  await screen.rerender(header(2));
  expect(field()).toBeNull();
  expect(heading().textContent).toBe("Record 2");
  await screen.rerender(header(1));
  expect(heading().textContent).toContain("Typed");
  expect(onRename).toHaveBeenCalledOnce();
});
