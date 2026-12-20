import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  MediaDock,
  MediaDockTimeline,
  type MediaDockRange,
} from "./media-dock";
import { AudioPlayerProvider, useGlobalPlayer } from "./audio-player-global";
import { VideoPlayer } from "./video-player";

const SOURCE =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=";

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
    <MediaDock
      source={{ src: SOURCE, kind: "audio", title: "Halo weekly" }}
      mediaRef={mediaRef}
      onSeek={onSeek}
      {...props}
    />,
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
    screen.getByRole("button", { name: "Priya: the decision" }),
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
  const screen = await render(
    <div style={{ width: 120 }}>
      <MediaDockTimeline time={50} duration={100} />
    </div>,
  );
  const rail = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-dock-rail"]',
  )!;
  await vi.waitFor(() =>
    expect(Number(rail.dataset.bars)).toBeLessThanOrEqual(30),
  );
  const bars = rail.querySelectorAll("span");
  const played = rail.querySelectorAll("span[data-played]");
  expect(played.length / bars.length).toBeCloseTo(0.5, 1);
  expect(rail.scrollWidth).toBeLessThanOrEqual(rail.clientWidth);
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
  await page.viewport(1024, 768);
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

test("the timeline reports seeks within the length and trims within the other handle", async () => {
  const onSeek = vi.fn();
  const onTrimChange = vi.fn<(trim: MediaDockRange) => void>();
  const screen = await render(
    <MediaDockTimeline
      time={58}
      duration={60}
      onSeek={onSeek}
      trim={[2, 50]}
      onTrimChange={onTrimChange}
      playhead
    />,
  );
  screen.getByRole("slider", { name: "Seek" }).element().focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onSeek).toHaveBeenLastCalledWith(60);

  screen.getByRole("slider", { name: "Trim start" }).element().focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(onTrimChange).toHaveBeenLastCalledWith([1, 50]);
  await userEvent.keyboard("{End}");
  expect(onTrimChange).toHaveBeenLastCalledWith([50, 50]);

  screen.getByRole("slider", { name: "Trim end" }).element().focus();
  await userEvent.keyboard("{Home}");
  expect(onTrimChange).toHaveBeenLastCalledWith([2, 2]);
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
});
