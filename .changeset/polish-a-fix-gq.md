---
"@vegastack/ui": patch
---

🐛 Polish fixes from the final preview read, pages G to Q.

- **WorkCard**: on a narrow card, Snooze and ⋯ move to their own row under the open title, so the
  title keeps the card's width instead of wrapping word by word.
- **ListError**: the inline form keeps its title and Try again together beside the icon. When the
  line is narrow, Try again wraps under the title and lines up with it.
- **MarkdownView**: a list that mixes plain items with tasks keeps its bullets. Only an all-task
  list drops them. Read-only task boxes draw at full ink. They no longer fade as if disabled.
- **MediaCard**: when the title and its badge do not fit side by side, the badge wraps under the
  title. The title is no longer squeezed down to one letter.
- **MermaidBlock**: translucent tokens are blended over the page background before mermaid gets
  them. A dark-theme node border is now the same hairline as in light. It used to be solid white.
- **PersonAvatar**: someone who left the workspace (`status: "inactive"`) shows their initials in
  the muted fallback colour, matching their muted name.
- **PlanCard**: the risk line reads as one sentence. Its reason no longer drops to a line of its
  own.
- **PropertyList**: a tag group in a value lines its first row up with the label.
- **QuickActions**: a tile's label wraps to two lines before it truncates. Every tile in a row
  stretches to the tallest, so "Log site visit" shows in full.
- **Input**: an invalid ghost title's placeholder uses the destructive text colour.
