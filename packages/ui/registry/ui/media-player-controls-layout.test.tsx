/**
 * MediaPlayerControls — layout measured with COMPILED CSS (like `transcript.test.tsx`): pins
 * never overlap and the time never runs under the controls, at the page's real font size. The
 * behaviour suite (`media-player-controls.test.tsx`) runs without the compiled theme on purpose.
 */
import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { MediaPlayerControls, type MediaMarker } from "./media-player-controls";

const SOURCE =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=";

afterEach(() => {
  document.documentElement.style.fontSize = "";
});

function Overlay({
  width,
  mediaRef,
  ...props
}: Partial<React.ComponentProps<typeof MediaPlayerControls>> & {
  width: number;
  mediaRef: React.RefObject<HTMLMediaElement | null>;
}) {
  return (
    <div style={{ width }}>
      <audio
        ref={mediaRef as React.Ref<HTMLAudioElement>}
        src={SOURCE}
        className="hidden"
      />
      <MediaPlayerControls
        mediaRef={mediaRef}
        label="Demo"
        variant="overlay"
        {...props}
      />
    </div>
  );
}

async function withDuration(media: HTMLMediaElement, seconds: number, at = 0) {
  Object.defineProperty(media, "duration", {
    configurable: true,
    value: seconds,
  });
  let time = at;
  Object.defineProperty(media, "currentTime", {
    configurable: true,
    get: () => time,
    set: (next: number) => {
      time = next;
    },
  });
  media.dispatchEvent(new Event("durationchange"));
  media.dispatchEvent(new Event("timeupdate"));
}

const pins = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>(
    '[data-slot="media-player-markers"] [data-media-marker]',
  ),
];

function expectApart(root: Element) {
  const boxes = pins(root).map((pin) => pin.getBoundingClientRect());
  for (let i = 1; i < boxes.length; i += 1)
    expect(boxes[i]!.left).toBeGreaterThanOrEqual(boxes[i - 1]!.right);
}

for (const rootFont of [16, 20]) {
  test(`wide pins never overlap at a ${rootFont}px root font`, async () => {
    document.documentElement.style.fontSize = `${rootFont}px`;
    const mediaRef = React.createRef<HTMLMediaElement>();
    const screen = await render(<Overlay width={1016} mediaRef={mediaRef} />);
    await withDuration(mediaRef.current!, 1000);
    const rail = screen.container
      .querySelector<HTMLElement>('[data-slot="media-player-progress"]')!
      .getBoundingClientRect().width;
    // Two "99+" pins 36px apart: a 16px root draws them ~31px wide (two pins), a 20px root ~38px
    // (they would overlap, so they share one).
    const seconds = (px: number) => (px / rail) * 1000;
    const markers: MediaMarker[] = [
      { at_ms: 100_000, label: "one", count: 100, id: "a" },
      {
        at_ms: Math.round((100 + seconds(36)) * 1000),
        label: "two",
        count: 100,
        id: "b",
      },
    ];
    await screen.rerender(
      <Overlay width={1016} mediaRef={mediaRef} markers={markers} />,
    );
    await expect
      .poll(() => pins(screen.container).length)
      .toBe(rootFont === 16 ? 2 : 1);
    expectApart(screen.container);
  });
}

for (const [width, rootFont, full] of [
  [320, 20, false],
  [400, 16, false],
  [400, 20, false],
  [900, 16, true],
] as const) {
  test(`at ${width}px (${rootFont}px root) an hour-long time never runs under the controls`, async () => {
    document.documentElement.style.fontSize = `${rootFont}px`;
    const mediaRef = React.createRef<HTMLMediaElement>();
    const screen = await render(
      <Overlay
        width={width}
        mediaRef={mediaRef}
        chapters={[
          { start_ms: 0, title: "Intro" },
          { start_ms: 600_000, title: "Main" },
        ]}
        qualityOptions={["720p", "1080p"]}
        onCaptionsToggle={() => {}}
        onFullscreenToggle={() => {}}
        onPictureInPictureToggle={() => {}}
      />,
    );
    await withDuration(mediaRef.current!, 7200, 3600);
    const time = () =>
      screen.container.querySelector<HTMLElement>(
        '[data-slot="media-player-time"]',
      )!;
    await expect
      .poll(() => time().firstChild?.textContent)
      .toBe(full ? "1:00:00 / 2:00:00" : "1:00:00");
    const controls = screen.container
      .querySelector<HTMLElement>('[data-slot="media-player-actions"]')!
      .children[1]!.getBoundingClientRect();
    expect(time().getBoundingClientRect().right).toBeLessThanOrEqual(
      controls.left,
    );
  });
}

