import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { DecisionLine } from "./decision-line";
import { FillControl, FillValue } from "./fill-value";

const reason = () =>
  document.querySelector('[data-slot="tooltip-content"][data-open]')
    ?.textContent;
const shows = (text: string | undefined) => expect.poll(reason).toBe(text);

/** A finger on `element`: down, held for `ms`, up, then the click a browser sends after it. */
async function touch(element: Element, ms = 0) {
  const at = { bubbles: true, cancelable: true, clientX: 5, clientY: 5 };
  const pointer = (type: string) =>
    element.dispatchEvent(
      new PointerEvent(type, { ...at, pointerType: "touch", isPrimary: true }),
    );
  pointer("pointerdown");
  if (ms) await new Promise((done) => setTimeout(done, ms));
  pointer("pointerup");
  element.dispatchEvent(new MouseEvent("mousedown", { ...at, detail: 1 }));
  element.dispatchEvent(new MouseEvent("click", { ...at, detail: 1 }));
}

test("a value's reason opens from its control's keyboard focus, and by a hold that presses nothing", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <>
      <button onClick={onOpen}>
        <FillValue fill="check" reason="You typed Friday">
          Fri 25 Dec
        </FillValue>
      </button>
      <button>Next</button>
    </>,
  );
  const control = screen.getByRole("button", { name: /Fri 25 Dec/ });
  await expect
    .element(control)
    .toHaveAccessibleDescription("Check this · You typed Friday");
  await userEvent.tab();
  await expect.element(control).toHaveFocus();
  await shows("Check this · You typed Friday");
  await userEvent.tab();
  await shows(undefined);

  await touch(control.element(), 700);
  await shows("Check this · You typed Friday");
  expect(onOpen).not.toHaveBeenCalled();
  await touch(control.element());
  expect(onOpen).toHaveBeenCalledOnce();
});

test("a value on its own is a tab stop, and a tap opens and closes its reason", async () => {
  const screen = await render(
    <FillValue fill="sure" reason="Priya owns Halo Hotels">
      Priya Nair
    </FillValue>,
  );
  const value = screen.getByRole("button", { name: "Priya Nair" });
  await touch(value.element());
  await shows("Priya owns Halo Hotels");
  await touch(value.element());
  await shows(undefined);
  await userEvent.tab();
  await shows("Priya owns Halo Hotels");
});

test("a picker wrapped in FillControl, and a decision to accept, say why and still work", async () => {
  const onPick = vi.fn();
  const onAccept = vi.fn();
  const screen = await render(
    <>
      <FillControl fill="sure" reason={null}>
        <button onClick={onPick}>
          <span>Priya Nair</span>
        </button>
      </FillControl>
      <DecisionLine
        decisions={[
          {
            id: "due",
            sentence: <b>Friday</b>,
            fill: "sure",
            reason: "Halo’s usual day",
          },
        ]}
        onAccept={onAccept}
      />
    </>,
  );
  await userEvent.tab();
  await shows("Filled from what you typed");
  await userEvent.keyboard("{Enter}");
  expect(onPick).toHaveBeenCalledOnce();
  await userEvent.tab();
  await shows("Halo’s usual day");

  const accept = screen.getByRole("button", { name: "Friday" }).element();
  await touch(accept, 700);
  expect(onAccept).not.toHaveBeenCalled();
  await touch(accept);
  expect(onAccept).toHaveBeenCalledWith("due", accept);
});

test("a picker keeps its place when the person's own choice takes the mark away", async () => {
  const screen = await render(
    <FillControl fill="check" reason={null}>
      <button>Friday</button>
    </FillControl>,
  );
  await userEvent.tab();
  const picker = screen.getByRole("button", { name: "Friday" });
  await expect.element(picker).toHaveAccessibleDescription("Check this");
  await screen.rerender(
    <FillControl fill="set">
      <button>Monday</button>
    </FillControl>,
  );
  const same = screen.getByRole("button", { name: "Monday" });
  await expect.element(same).toHaveFocus();
  await expect.element(same).not.toHaveAccessibleDescription();
  await shows(undefined);
});

test.each(["menuitem", "menuitemradio", "tab", "treeitem", "summary"])(
  "a value inside a %s is described by it, and is no button of its own",
  async (role) => {
    const value = (
      <FillValue fill="sure" reason="Priya owns Halo Hotels">
        Priya Nair
      </FillValue>
    );
    const screen = await render(
      role === "summary" ? (
        <details>
          <summary data-testid="control">{value}</summary>
        </details>
      ) : (
        <div role={role} tabIndex={0} data-testid="control">
          {value}
        </div>
      ),
    );
    const control = screen.getByTestId("control");
    await expect
      .element(control)
      .toHaveAttribute("aria-description", "Priya owns Halo Hotels");
    expect(control.element().querySelector("[tabindex],[role]")).toBeNull();
  },
);
