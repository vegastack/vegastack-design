---
"@vegastack/design": patch
---

🐛 Media players: a video starts at its `defaultPlaybackRate` even before anyone points at it (the overlay's controls mount only then), and a speed the viewer picks is no longer reset to the default when the overlay hides and shows its controls again; the chosen speed survives a source reload, and `onPlaybackRateChange` still fires once per change. New export: `applyDefaultPlaybackRate`.
