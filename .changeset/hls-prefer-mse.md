---
"@vegastack/ui": patch
---

🐛 VideoPlayer plays an `hls` source through hls.js in every browser but Apple's Safari (and one without Media Source Extensions). Chrome now answers `canPlayType` for HLS, and its own HLS ends playback on one failed segment fetch, which showed "Can’t play this video here"; hls.js retries the segment and recovers. Where hls.js can't run, the browser's own HLS plays instead of the card.
