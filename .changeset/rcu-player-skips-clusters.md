---
"@vegastack/ui": minor
---

🐛 `AudioPlayer` takes `skipRanges` (as `VideoPlayer` does): the ranges are never heard, and the scrubber, readout, keyboard and floating pill run on the time people hear. A global track takes `skipRanges`, `onTimeChange` and `onPlayStateChange` (told `false` when the recording is closed or replaced while it plays), so the page that opened it keeps counting listens. `maxDecodeBytes={0}` never downloads the file to decode it: flat bars until stored `peaks` arrive. Pins too close to draw apart open a list of every comment and reaction they hold, each with its time. New export: `useMediaSkipRanges`.
