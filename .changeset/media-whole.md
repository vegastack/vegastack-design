---
"@vegastack/ui": patch
---

🔧 Changed components

- **MediaGroup**, **MediaTile**: every picture shows whole at its own shape. Two to four share a row's height instead of square tiles that cut the sides; a banner beside a square takes its own row when the square would get too small. A tall single picture gets narrower instead of losing its top and bottom. A picture without `width` and `height` is fitted inside its box. The counter ends at the last picture and hides while every picture fits.
