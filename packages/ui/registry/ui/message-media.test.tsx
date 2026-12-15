import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { MessageMedia, formatMediaMoment } from "./message-media";

test("images open by name, a still plays from its moment, a streaming part shows its box", async () => {
  const onSeek = vi.fn();
  const frames = {
    kind: "frames" as const,
    url: "",
    name: "R-12",
    frames: [{ url: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", at: 83 }],
  };
  const screen = await render(
    <MessageMedia
      items={[
        {
          kind: "image",
          url: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
          name: "Hero.png",
        },
        frames,
      ]}
      pending={1}
      onSeek={onSeek}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Open Hero.png" }))
    .toBeVisible();
  await screen.getByRole("button", { name: "Play from 1:23" }).click();
  expect(onSeek).toHaveBeenCalledWith(frames, 83);
  await expect
    .element(screen.getByRole("status", { name: "Loading media" }))
    .toBeInTheDocument();
  expect(formatMediaMoment(3723)).toBe("1:02:03");
  await expectNoA11yViolations(screen.container);
});
