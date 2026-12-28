import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { Combobox, ComboboxInput } from "./combobox";
import { Input } from "./input";
import {
  FloatingCellEditor,
  type FloatingCellEditorProps,
} from "./floating-cell-editor";

function Cell(props: Partial<FloatingCellEditorProps> & { width?: number }) {
  const { width = 120, children, ...rest } = props;
  return (
    <table>
      <tbody>
        <tr>
          <td
            data-slot="data-grid-cell"
            style={{ width, minWidth: width, height: 32, padding: 0 }}
          >
            <FloatingCellEditor face={<span>Resting face</span>} {...rest}>
              {children ?? <Input aria-label="Name" defaultValue="Acme" />}
            </FloatingCellEditor>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

test("the lock takes the wheel but lets a pinch through, and a press ends it only after it has settled", async () => {
  const onDismiss = vi.fn();
  await render(<Cell onDismiss={onDismiss} />);
  const lock = await vi.waitUntil(() =>
    document.querySelector<HTMLElement>(
      '[data-slot="floating-cell-editor-lock"]',
    ),
  );
  const wheel = new WheelEvent("wheel", { cancelable: true, bubbles: true });
  lock.dispatchEvent(wheel);
  expect(wheel.defaultPrevented).toBe(true);
  const pinch = new WheelEvent("wheel", {
    cancelable: true,
    bubbles: true,
    ctrlKey: true,
  });
  lock.dispatchEvent(pinch);
  expect(pinch.defaultPrevented).toBe(false);
  const press = () =>
    lock.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  // The second press of the double-click that opened the editor is not a dismissal.
  press();
  expect(onDismiss).not.toHaveBeenCalled();
  await new Promise((resolve) => setTimeout(resolve, 400));
  press();
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test("an editor that had to open upwards stays there when its content gets shorter", async () => {
  let shrink = () => {};
  function List() {
    const [height, setHeight] = React.useState(300);
    shrink = () => setHeight(60);
    return <div style={{ height }}>People</div>;
  }
  await render(
    <div style={{ position: "fixed", bottom: 100, left: 20 }}>
      <Cell>
        <List />
      </Cell>
    </div>,
  );
  const box = () =>
    document
      .querySelector('[data-slot="popover-content"]')
      ?.getBoundingClientRect();
  const cell = document.querySelector("td")!.getBoundingClientRect();
  // The box's last line is the cell's own, before and after.
  await expect.poll(() => box()?.height).toBeGreaterThan(290);
  await expect
    .poll(() => Math.abs(box()!.bottom - cell.bottom))
    .toBeLessThan(2);
  // Nor in between: no frame is drawn with the box beside its cell.
  let off = 0;
  let watching = true;
  const after = new MessageChannel();
  after.port1.onmessage = () => {
    if (!watching) return;
    off = Math.max(off, Math.abs(box()!.bottom - cell.bottom));
    requestAnimationFrame(() => after.port2.postMessage(0));
  };
  after.port2.postMessage(0);
  shrink();
  await expect.poll(() => box()?.height).toBeLessThan(100);
  await new Promise((resolve) => setTimeout(resolve, 200));
  watching = false;
  after.port1.close();
  expect(off).toBeLessThan(2);
});

test("bare: a combobox inside draws no second frame, and its words start where the cell's do", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  await render(
    <Cell bare>
      <Combobox items={["Acme"]}>
        <ComboboxInput aria-label="Company" showTrigger={false} />
      </Combobox>
    </Cell>,
  );
  const group = await vi.waitUntil(() =>
    document.querySelector<HTMLElement>('[data-slot="input-group"]'),
  );
  expect(getComputedStyle(group).borderTopWidth).toBe("0px");
  expect(getComputedStyle(group).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  const input = group.querySelector("input")!;
  const cell = document.querySelector("td")!.getBoundingClientRect();
  // Placed a frame after it is drawn.
  await expect
    .poll(() =>
      Math.round(
        input.getBoundingClientRect().left +
          parseFloat(getComputedStyle(input).paddingLeft) -
          cell.left,
      ),
    )
    .toBe(10);
});
