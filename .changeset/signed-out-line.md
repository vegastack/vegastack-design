---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": minor
---

🧩 Signed Out Frame: one large serif line, a passing light and a stroke

- `SignedOutFrame` takes `line`, a `SignedOutLine`: one sentence in the display serif saying what the page is for, beside the form on a wide screen and above it on a phone. Every 9 seconds a band of light in the three hero colours passes through its words in 2.6 seconds; one thin stroke of the same colours sits under it, its glow breathing on the same beat. The light rests while the tab is hidden and under reduced motion; a new line fades in as the one before fades out.
- `SignedOutLine` `status`: the moment after sign-in. The line greets, the stroke runs across, and the status ("Opening your workspace.") stands under it with a thin line that fills. The greeting carries no light.
- With `line`, dark mode lays the page on a very faint aurora. The fields stay solid, an empty field's edge reads at 3:1 on the page in both themes, a focused field takes the soft focus tint, and a refused field keeps its red edge without it. Fields and the form's action are 40px beside the line, 50 and 52 under it. Such a page gives back the scrollbar's gutter, so the aurora reaches the window's edge.
- `moment` and `SignedOutMoment` (a drawing on a ground beside the panel) are deprecated and go once no page uses them.
- One Time Code Input: six boxes standing apart, three and three with a wider gap between, digits at 24px, across the field's width; a refused code gives them a small shake (none under reduced motion).
- Tokens: `text-display-statement` (84/82 serif on web, 38/39 on the phone), `light-pass-period` (9s) and `light-pass` (2.6s), and the `motion-light-pass`, `motion-glow-breathe`, `motion-fill`, `motion-fade-out` and `signed-out-fields` utilities.
