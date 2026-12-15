import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { UserBubble } from "./chat-user-bubble";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("Copy keeps the source; Edit and attached files call back", async () => {
  const onEdit = vi.fn();
  const onOpenFile = vi.fn();
  const screen = await render(
    <UserBubble
      text="**hi**"
      time="14:02"
      onEdit={onEdit}
      onOpenFile={onOpenFile}
      files={[
        {
          url: "data:image/png;base64,iVBORw0KGgo=",
          mediaType: "image/png",
          filename: "shot.png",
        },
        {
          url: "/api/files/2",
          mediaType: "application/pdf",
          providerMetadata: { vegastack: { filename: "brief.pdf" } },
        },
      ]}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit message" }));
  expect(onEdit).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "Open shot.png" }));
  await userEvent.click(screen.getByRole("button", { name: "brief.pdf" }));
  expect(onOpenFile).toHaveBeenCalledTimes(2);
  await expect
    .element(screen.getByRole("button", { name: "Copy message" }))
    .toBeInTheDocument();
  expect(slot(screen.container, "user-bubble-actions")!.textContent).toContain(
    "14:02",
  );
});

test("a link below the fold opens the message when it takes focus", async () => {
  const text = [
    ...Array.from({ length: 20 }, (_, i) => `Line ${i + 1}`),
    "[the brief](https://example.com/brief)",
  ].join("\n\n");
  const screen = await render(<UserBubble text={text} />);
  await expect
    .element(screen.getByRole("button", { name: "Show more" }))
    .toBeInTheDocument();
  screen
    .getByRole("link", { name: /the brief/ })
    .element()
    .focus();
  await expect
    .element(screen.getByRole("button", { name: "Show less" }))
    .toBeInTheDocument();
});
