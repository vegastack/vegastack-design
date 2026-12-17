# The design language as review rules (L1–L37, R1–R13)

The polish program's design language (15-12-2026, with Amendments 1–5; **Amendment 5's R1–R13
override earlier rules where they differ** — see the end of this page), cut down to what a reviewer
can see in a capture. Each line is a check: if the capture breaks it, that is a defect. The genesis:
VegaStack is the operating system a business runs on, with agents as teammates; it should feel
**calm, precise and alive** — depth from tone not lines, type with a voice, motion where work happens.

## Surfaces, type, layout

- **L1 Surfaces.** Three tones: `canvas`, `surface` (cards, panels, sidebars, composer at rest),
  `raised` (menus, popovers, dialogs, drawers, focused composer). Cards, panels, list containers,
  side panels and section boxes have **no border**; they sit one tone off their parent. Rows separate
  by space and hover fill, not dividers. Borders only on inputs, tables, floating surfaces (1px
  low-alpha edge under the shadow) and a sticky bar once content scrolls under it.
- **L2 Grain.** Static noise only on canvas moments (Home opening, tier-1 empties, the brief,
  onboarding, creation heroes, the focused composer glow). Never on lists, tables, forms or text.
- **L3 Type roles.** Geist Sans for UI on the T1 scale (26/600 · 15/600 · 14 · 13 · 12 · 11). Geist
  Serif only for a Library page's title and reading view, and the opening line of something newly
  created (R3); never Home's greeting or opening — never controls, nav, tables, tabs, badges, settings
  or a starter card. Geist Mono for ids, code, keys. Geist Pixel for agent working and thinking,
  dot-matrix marks, streaming placeholders. Prose 16/1.65 in 720px; UI 14/1.45.
- **L4 Layout.** 4px grid; page bar 48px; record pages: title block, tabs, content; prose centred in
  the reading width, grids and tables full width. Nested agent steps, tools and thinking are **not
  indented**: they align to the message text column. Nothing clipped or overflowing at 390.
- **L5 One component per job.** The same job looks the same everywhere; a forked look-alike is a
  defect (avatar stacks, share dialogs, confirm dialogs, page-bar actions, durations, status pickers).
- **L6 Motion.** Tokens only, transform and opacity only, exits faster than entries; reduced motion
  keeps fades. In stills: nothing should look caught mid-animation.

## Agents, empties, copy, checks

- **L7 Agents first-class.** A live, collapsible, unindented step timeline; results inline (images,
  video, frames, tables, charts, documents), never "saved somewhere"; approvals and questions inline;
  citations as chips.
- **L8 Empty states.** Tier 1: grain, a pixel or ASCII mark, serif headline, one sentence, one
  primary, optional starters. Tiers 2–10 quiet.
- **L9 Copy.** The `ui-copy` skill.
- **L10 Checks.** UI is checked by screenshot passes (this skill), not UI unit tests.

## Personality and presentation (Amendment 1)

- **L11 Personality.** Neutral ink, one presence accent (muted blue-violet per R14, small signals only), serif for human
  moments, pixel for the machine, generous space. Presence colour on anything not agent-related is a
  defect.
- **L12 Designed cards.** A card that introduces or launches something shows a small living preview
  with real data (`PreviewCard` + mini components), never a list of fields. 2–4 columns, 16/24 gaps,
  surface tone, no borders, hover lifts one tone.
- **L13 Two densities.** Comfortable (36–40px rows, 14px) or airy (24–32px section gaps, 16px body);
  never mixed in one region. Settings pages 720 wide in grouped sections.
- **L14 Muscle memory.** Primary "New {thing}" top-right of the content or bottom of a sheet; one
  labelled Create sheet; row: click opens, ⋯ on the right; phone sheets: title, one paragraph,
  full-width pill primary, text secondary, close in the corner; confirmations are `ConfirmDialog`.
- **L15 Progressive disclosure.** Pickers open on intent; filter chips only once set; row actions on
  hover/focus (visible on touch); advanced behind "More options".
