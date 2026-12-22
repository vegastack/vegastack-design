import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ImageTile, ImageTileGroup } from "./image-tile";

const PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * `later`: the host removes the tile once its own work is done, not in the click. `stable`: each
 * tile keeps its key when another goes.
 */
function Images({
  later = false,
  stable = false,
}: {
  later?: boolean;
  stable?: boolean;
}) {
  const [names, setNames] = React.useState(["one", "two", "three"]);
  const add = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      {names.length ? (
        <ImageTileGroup aria-label="Images" finalFocus={() => add.current}>
          {names.map((name, i) => (
            <ImageTile
              // An index in the key remounts the tiles after the removed one, as a host may.
              key={stable ? name : `${name}-${i}`}
              src={PIXEL}
              alt={name}
              removeLabel={`Remove ${name}`}
              onRemove={() => {
                const remove = () =>
                  setNames((all) => all.filter((n) => n !== name));
                if (later) setTimeout(remove, 50);
                else remove();
              }}
            />
          ))}
        </ImageTileGroup>
      ) : null}
      <button type="button" ref={add}>
        Add image
      </button>
      <button type="button">Elsewhere</button>
    </>
  );
}

const focused = (name: string) =>
  vi.waitFor(() =>
    expect(
      document.activeElement?.getAttribute("aria-label") ??
        document.activeElement?.textContent,
    ).toBe(name),
  );

test("focus goes to the next tile's remove button, then the one before, then the host's own control", async () => {
  const screen = await render(<Images />);
  const remove = (name: string) =>
    screen.getByRole("button", { name: `Remove ${name}` });
  (remove("two").element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await focused("Remove three");
  await userEvent.keyboard("{Enter}");
  await focused("Remove one");
  await userEvent.keyboard("{Enter}");
  await focused("Add image");
});

test("a tile removed later moves focus then, and never takes it from where the person went", async () => {
  const screen = await render(<Images later />);
  await screen.getByRole("button", { name: "Remove one" }).click();
  await focused("Remove two");
  await screen.getByRole("button", { name: "Remove two" }).click();
  (screen.getByText("Elsewhere").element() as HTMLElement).focus();
  await expect
    .element(screen.getByRole("button", { name: "Remove two" }))
    .not.toBeInTheDocument();
  await focused("Elsewhere");
});

test("a tile removed later leaves focus on another tile's remove button", async () => {
  const screen = await render(<Images later stable />);
  await screen.getByRole("button", { name: "Remove one" }).click();
  (
    screen
      .getByRole("button", { name: "Remove three" })
      .element() as HTMLElement
  ).focus();
  await expect
    .element(screen.getByRole("button", { name: "Remove one" }))
    .not.toBeInTheDocument();
  await focused("Remove three");
});
