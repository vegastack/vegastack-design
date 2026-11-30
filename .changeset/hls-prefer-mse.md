---
"@vegastack/ui": patch
---

🐛 VideoPlayer plays an `hls` source through hls.js wherever the browser has Media Source Extensions, and natively only where it doesn't (the iPhone's Safari). Chrome now answers `canPlayType` for HLS, and its own HLS ends playback on one failed segment fetch, which showed "Can’t play this video here"; hls.js retries the segment and recovers.
