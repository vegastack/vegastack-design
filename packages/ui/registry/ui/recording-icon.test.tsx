import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { FileTile } from "./file-tile";
import { RecordingTile } from "./recording-icon";

test("a meeting and a clip draw FileTile's audio and video tiles, named by their kind", async () => {
  const screen = await render(
    <>
      <RecordingTile kind="meeting" />
      <FileTile kind="audio" size={32} />
      <RecordingTile kind="clip" />
      <FileTile kind="video" size={32} />
      <RecordingTile kind="voice" />
    </>,
  );
  const tiles = [
    ...screen.container.querySelectorAll<HTMLElement>(
      "[data-slot='recording-tile'], [data-slot='file-tile']",
    ),
  ];
  const [meeting, audio, clip, video, voice] = tiles;
  expect(meeting!.className).toBe(audio!.className);
  expect(meeting!.querySelector("svg")?.getAttribute("class")).toBe(
    audio!.querySelector("svg")?.getAttribute("class"),
  );
  expect(clip!.className).toBe(video!.className);
  expect(clip!.querySelector("svg")?.getAttribute("class")).toBe(
    video!.querySelector("svg")?.getAttribute("class"),
  );
  expect(meeting!.getAttribute("aria-label")).toBe("Meeting");
  expect(voice!.getAttribute("aria-label")).toBe("Voice note");
  expect(voice!.dataset.tone).toBe("pink");
});
