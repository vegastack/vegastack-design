import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  MediaDock,
  type MediaDockActions,
  type MediaDockMarker,
} from "./media-dock";
import { AudioPlayerProvider, useGlobalPlayer } from "./audio-player-global";
import { VideoPlayer } from "./video-player";

const SOURCE =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=";

// The wide bar, and a dispatched event has no live pointer to capture.
beforeEach(async () => {
  await page.viewport(1024, 768);
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {});
});

/** A writable clock and length: the engines clamp the native setter without a real timeline. */
function stubMedia(
  media: HTMLMediaElement,
  state: { currentTime?: number; duration?: number },
) {
  if (state.currentTime != null)
    Object.defineProperty(media, "currentTime", {
      configurable: true,
      writable: true,
      value: state.currentTime,
    });
  media.dispatchEvent(new Event("timeupdate"));
  if (state.duration != null) {
    Object.defineProperty(media, "duration", {
      configurable: true,
      value: state.duration,
    });
    media.dispatchEvent(new Event("durationchange"));
  }
}

function stubPlayback(media: HTMLMediaElement) {
  let paused = true;
  Object.defineProperty(media, "paused", {
    configurable: true,
    get: () => paused,
  });
  const play = vi.spyOn(media, "play").mockImplementation(() => {
    paused = false;
    media.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  const pause = vi.spyOn(media, "pause").mockImplementation(() => {
    paused = true;
    media.dispatchEvent(new Event("pause"));
  });
  return { play, pause };
}

async function renderDock(
  props: Partial<React.ComponentProps<typeof MediaDock>> = {},
) {
  const mediaRef = React.createRef<HTMLMediaElement>();
  const onSeek = vi.fn();
  const screen = await render(
    // Room above the bar for its pins.
    <div style={{ paddingTop: 80 }}>
      <MediaDock
        source={{ src: SOURCE, kind: "audio", title: "Halo weekly" }}
        mediaRef={mediaRef}
        onSeek={onSeek}
        {...props}
      />
    </div>,
  );
  const media = mediaRef.current!;
  stubMedia(media, { currentTime: 30, duration: 120 });
  return { screen, media, onSeek, ...stubPlayback(media) };
}

test("plays and pauses from the play button, and skips 10 seconds back and forward", async () => {
  const { screen, media, onSeek, play, pause } = await renderDock();
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  expect(play).toHaveBeenCalledOnce();
  await userEvent.click(
    screen.getByRole("button", { name: "Pause Halo weekly" }),
  );
  expect(pause).toHaveBeenCalledOnce();

  await userEvent.click(
    screen.getByRole("button", { name: "Forward 10 seconds" }),
  );
  expect(media.currentTime).toBe(40);
  await userEvent.click(
    screen.getByRole("button", { name: "Back 10 seconds" }),
  );
  expect(media.currentTime).toBe(30);
  expect(onSeek).toHaveBeenLastCalledWith(30);
});

test("K plays and pauses, J and L skip 10 seconds, from any control in the dock", async () => {
  const { screen, media, play, pause } = await renderDock();
  screen.getByRole("button", { name: "Back 10 seconds" }).element().focus();
  await userEvent.keyboard("k");
  expect(play).toHaveBeenCalledOnce();
  await userEvent.keyboard("k");
  expect(pause).toHaveBeenCalledOnce();
  await userEvent.keyboard("l");
  expect(media.currentTime).toBe(40);
  await userEvent.keyboard("j");
  await userEvent.keyboard("j");
  expect(media.currentTime).toBe(20);
});

test("the rail is a slider: the arrows move 5 seconds, Home and End go to the ends", async () => {
  const { screen, media, onSeek } = await renderDock();
  const rail = screen.getByRole("slider", { name: "Seek" });
  await expect.element(rail).toHaveAttribute("aria-valuemax", "120");
  rail.element().focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(media.currentTime).toBe(35);
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(media.currentTime).toBe(25);
  await userEvent.keyboard("{End}");
  expect(media.currentTime).toBe(120);
  await userEvent.keyboard("{Home}");
  expect(media.currentTime).toBe(0);
  expect(onSeek).toHaveBeenLastCalledWith(0);
});

test("a pin seeks to its moment", async () => {
  const { screen, media, onSeek } = await renderDock({
    markers: [{ at: 72, label: "Priya: the decision" }],
  });
  await userEvent.click(
    screen.getByRole("button", { name: /Priya: the decision/ }),
  );
  expect(media.currentTime).toBe(72);
  expect(onSeek).toHaveBeenLastCalledWith(72);
});

test("the speed button steps through the rates", async () => {
  const { screen, media } = await renderDock();
  await userEvent.click(
    screen.getByRole("button", { name: "Playback speed 1×" }),
  );
  expect(media.playbackRate).toBe(1.25);
  await expect
    .element(screen.getByRole("button", { name: "Playback speed 1.25×" }))
    .toBeVisible();
});

test("a lazy source resolves once, on the first play", async () => {
  const resolve = vi.fn(() => Promise.resolve(SOURCE));
  const mediaRef = React.createRef<HTMLMediaElement>();
  const screen = await render(
    <MediaDock
      source={{ src: resolve, kind: "audio", title: "Halo weekly" }}
      mediaRef={mediaRef}
    />,
  );
  const media = mediaRef.current!;
  expect(media.getAttribute("src")).toBeNull();
  const { play } = stubPlayback(media);
  expect(resolve).not.toHaveBeenCalled();
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  await vi.waitFor(() => expect(play).toHaveBeenCalledOnce());
  expect(media.getAttribute("src")).toBe(SOURCE);
  await userEvent.click(
    screen.getByRole("button", { name: "Pause Halo weekly" }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  await vi.waitFor(() => expect(play).toHaveBeenCalledTimes(2));
  expect(resolve).toHaveBeenCalledOnce();
});

test("a video frame stays 16:9 when the 40vh cap binds, on the scrim", async () => {
  const screen = await render(
    <div style={{ width: 4000 }}>
      <MediaDock source={{ src: SOURCE, kind: "video", title: "Site walk" }} />
    </div>,
  );
  const video = screen.container.querySelector<HTMLVideoElement>(
    '[data-slot="media-dock-video"]',
  )!;
  const box = video.getBoundingClientRect();
  const cap = window.innerHeight * 0.4;
  expect(box.height).toBeLessThanOrEqual(cap + 1);
  expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
  expect(video.className).toContain("bg-scrim");
});

test("the rail draws only the bars that fit, so the whole recording shows", async () => {
  const { screen } = await renderDock({ style: { width: 340 } });
  const rail = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-dock-rail"]',
  )!;
  // A bar every 5px.
  await vi.waitFor(() =>
    expect(Number(rail.dataset.bars)).toBe(Math.floor(rail.clientWidth / 5)),
  );
  await vi.waitFor(() => {
    const bars = rail.querySelectorAll("span");
    const played = rail.querySelectorAll("span[data-played]");
    expect(played.length / bars.length).toBeCloseTo(0.25, 1);
  });
  expect(rail.scrollWidth).toBeLessThanOrEqual(rail.clientWidth);
});

test("never more bars than levels: each bar sits over its own slice of the rail", async () => {
  const { screen } = await renderDock({
    style: { width: 700 },
    peaks: Array.from({ length: 20 }, (_, i) => (i % 4) * 60),
  });
  const rail = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-dock-rail"]',
  )!;
  await vi.waitFor(() => expect(Number(rail.dataset.bars)).toBe(20));
  const box = rail.getBoundingClientRect();
  const bars = [...rail.querySelectorAll<HTMLElement>("span")];
  // Bar i is centred at (i + ½) / 20 of the rail: a seek, the dark part and the bar agree.
  bars.forEach((bar, i) => {
    const b = bar.getBoundingClientRect();
    const centre = (b.left + b.right) / 2 - box.left;
    expect(Math.abs(centre - ((i + 0.5) / 20) * box.width)).toBeLessThan(3);
  });
});

test("a skipped stretch leaves the time, the length and the seeks: its edges are one moment", async () => {
  // 20 to 60 of 120 seconds is skipped: people hear 80 seconds, and 0:20 is where it jumps.
  const { screen, media, onSeek, play } = await renderDock({
    skipRanges: [[20, 60]],
    markers: [
      { at: 40, label: "In the skipped part" },
      { at: 70, label: "After it" },
    ],
  });
  const rail = screen.getByRole("slider", { name: "Seek" });
  await expect.element(rail).toHaveAttribute("aria-valuemax", "80");
  await expect
    .element(screen.getByRole("button", { name: /After it/ }))
    .toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /In the skipped part/ }).query(),
  ).toBe(null);
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  expect(play).toHaveBeenCalled();

  // Playback reaching the start edge carries on from the far one.
  media.currentTime = 20;
  media.dispatchEvent(new Event("timeupdate"));
  await vi.waitFor(() => expect(media.currentTime).toBeCloseTo(60, 1));
  media.dispatchEvent(new Event("timeupdate"));
  await expect.element(rail).toHaveAttribute("aria-valuetext", "0:20 of 1:20");

  // 5 seconds back from the far edge is 5 seconds of what people hear: 0:15.
  rail.element().focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(media.currentTime).toBeCloseTo(15, 1);
  // And 10 forward crosses it: 15 → 0:25 heard, 65 on the media's clock.
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(media.currentTime).toBeCloseTo(65, 1);
  expect(onSeek).toHaveBeenLastCalledWith(media.currentTime);
});

