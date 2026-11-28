---
"@vegastack/design": minor
---

🔧 Media players (MediaPlayerControls, VideoPlayer, AudioPlayer): chapters split the scrubber (and the waveform) into segments, and the current chapter's title opens a chapter list. `markers` are now clickable pins — a comment's count or a reaction's emoji, one tab stop with arrow keys between them — that seek and call the new `onMarkerSelect`; pins that sit together share one. The hover card shows a storyboard thumbnail from a WebVTT sprite track (`storyboard`, with `toStoryboardTime` for an edited version) on every variant. Speed is a menu on every player ("1.2×", 0.75–2× by default) that lists a `defaultPlaybackRate` outside the list; `onPlaybackRateChange` fires once per change. The gear holds only Quality and appears only with `qualityOptions`. New exports: `formatPlaybackRate`, `speedMenuRates`, `parseStoryboardVtt`, `MediaStoryboard`, `MediaStoryboardCue`.
