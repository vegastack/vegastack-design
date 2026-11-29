---
"@vegastack/ui": minor
---

🐛 `AudioPlayer` takes `skipRanges` (as `VideoPlayer` does) for previewing an edit before it renders — best effort, not a way to hide content: the player goes silent shortly before a range and jumps past it, playback starting inside a range or ranges added while it plays jump out at once, and the scrubber, readout, keyboard and floating pill run on the time left. The person's own mute and the `muted` prop are kept apart from that silence. A global track takes `skipRanges`, `onTimeChange` and `onPlayStateChange` (told `false` when the recording is closed or replaced while it plays), and opening the same recording again updates them in place. `maxDecodeBytes={0}` never downloads the file to decode it: flat bars until stored `peaks` arrive. Pins too close to draw apart open a list of every comment and reaction they hold, each with its time. New exports: `useMediaSkipRanges`, `isMediaMuted`, `setMediaMuted`.