- **L16 Keyboard and focus.** Visible, non-animated focus ring; shortcuts shown with `Kbd`.
- **L17 Scroll.** One scroll container per region; thin themed scrollbars; scroll shadows not
  borders; horizontal scrollers show an edge fade; nothing scrolls off the viewport with no cue.
- **L18 Snappy.** Skeletons in place, no layout shift, reserved media space.

## Calm records (Amendment 2)

- **L19 Frames are content, the language is layout.** A board's density never beats the language.
- **L20 One question first.** Each page's answer is its focal point; records lead with a two-sentence
  AI brief and at most two quiet next-action chips.
- **L21 Record anatomy.** Title + one line + ≤4 tabs; overview in the reading width: Brief → Up next
  → related PreviewCards → People → Recent. Side panel essentials only; empty fields hidden, never
  "—"; no fact said twice on one screen.
- **L22 Quiet colour, few marks.** Colour only for meaning; no counter strips, icon soups or
  bars-plus-label; at most one pill-like mark per row.
- **L23 Choreography.** First visit staggers ≤5 items once; revisits are instant; late data
  crossfades without shifting.
- **L24 AI where it removes work.** Briefs, suggested actions, drafts, AI-filled fields with a
  "filled by AI" mark — never a chatbot pasted on a page.
- **L25 Learnings live in the foundations.** A defect class found twice is a missing guard.

## Drawers, character, alerts, forms (Amendment 3)

- **L26 Drawers, not sheets.** Side panels over a page are inset drawers (12px web, safe area on
  phone), large free-corner radius, raised tone, soft shadow, own scroll, sticky header and footer;
  bottom drawer with a handle on phones. Edge-to-edge sheets are a defect. Dialogs only for short
  confirmations.
- **L27 Character, in proportion.** Tier-2 empties: a small pixel mark, one sentence of what arrives
  and why nothing is good news, at most one action. No jokes, no "!", no mascots beyond agent faces.
- **L28 Alerts.** One `Alert`: info, success, warning, destructive, neutral, agent; inline, banner and
  toast forms. Icon centred on the first text line; actions as ghost buttons on the right (stacked
  when narrow) with hover fills from the variant tone, never default grey; padding 12/16; dismiss
  top-right on the first line; no borders.
- **L29 Forms that help.** One line of why per section; examples in placeholders; the fastest path
  first; choices as tiles (icon, title, one line); a live preview of the result; field gap 16,
  section gap 24/32; sticky footer, primary on the right with what happens next beside it.
- **L30 Data never silently missing.** A detail view shows the thing itself; a row's title is the
  content; content that can't load says so (`ListError`), never a header with nothing under it.
- **L31 Taste as skills.** This skill and `ui-copy`; recurring findings become guards (see L37).

## Nothing old school, stable, screenshot-worthy, snappy (Amendment 4)

- **L32 The old-school test.** Checklist C20. A uniform grid of identical boxes, key/value walls, a
  table where a story would serve, emoji as identity, "+N" avatar soup on every item, a repeated
  label on every item, or anything a 2015 admin panel would show: fail. Lists and overviews show
  life (now, who and which agents, what needs you), ranked for the person.
- **L33 Identity marks.** Spaces and projects: an icon from VegaStack's set on a tonal tile in the
  item's hue. Agents: their faces. Connections: brand logos. Emoji are never identity. Faces only
  when they tell something (who is here now, who you work with).
- **L34 Stable navigation.** Nothing reorders under the person's eyes: Recent, Favourites, spaces
  and chats keep their order while visible; pinned items never move; selection, scroll and fold
  survive navigation; the current item is always visible; keyboard order matches visual order.
- **L35 Screenshot-worthy, every form.** Checklist C21. Every state is composed; "fine" is a fail.
- **L36 Snappy end to end.** LCP ≤ 1.8s, INP ≤ 150ms, CLS ≤ 0.02, route transition ≤ 200ms
  perceived. A missed budget is a defect like a visual one (`performance` skill).
