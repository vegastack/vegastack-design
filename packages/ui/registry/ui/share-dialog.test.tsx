import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import "../../test/stacking.css";
// The block's demo is this suite's stateful fixture: it wires the dialog to sample state, so a
// level change, a removal or a publish round-trips the way a host app's would.
import { ShareDemo } from "../blocks/share-01/components/share-demo";
import { ShareDialog } from "./share-dialog";

afterEach(async () => {
  await page.viewport(414, 896);
});

test("share-dialog invite mode: the level beside the input, Notify on, a message, Invite adds them", async () => {
  await page.viewport(1280, 900);
  const screen = await render(
    <ShareDemo
      defaultOpen
      invitees={[{ id: "u5", name: "Lena Ortiz", email: "lena@acme.com" }]}
    />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  await expect
    .element(dialog.getByRole("checkbox", { name: "Notify people" }))
    .toBeChecked();
  await expect
    .element(
      dialog.getByRole("button", { name: "Access for new people: Can view" }),
    )
    .toBeVisible();
  await expect
    .element(dialog.getByRole("textbox", { name: "Add a message" }))
    .toBeVisible();
  await expect
    .element(dialog.getByText("People with access"))
    .not.toBeInTheDocument();
  await dialog
    .getByRole("button", { name: "Give access", exact: true })
    .click();
  await expect.element(dialog.getByText("People with access")).toBeVisible();
  await expect.element(dialog.getByText("Lena Ortiz")).toBeVisible();
});

test("share-dialog Publish: only the switch publishes; then copy, reset, expiry and a confirmed stop", async () => {
  await page.viewport(1280, 900);
  const screen = await render(<ShareDemo defaultOpen defaultTab="publish" />);
  const dialog = screen.getByRole("dialog", { name: "Share" });
  const toggle = dialog.getByRole("switch", { name: "Publish to the web" });
  await expect.element(toggle).not.toBeChecked();
  await expect
    .element(dialog.getByRole("button", { name: "Copy public link" }))
    .not.toBeInTheDocument();
  await toggle.click();
  await expect
    .element(dialog.getByRole("textbox", { name: "Public link" }))
    .toHaveValue("https://app.acme.com/s/k3J9xQ2");
  await expect
    .element(dialog.getByRole("button", { name: "Copy public link" }))
    .toBeVisible();
  // Reset asks first, like Stop publishing: the live link stops at once.
  await dialog.getByRole("button", { name: "Reset link" }).click();
  const reset = screen.getByRole("alertdialog", {
    name: "Reset the public link?",
  });
  await expect.element(reset).toBeVisible();
  await reset.getByRole("button", { name: "Cancel" }).click();
  await expect
    .element(dialog.getByRole("textbox", { name: "Public link" }))
    .toHaveValue("https://app.acme.com/s/k3J9xQ2");
  await dialog.getByRole("button", { name: "Reset link" }).click();
  await screen
    .getByRole("alertdialog", { name: "Reset the public link?" })
    .getByRole("button", { name: "Reset link" })
    .click();
  await expect
    .element(dialog.getByRole("textbox", { name: "Public link" }))
    .toHaveValue("https://app.acme.com/s/Pw7mT4c");
  // A link that expires says when, not only the preset.
  await dialog.getByRole("combobox", { name: "Expires" }).click();
  await screen.getByRole("option", { name: "1 day" }).click();
  await expect
    .poll(
      () =>
        document.querySelector('[data-slot="share-public-link-expires-at"]')
          ?.textContent,
    )
    .toMatch(/^Until \w{3} \d{1,2}.+\d:\d{2}/);
  expect(
    document
      .querySelector('[data-slot="share-public-link-expires-at"] time')
      ?.getAttribute("datetime"),
  ).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  // Stop publishing sits in the Publish tab's own footer, with what stays private.
  const stop = dialog.getByRole("button", { name: "Stop publishing" });
  expect(
    stop.element().closest('[data-slot="share-publish-footer"]')?.textContent,
  ).toContain("Comments and version history stay private.");
  await stop.click();
  const confirm = screen.getByRole("alertdialog", { name: "Stop publishing?" });
  await expect.element(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Stop publishing" }).click();
  await expect
    .element(dialog.getByRole("textbox", { name: "Public link" }))
    .not.toBeInTheDocument();
  await expect.element(toggle).not.toBeChecked();
});

test("share-dialog read-only viewer: no invite row, no menus, the published link to copy", async () => {
  await page.viewport(1280, 900);
  const screen = await render(
    <ShareDemo defaultOpen readOnly publicLinkOn defaultTab="publish" />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  expect(
    dialog.element().querySelector('[data-slot="people-picker"]'),
  ).toBeNull();
  expect(dialog.element().querySelector("[data-permission-menu]")).toBeNull();
  await expect
    .element(dialog.getByRole("switch", { name: "Publish to the web" }))
    .not.toBeInTheDocument();
  await expect
    .element(dialog.getByRole("button", { name: "Stop publishing" }))
    .not.toBeInTheDocument();
  await expect
    .element(dialog.getByRole("button", { name: "Copy public link" }))
    .toBeVisible();
  await dialog.getByRole("tab", { name: "Share" }).click();
  await expect.element(dialog.getByText("Anand Iyer")).toBeVisible();
});

const LEVELS = [
  { value: "edit", label: "Can edit" },
  { value: "view", label: "Can view" },
];
const PRIYA = { id: "u2", name: "Priya Shah", email: "priya@acme.com" };
const LENA = { id: "u5", name: "Lena Ortiz", email: "lena@acme.com" };
const OMAR = { id: "u6", name: "Omar Haddad", email: "omar@acme.com" };

test("share-dialog defaultInvitees is reactive and keeps edits until it changes", async () => {
  await page.viewport(1280, 900);
  const props = {
    open: true,
    levels: LEVELS,
    people: [],
    search: () => Promise.resolve({ items: [PRIYA, LENA, OMAR] }),
  };
  // The picker's trigger reads the chosen names.
  const chosen = () =>
    document.querySelector('[data-slot="people-picker"]')?.textContent ?? "";
  const chip = (name: string) => ({
    has: () => vi.waitFor(() => expect(chosen()).toContain(name)),
    gone: () => vi.waitFor(() => expect(chosen()).not.toContain(name)),
  });
  const screen = await render(<ShareDialog {...props} defaultInvitees={[]} />);
  const dialog = screen.getByRole("dialog", { name: "Share" });
  await expect.element(dialog.getByText("People with access")).toBeVisible();

  // The prop changes: the chips follow it and the dialog is in invite mode.
  await screen.rerender(<ShareDialog {...props} defaultInvitees={[PRIYA]} />);
  await chip("Priya Shah").has();
  await expect
    .element(dialog.getByRole("checkbox", { name: "Notify people" }))
    .toBeVisible();

  // A new array with the same people is not a change; the viewer's edit stays.
  await dialog.getByRole("button", { name: "Add people or groups" }).click();
  await screen
    .getByRole("combobox", { name: "Search people or groups" })
    .fill("Lena");
  await screen.getByRole("option", { name: /Lena Ortiz/ }).click();
  await userEvent.keyboard("{Escape}");
  await chip("Lena Ortiz").has();
  await screen.rerender(<ShareDialog {...props} defaultInvitees={[PRIYA]} />);
  await chip("Lena Ortiz").has();
  await chip("Priya Shah").has();

  // A different prop replaces them.
  await screen.rerender(<ShareDialog {...props} defaultInvitees={[OMAR]} />);
  await chip("Omar Haddad").has();
  await chip("Priya Shah").gone();
  await chip("Lena Ortiz").gone();
});

test("share-dialog canPublish gates the Publish controls apart from canManage", async () => {
  await page.viewport(1280, 900);
  const base = {
    open: true,
    defaultTab: "publish" as const,
    levels: LEVELS,
    people: [],
    search: () => Promise.resolve({ items: [PRIYA] }),
    publicLink: {
      url: "https://app.acme.com/s/k3J9xQ2",
      expires: "7d" as const,
    },
  };
  // A manager who may not publish: the invite row stays, the publish controls go.
  const screen = await render(<ShareDialog {...base} canPublish={false} />);
  const dialog = screen.getByRole("dialog", { name: "Share" });
  await expect
    .element(dialog.getByRole("switch", { name: "Publish to the web" }))
    .not.toBeInTheDocument();
  await expect
    .element(dialog.getByRole("button", { name: "Stop publishing" }))
    .not.toBeInTheDocument();
  await expect
    .element(dialog.getByRole("button", { name: "Copy public link" }))
    .toBeVisible();
  expect(
    dialog.element().querySelector('[data-slot="people-picker"]'),
  ).not.toBeNull();

  // A viewer who may publish but not manage access: the switch, no invite row.
  await screen.rerender(<ShareDialog {...base} canManage={false} canPublish />);
  await expect
    .element(dialog.getByRole("switch", { name: "Publish to the web" }))
    .toBeChecked();
  await expect
    .element(dialog.getByRole("button", { name: "Stop publishing" }))
    .toBeVisible();
  expect(
    dialog.element().querySelector('[data-slot="people-picker"]'),
  ).toBeNull();

  // Unset, it follows canManage.
  await screen.rerender(<ShareDialog {...base} canManage={false} />);
  await expect
    .element(dialog.getByRole("switch", { name: "Publish to the web" }))
    .not.toBeInTheDocument();
});

const shareLevels = [
  { value: "full", label: "Full access" },
  { value: "edit", label: "Can edit" },
  { value: "view", label: "Can view" },
];

test("share-dialog: Who can see this is the summary at the top, closed at first, and asks for its rows when opened", async () => {
  await page.viewport(1280, 900);
  const onAudienceOpenChange = vi.fn();
  const screen = await render(
    <ShareDialog
      defaultOpen
      levels={shareLevels}
      people={[{ id: "u1", person: { name: "Asha Rao" }, level: "view" }]}
      search={async () => ({ items: [] })}
      audienceCount={31}
      onAudienceOpenChange={onAudienceOpenChange}
      audience={<p>Everyone in Product · 28</p>}
    />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  const trigger = dialog.getByRole("button", {
    name: "Show Who can see this · 31 people",
  });
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  // UXP-25: the summary comes first — above the invite row and the people list.
  const body = document.querySelector('[data-slot="share-dialog-body"]')!;
  expect(body.firstElementChild?.getAttribute("data-slot")).toBe(
    "share-audience",
  );
  await trigger.click();
  expect(onAudienceOpenChange).toHaveBeenLastCalledWith(true);
  await expect
    .element(dialog.getByText("Everyone in Product · 28"))
    .toBeVisible();
});

test("share-dialog: publishExposure says what the link exposes; onPublishRequest can keep it off", async () => {
  await page.viewport(1280, 900);
  const onCreatePublicLink = vi.fn();
  let answer = false;
  const onPublishRequest = vi.fn(async () => answer);
  const screen = await render(
    <ShareDialog
      defaultOpen
      defaultTab="publish"
      levels={shareLevels}
      people={[]}
      publishExposure="Anyone with the link can view this page and 12 pages inside, without signing in."
      onPublishRequest={onPublishRequest}
      onCreatePublicLink={onCreatePublicLink}
    />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  await expect
    .element(
      dialog.getByText("this page and 12 pages inside", { exact: false }),
    )
    .toBeVisible();
  const toggle = dialog.getByRole("switch", { name: "Publish to the web" });
  await toggle.click();
  await vi.waitFor(() => expect(onPublishRequest).toHaveBeenCalledTimes(1));
  expect(onCreatePublicLink).not.toHaveBeenCalled();
  answer = true;
  await toggle.click();
  await vi.waitFor(() => expect(onCreatePublicLink).toHaveBeenCalledTimes(1));
});

test("share-dialog: without public links the Share tab shows, even when Publish was asked for or chosen", async () => {
  await page.viewport(1280, 900);
  const base = {
    open: true,
    levels: shareLevels,
    people: [],
    search: () => Promise.resolve({ items: [PRIYA] }),
  };
  const screen = await render(
    <ShareDialog {...base} defaultTab="publish" publicLinkAvailable={false} />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  const picker = () =>
    dialog.element().querySelector<HTMLElement>('[data-slot="people-picker"]');
  await vi.waitFor(() =>
    expect(picker()?.checkVisibility({ visibilityProperty: true })).toBe(true),
  );
  // Publish chosen, then public links go away: Share takes over.
  await screen.rerender(<ShareDialog {...base} defaultTab="publish" />);
  await expect
    .element(dialog.getByRole("switch", { name: "Publish to the web" }))
    .toBeVisible();
  await screen.rerender(
    <ShareDialog {...base} defaultTab="publish" publicLinkAvailable={false} />,
  );
  await vi.waitFor(() =>
    expect(picker()?.checkVisibility({ visibilityProperty: true })).toBe(true),
  );
});

test("share-dialog messageMaxLength: nothing is cut; past the limit the host's message shows and Invite waits", async () => {
  await page.viewport(1280, 900);
  const onInvite = vi.fn();
  const screen = await render(
    <ShareDialog
      defaultOpen
      levels={[{ value: "view", label: "Can view" }]}
      people={[]}
      canManage
      search={() => Promise.resolve({ items: [] })}
      defaultInvitees={[{ id: "u5", name: "Lena Ortiz" }]}
      onInvite={onInvite}
      messageMaxLength={10}
      messageMaxLengthMessage={(n) =>
        `Message can be up to 10 characters. Remove ${n} to send.`
      }
    />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  const message = dialog.getByRole("textbox", { name: "Add a message" });
  await expect.element(message).not.toHaveAttribute("maxlength");
  await userEvent.type(message, "Hello there, Lena");
  await expect.element(message).toHaveValue("Hello there, Lena");
  await expect
    .element(
      dialog.getByText("Message can be up to 10 characters. Remove 7 to send."),
    )
    .toBeVisible();
  await expect.element(message).toHaveAttribute("aria-invalid", "true");
  expect(
    document.querySelector('[data-slot="share-invite-message-counter"]')
      ?.textContent,
  ).toContain("17/10");
  await dialog
    .getByRole("button", { name: "Give access", exact: true })
    .click({ force: true });
  expect(onInvite).not.toHaveBeenCalled();
});

test("share-dialog: Notify is locked while an invite sends, and open again after a failed one", async () => {
  await page.viewport(1280, 900);
  let finish: (saved: boolean) => void = () => {};
  const onInvite = vi.fn(
    () => new Promise<boolean>((resolve) => (finish = resolve)),
  );
  const screen = await render(
    <ShareDialog
      defaultOpen
      levels={LEVELS}
      people={[]}
      search={() => Promise.resolve({ items: [] })}
      defaultInvitees={[LENA]}
      onInvite={onInvite}
    />,
  );
  const dialog = screen.getByRole("dialog", { name: "Share" });
  const notify = dialog.getByRole("checkbox", { name: "Notify people" });
  await dialog
    .getByRole("button", { name: "Give access", exact: true })
    .click();
  await expect.element(notify).toBeDisabled();
  await notify.click({ force: true });
  await expect.element(notify).toBeChecked();
  finish(false);
  await expect.element(notify).toBeEnabled();
  await expect.element(notify).toBeChecked();
});

test("share-dialog onTabChange: the shown tab on opening and on each switch, never while closed", async () => {
  await page.viewport(1280, 900);
  const seen: string[] = [];
  const dialogWith = (props: {
    open: boolean;
    publicLinkAvailable?: boolean;
  }) => (
    <ShareDialog
      {...props}
      defaultTab="publish"
      levels={LEVELS}
      people={[]}
      onTabChange={(tab) => seen.push(tab)}
    />
  );
  const screen = await render(dialogWith({ open: false }));
  expect(seen).toEqual([]);
  await screen.rerender(dialogWith({ open: true }));
  await vi.waitFor(() => expect(seen).toEqual(["publish"]));
  const dialog = screen.getByRole("dialog", { name: "Share" });
  await dialog.getByRole("tab", { name: "Share" }).click();
  await vi.waitFor(() => expect(seen).toEqual(["publish", "share"]));
  await dialog.getByRole("tab", { name: "Publish" }).click();
  await vi.waitFor(() => expect(seen).toEqual(["publish", "share", "publish"]));
  // Public links go away: Share takes over, and the host hears it.
  await screen.rerender(dialogWith({ open: true, publicLinkAvailable: false }));
  await vi.waitFor(() =>
    expect(seen).toEqual(["publish", "share", "publish", "share"]),
  );
});
