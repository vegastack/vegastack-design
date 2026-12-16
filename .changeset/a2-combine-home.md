---
"@vegastack/ui": patch
---

🐛 Home fixes from the regent-dev check (16-12-2026).

- `HomeFrame`: Quick actions tuck up under the Check-in card only when there is one, so without it
  they are no longer clipped at the top of the rail.
- `WorkList`: the count under the list reads "12 more waiting" (was "12 more after these"); a new
  `labels.more` rewords it.
- `ForYouTodayList` at 520px and below: each card takes 78% of the row, so the next one peeks in by
  its tile and title, with a 48px fade at the edge it runs past.
- `SnoozeMenu`'s phone sheet: every option's label starts on the same edge as Pick a time.
