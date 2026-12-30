---
"@vegastack/ui": minor
---

🎧 Media Dock and Media Player Controls: a waveform that shows speech and pauses, and comments above it

- The dock's waveform draws a bar every 5 px (3 px bars, never more bars than there are levels), each the average of its slice, scaled between the quietest tenth and the 95th percentile, 32 px tall; the played part is dark, with a thin line at the playhead. A short recording keeps the player's size and its rhythm; one of only a few seconds spreads its bars over the width, each over its own slice. `waveformBars` and `waveformScale` are the one rule: the attachment player draws its 5 px bars with it, and the clip editor's timeline scales its bars the same way.
- Comment pins sit above the bars or the scrubber, each with a thin line down to its moment. Pins closer than 24 px join into one stack with a count; a stack's list says "6 comments at 10:12 to 10:15", each row its avatar, time and words, the first four then "Show 2 more"; it opens under the player (over video, above the scrubber), and a stack with a count is one pill, ringed while its list is open.
- Markers take `people` (a thread's author and who replied: the pin stacks their faces, `count` comments), `text` (the words its list shows) and `pending` (the comment being written: a dashed avatar at its moment, over the other pins and never joined with them).
