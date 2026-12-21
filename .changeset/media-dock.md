---
"@vegastack/ui": minor
---

🧩 `MediaDock` is the one player (DS-3.4): an inline bar at the foot of a column (a video source shows its frame above it at 16:9, at most 40vh), the floating capsule of the recording `AudioPlayerProvider` holds (the one provider, unchanged), and the clip editor's `timeline`. It skips 10 seconds on its buttons and J/L, 5 on ← → along the rail; Space and K play. On a recording's page it takes `chapters`, comment and reaction pins (`markers`, `onMarkerSelect`), stretches it jumps over (`skipRanges`), a stretch to comment on (`range`, `onRangeChange`), `onCommentAt`, the listener's speed (`defaultPlaybackRate`, `onPlaybackRateChange`), `actionsRef`, and it renews an expired URL and carries on from the same second. `source={{ mediaRef }}` makes it the bar of a video that plays in its own frame. `MediaDockControls` is the full transport for a video frame. `VideoPlayer`, `Transcript`, `FileViewer` and `FilePreview` now use it; an audio file in `FileViewer` and `FilePreview` plays in the dock bar. `AudioPlayer` and `MediaPlayerControls` stay until their callers move.

`MediaDockTimeline` (`media-dock-timeline`) is the clip editor's timeline in its own file, loaded only where an editor uses it: a waveform, filmstrip and words, a range by drag or I and O, trim handles that step a frame, splits, speeds, cuts, zoom, a right-click menu, and read-only.