test("merged pins never sit closer than a pin, and a shared reaction pin lists what it holds", async () => {
  const onMarkerSelect = vi.fn();
  const mediaRef = React.createRef<HTMLMediaElement>();
  const screen = await render(
    <Overlay
      width={1016}
      mediaRef={mediaRef}
      onMarkerSelect={onMarkerSelect}
      markers={[
        // A reaction then two comments a hair apart: the pins' final places must not overlap.
        { at_ms: 0, label: "👍 Ana", emoji: "👍" },
        { at_ms: 2_000, label: "Ravi: one", id: "c1" },
        { at_ms: 2_300, label: "Mo: two", id: "c2" },
        // Two reactions together: the pin shows the one most people gave and lists both.
        { at_ms: 60_000, label: "👍 Ana", emoji: "👍", count: 1, id: "r1" },
        {
          at_ms: 60_100,
          label: "❤️ ten people",
          emoji: "❤️",
          count: 10,
          id: "r2",
        },
      ]}
    />,
  );
  await withDuration(mediaRef.current!, 100);
  // The reaction and both comments as one pin (at the comment), the two reactions as another.
  await expect.poll(() => pins(screen.container).length).toBe(2);
  expectApart(screen.container);
  // The emoji most people gave, and how many gave it.
  const heart = pins(screen.container).find(
    (pin) => pin.textContent === "❤️ 10",
  )!;
  expect(heart.style.insetInlineStart).toBe("60.1%");
  await userEvent.click(heart);
  const choices = await vi.waitFor(() => {
    const found = [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="media-player-marker-choice"]',
      ),
    ];
    if (found.length !== 2) throw new Error("no list yet");
    return found;
  });
  await userEvent.click(choices.find((c) => c.textContent?.includes("ten"))!);
  expect(mediaRef.current!.currentTime).toBeCloseTo(60.1);
  expect(onMarkerSelect).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: "r2" }),
    expect.any(DOMRect),
  );
});

test("adding quality options while paused re-fits the readout", async () => {
  const mediaRef = React.createRef<HTMLMediaElement>();
  const props = { width: 400, mediaRef, onFullscreenToggle: () => {} };
  const screen = await render(<Overlay {...props} />);
  await withDuration(mediaRef.current!, 7200, 3600);
  const time = () =>
    screen.container.querySelector<HTMLElement>(
      '[data-slot="media-player-time"]',
    )!;
  await expect
    .poll(() => time().firstChild?.textContent)
    .toBe("1:00:00 / 2:00:00");
  // Nothing plays, so no time update arrives: the new buttons alone must re-fit it.
  await screen.rerender(
    <Overlay
      {...props}
      qualityOptions={["720p", "1080p"]}
      onCaptionsToggle={() => {}}
      onPictureInPictureToggle={() => {}}
      chapters={[
        { start_ms: 0, title: "Intro" },
        { start_ms: 600_000, title: "Main" },
      ]}
    />,
  );
  await expect.poll(() => time().firstChild?.textContent).toBe("1:00:00");
  const controls = screen.container
    .querySelector<HTMLElement>('[data-slot="media-player-actions"]')!
    .children[1]!.getBoundingClientRect();
  expect(time().getBoundingClientRect().right).toBeLessThanOrEqual(
    controls.left,
  );
});

test("at 320px with a large font every folded action is reachable through More", async () => {
  document.documentElement.style.fontSize = "20px";
  const onCaptionsToggle = vi.fn();
  const onQualityChange = vi.fn();
  const mediaRef = React.createRef<HTMLMediaElement>();
  const screen = await render(
    <Overlay
      width={320}
      mediaRef={mediaRef}
      qualityOptions={["720p", "1080p"]}
      onQualityChange={onQualityChange}
      onCaptionsToggle={onCaptionsToggle}
      onFullscreenToggle={() => {}}
      chapters={[
        { start_ms: 0, title: "Intro" },
        { start_ms: 600_000, title: "Main" },
      ]}
    />,
  );
  await withDuration(mediaRef.current!, 7200, 3600);
  const more = await vi.waitFor(() => {
    const found = screen.container.querySelector<HTMLElement>(
      '[data-slot="media-player-more"]',
    );
    if (!found) throw new Error("no More yet");
    return found;
  });
  expect(more.getAttribute("aria-label")).toBe("More Demo controls");
  // A 24px target at least.
  const box = more.getBoundingClientRect();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
  // Whatever left the row is in the menu.
  const inRow = (selector: string) =>
    screen.container.querySelector(selector) !== null;
  await userEvent.click(more);
  const menu = await vi.waitFor(() => {
    const node = document.querySelector<HTMLElement>(
      '[data-slot="dropdown-menu-content"]',
    );
    if (!node) throw new Error("menu not open");
    return node;
  });
  const items = () => menu.textContent ?? "";
  if (!inRow('button[aria-label="Demo quality"]'))
    expect(items()).toContain("Quality");
  if (!inRow('button[aria-label="Captions Demo"]'))
    expect(items()).toContain("Captions");
  if (!inRow('[data-slot="media-player-chapter-compact"]'))
    expect(items()).toContain("Chapters");
  if (!inRow('button[aria-label^="Playback speed"]'))
    expect(items()).toContain("Playback speed");
  // And it works from the keyboard: the captions item toggles.
  const captions = [
    ...menu.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]'),
  ].find((node) => node.textContent?.includes("Captions"));
  if (captions) {
    captions.focus();
    await userEvent.keyboard("{Enter}");
    expect(onCaptionsToggle).toHaveBeenCalled();
  }
  await userEvent.keyboard("{Escape}");
  // Still nothing under the controls.
  const time = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-player-time"]',
  )!;
  const controls = screen.container
    .querySelector<HTMLElement>('[data-slot="media-player-actions"]')!
    .children[1]!.getBoundingClientRect();
  expect(time.getBoundingClientRect().right).toBeLessThanOrEqual(controls.left);
});
