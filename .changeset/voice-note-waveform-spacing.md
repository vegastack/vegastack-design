---
"@vegastack/ui": patch
---

🐛 The `waveform` audio player's bars are 3px wide with 2px between them (one bar per 5px of width) instead of 2px with 1px gaps, so a voice note reads as a waveform rather than a dense barcode. The waveform is 32px tall (was 48px), level with the transport buttons, and its quietest bar is 12% of the height (was 6%), a small rounded dot rather than a hairline. `AudioWaveform` draws the same bars and gaps, so a card and its player still match.