test("a chosen stretch comes from a drag or from I and O, on the media's clock", async () => {
  const onRangeChange = vi.fn();
  const { screen, media } = await renderDock({ onRangeChange });
  screen.getByRole("slider", { name: "Seek" }).element().focus();
  await userEvent.keyboard("i");
  expect(onRangeChange).toHaveBeenLastCalledWith([30, 120]);
  await userEvent.keyboard("o");
  expect(onRangeChange).toHaveBeenLastCalledWith([0, 30]);
  expect(media.currentTime).toBe(30);
});

test("a stretch that ends where a skipped one starts stays on its near side", async () => {
  const onRangeChange = vi.fn();
  const { screen } = await renderDock({
    skipRanges: [[60, 100]],
    onRangeChange,
  });
  const area = await vi.waitFor(() => {
    const found = screen.container.querySelector<HTMLElement>(
      '[data-slot="media-player-range-select"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  const box = area.getBoundingClientRect();
  // 80 seconds are heard; 60 of them sit before the skipped stretch.
  const at = (seconds: number) => ({
    bubbles: true,
    button: 0,
    pointerId: 1,
    clientX: box.left + (seconds / 80) * box.width,
    clientY: box.top + box.height / 2,
  });
  area.dispatchEvent(new PointerEvent("pointerdown", at(20)));
  area.dispatchEvent(new PointerEvent("pointermove", at(60)));
  area.dispatchEvent(new PointerEvent("pointerup", at(60)));
  await vi.waitFor(() => expect(onRangeChange).toHaveBeenCalled());
  const [from, to] = onRangeChange.mock.lastCall![0] as [number, number];
  expect(from).toBeCloseTo(20, 0);
  expect(to).toBeCloseTo(60, 0);
});

test("a pin hands back its own marker and its box; C comments at the playhead", async () => {
  const marker: MediaDockMarker = { at: 72, label: "Priya: yes", id: "m1" };
  const onMarkerSelect = vi.fn();
  const onCommentAt = vi.fn();
  const { screen } = await renderDock({
    markers: [marker],
    onMarkerSelect,
    onCommentAt,
  });
  await userEvent.click(screen.getByRole("button", { name: /Priya: yes/ }));
  expect(onMarkerSelect).toHaveBeenCalledOnce();
  expect(onMarkerSelect.mock.lastCall![0]).toBe(marker);
  expect(onMarkerSelect.mock.lastCall![1]).toBeInstanceOf(DOMRect);
  await userEvent.keyboard("c");
  expect(onCommentAt).toHaveBeenCalledWith(72, expect.any(DOMRect));
});

test("the chapters menu goes to a chapter and names the one playing", async () => {
  const { screen, media } = await renderDock({
    chapters: [
      { at: 0, title: "Welcome" },
      { at: 80, title: "Budget" },
    ],
  });
  await userEvent.click(
    screen.getByRole("button", { name: "Chapters, now Welcome" }),
  );
  await userEvent.click(screen.getByRole("menuitemradio", { name: /Budget/ }));
  expect(media.currentTime).toBe(80);
  await expect
    .element(screen.getByRole("button", { name: "Chapters, now Budget" }))
    .toBeInTheDocument();
});

test("a chosen speed is reported once", async () => {
  const onPlaybackRateChange = vi.fn();
  const { screen } = await renderDock({
    defaultPlaybackRate: 1.2,
    onPlaybackRateChange,
  });
  await vi.waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Playback speed 1.2×" }).query(),
    ).not.toBeNull(),
  );
  onPlaybackRateChange.mockClear();
  await userEvent.click(
    screen.getByRole("button", { name: "Playback speed 1.2×" }),
  );
  await vi.waitFor(() =>
    expect(onPlaybackRateChange).toHaveBeenCalledWith(1.25),
  );
  expect(onPlaybackRateChange).toHaveBeenCalledOnce();
});

test("an expired source is renewed once and resumes at the same time, playing only if it was", async () => {
  const onSourceExpired = vi.fn(() =>
    Promise.resolve("data:audio/wav;base64,renewed"),
  );
  const onTimeChange = vi.fn();
  const { screen, media, play } = await renderDock({
    onSourceExpired,
    onTimeChange,
  });
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  media.currentTime = 47;
  media.dispatchEvent(new Event("timeupdate"));
  play.mockClear();
  media.dispatchEvent(new Event("error"));
  await vi.waitFor(() =>
    expect(media.getAttribute("src")).toContain("renewed"),
  );
  expect(play).toHaveBeenCalledOnce();
  // The reload reads 0 until its length is known: nobody was ever there.
  onTimeChange.mockClear();
  media.currentTime = 0;
  media.dispatchEvent(new Event("timeupdate"));
  expect(onTimeChange).not.toHaveBeenCalled();
  await expect
    .element(screen.getByRole("slider", { name: "Seek" }))
    .toHaveAttribute("aria-valuetext", "0:47 of 2:00");
  media.dispatchEvent(new Event("loadedmetadata"));
  expect(media.currentTime).toBe(47);
  expect(onSourceExpired).toHaveBeenCalledOnce();
});

test("a paused player renewed after its URL expired stays paused", async () => {
  const { media, play } = await renderDock({
    onSourceExpired: () => Promise.resolve("data:audio/wav;base64,renewed"),
  });
  media.dispatchEvent(new Event("error"));
  await vi.waitFor(() =>
    expect(media.getAttribute("src")).toContain("renewed"),
  );
  media.dispatchEvent(new Event("loadedmetadata"));
  expect(media.currentTime).toBe(30);
  expect(play).not.toHaveBeenCalled();
});

test("a seek asked for before the length is known lands once it is", async () => {
  const mediaRef = React.createRef<HTMLMediaElement>();
  const actionsRef = React.createRef<MediaDockActions>();
  let resolve!: (url: string) => void;
  await render(
    <MediaDock
      source={{
        src: () => new Promise<string>((done) => (resolve = done)),
        kind: "audio",
      }}
      mediaRef={mediaRef}
      actionsRef={actionsRef}
    />,
  );
  const media = mediaRef.current!;
  const { play } = stubPlayback(media);
  actionsRef.current!.seek(42, { play: true });
  expect(play).not.toHaveBeenCalled();
  stubMedia(media, { currentTime: 0, duration: 120 });
  resolve(SOURCE);
  await vi.waitFor(() => expect(play).toHaveBeenCalledOnce());
  await vi.waitFor(() => expect(media.currentTime).toBe(42));
});

/** A video in its own frame, with the dock as its bar. */
function Attached({ onReady }: { onReady: (media: HTMLMediaElement) => void }) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const [docked, setDocked] = React.useState(false);
  return (
    <>
      <video ref={ref} src={SOURCE} />
      <button
        type="button"
        onClick={() => {
          onReady(ref.current!);
          setDocked(true);
        }}
      >
        Scroll away
      </button>
      {docked ? (
        <MediaDock
          source={{ mediaRef: ref, title: "Site walk" }}
          skipRanges={[[20, 60]]}
        />
      ) : null}
    </>
  );
}

