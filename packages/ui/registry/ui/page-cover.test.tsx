import { expect, onTestFinished, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { COVER_DRAWINGS, coverArtSvg } from "@/components/ui/cover-art";
import { PageCover, PageCoverAction } from "@/components/ui/page-cover";

const picture = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="68" height="20"><rect width="68" height="20" fill="${color}"/></svg>`)}`;
const A = picture("red");
const B = picture("green");
const C = picture("blue");

const layers = (box: Element) => [
  ...box.querySelectorAll<HTMLElement>('[data-slot="page-cover-picture"]'),
];
const sources = (box: Element) =>
  layers(box).map((layer) => layer.querySelector("img")?.getAttribute("src"));
const fading = (box: Element) =>
  layers(box).at(-1)?.className.includes("motion-cover-fade");
/** The styles aren't loaded here, so an animation's end is said by hand. */
const ends = (element: Element) =>
  element.dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));

test("a picture that can't be loaded takes the old one's place, on a neutral ground without a tone", async () => {
  const screen = await render(<PageCover src={A} tone="dark" />);
  const box = screen.container;
  await screen.rerender(<PageCover src="/no-such-picture.png" tone="dark" />);
  await vi.waitFor(() => expect(fading(box)).toBe(true));
  ends(layers(box).at(-1)!);
  await vi.waitFor(() => expect(layers(box)).toHaveLength(1));
  expect(box.querySelector("img")).toBeNull();
  expect(layers(box)[0]!.className).toContain("bg-muted");
  expect(
    box.querySelector('[data-slot="page-cover"]')!.hasAttribute("data-tone"),
  ).toBe(false);
});

test("changed again while the last one fades in, the next fades over that one and never back to the first", async () => {
  const screen = await render(<PageCover src={A} />);
  const box = screen.container;
  await screen.rerender(<PageCover src={B} />);
  await vi.waitFor(() => expect(fading(box)).toBe(true));
  await screen.rerender(<PageCover src={C} />);
  expect(sources(box)).toEqual([B, C]);
  await vi.waitFor(() => expect(fading(box)).toBe(true));
  // Back to the one it comes from, also while it fades.
  await screen.rerender(<PageCover src={B} />);
  expect(sources(box)).toEqual([C, B]);
  await vi.waitFor(() => expect(fading(box)).toBe(true));
});

test("taken away by keyboard, its actions stay out of reach until it has closed, and the focus goes on to the title or where the host says", async () => {
  const add = { current: null as HTMLButtonElement | null };
  const page = (src: string | null, host = false) => (
    <main>
      <PageCover
        src={src}
        finalFocus={host ? add : undefined}
        actions={<PageCoverAction>Remove</PageCoverAction>}
      />
      <h1>Plan</h1>
      {src ? null : (
        <button type="button" ref={add}>
          Add cover
        </button>
      )}
    </main>
  );
  for (const host of [false, true]) {
    const screen = await render(page(A, host));
    const box = screen.container;
    const group = box.querySelector<HTMLElement>('[role="group"]')!;
    await userEvent.keyboard("{Tab}");
    expect(group.contains(document.activeElement)).toBe(true);
    await screen.rerender(page(null, host));
    expect(group.isConnected).toBe(true);
    expect(group.inert).toBe(true);
    ends(box.querySelector('[data-slot="page-cover"] > div')!);
    await vi.waitFor(() =>
      expect(document.activeElement?.textContent).toBe(
        host ? "Add cover" : "Plan",
      ),
    );
    expect(box.querySelector('[data-slot="page-cover"]')).toBeNull();
    if (!host) {
      await userEvent.keyboard("{Tab}");
      expect(document.activeElement?.textContent).toBe("Add cover");
      expect(box.querySelector("h1")!.hasAttribute("tabindex")).toBe(false);
    }
    await screen.unmount();
  }
});

test("taken away with the mouse, the focus stays out of the title", async () => {
  const page = (src: string | null) => (
    <main>
      <PageCover
        src={src}
        actions={<PageCoverAction>Remove</PageCoverAction>}
      />
      <h1 contentEditable suppressContentEditableWarning>
        Plan
      </h1>
    </main>
  );
  const screen = await render(page(A));
  const box = screen.container;
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  await screen.rerender(page(null));
  ends(box.querySelector('[data-slot="page-cover"] > div')!);
  await vi.waitFor(() =>
    expect(box.querySelector('[data-slot="page-cover"]')).toBeNull(),
  );
  await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
  expect(document.activeElement).toBe(document.body);
});

test("an own picture has its tone only once it shows, and until then what shows keeps its own", async () => {
  // An address that never answers.
  const slow = await render(
    <PageCover src="http://192.0.2.1/a.png" tone="dark" />,
  );
  expect(
    slow.container
      .querySelector('[data-slot="page-cover"]')!
      .hasAttribute("data-tone"),
  ).toBe(false);
  await slow.unmount();
  const screen = await render(<PageCover src={A} tone="light" />);
  const box = screen.container;
  const cover = box.querySelector('[data-slot="page-cover"]')!;
  const tone = () => cover.getAttribute("data-tone");
  await vi.waitFor(() => expect(tone()).toBe("light"));
  // A tone that comes later is its own too, and stays while the next picture is on its way.
  await screen.rerender(<PageCover src={A} tone="dark" />);
  await screen.rerender(
    <PageCover src="http://192.0.2.1/b.png" tone="light" />,
  );
  expect(tone()).toBe("dark");
  await screen.rerender(<PageCover src={A} tone="light" />);
  await vi.waitFor(() => expect(tone()).toBe("light"));
  const seen: unknown[] = [];
  const observer = new MutationObserver(() => seen.push([tone(), fading(box)]));
  observer.observe(cover, { attributeFilter: ["data-tone"] });
  onTestFinished(() => observer.disconnect());
  await screen.rerender(<PageCover src={B} tone="dark" />);
  await vi.waitFor(() => expect(tone()).toBe("dark"));
  await vi.waitFor(() => expect(seen).toEqual([["dark", true]]));
});

test("every drawing names what stands inside it after itself, and a name that is none of ours draws nothing", async () => {
  const seen = new Set<string>();
  for (const { name } of COVER_DRAWINGS) {
    const svg = await coverArtSvg(name);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!);
    for (const id of ids) {
      expect(id.startsWith(`${name}-`), id).toBe(true);
      expect(seen.has(id), id).toBe(false);
      seen.add(id);
    }
    for (const [, used] of svg.matchAll(/url\(#([^)]+)\)/g))
      expect(ids).toContain(used);
  }
  expect(await coverArtSvg("gone")).toBeUndefined();
});
