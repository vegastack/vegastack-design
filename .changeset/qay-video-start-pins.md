---
"@vegastack/ui": minor
---

🐛 `VideoPlayer` offers a play button over the poster before the first play, and a video with no poster and no loaded frame shows the button with its `label` under it, never a bare grey box. The media controls' readout is the elapsed time alone until the length is known (never "0:00 / 0:00"), and the seek rail's spoken value follows. A pin of reactions alone is one press (nothing to choose between) with everyone who reacted in its tooltip, and an emoji marker's emoji shows once in a pin's name and its list, whether or not its label already starts with it.
