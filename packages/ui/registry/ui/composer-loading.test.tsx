/**
 * A composer used before its editor's code has arrived. A file of its own: nothing here may load the
 * editor ahead of time, as the other composer tests do.
 */
import * as React from "react";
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

test("words said before the editor is in go with the message", async () => {
  const onSubmit = vi.fn();
  const box = React.createRef<ComposerHandle>();
  let setState!: (state: ComposerMicProps["state"]) => void;
  function Speaking() {
    const [state, set] = React.useState<ComposerMicProps["state"]>("listening");
    setState = set;
    return (
      <Composer defaultValue="Hello" onSubmit={onSubmit} handleRef={box}>
        <ComposerInput />
        <ComposerActions>
          <ComposerActionsEnd>
            <ComposerMic state={state} onToggle={() => set("stopping")} />
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
      </Composer>
    );
  }
  const screen = await render(<Speaking />);
  expect(document.querySelector(".ProseMirror")).toBeNull();
  box.current!.commitInterim("said early");
  (
    screen.getByRole("button", { name: "Send" }).element() as HTMLElement
  ).click();
  box.current!.clearInterim({ finished: true });
  setState("idle");
  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(onSubmit.mock.calls[0]![0]).toBe("Hello said early");
});
