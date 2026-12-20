---
"@vegastack/ui": minor
---

🧩 `MediaDock` is the one player (DS-3.4): an inline bar at the foot of a column (a video source shows its frame above it at 16:9, at most 40vh), the floating capsule of the recording `AudioPlayerProvider` holds (the one provider, unchanged), and the clip editor's `timeline` with cut stretches faded, trim handles and the accent playhead. It skips 10 seconds on its buttons and J/L, 5 on ← → along the rail; Space and K play. `MediaDockTimeline` is the rail on its own and `MediaDockControls` the full transport for a video frame. `VideoPlayer`, `Transcript`, `FileViewer` and `FilePreview` now use it; an audio file in `FileViewer` and `FilePreview` plays in the dock bar. `AudioPlayer` and `MediaPlayerControls` stay, unchanged, until their callers move.
