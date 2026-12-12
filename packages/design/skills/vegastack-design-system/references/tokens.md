# Tokens

The semantic token vocabulary: colour, type, radius, spacing and motion.

Semantic CSS custom properties from `@vegastack/design-tokens/theme.css` (OKLCH, `:root` + `.dark`),
on shadcn's `neutral` base. Always use the utility, never a raw value.

| Role     | Utilities                                                                                                                                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surface  | `bg-background` (page) · `bg-card` · `bg-popover` · `bg-sidebar`                                                                                                                                                    |
| Fill     | `bg-primary` (solid action, every checked control) · `bg-secondary` (soft) · `bg-muted` (well, track, skeleton) · `state-layer` (hover + press)                                                                     |
| Text     | `text-foreground` · `text-muted-foreground` · `text-{primary,secondary,accent,card,popover}-foreground`                                                                                                             |
| Status   | `bg-{destructive,success,warning,info}` · `-foreground` (ink ON the fill) · `-text` (ink on the page or on the family's own tint)                                                                                   |
| Border   | `border-border` · `border-input` · `border-popover-border` + `surface-popup` (a popup or floating bar's edge and raised fill) — no rings; focus is a global background tint                                         |
| Radius   | a role, never a size: `rounded-{control,segment,icon,capsule,chip,inline,mark,item,block,card,bubble,overlay,tile}` · `row-fill` (BRD-12)                                                                           |
| Type     | Tailwind's own `text-{xs…7xl}`. `text-sm` is 14px, `text-base` is 16px. Line-height and letter-spacing above `text-base` come from the theme — never write `tracking-*`, an arbitrary `text-[13px]`, or `uppercase` |
| Font     | `font-sans` `font-mono` `font-serif` `font-heading`                                                                                                                                                                 |
| Motion   | `duration-{fast,base,slow}` · `ease-{standard,emphasized,exit,spring}` — or Tailwind's own steps                                                                                                                    |
| Entrance | `motion-pop-in` `motion-enter-up` `motion-shake` `motion-flash`                                                                                                                                                     |
| Docked   | `motion-dock-in` / `motion-dock-out` — a control parked at a viewport edge, 150ms in / 100ms out                                                                                                                    |
| Prose    | `proseClassName` from `@vegastack/design` — the whole rendered-rich-text recipe, one class                                                                                                                          |

**Interaction states are one formula (COL-24).** Hover, press, selected, open and highlighted are
translucent foreground layers, so they read the same on any surface in both themes. Never write an
opaque `hover:bg-muted`/`hover:bg-accent` (lint rejects it):

```tsx
// Any clickable surface — a row, a chip, a ghost control: hover AND press from one utility.
<button className="rounded-item px-2 state-layer" />;

// Selected / current / open: the selected step (weight 500 on a current row). Over a filled
// part (a card, an outline button) use the layer form so the fill survives.
<a className="state-layer data-active:bg-state-selected data-active:font-medium" />;
<div className="bg-card state-layer data-selected:layer-selected" />;

// A tile inside a row: translucent, so it stays one step above the row in every state.
<span className="size-7 rounded-tile bg-state-tile" />;

// Navigation (rail, sidebar, folder tree) is the one selection that takes the accent.
<a className="state-layer data-active:bg-nav-selected data-active:text-nav-selected-foreground" />;

// A solid steps its own fill in real shades, never an opacity (an accent would fade); a status tint keeps its `-text` ink.
<button className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed" />;
<button className="bg-destructive/10 text-destructive-text hover:bg-destructive/20" />;
```

**Accents (COL-27).** A person picks one of seven colours (`accent`: `AccentScript` in the root
layout, `setAccent`, `AccentPicker`, `AccentScope` for a page with its own). Name the role, never
`text-primary` (lint rejects it): `text-link` underlined for a link inside text, `text-primary-text`
for accent ink, `bg-unread` for an unread dot, `text-check` for a done check, `bg-mark` for a
highlight, `bg-ink text-ink-foreground` for a neutral solid. The last three never take the
accent, nor do status, charts, tags, mentions and focus.

Keyboard focus is base.css's soft info-hue tint (`--state-focus`), never restated. Text entry
already shows hover (darker border), focus (`input-focus` border, no ring or glow) and read-only
(`readonly` fill) in the DS components. A list of rows inside a card is `ItemGroup variant="flush"`
(fills sit 8px inside the card); never hand-write `-mx-*` for it.

**Rendered rich text comes from a recipe.** Anything the system did not author element by element —
markdown, a contenteditable, CMS copy — wears one class on its root:

```tsx
import { cn, proseClassName } from "@vegastack/design";

<div
  className={cn(proseClassName, className)}
  dangerouslySetInnerHTML={html}
/>;
```

`MarkdownView` and `TextEdit` both wear it, so they render identical typography. It is expressed as
descendant rules (`[&_h1]:…`), which means an element-level class on a child **loses** to it
(specificity (0,1,0) against (0,1,1)) — restyle by composing `prose` (the per-element record), never
by setting a class on the rendered element. Under the page's own headings, `MarkdownView headingOffset={n}` moves every
heading down `n` levels (capped at h6) so the outline never skips back up.

**Pick the type scale by what the text is.** `MarkdownView typeScale="compact"` (the default) for a
comment, a card or a short message; `"document"` for a page; `"reading"` for long-form text an agent
or an AI wrote, read beside the work (a chat answer, an Ask AI answer, a summary). Pass `streaming`
while an answer arrives. A conversation is built from `message-parts`: `MessageBubble` for the
person, `MessageActivity` for thinking and steps, `SourceList` (`source-list`) for cited pages, `MessageTime`,
`MessageActions`. The box is `ChatComposer`, a compound: a `ChatComposerNotice` on its top edge,
`ChatComposerAttachments`, `ChatComposerInput`, then `ChatComposerActions` (+ and `ChatComposerAgent`,
who it goes to, at the start, Plan as a pressed `ComposerChip` after it while on; the model, the ring
and `ChatComposerSubmit` at the end). With `rest` a reply box rests at one 48px line until focused;
leave it off for a new chat or an ask box that takes focus. Under the card: a failed send, and at most
one quiet centred line saying who can read the chat. A `[[n]]` citation never navigates on click — its card's link does.

**Markdown is read with `MarkdownView` and edited with `TextEdit format="markdown"`** — never a
textarea, a local prose class, or a hand-rolled editor. For in-place editing, swap the view for
`<TextEdit format="markdown" variant="document" onCommit={save} />` for inline document editing.
Use `variant="boxed"` inside forms and `variant="composer"` for submission composers.
Commit through `onCommit`; `onRevert` observes a revert. The editor owns its contextual toolbar;
there are no `toolbar`, `onSave` or `onCancel` props.

`muted`, `accent` and `secondary` share one value in this base, and all three are kept: name the one
whose ROLE you mean, so a consumer can retune one without moving the others.

**Status colour has two inks.** `-foreground` is the ink on the solid fill; `-text` is the ink on the
page and on the family's own `/10`-`/30` tint. Using the fill itself as text on a tint measures
3.98-4.35:1, which the contrast gate rejects. `info` is links and informational UI only.

`--brand` is a marker-role accent only — never a functional state colour, and never a text ink
(`--brand-text` is the readable half).

**Desktop glass is for the desktop app only.** `surface-glass` (with `text-glass-ink-muted` for
secondary text) goes on a desktop floating window that sits on native OS glass; it is transparent
only when the host sets `<html data-native-glass>` and an opaque `popover` fill everywhere else. It is
never a CSS blur and never belongs in a web page: no `backdrop-blur-*` or `bg-popover/85` "glass".

**Overriding tokens:** redefine one runtime variable in your global CSS and every component repaints
in both themes:

```css
:root {
  --primary: oklch(0.55 0.2 264);
}
```

Never override a `--color-*` variable — that is the build-inlined Tailwind bridge, not the runtime
contract.
