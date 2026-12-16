import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { Input } from "./input";
import {
  FloatingCellEditor,
  type FloatingCellEditorProps,
} from "./floating-cell-editor";

function Cell(props: Partial<FloatingCellEditorProps> & { width?: number }) {
  const { width = 120, ...rest } = props;
  return (
    <table>
      <tbody>
        <tr>
          <td
            data-slot="data-grid-cell"
            style={{ width, minWidth: width, height: 32, padding: 0 }}
          >
            <FloatingCellEditor face={<span>Resting face</span>} {...rest}>
              <Input aria-label="Name" defaultValue="Acme" />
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