- **L37 Skills per area.** `ui-copy`, `craft-review`, `page-patterns`, `motion-craft`,
  `performance`.

## Operator rulings (Amendment 5) — these override the rules above

- **R1 Borders where they help (amends L1).** Tone, edge or border — whichever separates best for
  that surface; a grey surface on a white page may carry a border. Never none where surfaces melt.
- **R2 Only the skeleton is fixed (amended 17-12-2026).** The top bar line, the left sidebar and the
  details panel frame (rows key-left/value-right); everything inside the page, its layout included,
  follows the approved design.
- **R3 AI text in normal type (amends L3, L8, L20).** AI briefs, summaries and AI lines, greetings
  and empty states are Geist Sans at body size. Serif only for Library documents. Wherever an
  earlier line above says serif for a brief, greeting, hero or empty headline, read sans.
- **R4 Never an empty heading.** One quiet line + one starter, or fold away.
- **R5 Function before minimalism.** Needed record actions one click away; handy facts shown up
  front; More details only for rare fields. Never remove functionality for design.
- **R6 People are a team.** Small cards — face, name, role, last touch, strength — "People at
  {record}". (Replaces L21's "faces with one meter".)
- **R7 Overview cards align.** One height per row, time on the title line, fixed order per kind,
  optional cover band for spaces and projects.
- **R8 Character colour (amends L22, C12).** Each metric its own stable categorical colour; marks,
  illustrations and data use the palette; text and controls in ink.
- **R9 Line tabs keep their line.** Underline baseline and indicator; segmented track.
- **R10 Neutral actions in notices.** Ink actions; colour only on the icon; neutral work-log icons.
- **R11 Inline field kinds.** Kind dropdown inside the input.
- **R12 Composer glow.** Cool blue-violet.
- **R13 AI does the small chores.** Reliable guesses made for the person, shown as "Suggested"
  until kept or changed.
- **R14 Presence, small and muted (amends L11, R12).** One muted blue-violet, only for the 6px
  working dot, the ring or pulse on an agent face, a faint composer focus glow and the agent alert's
  icon. Never fills, backgrounds, buttons, headings, body or agent text, sparkles; no neon, gradient
  or shimmer; one mark per row at most, none when idle. Slop looks fail the taste gates.
  The Check-in card's lilac gradient (COL-28) is not presence and is allowed: Home's one highlighted surface (operator, 17-12-2026).
- **Pixel scope (amends L3).** Geist Pixel only on the live step line; all other agent text is Geist Sans.
- **R15 Agents show they're alive (operator, 15-12-2026).** One motion vocabulary on the bolt loader: idle still · thinking Pulse · working Strike + real step verb · needs you a still Hand in body ink + "Needs you" (never ⚠, amber or presence) · done one settle · failed still neutral. Faces: nothing behind a face (no ring, halo or disc, operator: "too much bg, looks poorly done"); a working/thinking face breathes itself, keeps its pose badge (gear neutral ink, bubble in its own material) and one 6px periwinkle dot bottom-right with a surface gap; idle/done/needs-you/failed: no dot, no motion. One animated mark per row; reduced motion is still. Live words sweep (MOT-19, operator 16-12-2026: "add shimmer also on words in a clean way"): `shimmer-live` on the words of a live agent state only (live line, row step, running Subagent, composer sending, "Reading…"), muted ink with a soft stronger-ink band ~2s a pass, stopping when the state ends; skeletons sweep together with `skeleton-sweep`; never on headings or body text, never periwinkle, one per row, AA at every point, none under reduced motion.
- **R16 Strength is signal bars (operator, 15-12-2026).** `StrengthBars`, four bars 0–4, ink filled, faint visible track, screen-reader label; replaces every dot or 1–5 meter.
- **R17 Stage colours everywhere (operator, 15-12-2026).** One colour per stage (configured, else palette by order; Won check ink, Lost muted) on tracks, chips, board headers, cells, pickers, deal header, Analytics; never neutral; text stays ink. One hue per status everywhere.
