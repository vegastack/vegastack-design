// INT-13: on a touch pointer no text field is under 16px (iOS zooms into it), and none that is
// larger gets smaller. Real layout, from the compiled token CSS, with the touch rules switched on.
import { render } from "vitest-browser-react";
import { afterEach, expect, test } from "vitest";
import geometryCss from "./geometry.css?inline";
import { Input } from "../registry/ui/input";
import { Textarea } from "../registry/ui/textarea";

const sheet = document.createElement("style");
sheet.textContent = geometryCss.replace(/\(pointer:\s*coarse\)/g, "all");
document.head.append(sheet);

afterEach(() => {
  document.documentElement.style.fontSize = "";
});

const size = (node: Element) => parseFloat(getComputedStyle(node).fontSize);

test.each([
  ["16px text", 1],
  ["200% text", 2],
])(
  "a touch field is 16px at least and a large one keeps its size, at %s",
  async (_name, scale) => {
    document.documentElement.style.fontSize = `${16 * scale}px`;
    const small = Math.max(16, 14 * scale);
    const editable = (className: string) => (
      <div contentEditable suppressContentEditableWarning className={className}>
        <span className="text-xs">chip</span>
      </div>
    );
    const fields: [string, number, React.ReactElement][] = [
      ["Input", small, <Input />],
      ["Input lg", 20 * scale, <Input size="lg" />],
      ["a 30px Input", 30 * scale, <Input className="text-3xl" />],
      [
        "an Input small from a width up",
        small,
        <Input className="text-xl min-[1px]:text-sm" />,
      ],
      ["Textarea", small, <Textarea />],
      ["Textarea lg", 20 * scale, <Textarea size="lg" />],
      ["a 30px Textarea", 30 * scale, <Textarea className="text-3xl" />],
      ["editable text", small, editable("text-sm")],
      ["an editable title", 30 * scale, editable("text-3xl")],
      ["a field with no size", small, <input />],
      ["a field that inherits", small, <input className="[font:inherit]" />],
      ["a select", Math.max(16, 12 * scale), <select className="text-xs" />],
    ];
    const screen = await render(
      <div className="text-sm">
        {fields.map(([name, , field]) => (
          <div key={name} data-testid={name}>
            {field}
          </div>
        ))}
        <div className="text-3xl" data-testid="in a title">
          <input className="[font:inherit]" />
        </div>
      </div>,
    );
    const measured = (name: string) =>
      size(screen.getByTestId(name).element().firstElementChild!);
    // Polled: the test sheet's near-zero transition holds the root's old size for a frame.
    await expect
      .poll(() => Object.fromEntries(fields.map(([n]) => [n, measured(n)])))
      .toEqual(Object.fromEntries(fields.map(([n, want]) => [n, want])));
    expect(measured("in a title")).toBe(30 * scale);
    // What stands inside an editable region keeps its own small text.
    expect(
      size(
        screen.getByTestId("editable text").element().querySelector("span")!,
      ),
    ).toBe(12 * scale);
  },
);

// Read off the compiled classes, so a step added later is held too, and one whose class carries a
// number no field can raise is caught.
test("every step of the type scale is 16px at least on a touch field", async () => {
  const steps = new Set(
    [...geometryCss.matchAll(/\.(text-[a-z0-9-]+)\s*\{\s*font-size/g)].map(
      ([, name]) => name!,
    ),
  );
  expect([...steps]).toEqual(
    expect.arrayContaining(["text-xs", "text-sm", "text-small", "text-chat"]),
  );
  // The 200% of the test before is gone, or every step reads twice its size.
  await expect.poll(() => size(document.documentElement)).toBe(16);
  const screen = await render(
    <div>
      {[...steps].map((step) => (
        <input key={step} aria-label={step} className={step} />
      ))}
    </div>,
  );
  await expect
    .poll(() =>
      [...screen.container.querySelectorAll("input")]
        .filter((field) => size(field) < 16)
        .map((field) => `${field.ariaLabel} ${size(field)}`),
    )
    .toEqual([]);
});
