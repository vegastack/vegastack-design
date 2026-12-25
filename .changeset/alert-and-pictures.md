---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Alert**: the buttons go under the words when both don't fit beside each other: two buttons under 32rem, three or more under 42rem, one under 28rem as before. The words no longer break into one a line, as in the agent edit banner beside a side panel.
- **Thread message**: one sent picture shows whole, in its own shape, up to 16rem high and 22rem wide, and never enlarged. Several stay a row of tiles. A file can carry `width` and `height`, so the box has the picture's shape before it loads. A picture that can't load is a card with its name.
