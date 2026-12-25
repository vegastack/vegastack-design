# The quality bar

A screen is calm and aligned, with one emphasis per area. A first-time user understands it without
help; a daily user acts on it fast.

## Principles

1. **Taste over rules.** When a rule makes a screen worse, say so and propose the change to the rule.
   Rules that protect correctness, security or privacy are never traded.
2. **Familiar, then delightful.** Standard patterns first: grouped settings, pull-down menus, a drawer,
   swipe actions. A pop of colour, an illustration or a serif moment goes on top of a working base.
3. **Real data.** Open the actual record, never a half-copy. Options, suggestions and example prompts
   come from the agent and the person's data. Data the backend lacks is reported, not faked.
4. **Edge cases are the design:** long names, many assignees, zero, one and a thousand items, slow
   loads, failures, offline, dark mode, all seven accents.

## The slop list

A screen that shows one of these is not done.

1. **Reserved hover space.** An empty slot waits for a ⋯. It swaps with a fact already there
   (`ItemTrailing swap`).
2. **Hover fills touching an edge.** Every row wears `row-surface`: the same inset on both sides.
3. **Big buttons.** 28–32 px on web, 32–40 on phone, with `hit-slop` for touch. One hero CTA per screen
   may be large.
4. **Mismatched radii.** A sharp button in a round field: use `corner-scope`. A badge or chip that
   isn't a pill.
5. **Chrome that says nothing.** An "Assistant" tag above the composer. The agent is preselected in the
   @ picker and named in the placeholder ("Reply to Assistant").
6. **A fill behind content.** Email, draft, preview and question cards are `Card surface="plain"` or
   `ThreadBlock`.
7. **Theme-blind states.** Hover, active or an animated icon loses the accent (COL-24).
8. **Uneven gaps in a group.** Items of one nav group share one gap; an untitled section adds none.
9. **Jitter.** Maximising, opening a panel or changing page jumps or reloads. Size and position
   animate, the shell stays still, a thread keeps its scroll.
10. **Static placeholders.** A hero input cycles personal examples (`typePlaceholder`); under reduced
    motion the first one shows, still.
11. **Badges for status.** Status is a word in its colour in the meta line, with a leading state icon.

Also: gradient text, a glow or purple-blue wash with no reason, a wall of equal cards, or a border, a
shadow and a fill at once.

## Done means

- Every state is designed: default, hover, focus, loading, empty, error, success, disabled, offline.
- Web and phone have the same words, behaviour and data, shaped for each device.
- Light and dark, the default accent and teal, and reduced motion each look intended.
