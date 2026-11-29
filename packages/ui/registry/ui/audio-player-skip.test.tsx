import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { renderToString } from "react-dom/server";
import { AudioPlayer } from "./audio-player";
import { VideoPlayer } from "./video-player";
import { isMediaMuted } from "./media-player-controls";

// `skipRanges` on real playback (best-effort preview, not a content guard): a generated tone plays
// in Chromium and the element's position and mute state are sampled on every frame and every
// `timeupdate`. These check what the hook controls — a position inside a range is only ever sampled
// while the element is muted, the position leaves the range, and the mute is lifted after it — not
// what reaches the speakers.

/** A mono 16-bit WAV of a 440 Hz tone, as a data URL. */
function tone(seconds: number, rate = 8000): string {
  const samples = Math.round(seconds * rate);
  const bytes = new Uint8Array(44 + samples * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i += 1)
    view.setInt16(
      44 + i * 2,
      Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 8000),
      true,
    );
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const SOURCE = tone(2.5);

type Sample = { t: number; muted: boolean };

function Host({
  mediaRef,
  skipRanges,
  muted,
}: {
  mediaRef: React.RefObject<HTMLAudioElement | null>;
  skipRanges?: Array<[number, number]>;
  muted?: boolean;
}) {
  return (
    <>
      <button type="button" onClick={() => void mediaRef.current?.play()}>
        Start
      </button>
      <AudioPlayer
        src={SOURCE}
        label="Tone"
        mediaRef={mediaRef}
        skipRanges={skipRanges}
        muted={muted}
      />
    </>
  );
}

async function ready(media: HTMLAudioElement) {
  if (media.readyState < HTMLMediaElement.HAVE_METADATA)
    await new Promise((resolve) =>
      media.addEventListener("loadedmetadata", resolve, { once: true }),
    );
}

/** Samples the position and silence on every frame and media event until `until` (seconds). */
function sample(media: HTMLAudioElement, until: number, limitMs = 4000) {
  const samples: Sample[] = [];
  return new Promise<Sample[]>((resolve) => {
    const started = performance.now();
    const take = () =>
      samples.push({ t: media.currentTime, muted: media.muted });
    media.addEventListener("timeupdate", take);
    const frame = () => {
      take();
      if (
        media.currentTime >= until ||
        media.ended ||
        performance.now() - started > limitMs
      ) {
        media.removeEventListener("timeupdate", take);
        media.pause();
        resolve(samples);
      } else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

/** Every sampled position inside `[from, to)` was sampled with the element muted. */
function expectMutedInside(samples: Sample[], from: number, to: number) {
  const unmuted = samples.filter((s) => s.t >= from && s.t < to && !s.muted);
  expect(unmuted).toEqual([]);
}

test("in a middle range, positions are sampled only muted, it jumps past, and the mute lifts", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[300, 700]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 1.0);
  expectMutedInside(samples, 0.3, 0.7);
  // It played on past the range, and audibly there.
  expect(samples.some((s) => s.t >= 0.7 && !s.muted)).toBe(true);
  // The range's end is outside it: nothing in [0.3, 0.7) but the landing at 0.7+.
  expect(samples.filter((s) => s.t >= 0.35 && s.t < 0.7)).toEqual([]);
});

test("a range under 20 ms: positions inside are sampled only muted, and the mute lifts after", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[500, 515]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 0.8);
  expectMutedInside(samples, 0.5, 0.515);
  expect(samples.some((s) => s.t >= 0.6 && !s.muted)).toBe(true);
});

test("playback that starts inside a range moves to its end before sampling unmuted", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[0, 400]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 0.6);
  expectMutedInside(samples, 0, 0.4);
  expect(samples.some((s) => s.t >= 0.4 && !s.muted)).toBe(true);
});

test("ranges added while it plays inside one move the position out at once", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(<Host mediaRef={mediaRef} />);
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  await expect
    .poll(() => media.currentTime, { timeout: 3000 })
    .toBeGreaterThan(0.2);
  await screen.rerender(<Host mediaRef={mediaRef} skipRanges={[[0, 900]]} />);
  const samples = await sample(media, 1.1);
  expectMutedInside(samples, 0, 0.9);
  expect(samples.some((s) => s.t >= 0.9 && !s.muted)).toBe(true);
});

test("the person's own mute is kept apart from a range's silence", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[300, 600]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  media.muted = true;
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 0.9);
  // Muted all the way through: the range's end doesn't unmute what the person muted.
  expect(samples.every((s) => s.muted)).toBe(true);
});

test("a muted prop changed during a range's silence stands after it", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[700, 1000]]} muted={false} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  // Silenced in the lead-in before the range.
  await expect
    .poll(() => media.muted && media.currentTime < 0.7, { timeout: 3000 })
    .toBe(true);
  await screen.rerender(
    <Host mediaRef={mediaRef} skipRanges={[[700, 1000]]} muted />,
  );
  const samples = await sample(media, 1.3);
  expect(samples.filter((s) => s.t >= 1).length).toBeGreaterThan(0);
  // Past the range the silence lifts, but the person's mute (the prop) stays.
  expect(samples.filter((s) => !s.muted)).toEqual([]);
  expect(isMediaMuted(media)).toBe(true);
});

test("server markup keeps a muted player muted (muted autoplay stays muted before hydration)", () => {
  const audio = renderToString(
    <AudioPlayer src={SOURCE} label="Tone" muted autoPlay />,
  );
  expect(audio).toMatch(/<audio[^>]*\smuted=""/);
  const video = renderToString(
    <VideoPlayer src="/clip.mp4" label="Clip" muted autoPlay />,
  );
  expect(video).toMatch(/<video[^>]*\smuted=""/);
});