test("an element playing elsewhere gets the bar alone: it shows and moves it, and skips nothing itself", async () => {
  let video!: HTMLMediaElement;
  const screen = await render(
    <Attached
      onReady={(media) => {
        video = media;
        stubPlayback(media);
        void media.play();
        stubMedia(media, { currentTime: 70, duration: 120 });
      }}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Scroll away" }));
  await expect
    .element(screen.getByRole("button", { name: "Pause Site walk" }))
    .toBeInTheDocument();
  const rail = screen.getByRole("slider", { name: "Seek" });
  await expect.element(rail).toHaveAttribute("aria-valuetext", "0:30 of 1:20");
  expect(screen.container.querySelectorAll("video, audio")).toHaveLength(1);
  rail.element().focus();
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
  expect(video.currentTime).toBeCloseTo(15, 1);
  // Its own player skips; two of them would fight over the clock.
  video.currentTime = 30;
  video.dispatchEvent(new Event("timeupdate"));
  expect(video.currentTime).toBe(30);
});

test("a renewal that lands after the dock closed neither loads nor plays", async () => {
  let renew!: (url: string) => void;
  const onSourceExpired = vi.fn(
    () => new Promise<string>((resolve) => (renew = resolve)),
  );
  const mediaRef = React.createRef<HTMLMediaElement>();
  const screen = await render(
    <MediaDock
      source={{ src: SOURCE, kind: "audio", title: "Halo weekly" }}
      mediaRef={mediaRef}
      onSourceExpired={onSourceExpired}
    />,
  );
  const media = mediaRef.current!;
  const { play } = stubPlayback(media);
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  play.mockClear();
  media.dispatchEvent(new Event("error"));
  await vi.waitFor(() => expect(onSourceExpired).toHaveBeenCalledOnce());
  await screen.unmount();
  renew("data:audio/wav;base64,renewed");
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(play).not.toHaveBeenCalled();
  expect(media.getAttribute("src")).toBe(SOURCE);
});

test("volume: mute and the level, named for the file (the level from sm)", async () => {
  const { screen, media } = await renderDock({ volume: true });
  await userEvent.click(
    screen.getByRole("button", { name: "Mute Halo weekly" }),
  );
  expect(media.muted).toBe(true);
  await expect
    .element(screen.getByRole("button", { name: "Unmute Halo weekly" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("slider", { name: "Halo weekly volume" }))
    .toBeInTheDocument();
});

test("`timeline` loads the clip editor's timeline and wires it to the player", async () => {
  const { screen, media, onSeek } = await renderDock({ timeline: true });
  const playhead = screen.getByRole("slider", { name: "Playhead" });
  await expect.element(playhead).toHaveAttribute("aria-valuenow", "30");
  playhead.element().focus();
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
  expect(media.currentTime).toBeCloseTo(31, 5);
  expect(onSeek).toHaveBeenLastCalledWith(media.currentTime);
});

function OpenButton() {
  const player = useGlobalPlayer();
  return (
    <button
      type="button"
      onClick={() =>
        player.open(
          { id: "halo", src: SOURCE, title: "Halo weekly" },
          { play: false },
        )
      }
    >
      Open
    </button>
  );
}

test("the floating dock is the provider's one recording, and nothing while none is open", async () => {
  const screen = await render(
    <AudioPlayerProvider>
      <OpenButton />
      <MediaDock variant="floating" />
    </AudioPlayerProvider>,
  );
  expect(
    screen.container.querySelector('[data-slot="audio-player"]'),
  ).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
  await expect
    .element(screen.getByRole("region", { name: "Halo weekly" }))
    .toBeInTheDocument();
});

test("the floating capsule takes K and C while focus is in it", async () => {
  const play = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockImplementation(() => Promise.resolve());
  const onCommentAt = vi.fn();
  const screen = await render(
    <AudioPlayerProvider>
      <OpenButton />
      <MediaDock variant="floating" onCommentAt={onCommentAt} />
    </AudioPlayerProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Open" }));
  const capsule = screen.getByRole("region", { name: "Halo weekly" });
  await expect.element(capsule).toBeInTheDocument();
  capsule.element().querySelector<HTMLElement>("button")!.focus();
  play.mockClear();
  await userEvent.keyboard("k");
  await vi.waitFor(() => expect(play).toHaveBeenCalled());
  await userEvent.keyboard("c");
  expect(onCommentAt).toHaveBeenCalledWith(0);
  play.mockRestore();
});

test("VideoPlayer lays MediaDockControls over its frame", async () => {
  const screen = await render(
    <VideoPlayer
      src={SOURCE}
      label="Site walk"
      skipSeconds={10}
      controlsVisible
    />,
  );
  await expect
    .element(screen.getByRole("group", { name: "Site walk media controls" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Play Site walk" }))
    .toBeInTheDocument();
  // The scrim is dark in both themes, so every icon on it is the media ink, never the page's.
  const overlay = screen
    .getByRole("group", { name: "Site walk media controls" })
    .element();
  const probe = document.createElement("i");
  probe.style.color = "var(--media-foreground)";
  overlay.append(probe);
  const ink = getComputedStyle(probe).color;
  probe.remove();
  const icons = [...overlay.querySelectorAll("button svg")];
  expect(icons.length).toBeGreaterThan(3);
  for (const icon of icons) expect(getComputedStyle(icon).color).toBe(ink);
});

test("Try again loads a lazy source anew, also when its URL is the one that failed", async () => {
  const resolve = vi.fn(() => Promise.resolve(SOURCE));
  const mediaRef = React.createRef<HTMLMediaElement>();
  const screen = await render(
    <MediaDock
      source={{ src: resolve, kind: "audio", title: "Halo weekly" }}
      mediaRef={mediaRef}
    />,
  );
  const media = mediaRef.current!;
  const { play } = stubPlayback(media);
  await userEvent.click(
    screen.getByRole("button", { name: "Play Halo weekly" }),
  );
  await vi.waitFor(() => expect(play).toHaveBeenCalledOnce());
  media.dispatchEvent(new Event("error"));
  const loads = vi.fn();
  media.addEventListener("loadstart", loads);
  await new Promise((done) => setTimeout(done, 50));
  loads.mockClear();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  await vi.waitFor(() => expect(loads).toHaveBeenCalledOnce());
  expect(resolve).toHaveBeenCalledTimes(2);
  await vi.waitFor(() => expect(play).toHaveBeenCalledTimes(2));
});
