/**
 * A composer used before its editor's code has arrived. A file of its own: nothing here may load the
 * editor ahead of time, as the other composer tests do.
 */
import * as React from "react";
import { flushSync } from "react-dom";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerInput,
  ComposerMic,
  ComposerSubmit,
  type ComposerHandle,
  type ComposerMicProps,
} from "./composer";
import "../../test/geometry.css";

/** A composer someone is speaking in; its mic stays as `setState` leaves it. */
function speaking(props: { onSubmit: () => void; onToggle: () => void }) {
  const box = React.createRef<ComposerHandle>();
  const host = { box, setState: (_: ComposerMicProps["state"]) => {} };
  function Speaking() {
    const [state, setState] =
      React.useState<ComposerMicProps["state"]>("listening");
    host.setState = setState;
    return (
      <Composer defaultValue="Hello" onSubmit={props.onSubmit} handleRef={box}>
        <ComposerInput />
        <ComposerActions>
          <ComposerActionsEnd>
            <ComposerMic state={state} onToggle={props.onToggle} />
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
      </Composer>
    );
  }
  return { host, Speaking };
}

// One test for both: the editor's code arrives once for the whole file.
test("before the editor is in, words said go with the message, and ✕ after Send never turns the mic back on", async () => {
  const onSubmit = vi.fn();
  const onToggle = vi.fn();
  const sent = speaking({ onSubmit, onToggle: () => {} });
  const dropped = speaking({ onSubmit: () => {}, onToggle });
  const screen = await render(
    <>
      <div data-testid="sent">
        <sent.Speaking />
      </div>
      <div data-testid="dropped">
        <dropped.Speaking />
      </div>
    </>,
  );
  const press = (where: string, name: string) =>
    (
      screen
        .getByTestId(where)
        .getByRole("button", { name })
        .element() as HTMLElement
    ).click();
  expect(document.querySelector(".ProseMirror")).toBeNull();
  sent.host.box.current!.commitInterim("said early");
  press("sent", "Send");
  press("dropped", "Send");
  sent.host.box.current!.clearInterim({ finished: true });
  flushSync(() => {
    sent.host.setState("idle");
    dropped.host.setState("idle");
  });
  // The mic is off and its Send still waits for the editor.
  press("dropped", "Discard what you said");
  expect(onToggle).toHaveBeenCalledTimes(1);
  // The editor's code loads here for the first time, which alone may take a second.
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1), {
    timeout: 10_000,
  });
  expect(onSubmit.mock.calls[0]![0]).toBe("Hello said early");
  expect(onToggle).toHaveBeenCalledTimes(1);
});
