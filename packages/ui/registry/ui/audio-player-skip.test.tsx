import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { AudioPlayer } from "./audio-player";

// `skipRanges` on real playback: a generated tone plays in Chromium and its position is sampled
// on every frame and every `timeupdate`. Inside a range, the element is always silent (and the
// position leaves the range); outside, the sound comes back.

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
}: {
  mediaRef: React.RefObject<HTMLAudioElement | null>;
  skipRanges?: Array<[number, number]>;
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

function expectNeverHeard(samples: Sample[], from: number, to: number) {
  const heard = samples.filter((s) => s.t >= from && s.t < to && !s.muted);
  expect(heard).toEqual([]);
}

test("a range in the middle is silent from its start to its end, and the sound comes back", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[300, 700]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 1.0);
  expectNeverHeard(samples, 0.3, 0.7);
  // It played on past the range, and audibly there.
  expect(samples.some((s) => s.t >= 0.7 && !s.muted)).toBe(true);
  // The range's end is outside it: nothing in [0.3, 0.7) but the landing at 0.7+.
  expect(samples.filter((s) => s.t >= 0.35 && s.t < 0.7)).toEqual([]);
});

test("a cut under 20 ms is never heard", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[500, 515]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 0.8);
  expectNeverHeard(samples, 0.5, 0.515);
  expect(samples.some((s) => s.t >= 0.6 && !s.muted)).toBe(true);
});

test("playback that starts inside a range starts at its end", async () => {
  const mediaRef = React.createRef<HTMLAudioElement>();
  const screen = await render(
    <Host mediaRef={mediaRef} skipRanges={[[0, 400]]} />,
  );
  const media = mediaRef.current!;
  await ready(media);
  await userEvent.click(screen.getByRole("button", { name: "Start" }));
  const samples = await sample(media, 0.6);
  expectNeverHeard(samples, 0, 0.4);
  expect(samples.some((s) => s.t >= 0.4 && !s.muted)).toBe(true);
});

test("ranges added while it plays inside one move it out at once", async () => {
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
  expectNeverHeard(samples, 0, 0.9);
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
