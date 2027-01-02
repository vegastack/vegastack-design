---
schemaVersion: 1
version: "2.1"
name: "VegaStack"
description: "Canonical VegaStack design contract. Light and dark are co-primary themes; token values are resolved from the current DTCG sources."
generated:
  command: "node tooling/sync-design-md.mjs"
  check: "node tooling/sync-design-md.mjs --check"
  tokenFormat: "DTCG 2025.10 resolved to CSS values"
  inputs:
    generator:
      path: "tooling/sync-design-md.mjs"
      bytes: 14290
      sha256: "6ecea2bf4a2bf6783d1f53da37057218b37d209be9d7aa6d69b569c813fd24d8"
    config:
      path: "tooling/design-md.config.mjs"
      bytes: 3314
      sha256: "c6dbed64327afcf5e939cb50fe24d2863caee03546f5a9b997a705dd396f9a0a"
    primitives:
      path: "packages/design-tokens/tokens/primitives.tokens.json"
      bytes: 3105
      sha256: "e5a24bfbb45f7c368d1873210183349fb109016271f636f32487d36ab94b0e8e"
    light:
      path: "packages/design-tokens/tokens/semantic.tokens.json"
      bytes: 104717
      sha256: "b93e522b3d2be27d168f4a0553974221c96b0110b4853f778ac3017c0998689f"
    dark:
      path: "packages/design-tokens/tokens/semantic.dark.tokens.json"
      bytes: 45160
      sha256: "078e08e111d0aecd5aade3f9b9570dddfc794b0b5ce55a757e606e07c2437e44"
    externalSources:
      path: "docs/research/design-md-audit/source-manifest.json"
      bytes: 3742
      sha256: "746e6f3ca29edf9dfdb0510c13acde145aa9597e4ed8073b7ba3e2b9c1d62782"
themes:
  light:
    accent:
      type: "color"
      value: "oklch(0.97 0 0)"
    accent-foreground:
      type: "color"
      value: "oklch(0.205 0 0)"
    background:
      type: "color"
      value: "oklch(1 0 0)"
    behaviour-autosave-debounce:
      type: "duration"
      value: "800ms"
      description: "DS-2.3: typing settles this long before an autosave."
    behaviour-collision-padding:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: how close a popup may come to the viewport edge."
    behaviour-feedback-revert:
      type: "duration"
      value: "1500ms"
      description: "DS-2.3: a Copied/Saved confirmation reverts after this."
    behaviour-hover-close-delay:
      type: "duration"
      value: "300ms"
      description: "DS-2.3: and this long to close."
    behaviour-hover-open-delay:
      type: "duration"
      value: "700ms"
      description: "DS-2.3: a hover card waits this long to open."
    behaviour-offset-attached:
      type: "dimension"
      value: "4px"
      description: "DS-2.3: a popup attached to its trigger sits this far away."
    behaviour-offset-detached:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: a detached popup's offset."
    behaviour-search-debounce:
      type: "duration"
      value: "300ms"
      description: "DS-2.3: typing settles this long before a search (every platform; the phone's 250 goes)."
    behaviour-tooltip-close-delay:
      type: "duration"
      value: "0ms"
      description: "DS-2.3: a tooltip closes at once."
    behaviour-tooltip-open-delay:
      type: "duration"
      value: "250ms"
      description: "DS-2.3: the first tooltip waits this long; neighbours open at once."
    border:
      type: "color"
      value: "oklch(0.922 0 0)"
    brand:
      type: "color"
      value: "oklch(0.6 0.17 148)"
      description: "The phosphor-green brand accent, LIGHT half (theme-split): MARKER roles only — a live/AI-state dot, a sparkline endpoint, an eyebrow highlight, a terminal prompt glyph. 3.5:1 on card/background, so a meaningful glyph passes WCAG 1.4.11, and it is NOT a text ink: brand LABELS take `brand-text`. Never a headline colour, never a functional state colour, never a full-strength surface."
    brand-text:
      type: "color"
      value: "oklch(0.46 0.17 148)"
      description: "The PAGE-READABLE brand ink, LIGHT half — the same role every chromatic family ships as `<family>-text`. `brand` itself is a 3.5:1 MARKER value (a live dot, a sparkline endpoint, a terminal prompt glyph) and fails WCAG 1.4.3 as a label, so any brand-coloured TEXT reads through this token instead. Gated at 4.5:1 by contrast-check over background, card, popover, muted, accent, secondary and sidebar."
    bubble-padding-x:
      type: "dimension"
      value: "16px"
      description: "DS-2.3: a bubble's inline padding."
    bubble-padding-y:
      type: "dimension"
      value: "10px"
      description: "DS-2.3: a bubble's block padding."
    canvas:
      type: "color"
      value: "oklch(1 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): the page ground, the first of three tonal steps (canvas, surface, raised). The same value as `background` and the shell page card; read it as `bg-canvas` where a part names the step it sits on."
    card:
      type: "color"
      value: "oklch(0.982 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): a resting card is the `surface` step with no border. Was white in light and neutral-900 in dark, behind a 1px border (BRD-1)."
    card-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    chart-1:
      type: "color"
      value: "oklch(0.546 0.245 262.88)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-2:
      type: "color"
      value: "oklch(0.581 0.118 184.7)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-3:
      type: "color"
      value: "oklch(0.62 0.13 235)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-4:
      type: "color"
      value: "oklch(0.623 0.222 41.12)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-5:
      type: "color"
      value: "oklch(0.632 0.246 16.44)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-6:
      type: "color"
      value: "oklch(0.505 0.213 27.52)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-7:
      type: "color"
      value: "oklch(0.56 0.2 315)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-8:
      type: "color"
      value: "oklch(0.5 0.19 350)"
      description: "Categorical chart hue (MK 2026-09-18: our 8-hue palette is kept — shadcn's `neutral` base ships a greyscale chart ramp, which cannot carry multi-series data). Light halves retuned for the pure-white page and the 0.97 `muted` ground; every hue clears the WCAG 1.4.11 3:1 floor on background, card and muted in both themes."
    chart-div-1:
      type: "color"
      value: "oklch(0.575 0.163 255.53)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-2:
      type: "color"
      value: "oklch(0.717 0.118 253.58)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-3:
      type: "color"
      value: "oklch(0.858 0.057 254.14)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-4:
      type: "color"
      value: "oklch(0.952 0.004 91.45)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-5:
      type: "color"
      value: "oklch(0.861 0.057 19.67)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-6:
      type: "color"
      value: "oklch(0.728 0.127 21.22)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-7:
      type: "color"
      value: "oklch(0.623 0.191 24.91)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-muted:
      type: "color"
      value: "oklch(0.64 0 0)"
      description: "Comparison ink (web app workspace-analytics plan §18.2): the previous period, drawn as a dashed line in a quiet grey, never a hue. Clears the WCAG 1.4.11 3:1 floor on background, card and muted."
    chart-seq-1:
      type: "color"
      value: "oklch(0.905 0.041 252.82)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-2:
      type: "color"
      value: "oklch(0.812 0.079 253.4)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-3:
      type: "color"
      value: "oklch(0.717 0.118 253.58)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-4:
      type: "color"
      value: "oklch(0.622 0.161 255.05)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-5:
      type: "color"
      value: "oklch(0.527 0.15 255.86)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-6:
      type: "color"
      value: "oklch(0.433 0.128 256.54)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-7:
      type: "color"
      value: "oklch(0.338 0.103 256.88)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-single:
      type: "color"
      value: "oklch(0.145 0 0)"
      description: "Single-series chart ink (D29): one series is drawn in foreground ink; the categorical chart-1…8 hues start at two series."
    chart-unknown:
      type: "color"
      value: "oklch(0.6 0.08 86)"
      description: "A value with no basis (an unpriced unit, a day not counted): a dull ochre, distinct from every categorical hue and from the comparison grey, so Unknown is never read as zero or as a series. Clears 3:1 on background, card and muted."
    chat-card:
      type: "color"
      value: "oklch(0.145 0 0 / 0.03)"
      description: "Chat surface rule (COL-25, operator 2026-11-13, agent chat ground up, Round 1): the ONE card surface in agent UI, for the things a person acts on or opens (a waiting request, question or plan, the task list, a file preview). The foreground at 3% over whatever is underneath, the same formula in both themes, so a card sits exactly one faint step off the page in light and in dark (light ≈ #f7f7f7 on white). Paired with `chat-hairline` and `rounded-chat-card`; no shadow inside a thread. Read it as `bg-chat-card`."
    chat-hairline:
      type: "color"
      value: "oklch(0.145 0 0 / 0.1)"
      description: "COL-25: the chat card's hairline, guide lines inside a fold and dividers inside a card — the foreground at 10%, the same formula in both themes. Read it as `border-chat-hairline` / `bg-chat-hairline`."
    check:
      type: "color"
      value: "oklch(0.205 0 0)"
      description: "COL-27: a done or success check. The ink `primary` had before accents; no accent ever changes it."
    comment-mark:
      type: "color"
      value: "oklch(0.786 0.15 84.3)"
      description: "COL-37: the amber a comment lays under its words, one value in both themes, always mixed: 21% at rest, 53% while its thread is open. The words on it keep their ink; on the open one all take `foreground`."
    container-page:
      type: "dimension"
      value: "1200px"
      description: "DS-2.3: the public page width."
    container-reading:
      type: "dimension"
      value: "720px"
      description: "DS-2.3: the reading measure (max-w-reading, LAY-27)."
    control-boundary:
      type: "color"
      value: "oklch(0.145 0 0 / 0.46)"
      description: "FOC-17 (ours, Regent coordinator 2026-12-15, amended the same day; WCAG 1.4.11): the boundary of a control whose edge is its sole cue — the unchecked checkbox and radio (and the checkbox look in searchable-select and questionnaire), the off switch track. At least 3:1 on canvas, surface, raised and muted (3.21–3.26:1). Fields rest on `border`: their fill, content and chevron identify them."
    corner-block:
      type: "dimension"
      value: "0.75rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 12px: a block in the reading flow — code, alerts, embeds, bookmarks, notes, previews, images in content — and a card nested in a card. Read it as `rounded-block`."
    corner-bubble:
      type: "dimension"
      value: "1.25rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 20px: chat bubbles and the command palette. Read it as `rounded-bubble`."
    corner-capsule:
      type: "dimension"
      value: "9999px"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18, corner shapes): a capsule, for what floats or stands alone: floating and sticky bars, hover toolbars, controls over media, and everything inside a capsule (its icon buttons are circles); counts and unread dots, reactions, the filter row's chips and quick-filter toggles; also calendar days, colour swatches and the remove button inside a capsule chip. Read it as `rounded-capsule`."
    corner-card:
      type: "dimension"
      value: "1rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 16px: cards, chat cards, popovers, hover cards, menus, toasts, floating panels and multi-line fields. Read it as `rounded-card`."
    corner-chip:
      type: "dimension"
      value: "9999px"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-12-26: “Even badges suddenly became rectangles everywhere … update it back meticulously”): a pill, wherever it sits: a badge, a tag, a status, a value or record chip, a file chip and the remove button inside one. The field that holds it (a Type select, an input) stays a rounded rectangle (`rounded-control`); a token inside running text stays `rounded-inline`. Read it as `rounded-chip`."
    corner-composer-inner:
      type: "dimension"
      value: "14px"
      description: "DS-2.3: a composer's attachment tile and inner controls (phone 16)."
    corner-control:
      type: "dimension"
      value: "0.625rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18 and 2026-11-19, corner shapes round 2): 10px, the same corner as a row: an action or input in the page content is a rounded rectangle — Button, Input, Select, NativeSelect, Combobox, single-line InputGroup, in-page search fields, Toggle, ToggleGroup, TabsList, Menubar, table-cell editors. 8px read as sharp on a 32px control (operator, 2026-11-19: “10px, same as rows”). A 24px compact control takes `segment`. Read it as `rounded-control`."
    corner-icon:
      type: "dimension"
      value: "0.625rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18 and 2026-11-19, corner shapes round 2): 10px: an icon-only button is a rounded square with the same corner as a labelled control, so a toolbar reads as one family; at 24px it takes `segment`. Inside a capsule it is a circle (`rounded-capsule`). Read it as `rounded-icon`."
    corner-inline:
      type: "dimension"
      value: "0.375rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 6px: a token inside running text — a mention, a record or file link, a template or due token, Kbd, inline code — keeps a medium corner, never a pill. Read it as `rounded-inline`."
    corner-item:
      type: "dimension"
      value: "0.625rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 10px: every row with a hover, highlighted or selected fill in a list without dividers — menu, select, combobox, sidebar, tree, settings nav — and tooltips. Not table rows: they fill a square band (`row-fill`, amended 2026-11-19). A row is its container's corner minus the inset from its outer edge, border plus padding (a 16px menu: 1px border + 5px padding = 6). Read it as `rounded-item`."
    corner-mark:
      type: "dimension"
      value: "0.25rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 4px: highlights, find matches, diff marks, the checkbox, chart swatches and the grid fill handle. Read it as `rounded-mark`."
    corner-overlay:
      type: "dimension"
      value: "1.5rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 24px: dialogs, alert dialogs, drawers, sheets (top corners), the grown composer and floating desktop windows. Read it as `rounded-overlay`."
    corner-popover:
      type: "dimension"
      value: "24px"
      description: "DS-2.3: a popover or menu (= corner-overlay on web; phone 26)."
    corner-segment:
      type: "dimension"
      value: "0.5rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18 and 2026-11-19, corner shapes round 2): 8px, the control corner minus its 2px inset: a control nested in a control — TabsList triggers, Menubar items, buttons inside an InputGroup — so the corners stay concentric; also the 24px compact controls (Button `xs`, `icon-xs`), where 10px would read as a pill. Read it as `rounded-segment`."
    corner-tile:
      type: "dimension"
      value: "28%"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): a square media tile — icon tiles, thumbnails, logos, group and workspace avatars — is rounded at a quarter of its size at every size. Read it as `rounded-tile`."
    destructive:
      type: "color"
      value: "oklch(0.577 0.245 27.325)"
      description: "shadcn base-nova's value, verbatim."
    destructive-foreground:
      type: "color"
      value: "oklch(1 0 0)"
    destructive-text:
      type: "color"
      value: "oklch(0.446 0.182 27.325)"
      description: "COL-12 (ours), the page-readable half of the family. A status FILL is tuned to carry its own `-foreground` on top of it; used AS TEXT on the page or on the family's own 10-20% tint it lands between 3.98 and 4.35:1, which is a live WCAG 1.4.3 failure (measured by the rendered axe lane, 2026-09-18, on Alert, Badge, Toast and the soft Button). This is the ink those surfaces read through, AA-gated by contrast-check on background, card, popover and on the /10, /20 and /30 composites over each. Upstream has no tinted status surface at all, so this token is an addition to shadcn rather than a deviation from it."
    drawer-handle:
      type: "color"
      value: "oklch(0.145 0 0 / 0.24)"
      description: "OVL-33 (Regent coordinator, 16-12-2026, polish #1193 A.2): the drawer's grab handle — the foreground at 24%, so the handle reads on the drawer surface in both themes (gated at 1.5:1 as non-text decoration on `popover` and `popover-raised`). Read it as `bg-drawer-handle`."
    drawer-radius:
      type: "dimension"
      value: "44px"
      description: "DS-2.6: the corner the pushed screen takes while a phone drawer is open (kit/phone.tsx:374)."
    drawer-scale:
      type: "string"
      value: "0.92"
      description: "DS-2.6: the pushed screen's scale while a phone drawer is open."
    drawer-shadow:
      type: "shadow"
      value: "-10px 0 40px 0 oklch(0 0 0 / 0.2)"
      description: "DS-2.3: the shadow the pushed screen casts on a phone drawer beside it, web and phone (kit/phone.tsx:374). Dark draws the hairline instead (T16). `shadow-drawer` wears it; Dart `DesignShadows.drawer`."
    duration-base:
      type: "duration"
      value: "200ms"
    duration-breath:
      type: "duration"
      value: "2400ms"
      description: "DS-2.6: one breath of a waiting mark (8 × duration-loader-dots)."
    duration-complete-hold:
      type: "duration"
      value: "600ms"
      description: "DS-2.6: a done row holds this long before it collapses."
    duration-draw:
      type: "duration"
      value: "800ms"
      description: "DS-3.7: a hand-drawn illustration drawing itself on, once (`Illustration`, `animate` draw). Pairs with `ease-standard`."
    duration-draw-exit:
      type: "duration"
      value: "400ms"
      description: "DS-3.7: the same drawing erasing itself (`animate` erase); an exit is never slower than its enter. Pairs with `ease-exit`."
    duration-fast:
      type: "duration"
      value: "150ms"
    duration-indeterminate:
      type: "duration"
      value: "1200ms"
      description: "1200ms — the loop cadence of `motion-indeterminate` (an indeterminate Progress sweep; audit M-06), one of the two sanctioned loops (the other is `motion-strike` / `motion-pulse`, the TextSpinner's bolt, MOT-14). Not an interaction duration: interactions use fast/base/slow."
    duration-instant:
      type: "duration"
      value: "100ms"
      description: "MOT-14 chat motion (operator 2026-11-13): hover and press fills, icon colour, a toggle's knob. Pairs with `ease-standard`."
    duration-layout:
      type: "duration"
      value: "280ms"
      description: "MOT-14: a new message or card arriving (opacity + 6px rise), a side sheet sliding in. Pairs with `ease-enter`."
    duration-loader-dots:
      type: "duration"
      value: "300ms"
      description: "MOT-14: one frame of the TextSpinner's Pulse (`waiting`: the whole bolt steps through six opacities)."
    duration-loader-frame:
      type: "duration"
      value: "80ms"
      description: "MOT-14: one frame of the TextSpinner's Strike (`working`: the bolt fills, holds and clears in 17 frames)."
    duration-page:
      type: "duration"
      value: "200ms"
      description: "DS-2.6: the page content's entrance (with page-lift); the shell never moves."
    duration-panel:
      type: "duration"
      value: "280ms"
      description: "DS-2.6 (contract §1.7): a peek, a panel or a sheet coming in, 280 ms on spring-sheet; it leaves in duration-panel-exit (160)."
    duration-panel-exit:
      type: "duration"
      value: "160ms"
      description: "DS-2.6: a peek, a panel or a sheet leaving."
    duration-quick:
      type: "duration"
      value: "180ms"
      description: "MOT-14: menus, popovers and tooltips in; a live line crossfading to done; a check appearing. Pairs with `ease-enter`. DS-2.6: 180 (was 160)."
    duration-quick-exit:
      type: "duration"
      value: "120ms"
      description: "MOT-14: the same things leaving (an exit is never slower than its enter). Pairs with `ease-exit`."
    duration-slow:
      type: "duration"
      value: "300ms"
    duration-spin:
      type: "duration"
      value: "1000ms"
      description: "DS-2.6: one turn of a spinner (animate-spin)."
    duration-stagger-step:
      type: "duration"
      value: "20ms"
      description: "DS-2.6: each item of a list entering starts this much after the one before, up to stagger-max items."
    duration-state:
      type: "duration"
      value: "220ms"
      description: "MOT-14: a fold opening (height + opacity), its chevron, Send↔Stop, a card settling to its one-line form, Show more. Pairs with `ease-enter`."
    duration-state-exit:
      type: "duration"
      value: "160ms"
      description: "MOT-14: a fold closing. Pairs with `ease-exit`."
    duration-stream-word:
      type: "duration"
      value: "180ms"
      description: "MOT-14: one streamed word fading in, prose only (never code, tables or maths); removed when the stream ends."
    face-blue-a:
      type: "color"
      value: "oklch(0.912 0.04 260.1)"
      description: "Agent faces (operator 27-11-2026): nine palettes built from the accent theme colours. a = light tone, b = the theme colour's dark-mode text value, deep = its light fill, mark = the cue colour, ink = the eyes. Values mirror tooling/agent-face-spec.mjs PALETTES (the phone reads that file); change both together."
    face-blue-b:
      type: "color"
      value: "oklch(0.695 0.149 257.9)"
    face-blue-deep:
      type: "color"
      value: "oklch(0.531 0.196 258)"
    face-blue-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-blue-mark:
      type: "color"
      value: "oklch(0.531 0.196 258)"
    face-glass-1:
      type: "color"
      value: "oklch(0.839 0.1 345.8)"
    face-glass-2:
      type: "color"
      value: "oklch(0.806 0.092 268)"
    face-glass-3:
      type: "color"
      value: "oklch(0.857 0.081 175.9)"
    face-glass-a:
      type: "color"
      value: "oklch(0.972 0.007 295.5)"
    face-glass-b:
      type: "color"
      value: "oklch(0.915 0.022 265.8)"
    face-glass-deep:
      type: "color"
      value: "oklch(0.728 0.038 273.5)"
    face-glass-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-glass-mark:
      type: "color"
      value: "oklch(0.545 0.21 293.2)"
    face-green-a:
      type: "color"
      value: "oklch(0.918 0.03 148.4)"
    face-green-b:
      type: "color"
      value: "oklch(0.685 0.104 150)"
    face-green-deep:
      type: "color"
      value: "oklch(0.504 0.138 150)"
    face-green-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-green-mark:
      type: "color"
      value: "oklch(0.504 0.138 150)"
    face-grey-a:
      type: "color"
      value: "oklch(0.923 0.007 277.2)"
      description: "Agent faces: the grey a face fades to when it can't act (paused, failed, scheduled); `-ink-` for the Ink palette; the highlight."
    face-grey-b:
      type: "color"
      value: "oklch(0.72 0.015 277)"
    face-grey-deep:
      type: "color"
      value: "oklch(0.556 0.016 272.5)"
    face-grey-ink-a:
      type: "color"
      value: "oklch(0.644 0.018 285.9)"
    face-grey-ink-b:
      type: "color"
      value: "oklch(0.472 0.019 285.6)"
    face-grey-ink-deep:
      type: "color"
      value: "oklch(0.328 0.014 285.6)"
    face-highlight:
      type: "color"
      value: "oklch(1 0 0)"
    face-ink-a:
      type: "color"
      value: "oklch(0.413 0.018 285.6)"
    face-ink-b:
      type: "color"
      value: "oklch(0.229 0.012 285.5)"
    face-ink-deep:
      type: "color"
      value: "oklch(0.141 0.007 285.5)"
    face-ink-ink:
      type: "color"
      value: "oklch(1 0 0)"
    face-ink-mark:
      type: "color"
      value: "oklch(0.545 0.21 293.2)"
    face-mist-a:
      type: "color"
      value: "oklch(0.977 0.004 286.3)"
    face-mist-b:
      type: "color"
      value: "oklch(0.87 0.012 286.1)"
    face-mist-deep:
      type: "color"
      value: "oklch(0.691 0.02 285.9)"
    face-mist-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-mist-mark:
      type: "color"
      value: "oklch(0.545 0.21 293.2)"
    face-orange-a:
      type: "color"
      value: "oklch(0.92 0.031 48.4)"
    face-orange-b:
      type: "color"
      value: "oklch(0.704 0.12 44.5)"
    face-orange-deep:
      type: "color"
      value: "oklch(0.534 0.152 44.9)"
    face-orange-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-orange-mark:
      type: "color"
      value: "oklch(0.534 0.152 44.9)"
    face-pink-a:
      type: "color"
      value: "oklch(0.923 0.037 351.7)"
    face-pink-b:
      type: "color"
      value: "oklch(0.715 0.151 357.8)"
    face-pink-deep:
      type: "color"
      value: "oklch(0.546 0.2 357.9)"
    face-pink-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-pink-mark:
      type: "color"
      value: "oklch(0.546 0.2 357.9)"
    face-ring-a:
      type: "color"
      value: "oklch(0.835 0.091 293.5)"
      description: "Agent faces: the ring of Orbit and Moon box (a to b across it), and the floating shadow under an Ink face."
    face-ring-b:
      type: "color"
      value: "oklch(0.719 0.146 274.8)"
    face-shadow:
      type: "color"
      value: "oklch(0.295 0.076 287.2)"
    face-teal-a:
      type: "color"
      value: "oklch(0.92 0.023 190.1)"
    face-teal-b:
      type: "color"
      value: "oklch(0.685 0.075 190)"
    face-teal-deep:
      type: "color"
      value: "oklch(0.51 0.088 189.6)"
    face-teal-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-teal-mark:
      type: "color"
      value: "oklch(0.51 0.088 189.6)"
    face-violet-a:
      type: "color"
      value: "oklch(0.906 0.049 295.6)"
    face-violet-b:
      type: "color"
      value: "oklch(0.71 0.158 292.8)"
    face-violet-deep:
      type: "color"
      value: "oklch(0.545 0.21 293.2)"
    face-violet-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-violet-mark:
      type: "color"
      value: "oklch(0.545 0.21 293.2)"
    file-archive:
      type: "color"
      value: "oklch(0.6 0.12 86)"
      description: "DS-2.4: a archive file's tile — ink, subtle fill and text are tag-yellow's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-archive-subtle:
      type: "color"
      value: "oklch(0.955 0.028 86)"
    file-archive-text:
      type: "color"
      value: "oklch(0.51 0.1 86)"
    file-audio:
      type: "color"
      value: "oklch(0.6 0.16 356)"
      description: "DS-2.4: a audio file's tile — ink, subtle fill and text are tag-pink's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-audio-subtle:
      type: "color"
      value: "oklch(0.955 0.02 356)"
    file-audio-text:
      type: "color"
      value: "oklch(0.51 0.15 356)"
    file-code:
      type: "color"
      value: "oklch(0.62 0.16 128)"
      description: "DS-2.4: a code file's ink — lime one step deeper than tag-lime in light (tag-lime is 2.96:1 on its fill); tag-lime in dark."
    file-code-subtle:
      type: "color"
      value: "oklch(0.955 0.035 128)"
    file-code-text:
      type: "color"
      value: "oklch(0.51 0.13 128)"
    file-doc:
      type: "color"
      value: "oklch(0.6 0.16 256)"
      description: "DS-2.4: a doc file's tile — ink, subtle fill and text are tag-blue's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-doc-subtle:
      type: "color"
      value: "oklch(0.955 0.02 256)"
    file-doc-text:
      type: "color"
      value: "oklch(0.51 0.15 256)"
    file-folder:
      type: "color"
      value: "oklch(0.6 0 0)"
      description: "DS-2.4: a folder file's tile — ink, subtle fill and text are tag-gray's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-folder-subtle:
      type: "color"
      value: "oklch(0.955 0 0)"
    file-folder-text:
      type: "color"
      value: "oklch(0.51 0 0)"
    file-image:
      type: "color"
      value: "oklch(0.6 0.16 295)"
      description: "DS-2.4: a image file's tile — ink, subtle fill and text are tag-purple's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-image-subtle:
      type: "color"
      value: "oklch(0.955 0.02 295)"
    file-image-text:
      type: "color"
      value: "oklch(0.51 0.15 295)"
    file-link:
      type: "color"
      value: "oklch(0.6 0.16 256)"
      description: "DS-2.4: a link file's tile — ink, subtle fill and text are tag-blue's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-link-subtle:
      type: "color"
      value: "oklch(0.955 0.02 256)"
    file-link-text:
      type: "color"
      value: "oklch(0.51 0.15 256)"
    file-mono:
      type: "color"
      value: "oklch(0.145 0 0 / 0.05)"
      description: "DS-2.4: the phone app's neutral file tile (`DesignFileColors.mono`): foreground 5% light, 8% dark; its glyph is file-mono-ink. The web draws a file in its type colour."
    file-mono-ink:
      type: "color"
      value: "oklch(0.5 0 0)"
    file-other:
      type: "color"
      value: "oklch(0.6 0 0)"
      description: "DS-2.4: a other file's tile — ink, subtle fill and text are tag-gray's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-other-subtle:
      type: "color"
      value: "oklch(0.955 0 0)"
    file-other-text:
      type: "color"
      value: "oklch(0.51 0 0)"
    file-page:
      type: "color"
      value: "oklch(0.6 0 0)"
      description: "DS-2.4: a page file's tile — ink, subtle fill and text are tag-gray's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-page-subtle:
      type: "color"
      value: "oklch(0.955 0 0)"
    file-page-text:
      type: "color"
      value: "oklch(0.51 0 0)"
    file-pdf:
      type: "color"
      value: "oklch(0.6 0.16 25)"
      description: "DS-2.4: a pdf file's tile — ink, subtle fill and text are tag-red's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-pdf-subtle:
      type: "color"
      value: "oklch(0.955 0.02 25)"
    file-pdf-text:
      type: "color"
      value: "oklch(0.51 0.15 25)"
    file-sheet:
      type: "color"
      value: "oklch(0.6 0.16 150)"
      description: "DS-2.4: a sheet file's tile — ink, subtle fill and text are tag-green's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-sheet-subtle:
      type: "color"
      value: "oklch(0.955 0.028 150)"
    file-sheet-text:
      type: "color"
      value: "oklch(0.51 0.14 150)"
    file-skill:
      type: "color"
      value: "oklch(0.6 0.16 295)"
      description: "DS-2.4: a skill file's tile — ink, subtle fill and text are tag-purple's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-skill-subtle:
      type: "color"
      value: "oklch(0.955 0.02 295)"
    file-skill-text:
      type: "color"
      value: "oklch(0.51 0.15 295)"
    file-slides:
      type: "color"
      value: "oklch(0.6 0.15 52)"
      description: "DS-2.4: a slides file's tile — ink, subtle fill and text are tag-orange's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-slides-subtle:
      type: "color"
      value: "oklch(0.955 0.02 52)"
    file-slides-text:
      type: "color"
      value: "oklch(0.51 0.13 52)"
    file-table:
      type: "color"
      value: "oklch(0.6 0.11 226)"
      description: "DS-2.4: a table file's tile — ink, subtle fill and text are tag-cyan's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-table-subtle:
      type: "color"
      value: "oklch(0.955 0.028 226)"
    file-table-text:
      type: "color"
      value: "oklch(0.51 0.09 226)"
    file-video:
      type: "color"
      value: "oklch(0.6 0.16 323)"
      description: "DS-2.4: a video file's tile — ink, subtle fill and text are tag-magenta's (ink 3:1 on the fill, text 4.5:1; contrast-check)."
    file-video-subtle:
      type: "color"
      value: "oklch(0.955 0.028 323)"
    file-video-text:
      type: "color"
      value: "oklch(0.51 0.15 323)"
    font-family-display:
      type: "fontFamily"
      value: "Geist, sans-serif"
      description: "Display tier face — the same family as sans today, split as a token so a consumer can retune large type without moving body copy."
    font-family-mono:
      type: "fontFamily"
      value: "'Geist Mono', monospace"
    font-family-pixel:
      type: "fontFamily"
      value: "'Geist Pixel', ui-monospace, monospace"
      description: "TYP-22 (ours, Regent operator 2026-12-15, polish program L3): Geist Pixel (Square) draws the machine: an agent working or thinking, dot-matrix and ASCII marks in empty and blocked states, streaming placeholders. Never body copy, controls or navigation."
    font-family-sans:
      type: "fontFamily"
      value: "Geist, sans-serif"
    font-family-serif:
      type: "fontFamily"
      value: "'Geist Serif', serif"
      description: "Serif accent for Library documents only: a page's title and its reading view (R3), never running UI text, AI text, greetings or empty states."
    foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    glass-blur:
      type: "dimension"
      value: "24px"
      description: "R2 (was a constant in the phone's AppGlass): how far the phone chrome blurs what is under it, as a CSS blur radius. Flutter's sigma is half of it."
    glass-dim:
      type: "color"
      value: "oklch(0 0 0 / 0.35)"
      description: "Desktop glass (operator 2026-11-14): only for a surface that sits on a NATIVE OS glass backing (the VegaStack desktop app's floating windows), never a CSS blur in a web page. RESERVED: the HIG dimming layer for the clear glass style over bright content. VegaStack uses the regular style, so nothing reads it yet. Theme-invariant."
    glass-edge:
      type: "color"
      value: "oklch(0 0 0 / 0.07)"
      description: "Glass edge (DS-2.2, was 12%): a 0.5 px hairline, black 7% light and white 7% dark. On the desktop app's floating windows it sits on a native OS glass backing; on the phone it edges the glass chrome."
    glass-edge-width:
      type: "dimension"
      value: "0.5px"
      description: "R2 (was a constant in the phone's AppGlass): the width of glass-edge and of the top highlight."
    glass-fill:
      type: "color"
      value: "oklch(1 0 0 / 0.7)"
      description: "DS-2.2: phone glass chrome's fill (kit/phone.tsx:15-18): background at 70% light, neutral-800 at 72% dark (R2; the design's 60% left the secondary ink at 3.2:1 over white content); the blur, the saturation and the edge's width are the `glass-*` tokens beside it."
    glass-highlight:
      type: "color"
      value: "oklch(1 0 0 / 0.9)"
      description: "DS-2.2: glass chrome's inset top highlight (0.5 px): white 90% light, white 12% dark."
    glass-ink:
      type: "color"
      value: "oklch(0.145 0 0)"
      description: "Desktop glass (operator 2026-11-14): only for a surface that sits on a NATIVE OS glass backing (the VegaStack desktop app's floating windows), never a CSS blur in a web page. Primary ink on glass; the `foreground` value. `surface-glass` sets it as the text colour. tooling/contrast-check.mjs gates it at AA text (4.5:1) on the opaque fallback (`popover`) and on the worst-case backdrop the native glass can show: in light, the light material over black content; in dark, the dark material over white content."
    glass-ink-muted:
      type: "color"
      value: "oklch(0.269 0 0)"
      description: "Desktop glass (operator 2026-11-14): only for a surface that sits on a NATIVE OS glass backing (the VegaStack desktop app's floating windows), never a CSS blur in a web page. Secondary ink on glass. Darker than `muted-foreground` on purpose: neutral-500 measures under 4.5:1 on the light worst-case glass backdrop, so this takes neutral-800, gated the same way as `glass-ink`. Read it as `text-glass-ink-muted`."
    glass-saturate:
      type: "string"
      value: "1.8"
      description: "R2: how much the phone chrome saturates what it blurs, so colour carries through the frosting."
    glass-shadow:
      type: "color"
      value: "oklch(0 0 0 / 0.16)"
      description: "DS-2.2: glass chrome's shadow colour (0 8 24 -8): black 16% light, 60% dark."
    glass-solid:
      type: "color"
      value: "oklch(1 0 0)"
      description: "R2: the phone chrome's fill with Reduce Transparency or Increase Contrast on, where no blur is drawn. Opaque in both themes."
    hero-a:
      type: "color"
      value: "oklch(0.6 0.16 256)"
      description: "DS-2.5: the aurora's field (1) — tag-blue; the utility lays it at 46% (34% in dark), and it tints the base."
    hero-b:
      type: "color"
      value: "oklch(0.6 0.16 295)"
      description: "DS-2.5: the aurora's field (2) — tag-purple; the utility lays it at 26% (20% in dark), a soft lilac."
    hero-c:
      type: "color"
      value: "oklch(0.6 0.11 226)"
      description: "DS-2.5: the aurora's field (3) — tag-cyan; the utility lays it at 32% (28% in dark)."
    hero-conic-period:
      type: "duration"
      value: "14000ms"
      description: "DS-2.5/2.6: the conic ring's turn, linear."
    hero-ink:
      type: "color"
      value: "oklch(0.145 0 0)"
      description: "DS-2.5: text on a hero ground."
    hero-ink-muted:
      type: "color"
      value: "oklch(0.269 0 0)"
      description: "DS-2.5: secondary text on a hero ground (= glass-ink-muted), gated 4.5:1 on every composed stop (contrast-check)."
    hero-lilac-a:
      type: "color"
      value: "oklch(0.843 0.084 295.2)"
      description: "DS-2.5: the lilac hero (`tone=lilac`), its deepest stop on the field that leads."
    hero-lilac-b:
      type: "color"
      value: "oklch(0.906 0.049 295.6)"
    hero-lilac-c:
      type: "color"
      value: "oklch(0.96 0.022 297.4)"
    hero-period:
      type: "duration"
      value: "18000ms"
      description: "DS-2.5/2.6: the aurora's drift."
    hero-warm-a:
      type: "color"
      value: "oklch(0.6 0.15 52)"
      description: "DS-2.5: the warm hero (`tone=warm`): tag-orange 30%, tag-pink 26%, tag-purple 26%."
    hero-warm-b:
      type: "color"
      value: "oklch(0.6 0.16 356)"
    hero-warm-c:
      type: "color"
      value: "oklch(0.6 0.16 295)"
    illustration-fill-offset:
      type: "dimension"
      value: "4px"
      description: "DS-2.5: an illustration's accent fill sits 4 px down-right of its strokes, with no stroke of its own."
    info:
      type: "color"
      value: "oklch(0.55 0.19 256)"
      description: "COL-12 (ours): written in shadcn's destructive shape — one fill, one on-fill foreground. AA-gated as page text and as a fill under its foreground, in both themes."
    info-foreground:
      type: "color"
      value: "oklch(1 0 0)"
    info-text:
      type: "color"
      value: "oklch(0.456 0.156 256)"
    ink:
      type: "color"
      value: "oklch(0.205 0 0)"
      description: "COL-27: the neutral strong fill (a workspace's tile, an avatar badge, a changed or filter-on dot, the Gray swatch). What `primary` was before accents; no accent ever changes it."
    ink-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
      description: "COL-27: the label on `ink`."
    input:
      type: "color"
      value: "oklch(0.88 0 0)"
      description: "The fill of `bg-input/*` washes (a disabled field, dark mode's field tint) and ButtonGroup separators. A field's resting edge is `border` (FOC-17 amended 2026-12-15), stepping to `input-hover` and `input-focus`."
    input-focus:
      type: "color"
      value: "oklch(0.145 0 0 / 0.46)"
      description: "FOC-14 (ours, 2026-11-17; FOC-17 amended 2026-12-15): text entry's focus border, the top of its three steps (rest `border`, hover 2.10:1, focus 3.21–3.26:1 on the page; at least 3:1 on every neutral surface, FOC-10). Text entry only; every other control keeps its border on focus."
    input-hover:
      type: "color"
      value: "oklch(0.145 0 0 / 0.31)"
      description: "FOC-16 (ours, operator 2026-10-31): text entry's hover border — the middle step between `border` at rest and `input-focus` (2.10:1 on the page; FOC-17 amended 2026-12-15 returns it here from 0.52)."
    light-pass:
      type: "duration"
      value: "3400ms"
      description: "How long the progress fill under a signed-out page's greeting runs, and the band of light's glide across the words (its keyframes hold it at 37.78% of light-pass-period: change both together)."
    light-pass-period:
      type: "duration"
      value: "9000ms"
      description: "A signed-out page's line: once in this time a band of light in the hero colours passes through its words."
    link:
      type: "color"
      value: "oklch(0.456 0.156 256)"
      description: "COL-27: a link inside running text, always underlined. Black: `info-text` (blue, as before). An accent: `primary-text`."
    link-hover:
      type: "color"
      value: "oklch(0.456 0.156 256 / 0.88)"
      description: "COL-27: a text link under the pointer. Black: `link` at 88%, as before. An accent: `primary-hover` in light, `primary-text` in dark, so it never falls under AA."
    mark:
      type: "color"
      value: "oklch(0.205 0 0 / 0.15)"
      description: "COL-27: the highlight behind a found or marked phrase. `primary` at 15% as it was before accents; no accent ever changes it."
    media-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
      description: "Theme-invariant media chrome ink: the warm off-white used for every icon, label and track drawn over media-scrim or media-scrim-strong. Labels are allowed on EITHER scrim — both are gated at the AA text floor (4.5:1) against this ink over the white worst case. Not overridden in dark on purpose."
    media-scrim:
      type: "color"
      value: "oklch(0.13 0.002 75 / 0.6)"
      description: "THEME-INVARIANT media chrome scrim (B4-01): the gradient/backdrop behind controls laid over video or imagery. Always a warm-black alpha, never a theme token, so the chrome reads dark-scrim + light-ink in both themes (`primary` flips with the theme and inverted the chrome in dark). TEXT IS PERMITTED on this scrim: media-foreground clears 5.2:1 on it over a white worst-case backdrop, and tooling/contrast-check.mjs gates the pair at the AA TEXT floor (4.5:1), not the 3:1 non-text floor — so a retune that thins this scrim under AA fails the build rather than silently demoting its labels."
    media-scrim-strong:
      type: "color"
      value: "oklch(0.13 0.002 75 / 0.8)"
      description: "Theme-invariant strong scrim for opaque media pills (volume popover, time badge) — 11:1 for media-foreground over a white worst case. Use it for any block of media text that needs headroom beyond the soft scrim's ~5.2:1, and for text over unusually bright or busy frames."
    motion-ease-emphasized:
      type: "cubicBezier"
      value: "cubic-bezier(0.3, 0, 0, 1)"
    motion-ease-enter:
      type: "cubicBezier"
      value: "cubic-bezier(0.16, 1, 0.3, 1)"
      description: "MOT-14: the chat's entrance curve (a fast start that settles softly) for quick, state and layout arrivals; every exit uses `motion-ease-exit`."
    motion-ease-exit:
      type: "cubicBezier"
      value: "cubic-bezier(0.4, 0, 1, 1)"
    motion-ease-spring:
      type: "easing"
      value: "linear(0, 0.5 60%, 1.05 80%, 0.98 90%, 1)"
      description: "CSS linear() spring with a very small overshoot — the success-bounce/appear curve for state-feedback micro-interactions (Phase M). Subtle by design: dense dev-tool aesthetic, not playful."
    motion-ease-standard:
      type: "cubicBezier"
      value: "cubic-bezier(0.2, 0, 0, 1)"
    motion-spring-drawer:
      type: "string"
      value: "linear(0, 0.051, 0.164, 0.301, 0.438, 0.562, 0.668, 0.755, 0.823, 0.876, 0.915, 0.944, 0.964, 0.978, 0.988, 0.994, 0.998, 1, 1.001, 1.002, 1.002, 1.002, 1.001, 1.001, 1)"
      description: "DS-2.6: a phone drawer's spring (mass 1, stiffness 360, damping 34), scaling the pushed screen to drawer-scale with drawer-radius corners."
    motion-spring-sheet:
      type: "string"
      value: "linear(0, 0.05, 0.16, 0.291, 0.42, 0.536, 0.636, 0.719, 0.786, 0.838, 0.879, 0.91, 0.934, 0.952, 0.965, 0.975, 0.982, 0.987, 0.991, 0.994, 0.996, 0.997, 0.998, 0.999, 1)"
      description: "DS-2.6: a sheet's spring (mass 1, stiffness 420, damping 40) as a CSS linear() easing; the phone builds a SpringDescription from the same three numbers."
    muted:
      type: "color"
      value: "oklch(0.97 0 0)"
    muted-foreground:
      type: "color"
      value: "oklch(0.5 0 0)"
    nav-selected:
      type: "color"
      value: "oklch(0.145 0 0 / 0.08)"
      description: "COL-27: the selected row of navigation (rail, sidebar, folder tree), never a tab, chip, menu item or table row (those are `state-selected`). Black: `state-selected`. An accent: the fill at 10% light, 20% dark."
    nav-selected-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
      description: "COL-27: the label on `nav-selected`. Black: `foreground`. An accent: `primary-text`."
    nav-selected-icon:
      type: "color"
      value: "oklch(0.5 0 0)"
      description: "COL-27: the icon on `nav-selected`. Black: `muted-foreground`. An accent: `primary-text`."
    page-lift:
      type: "dimension"
      value: "4px"
      description: "DS-2.6: the page content rises this far as it enters."
    paper-mark:
      type: "color"
      value: "oklch(0.922 0.087 94.2)"
      description: "COL-37: the marked line on a picture of a paper (a scan, a photo, a PDF page): a highlighter's yellow. Paper stays light in both themes, so it is the same value in both; painted with `mix-blend-multiply`, the words under it keep their black. Words on the page's own ground take `mark`, a comment's `comment-mark`."
    pattern-aurora-grain:
      type: "string"
      value: "0.18"
      description: "DS-2.5: the faint grain of a hero ground, 18%: `HeroSurface` `grain-soft` lays it in overlay. `surface-aurora` carries its own drawn grain tile. Dart `DesignHero.auroraGrain`."
    pattern-dot:
      type: "dimension"
      value: "1px"
      description: "DS-2.5: a dot's size."
    pattern-dots-gap:
      type: "dimension"
      value: "14px"
      description: "DS-2.5: the dot grid."
    pattern-dots-ink:
      type: "color"
      value: "oklch(0.145 0 0 / 0.14)"
      description: "DS-2.5: the dot pattern's ink — foreground 14%; 1 px dots on a 14 px grid, masked 135° to 70%."
    pattern-grain-alpha:
      type: "string"
      value: "0.35"
      description: "DS-2.5 (COL-31 amended): the grain noise's own alpha. Written into the noise SVG of `surface-grain` and `surface-aurora` (an SVG data URI cannot read a variable); Dart `DesignHero.grainAlpha`."
    pattern-grain-opacity:
      type: "string"
      value: "0.3"
      description: "DS-2.5 (COL-31 amended): the opacity the grain is laid at (multiply light, screen dark); `surface-grain` reads it. Dart `DesignHero.grainOpacity`."
    pattern-iso-gap:
      type: "dimension"
      value: "18px"
      description: "DS-2.5: the iso grid."
    pattern-iso-ink:
      type: "color"
      value: "oklch(0.145 0 0 / 0.08)"
      description: "DS-2.5: the iso pattern's ink — foreground 8%; 1 px lines at 30°/150° every 18 px, masked 225° to 65%."
    popover:
      type: "color"
      value: "oklch(1 0 0)"
    popover-border:
      type: "color"
      value: "oklch(0.922 0 0)"
      description: "BRD-1 (ours, amended for Regent F32, 2026-11-20; edge restored to the hairline by the Regent operator, 2026-11-22: “border of popovers is darker color, not standard border color”): the EDGE of an anchored popup or floating bar (Popover, Select, Combobox, the menus, HoverCard, Tooltip, NavigationMenu, Toast and the editor, find, upload, audio, PDF and drag-preview bars). It is the `border` hairline in both themes, held equal to it by contrast-check; in dark the raised fill (`popover-raised`) and the shadow carry a popup's boundary over a dialog, never a heavier line. Read it as `border-popover-border`; dividers inside a popup stay `border-border`."
    popover-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    popover-raised:
      type: "color"
      value: "oklch(1 0 0)"
      description: "BRD-1 (ours, amended for Regent F32, 2026-11-20): the fill of an anchored popup or floating bar, one step above the surface it opens over. Never read directly: the `surface-popup` utility sets `--popover` to it on the popup, so the popup's own `bg-popover` and everything inside it that paints the popover surface follow, while a Dialog, Sheet or Drawer keeps `popover`. White in light (no change); 0.225 in dark over `popover`/`card` 0.205, because dark elevation is lightness. The lift is held to 0.02 L so every status `-text` stays at AA on its own 30% tint over it (4.53:1 at worst); with the shadow, the lift carries the boundary; the edge stays the hairline."
    presence:
      type: "color"
      value: "oklch(0.56 0.095 276)"
      description: "COL-32 (ours; R14, Regent operator 2026-12-15, picked B, periwinkle): agent presence, one muted blue-violet, the same in every accent. Only for small signals: an agent toast's dot. Never a fill, button, heading, body text or sparkle tint; at most one per row; none when idle. 3:1 non-text on every tone."
    presence-glow:
      type: "color"
      value: "oklch(0.62 0.105 276 / 0.16)"
      description: "COL-32: the presence hue at low alpha, for the phone app (`presenceGlow`). The web draws no glow. Never a fill a person reads text on."
    primary:
      type: "color"
      value: "oklch(0.205 0 0)"
    primary-focus:
      type: "color"
      value: "oklch(0.516 0.15 256)"
      description: "FOC-13 (MK 2026-12-13, no ring): the keyboard focus fill of a solid primary control, one clear step from `primary` (3:1 or more against the resting fill) that keeps `primary-foreground` at AA. It replaces the focus tint on that fill, which cannot show on a solid colour. Black: the focus tint's blue (a grey reads as disabled). An accent: a deep shade of its own hue."
    primary-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    primary-hover:
      type: "color"
      value: "oklch(0.205 0 0 / 0.8)"
      description: "COL-27: the hover fill of a primary control. Black: `primary` at 80%, exactly the `hover:bg-primary/80` it replaces. An accent: a real darker shade."
    primary-pressed:
      type: "color"
      value: "oklch(0.205 0 0 / 0.7)"
      description: "COL-27: the phone's pressed fill of a primary control. The web keeps `primary-hover` under a press (INT-4, 2026-12-25). Black: `primary` at 70%. An accent: one further darker step."
    primary-text:
      type: "color"
      value: "oklch(0.205 0 0)"
      description: "COL-27: the accent as readable ink on a neutral surface or on its own 10%/20% tint. Never a done check (`check`) and never a link in text (`link`)."
    priority-high:
      type: "color"
      value: "oklch(0.6 0.15 52)"
      description: "DS-2.2: an alias of tag-orange — a task's state or priority reads one hue on every platform."
    priority-high-subtle:
      type: "color"
      value: "oklch(0.955 0.02 52)"
    priority-high-text:
      type: "color"
      value: "oklch(0.51 0.13 52)"
    priority-low:
      type: "color"
      value: "oklch(0.6 0 0)"
      description: "DS-2.2: an alias of tag-gray — a task's state or priority reads one hue on every platform."
    priority-low-subtle:
      type: "color"
      value: "oklch(0.955 0 0)"
    priority-low-text:
      type: "color"
      value: "oklch(0.51 0 0)"
    priority-medium:
      type: "color"
      value: "oklch(0.6 0.16 256)"
      description: "DS-2.2: an alias of tag-blue — a task's state or priority reads one hue on every platform."
    priority-medium-subtle:
      type: "color"
      value: "oklch(0.955 0.02 256)"
    priority-medium-text:
      type: "color"
      value: "oklch(0.51 0.15 256)"
    priority-urgent:
      type: "color"
      value: "oklch(0.6 0.16 25)"
      description: "DS-2.2: an alias of tag-red — a task's state or priority reads one hue on every platform."
    priority-urgent-subtle:
      type: "color"
      value: "oklch(0.955 0.02 25)"
    priority-urgent-text:
      type: "color"
      value: "oklch(0.51 0.15 25)"
    radius:
      type: "dimension"
      value: "0.625rem"
      description: "shadcn base-nova's radius. `--radius-sm/md/lg/xl/2xl/3xl/4xl` are still DERIVED from it in the @theme bridge exactly as upstream derives them, but components never use that ramp: BRD-12 (ours, operator 2026-11-16) gives every element a role corner (`rounded-control`, `-icon`, `-chip`, `-inline`, `-mark`, `-item`, `-block`, `-card`, `-bubble`, `-overlay`, `-tile`), and design-lint `no-radius-ramp` enforces it."
    raised:
      type: "color"
      value: "oklch(1 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): the third step, a surface that floats (a dialog, sheet, menu, popover). It keeps a hairline edge under its shadow. Same value as `popover`; an anchored popup over it reads `popover-raised`."
    readonly:
      type: "color"
      value: "oklch(0.145 0 0 / 0.03)"
      description: "FOC-16: a read-only field's faint fill (with a transparent border), so read-only never looks editable."
    ring:
      type: "color"
      value: "oklch(0.205 0 0)"
      description: "FOC-2 (ours): the focus ring is the near-black/near-white INK, not shadcn's mid-grey (0.708 light / 0.556 dark). FOC-1 paints it as one global 2px `:focus-visible` outline, so it is the whole focus affordance and has to carry real contrast."
    row-inset:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: a row's surface sits this far in from its list's edge (row-surface)."
    row-inset-card:
      type: "dimension"
      value: "6px"
      description: "DS-2.3: the row inset inside a settings card."
    scrim:
      type: "color"
      value: "oklch(0 0 0)"
      description: "THEME-INVARIANT photo scrim: the dark wash a tile's image wears under a corner control (Attachment tiles, SortableList grid handle/actions, AvatarPicker's edit overlay, all through the tile-overlay recipe). Opaque on purpose and always read through an opacity modifier — `bg-scrim/40` at rest, `bg-scrim/60` on hover or open — the same way the status families take `/10`-`/30`. Identical in both themes, because it lies over a photograph, not over the page. Not AA-gated: it carries icons over arbitrary imagery, not text; text over media reads through `media-scrim`."
    scrim-drawer:
      type: "color"
      value: "oklch(0 0 0 / 0.15)"
      description: "DS-2.2 (contract r2-9): the dim over the screen a phone drawer pushes aside — 15% light, 40% dark."
    scrim-foreground:
      type: "color"
      value: "oklch(1 0 0)"
      description: "Theme-invariant ink drawn on `scrim`: the icon (and pencil) colour of every tile-overlay control. Not overridden in dark on purpose."
    scrim-menu:
      type: "color"
      value: "oklch(0 0 0 / 0.2)"
      description: "DS-2.2: the dim under a phone menu (kit/phone.tsx:357). Theme-invariant."
    scrim-palette:
      type: "color"
      value: "oklch(0 0 0 / 0.4)"
      description: "DS-2.2: the dim under command search. Theme-invariant."
    scrim-sheet:
      type: "color"
      value: "oklch(0 0 0 / 0.35)"
      description: "DS-2.2: the dim under a sheet (kit/phone.tsx:325). Theme-invariant."
    scroll-edge:
      type: "dimension"
      value: "28px"
      description: "DS-2.5: the top fade under a scrolled header."
    scroll-edge-x:
      type: "dimension"
      value: "16px"
      description: "DS-2.5: the fade at both ends of a horizontal scroller."
    scrollbar-thumb:
      type: "color"
      value: "oklch(0.145 0 0 / 0.2)"
      description: "BRD-SCR (ours, operator 2026-11-19): the ONE scrollbar thumb — the foreground at low strength on a clear track, on every native scroller (base.css) and ScrollArea's overlay bar. Read it as `--scrollbar-thumb`."
    scrollbar-thumb-hover:
      type: "color"
      value: "oklch(0.145 0 0 / 0.36)"
      description: "BRD-SCR: the thumb while the pointer is over its scroller, or over the thumb itself."
    secondary:
      type: "color"
      value: "oklch(0.97 0 0)"
    secondary-foreground:
      type: "color"
      value: "oklch(0.205 0 0)"
    sheet-bar:
      type: "dimension"
      value: "3.5rem"
      description: "OVL-33 (the sheet header sizes, via the Tables coordinator 30-12-2026): 56px, a phone sheet header's bar: its `--sheet-control` circles 6px from its top and bottom, the title's first line centred on it. The phone app's `SheetHeader.height` (lib/ds/app_sheet.dart)."
    sheet-control:
      type: "dimension"
      value: "2.75rem"
      description: "OVL-33 (the sheet header sizes, via the Tables coordinator 30-12-2026): 44px, the one size of a phone sheet header's circles (the × at the start, the ‹, an icon action, the green ✓ at the end) and the height of a worded action's capsule; the whole circle is the touch. The phone app's `SheetHeader.closeSize`, `AppSizes.glassCircle` (lib/ds/app_sheet.dart). Read it as `size-(--sheet-control)`."
    shell-assistant-width:
      type: "dimension"
      value: "25rem"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): 400px: the assistant docked beside the page as a second card (split view)."
    shell-bottombar-height:
      type: "dimension"
      value: "3.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 56px: the phone bottom tab bar, plus `env(safe-area-inset-bottom)` (L13)."
    shell-canvas:
      type: "color"
      value: "oklch(0.964 0 0)"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): the window's ground around the frame's card. The global bar and the rail sit on it: the outermost step (light about #F3F3F3, a step under `muted`; dark oklch(0.205 0 0), about #171717, the value of `card` and `sidebar`). The frame's rule: the page is the extreme (white in light, near-black in dark) and each step out from the work moves one notch toward the middle: page, then the module column (`shell-column`), then the canvas. Read it as `bg-shell-canvas`."
    shell-card:
      type: "color"
      value: "oklch(1 0 0)"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): the page card's ground, and the docked assistant's card: the extreme of the frame (light white; dark oklch(0.145 0 0), about #0A0A0A, the value of `background`), so cards and menus (`card`, `popover`, 0.205 in dark; a popup's `popover-raised` 0.225) sit lifted on it. The frame's rule: the page is the extreme (white in light, near-black in dark) and each step out from the work moves one notch toward the middle: page, then the module column (`shell-column`), then the canvas. The shell sets `--background` to it inside the card, so every page surface follows. Read it as `bg-shell-card`."
    shell-card-inset:
      type: "dimension"
      value: "0.5rem"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): 8px: the gap between the page card (and the docked assistant's card) and the window's end and bottom edges. The card meets the rail and the global bar with no gap of its own. Not on phones (under 40rem), where the page is full bleed."
    shell-card-radius:
      type: "dimension"
      value: "0.75rem"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): 12px: the corners of the page card and of the docked assistant's card. It is the frame's own radius, like `--chat-card-radius`, not a component role."
    shell-column:
      type: "color"
      value: "oklch(0.985 0 0)"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): the module column inside the card: one notch from the page toward the canvas (light 0.985, the value of `sidebar`; dark oklch(0.165 0 0), about #0E0E0E). The shell sets `--sidebar` to it inside the column. Read it as `bg-shell-column`."
    shell-column-width:
      type: "dimension"
      value: "16.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 264px (240px until 2026-12-25): the module column's default width (L1); resizable between `--shell-column-width-min` and `--shell-column-width-max`, folds to 0."
    shell-column-width-max:
      type: "dimension"
      value: "22.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 360px: the widest a person can drag the module column."
    shell-column-width-min:
      type: "dimension"
      value: "12.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 200px: the narrowest a person can drag the module column."
    shell-globalbar-height:
      type: "dimension"
      value: "2.75rem"
      description: "LAY-24 (ours, Regent operator 2026-11-17, Layout v2 D1): 44px: the global bar over the rail, the column and the page; the desktop app's title row."
    shell-rail-width:
      type: "dimension"
      value: "4rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 64px: the module rail, icon with a short label under it (L1, L2). Read it as `w-(--shell-rail-width)`."
    shell-titlebar-mac-inset:
      type: "dimension"
      value: "4.875rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 78px: the macOS traffic-light zone measured from the window's left edge, for the desktop app's one title row (L10)."
    shell-titlebar-win-inset:
      type: "dimension"
      value: "8.625rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 138px: the Windows caption buttons' zone at the window's right edge, for the desktop app's one title row (L10)."
    shell-topbar-height:
      type: "dimension"
      value: "3rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 48px: one row height for the top bar, the column title row, the panel head and the desktop title row (L9, L10)."
    shimmer-highlight:
      type: "color"
      value: "oklch(0.38 0 0)"
      description: "MOT-19 (ours, operator 16-12-2026): the brightest point of the live-words sweep (`shimmer-live`) that passes over muted ink while an agent thinks or works. A step from `muted-foreground` toward the body ink, so the words stay AA at every point of the sweep on every tone (light `muted-foreground` sits at the AA floor on `muted`, so a lighter band would fail there). Never periwinkle."
    sidebar:
      type: "color"
      value: "oklch(0.985 0 0)"
    sidebar-accent:
      type: "color"
      value: "oklch(0.97 0 0)"
    sidebar-accent-foreground:
      type: "color"
      value: "oklch(0.205 0 0)"
    sidebar-border:
      type: "color"
      value: "oklch(0.922 0 0)"
    sidebar-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    sidebar-primary:
      type: "color"
      value: "oklch(0.205 0 0)"
    sidebar-primary-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    sidebar-ring:
      type: "color"
      value: "oklch(0.205 0 0)"
    skeleton:
      type: "color"
      value: "oklch(0.145 0 0 / 0.07)"
      description: "DS-2.5: a skeleton's fill — foreground 7% light, 9% dark; `skeleton-breathe` fades it."
    skeleton-highlight:
      type: "color"
      value: "oklch(0.145 0 0 / 0.025)"
      description: "MOT-19 (ours, operator 16-12-2026): the low-contrast band that sweeps across the phone's loading skeleton. The web's skeletons breathe instead (`skeleton-breathe`, 2026-12-25)."
    skeleton-period:
      type: "duration"
      value: "2200ms"
      description: "MOT-19 (2026-12-25): one breath of every loading skeleton, down and up."
    space-card:
      type: "dimension"
      value: "16px"
      description: "DS-2.3: a card's padding."
    space-gutter:
      type: "dimension"
      value: "24px"
      description: "DS-2.3: the page gutter (40 from 1280 wide; phone 16)."
    space-gutter-wide:
      type: "dimension"
      value: "40px"
      description: "DS-2.3: the page gutter from 1280 wide."
    space-row:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: the gap between rows in a list."
    space-section:
      type: "dimension"
      value: "32px"
      description: "DS-2.3: between page sections (phone 24)."
    spacing-page-bar:
      type: "dimension"
      value: "48px"
      description: "DS-2.3: the page bar's height."
    spacing-panel:
      type: "dimension"
      value: "320px"
      description: "DS-2.3: a side panel's width."
    stage-1:
      type: "color"
      value: "oklch(0.546 0.245 262.88)"
      description: "Pipeline stage hue (R17; coordinator 16-12-2026, polish final read: stage colours clearly distinct, decoupled from the chart series). Its own ordered list, stage 1 first: blue, orange, teal, purple, gold, pink, so neighbours sit 113°+ apart and no two share a family; none is green (won, `stage-won`), red (destructive), neutral (lost) or the presence blue-violet. Stages 1 and 3 reuse chart-1 and chart-2. Every hue clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes."
    stage-2:
      type: "color"
      value: "oklch(0.65 0.16 55)"
      description: "Pipeline stage hue (R17; coordinator 16-12-2026, polish final read: stage colours clearly distinct, decoupled from the chart series). Its own ordered list, stage 1 first: blue, orange, teal, purple, gold, pink, so neighbours sit 113°+ apart and no two share a family; none is green (won, `stage-won`), red (destructive), neutral (lost) or the presence blue-violet. Stages 1 and 3 reuse chart-1 and chart-2. Every hue clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes."
    stage-3:
      type: "color"
      value: "oklch(0.581 0.118 184.7)"
      description: "Pipeline stage hue (R17; coordinator 16-12-2026, polish final read: stage colours clearly distinct, decoupled from the chart series). Its own ordered list, stage 1 first: blue, orange, teal, purple, gold, pink, so neighbours sit 113°+ apart and no two share a family; none is green (won, `stage-won`), red (destructive), neutral (lost) or the presence blue-violet. Stages 1 and 3 reuse chart-1 and chart-2. Every hue clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes."
    stage-4:
      type: "color"
      value: "oklch(0.55 0.22 314)"
      description: "Pipeline stage hue (R17; coordinator 16-12-2026, polish final read: stage colours clearly distinct, decoupled from the chart series). Its own ordered list, stage 1 first: blue, orange, teal, purple, gold, pink, so neighbours sit 113°+ apart and no two share a family; none is green (won, `stage-won`), red (destructive), neutral (lost) or the presence blue-violet. Stages 1 and 3 reuse chart-1 and chart-2. Every hue clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes."
    stage-5:
      type: "color"
      value: "oklch(0.62 0.125 100)"
      description: "Pipeline stage hue (R17; coordinator 16-12-2026, polish final read: stage colours clearly distinct, decoupled from the chart series). Its own ordered list, stage 1 first: blue, orange, teal, purple, gold, pink, so neighbours sit 113°+ apart and no two share a family; none is green (won, `stage-won`), red (destructive), neutral (lost) or the presence blue-violet. Stages 1 and 3 reuse chart-1 and chart-2. Every hue clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes."
    stage-6:
      type: "color"
      value: "oklch(0.56 0.21 347)"
      description: "Pipeline stage hue (R17; coordinator 16-12-2026, polish final read: stage colours clearly distinct, decoupled from the chart series). Its own ordered list, stage 1 first: blue, orange, teal, purple, gold, pink, so neighbours sit 113°+ apart and no two share a family; none is green (won, `stage-won`), red (destructive), neutral (lost) or the presence blue-violet. Stages 1 and 3 reuse chart-1 and chart-2. Every hue clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes."
    stage-won:
      type: "color"
      value: "oklch(0.52 0.16 142)"
      description: "Won stage hue (R17, COL-30; coordinator 16-12-2026: Won takes the success green; COL-27's ink stays for check marks): a won stage's dot, track segments and glyph. The success/tag-green family nudged to hue 142, so it sits 43° and ΔE_ok 0.124 or more from teal stage-3 in both themes. Clears the WCAG 1.4.11 3:1 floor on background, card, surface and muted in both themes. Check marks keep `check`."
    stagger-max:
      type: "string"
      value: "8"
      description: "DS-2.6: the stagger stops after this many items; the rest enter together."
    state-focus:
      type: "color"
      value: "oklch(0.55 0.19 256 / 0.13)"
      description: "FOC-15 (ours, operator 2026-10-31): the keyboard focus cue — a soft info-hue tint, the one cue distinguishable by hue from the neutral hover/selected/pressed fills (no ring, FOC-13). Painted by base.css as a background image over any fill; it replaces the hover layer while focused. BRD-14 amended (2026-12-15): 13% light, 18% dark (from 18% and 24%), the strongest wash at which every ink (secondary, status, accent and presence text) still holds AA and the control boundary 3:1 on it over every surface tone; it still steps ΔL 0.059 or more from each tone, more than the selected fill, and differs by hue."
    state-hover:
      type: "color"
      value: "oklch(0.145 0 0 / 0.05)"
      description: "COL-24 (ours, operator 2026-10-31): the ONE hover fill — the foreground at a low alpha, laid over whatever is underneath (page, card, popover, sidebar, muted, a filled button), so the step reads the same on every ground: ΔL ≈ 0.035–0.045 in both themes. Read it through the `state-layer` utility or `bg-state-hover`; never an opaque `muted`/`accent` hover."
    state-pressed:
      type: "color"
      value: "oklch(0.145 0 0 / 0.1)"
      description: "COL-24: the phone's pressed fill, one step above selected. The web keeps `--state-hover` under a press (INT-4, operator 2026-12-25)."
    state-selected:
      type: "color"
      value: "oklch(0.145 0 0 / 0.08)"
      description: "COL-24: selected / current / open fill (a row that is the current page, an open menu trigger, a chosen option). One step above hover; pairs with weight 500. A selected row holds its fill through hover (the state-layer stands down on it), so secondary text keeps AA."
    state-tile:
      type: "color"
      value: "oklch(0.145 0 0 / 0.06)"
      description: "COL-24: inner tiles (an icon tile in a row, a count chip, a quick-action card) and quiet fills (a slider or progress track, a loading skeleton) — translucent, so it stays one step above whatever it sits on (canvas, surface, raised, any row state) and never inverts on hover."
    strength-track:
      type: "color"
      value: "oklch(0.145 0 0 / 0.22)"
      description: "R16 (operator 15-12-2026): the empty bars of StrengthBars — the foreground at 22%, so the scale reads as n of 4 on every surface (gated at 1.5:1 as decoration). Read it as `bg-strength-track`."
    success:
      type: "color"
      value: "oklch(0.53 0.15 150)"
      description: "COL-12 (ours): written in shadcn's destructive shape — one fill, one on-fill foreground. AA-gated as page text and as a fill under its foreground, in both themes."
    success-foreground:
      type: "color"
      value: "oklch(1 0 0)"
    success-text:
      type: "color"
      value: "oklch(0.44 0.121 150)"
    surface:
      type: "color"
      value: "oklch(0.982 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): one tonal step off the canvas, the ground of a resting card, panel, list container or section box. It carries no border: depth comes from tone and space. Light about #F9F9F9, dark about #111111. `card` takes the same value."
    surface-edge:
      type: "color"
      value: "oklch(0.145 0 0 / 0.06)"
      description: "BRD-14 (amended 2026-12-15, Regent operator: “when you're going for borderless … the foreground and background colour, it shouldn't just get mixed”): the resting surface's own edge, the foreground at a low alpha (6% light, 4% dark). Light's page-to-surface step (ΔL 0.018) cannot reach the 0.03 a surface needs to read by tone alone without dropping status text under AA, so every `data-surface` part draws this 1px edge inside its box (base.css, an outline, so it costs no layout and never stacks with a shadow). contrast-check gates its line at ΔL 0.025 or more from both the parent and the surface, and lighter than the `border` hairline. Never read it directly: set `data-surface`."
    tag-blue:
      type: "color"
      value: "oklch(0.6 0.16 256)"
      description: "Tag palette (Attio-teardown Wave 1): 10 chromatic hues x base/subtle/text mirroring the family/family-subtle/family-text shape. base = dots/accents (>=3:1 non-text vs background), subtle = chip fill, text = chip text (>=4.5:1 on subtle AND page). Neutral tags use muted/muted-foreground. AA-validated fail-closed in contrast-check.mjs."
    tag-blue-subtle:
      type: "color"
      value: "oklch(0.955 0.02 256)"
    tag-blue-text:
      type: "color"
      value: "oklch(0.51 0.15 256)"
    tag-cyan:
      type: "color"
      value: "oklch(0.6 0.11 226)"
    tag-cyan-subtle:
      type: "color"
      value: "oklch(0.955 0.028 226)"
    tag-cyan-text:
      type: "color"
      value: "oklch(0.51 0.09 226)"
    tag-gray:
      type: "color"
      value: "oklch(0.6 0 0)"
    tag-gray-subtle:
      type: "color"
      value: "oklch(0.955 0 0)"
    tag-gray-text:
      type: "color"
      value: "oklch(0.51 0 0)"
    tag-green:
      type: "color"
      value: "oklch(0.6 0.16 150)"
    tag-green-subtle:
      type: "color"
      value: "oklch(0.955 0.028 150)"
    tag-green-text:
      type: "color"
      value: "oklch(0.51 0.14 150)"
    tag-lime:
      type: "color"
      value: "oklch(0.63 0.16 128)"
    tag-lime-subtle:
      type: "color"
      value: "oklch(0.955 0.035 128)"
    tag-lime-text:
      type: "color"
      value: "oklch(0.51 0.13 128)"
    tag-magenta:
      type: "color"
      value: "oklch(0.6 0.16 323)"
    tag-magenta-subtle:
      type: "color"
      value: "oklch(0.955 0.028 323)"
    tag-magenta-text:
      type: "color"
      value: "oklch(0.51 0.15 323)"
    tag-orange:
      type: "color"
      value: "oklch(0.6 0.15 52)"
    tag-orange-subtle:
      type: "color"
      value: "oklch(0.955 0.02 52)"
    tag-orange-text:
      type: "color"
      value: "oklch(0.51 0.13 52)"
    tag-pink:
      type: "color"
      value: "oklch(0.6 0.16 356)"
    tag-pink-subtle:
      type: "color"
      value: "oklch(0.955 0.02 356)"
    tag-pink-text:
      type: "color"
      value: "oklch(0.51 0.15 356)"
    tag-purple:
      type: "color"
      value: "oklch(0.6 0.16 295)"
    tag-purple-subtle:
      type: "color"
      value: "oklch(0.955 0.02 295)"
    tag-purple-text:
      type: "color"
      value: "oklch(0.51 0.15 295)"
    tag-red:
      type: "color"
      value: "oklch(0.6 0.16 25)"
    tag-red-subtle:
      type: "color"
      value: "oklch(0.955 0.02 25)"
    tag-red-text:
      type: "color"
      value: "oklch(0.51 0.15 25)"
    tag-yellow:
      type: "color"
      value: "oklch(0.6 0.12 86)"
    tag-yellow-subtle:
      type: "color"
      value: "oklch(0.955 0.028 86)"
    tag-yellow-text:
      type: "color"
      value: "oklch(0.51 0.1 86)"
    task-done:
      type: "color"
      value: "oklch(0.6 0.16 150)"
      description: "DS-2.2: an alias of tag-green — a task's state or priority reads one hue on every platform."
    task-done-subtle:
      type: "color"
      value: "oklch(0.955 0.028 150)"
    task-done-text:
      type: "color"
      value: "oklch(0.51 0.14 150)"
    task-in-progress:
      type: "color"
      value: "oklch(0.6 0.16 256)"
      description: "DS-2.2: an alias of tag-blue — a task's state or priority reads one hue on every platform."
    task-in-progress-subtle:
      type: "color"
      value: "oklch(0.955 0.02 256)"
    task-in-progress-text:
      type: "color"
      value: "oklch(0.51 0.15 256)"
    task-overdue:
      type: "color"
      value: "oklch(0.6 0.16 25)"
      description: "DS-2.2: an alias of tag-red — a task's state or priority reads one hue on every platform."
    task-overdue-subtle:
      type: "color"
      value: "oklch(0.955 0.02 25)"
    task-overdue-text:
      type: "color"
      value: "oklch(0.51 0.15 25)"
    task-upcoming:
      type: "color"
      value: "oklch(0.6 0 0)"
      description: "DS-2.2: an alias of tag-gray — a task's state or priority reads one hue on every platform."
    task-upcoming-subtle:
      type: "color"
      value: "oklch(0.955 0 0)"
    task-upcoming-text:
      type: "color"
      value: "oklch(0.51 0 0)"
    thread-day-after:
      type: "dimension"
      value: "16px"
      description: "DS-2.3 (LAY-33): after a day divider."
    thread-hairline:
      type: "color"
      value: "oklch(0.145 0 0 / 0.1)"
      description: "DS-2.2 (renamed from chat-hairline, which ships until R2): a thread card's hairline, guide lines inside a fold and dividers inside a card — the foreground at 10% in both themes."
    thread-more:
      type: "dimension"
      value: "14px"
      description: "DS-2.3 (LAY-33): before a follow-up by the same speaker after a pause."
    thread-same:
      type: "dimension"
      value: "8px"
      description: "DS-2.3 (LAY-33): between two messages of the same speaker."
    thread-turn:
      type: "dimension"
      value: "40px"
      description: "DS-2.3 (LAY-33): between turns of a thread."
    unread:
      type: "color"
      value: "oklch(0.55 0.19 256)"
      description: "COL-27: an unread dot or bar (non-text). Black: `info`. An accent: its fill in light, `primary-text` in dark."
    warning:
      type: "color"
      value: "oklch(0.55 0.12 70)"
      description: "COL-12 (ours): written in shadcn's destructive shape — one fill, one on-fill foreground. AA-gated as page text and as a fill under its foreground, in both themes."
    warning-foreground:
      type: "color"
      value: "oklch(1 0 0)"
    warning-text:
      type: "color"
      value: "oklch(0.462 0.1 70)"
    working-shimmer-period:
      type: "duration"
      value: "2400ms"
      description: "DS-2.5/2.6: the working shimmer on text, linear; still under reduced motion."
  dark:
    accent:
      type: "color"
      value: "oklch(0.269 0 0)"
    accent-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    background:
      type: "color"
      value: "oklch(0.145 0 0)"
    behaviour-autosave-debounce:
      type: "duration"
      value: "800ms"
      description: "DS-2.3: typing settles this long before an autosave."
    behaviour-collision-padding:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: how close a popup may come to the viewport edge."
    behaviour-feedback-revert:
      type: "duration"
      value: "1500ms"
      description: "DS-2.3: a Copied/Saved confirmation reverts after this."
    behaviour-hover-close-delay:
      type: "duration"
      value: "300ms"
      description: "DS-2.3: and this long to close."
    behaviour-hover-open-delay:
      type: "duration"
      value: "700ms"
      description: "DS-2.3: a hover card waits this long to open."
    behaviour-offset-attached:
      type: "dimension"
      value: "4px"
      description: "DS-2.3: a popup attached to its trigger sits this far away."
    behaviour-offset-detached:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: a detached popup's offset."
    behaviour-search-debounce:
      type: "duration"
      value: "300ms"
      description: "DS-2.3: typing settles this long before a search (every platform; the phone's 250 goes)."
    behaviour-tooltip-close-delay:
      type: "duration"
      value: "0ms"
      description: "DS-2.3: a tooltip closes at once."
    behaviour-tooltip-open-delay:
      type: "duration"
      value: "250ms"
      description: "DS-2.3: the first tooltip waits this long; neighbours open at once."
    border:
      type: "color"
      value: "oklch(1 0 0 / 0.1)"
    brand:
      type: "color"
      value: "oklch(0.86 0.21 148)"
      description: "The phosphor-green brand accent, DARK half — MK's pick (13.3:1 on the dark canvas). Marker roles plus the `cta` Button's wash/outline."
    brand-text:
      type: "color"
      value: "oklch(0.86 0.21 148)"
      description: "The page-readable brand ink, DARK half. On the dark ground the marker value already measures 12.2:1 as a label, so brand-text and brand carry the SAME value here — the split exists because the light half cannot."
    bubble-padding-x:
      type: "dimension"
      value: "16px"
      description: "DS-2.3: a bubble's inline padding."
    bubble-padding-y:
      type: "dimension"
      value: "10px"
      description: "DS-2.3: a bubble's block padding."
    canvas:
      type: "color"
      value: "oklch(0.145 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): the page ground, the first of three tonal steps (canvas, surface, raised). The same value as `background` and the shell page card; read it as `bg-canvas` where a part names the step it sits on."
    card:
      type: "color"
      value: "oklch(0.178 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): a resting card is the `surface` step with no border. Was white in light and neutral-900 in dark, behind a 1px border (BRD-1)."
    card-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    chart-1:
      type: "color"
      value: "oklch(0.623 0.214 259.81)"
    chart-2:
      type: "color"
      value: "oklch(0.74 0.13 185)"
    chart-3:
      type: "color"
      value: "oklch(0.82 0.12 220)"
    chart-4:
      type: "color"
      value: "oklch(0.75 0.183 55.93)"
    chart-5:
      type: "color"
      value: "oklch(0.645 0.246 16.44)"
    chart-6:
      type: "color"
      value: "oklch(0.58 0.19 27)"
    chart-7:
      type: "color"
      value: "oklch(0.72 0.17 315)"
    chart-8:
      type: "color"
      value: "oklch(0.66 0.2 350)"
    chart-div-1:
      type: "color"
      value: "oklch(0.622 0.161 255.05)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-2:
      type: "color"
      value: "oklch(0.464 0.108 254.67)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-3:
      type: "color"
      value: "oklch(0.33 0.05 256.74)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-4:
      type: "color"
      value: "oklch(0.34 0.005 106.67)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-5:
      type: "color"
      value: "oklch(0.35 0.071 21.34)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-6:
      type: "color"
      value: "oklch(0.483 0.129 23.24)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-div-7:
      type: "color"
      value: "oklch(0.669 0.159 22.31)"
      description: "Diverging scale for change maps only: 1–3 blue (down), 4 the neutral middle, 5–7 red (up). Never for a plain amount; the sign is always written beside the colour."
    chart-muted:
      type: "color"
      value: "oklch(0.556 0 0)"
      description: "Comparison ink (web app workspace-analytics plan §18.2): the previous period, drawn as a dashed line in a quiet grey, never a hue. Clears the WCAG 1.4.11 3:1 floor on background, card and muted."
    chart-seq-1:
      type: "color"
      value: "oklch(0.264 0.055 257.62)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-2:
      type: "color"
      value: "oklch(0.385 0.118 256.65)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-3:
      type: "color"
      value: "oklch(0.48 0.142 256.13)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-4:
      type: "color"
      value: "oklch(0.6 0.163 255.53)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-5:
      type: "color"
      value: "oklch(0.671 0.136 253.81)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-6:
      type: "color"
      value: "oklch(0.764 0.097 253.24)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-seq-7:
      type: "color"
      value: "oklch(0.858 0.057 254.14)"
      description: "Sequential scale, one blue from faint to strong (heatmaps, cohort grids): step 1 is the least. Dark mode has its own steps, not a flip. Cells carry their value in a tooltip and the table view; the faint steps are not text grounds."
    chart-single:
      type: "color"
      value: "oklch(0.985 0 0)"
      description: "Repeated here on purpose: an alias is resolved per run, so a light-only alias would leak the LIGHT ink into `.dark` through the cascade (the contrast gate caught exactly that)."
    chart-unknown:
      type: "color"
      value: "oklch(0.62 0.08 86)"
      description: "A value with no basis (an unpriced unit, a day not counted): a dull ochre, distinct from every categorical hue and from the comparison grey, so Unknown is never read as zero or as a series. Clears 3:1 on background, card and muted."
    chat-card:
      type: "color"
      value: "oklch(0.985 0 0 / 0.03)"
    chat-hairline:
      type: "color"
      value: "oklch(0.985 0 0 / 0.1)"
    check:
      type: "color"
      value: "oklch(0.922 0 0)"
    comment-mark:
      type: "color"
      value: "oklch(0.786 0.15 84.3)"
    container-page:
      type: "dimension"
      value: "1200px"
      description: "DS-2.3: the public page width."
    container-reading:
      type: "dimension"
      value: "720px"
      description: "DS-2.3: the reading measure (max-w-reading, LAY-27)."
    control-boundary:
      type: "color"
      value: "oklch(0.985 0 0 / 0.37)"
      description: "FOC-17: the dark half of the control boundary (sole-cue marks: checkbox, radio, off switch) — at least 3:1 on canvas, surface, raised and muted. The off switch wears it as an outline on a bare track, not a fill, so it stands 5:1 from on's light fill."
    corner-block:
      type: "dimension"
      value: "0.75rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 12px: a block in the reading flow — code, alerts, embeds, bookmarks, notes, previews, images in content — and a card nested in a card. Read it as `rounded-block`."
    corner-bubble:
      type: "dimension"
      value: "1.25rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 20px: chat bubbles and the command palette. Read it as `rounded-bubble`."
    corner-capsule:
      type: "dimension"
      value: "9999px"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18, corner shapes): a capsule, for what floats or stands alone: floating and sticky bars, hover toolbars, controls over media, and everything inside a capsule (its icon buttons are circles); counts and unread dots, reactions, the filter row's chips and quick-filter toggles; also calendar days, colour swatches and the remove button inside a capsule chip. Read it as `rounded-capsule`."
    corner-card:
      type: "dimension"
      value: "1rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 16px: cards, chat cards, popovers, hover cards, menus, toasts, floating panels and multi-line fields. Read it as `rounded-card`."
    corner-chip:
      type: "dimension"
      value: "9999px"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-12-26: “Even badges suddenly became rectangles everywhere … update it back meticulously”): a pill, wherever it sits: a badge, a tag, a status, a value or record chip, a file chip and the remove button inside one. The field that holds it (a Type select, an input) stays a rounded rectangle (`rounded-control`); a token inside running text stays `rounded-inline`. Read it as `rounded-chip`."
    corner-composer-inner:
      type: "dimension"
      value: "14px"
      description: "DS-2.3: a composer's attachment tile and inner controls (phone 16)."
    corner-control:
      type: "dimension"
      value: "0.625rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18 and 2026-11-19, corner shapes round 2): 10px, the same corner as a row: an action or input in the page content is a rounded rectangle — Button, Input, Select, NativeSelect, Combobox, single-line InputGroup, in-page search fields, Toggle, ToggleGroup, TabsList, Menubar, table-cell editors. 8px read as sharp on a 32px control (operator, 2026-11-19: “10px, same as rows”). A 24px compact control takes `segment`. Read it as `rounded-control`."
    corner-icon:
      type: "dimension"
      value: "0.625rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18 and 2026-11-19, corner shapes round 2): 10px: an icon-only button is a rounded square with the same corner as a labelled control, so a toolbar reads as one family; at 24px it takes `segment`. Inside a capsule it is a circle (`rounded-capsule`). Read it as `rounded-icon`."
    corner-inline:
      type: "dimension"
      value: "0.375rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 6px: a token inside running text — a mention, a record or file link, a template or due token, Kbd, inline code — keeps a medium corner, never a pill. Read it as `rounded-inline`."
    corner-item:
      type: "dimension"
      value: "0.625rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 10px: every row with a hover, highlighted or selected fill in a list without dividers — menu, select, combobox, sidebar, tree, settings nav — and tooltips. Not table rows: they fill a square band (`row-fill`, amended 2026-11-19). A row is its container's corner minus the inset from its outer edge, border plus padding (a 16px menu: 1px border + 5px padding = 6). Read it as `rounded-item`."
    corner-mark:
      type: "dimension"
      value: "0.25rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 4px: highlights, find matches, diff marks, the checkbox, chart swatches and the grid fill handle. Read it as `rounded-mark`."
    corner-overlay:
      type: "dimension"
      value: "1.5rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): 24px: dialogs, alert dialogs, drawers, sheets (top corners), the grown composer and floating desktop windows. Read it as `rounded-overlay`."
    corner-popover:
      type: "dimension"
      value: "24px"
      description: "DS-2.3: a popover or menu (= corner-overlay on web; phone 26)."
    corner-segment:
      type: "dimension"
      value: "0.5rem"
      description: "BRD-12 (ours, operator 2026-11-16, corner system; amended 2026-11-18 and 2026-11-19, corner shapes round 2): 8px, the control corner minus its 2px inset: a control nested in a control — TabsList triggers, Menubar items, buttons inside an InputGroup — so the corners stay concentric; also the 24px compact controls (Button `xs`, `icon-xs`), where 10px would read as a pill. Read it as `rounded-segment`."
    corner-tile:
      type: "dimension"
      value: "28%"
      description: "BRD-12 (ours, operator 2026-11-16, corner system): a square media tile — icon tiles, thumbnails, logos, group and workspace avatars — is rounded at a quarter of its size at every size. Read it as `rounded-tile`."
    destructive:
      type: "color"
      value: "oklch(0.704 0.191 22.216)"
    destructive-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    destructive-text:
      type: "color"
      value: "oklch(0.756 0.146 22.216)"
      description: "COL-12 (ours), the page-readable half of the family. A status FILL is tuned to carry its own `-foreground` on top of it; used AS TEXT on the page or on the family's own 10-20% tint it lands between 3.98 and 4.35:1, which is a live WCAG 1.4.3 failure (measured by the rendered axe lane, 2026-09-18, on Alert, Badge, Toast and the soft Button). This is the ink those surfaces read through, AA-gated by contrast-check on background, card, popover and on the /10, /20 and /30 composites over each. Upstream has no tinted status surface at all, so this token is an addition to shadcn rather than a deviation from it."
    drawer-handle:
      type: "color"
      value: "oklch(0.985 0 0 / 0.24)"
    drawer-radius:
      type: "dimension"
      value: "44px"
      description: "DS-2.6: the corner the pushed screen takes while a phone drawer is open (kit/phone.tsx:374)."
    drawer-scale:
      type: "string"
      value: "0.92"
      description: "DS-2.6: the pushed screen's scale while a phone drawer is open."
    drawer-shadow:
      type: "shadow"
      value: "0 0 0 1px var(--thread-hairline)"
    duration-base:
      type: "duration"
      value: "200ms"
    duration-breath:
      type: "duration"
      value: "2400ms"
      description: "DS-2.6: one breath of a waiting mark (8 × duration-loader-dots)."
    duration-complete-hold:
      type: "duration"
      value: "600ms"
      description: "DS-2.6: a done row holds this long before it collapses."
    duration-draw:
      type: "duration"
      value: "800ms"
      description: "DS-3.7: a hand-drawn illustration drawing itself on, once (`Illustration`, `animate` draw). Pairs with `ease-standard`."
    duration-draw-exit:
      type: "duration"
      value: "400ms"
      description: "DS-3.7: the same drawing erasing itself (`animate` erase); an exit is never slower than its enter. Pairs with `ease-exit`."
    duration-fast:
      type: "duration"
      value: "150ms"
    duration-indeterminate:
      type: "duration"
      value: "1200ms"
      description: "1200ms — the loop cadence of `motion-indeterminate` (an indeterminate Progress sweep; audit M-06), one of the two sanctioned loops (the other is `motion-strike` / `motion-pulse`, the TextSpinner's bolt, MOT-14). Not an interaction duration: interactions use fast/base/slow."
    duration-instant:
      type: "duration"
      value: "100ms"
      description: "MOT-14 chat motion (operator 2026-11-13): hover and press fills, icon colour, a toggle's knob. Pairs with `ease-standard`."
    duration-layout:
      type: "duration"
      value: "280ms"
      description: "MOT-14: a new message or card arriving (opacity + 6px rise), a side sheet sliding in. Pairs with `ease-enter`."
    duration-loader-dots:
      type: "duration"
      value: "300ms"
      description: "MOT-14: one frame of the TextSpinner's Pulse (`waiting`: the whole bolt steps through six opacities)."
    duration-loader-frame:
      type: "duration"
      value: "80ms"
      description: "MOT-14: one frame of the TextSpinner's Strike (`working`: the bolt fills, holds and clears in 17 frames)."
    duration-page:
      type: "duration"
      value: "200ms"
      description: "DS-2.6: the page content's entrance (with page-lift); the shell never moves."
    duration-panel:
      type: "duration"
      value: "280ms"
      description: "DS-2.6 (contract §1.7): a peek, a panel or a sheet coming in, 280 ms on spring-sheet; it leaves in duration-panel-exit (160)."
    duration-panel-exit:
      type: "duration"
      value: "160ms"
      description: "DS-2.6: a peek, a panel or a sheet leaving."
    duration-quick:
      type: "duration"
      value: "180ms"
      description: "MOT-14: menus, popovers and tooltips in; a live line crossfading to done; a check appearing. Pairs with `ease-enter`. DS-2.6: 180 (was 160)."
    duration-quick-exit:
      type: "duration"
      value: "120ms"
      description: "MOT-14: the same things leaving (an exit is never slower than its enter). Pairs with `ease-exit`."
    duration-slow:
      type: "duration"
      value: "300ms"
    duration-spin:
      type: "duration"
      value: "1000ms"
      description: "DS-2.6: one turn of a spinner (animate-spin)."
    duration-stagger-step:
      type: "duration"
      value: "20ms"
      description: "DS-2.6: each item of a list entering starts this much after the one before, up to stagger-max items."
    duration-state:
      type: "duration"
      value: "220ms"
      description: "MOT-14: a fold opening (height + opacity), its chevron, Send↔Stop, a card settling to its one-line form, Show more. Pairs with `ease-enter`."
    duration-state-exit:
      type: "duration"
      value: "160ms"
      description: "MOT-14: a fold closing. Pairs with `ease-exit`."
    duration-stream-word:
      type: "duration"
      value: "180ms"
      description: "MOT-14: one streamed word fading in, prose only (never code, tables or maths); removed when the stream ends."
    face-blue-a:
      type: "color"
      value: "oklch(0.912 0.04 260.1)"
    face-blue-b:
      type: "color"
      value: "oklch(0.695 0.149 257.9)"
    face-blue-deep:
      type: "color"
      value: "oklch(0.531 0.196 258)"
    face-blue-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-blue-mark:
      type: "color"
      value: "oklch(0.695 0.149 257.9)"
    face-glass-1:
      type: "color"
      value: "oklch(0.839 0.1 345.8)"
    face-glass-2:
      type: "color"
      value: "oklch(0.806 0.092 268)"
    face-glass-3:
      type: "color"
      value: "oklch(0.857 0.081 175.9)"
    face-glass-a:
      type: "color"
      value: "oklch(0.972 0.007 295.5)"
    face-glass-b:
      type: "color"
      value: "oklch(0.915 0.022 265.8)"
    face-glass-deep:
      type: "color"
      value: "oklch(0.728 0.038 273.5)"
    face-glass-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-glass-mark:
      type: "color"
      value: "oklch(0.71 0.158 292.8)"
    face-green-a:
      type: "color"
      value: "oklch(0.918 0.03 148.4)"
    face-green-b:
      type: "color"
      value: "oklch(0.685 0.104 150)"
    face-green-deep:
      type: "color"
      value: "oklch(0.504 0.138 150)"
    face-green-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-green-mark:
      type: "color"
      value: "oklch(0.685 0.104 150)"
    face-grey-a:
      type: "color"
      value: "oklch(0.923 0.007 277.2)"
    face-grey-b:
      type: "color"
      value: "oklch(0.72 0.015 277)"
    face-grey-deep:
      type: "color"
      value: "oklch(0.556 0.016 272.5)"
    face-grey-ink-a:
      type: "color"
      value: "oklch(0.644 0.018 285.9)"
    face-grey-ink-b:
      type: "color"
      value: "oklch(0.472 0.019 285.6)"
    face-grey-ink-deep:
      type: "color"
      value: "oklch(0.328 0.014 285.6)"
    face-highlight:
      type: "color"
      value: "oklch(1 0 0)"
    face-ink-a:
      type: "color"
      value: "oklch(0.584 0.021 285.7)"
      description: "Agent faces, dark theme: Ink lifted off the page (its light values sit on the page colour)."
    face-ink-b:
      type: "color"
      value: "oklch(0.388 0.02 285.4)"
    face-ink-deep:
      type: "color"
      value: "oklch(0.272 0.015 285.4)"
    face-ink-ink:
      type: "color"
      value: "oklch(1 0 0)"
    face-ink-mark:
      type: "color"
      value: "oklch(0.71 0.158 292.8)"
    face-mist-a:
      type: "color"
      value: "oklch(0.977 0.004 286.3)"
    face-mist-b:
      type: "color"
      value: "oklch(0.87 0.012 286.1)"
    face-mist-deep:
      type: "color"
      value: "oklch(0.691 0.02 285.9)"
    face-mist-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-mist-mark:
      type: "color"
      value: "oklch(0.71 0.158 292.8)"
    face-orange-a:
      type: "color"
      value: "oklch(0.92 0.031 48.4)"
    face-orange-b:
      type: "color"
      value: "oklch(0.704 0.12 44.5)"
    face-orange-deep:
      type: "color"
      value: "oklch(0.534 0.152 44.9)"
    face-orange-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-orange-mark:
      type: "color"
      value: "oklch(0.704 0.12 44.5)"
    face-pink-a:
      type: "color"
      value: "oklch(0.923 0.037 351.7)"
    face-pink-b:
      type: "color"
      value: "oklch(0.715 0.151 357.8)"
    face-pink-deep:
      type: "color"
      value: "oklch(0.546 0.2 357.9)"
    face-pink-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-pink-mark:
      type: "color"
      value: "oklch(0.715 0.151 357.8)"
    face-ring-a:
      type: "color"
      value: "oklch(0.835 0.091 293.5)"
    face-ring-b:
      type: "color"
      value: "oklch(0.719 0.146 274.8)"
    face-shadow:
      type: "color"
      value: "oklch(0.295 0.076 287.2)"
    face-teal-a:
      type: "color"
      value: "oklch(0.92 0.023 190.1)"
    face-teal-b:
      type: "color"
      value: "oklch(0.685 0.075 190)"
    face-teal-deep:
      type: "color"
      value: "oklch(0.51 0.088 189.6)"
    face-teal-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-teal-mark:
      type: "color"
      value: "oklch(0.685 0.075 190)"
    face-violet-a:
      type: "color"
      value: "oklch(0.906 0.049 295.6)"
    face-violet-b:
      type: "color"
      value: "oklch(0.71 0.158 292.8)"
    face-violet-deep:
      type: "color"
      value: "oklch(0.545 0.21 293.2)"
    face-violet-ink:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    face-violet-mark:
      type: "color"
      value: "oklch(0.71 0.158 292.8)"
    file-archive:
      type: "color"
      value: "oklch(0.72 0.14 86)"
    file-archive-subtle:
      type: "color"
      value: "oklch(0.275 0.05 86)"
    file-archive-text:
      type: "color"
      value: "oklch(0.75 0.13 86)"
    file-audio:
      type: "color"
      value: "oklch(0.72 0.15 356)"
    file-audio-subtle:
      type: "color"
      value: "oklch(0.275 0.05 356)"
    file-audio-text:
      type: "color"
      value: "oklch(0.75 0.13 356)"
    file-code:
      type: "color"
      value: "oklch(0.78 0.19 128)"
    file-code-subtle:
      type: "color"
      value: "oklch(0.275 0.05 128)"
    file-code-text:
      type: "color"
      value: "oklch(0.8 0.17 128)"
    file-doc:
      type: "color"
      value: "oklch(0.72 0.14 256)"
    file-doc-subtle:
      type: "color"
      value: "oklch(0.275 0.05 256)"
    file-doc-text:
      type: "color"
      value: "oklch(0.75 0.13 256)"
    file-folder:
      type: "color"
      value: "oklch(0.72 0 0)"
    file-folder-subtle:
      type: "color"
      value: "oklch(0.275 0 0)"
    file-folder-text:
      type: "color"
      value: "oklch(0.75 0 0)"
    file-image:
      type: "color"
      value: "oklch(0.72 0.15 295)"
    file-image-subtle:
      type: "color"
      value: "oklch(0.275 0.05 295)"
    file-image-text:
      type: "color"
      value: "oklch(0.75 0.13 295)"
    file-link:
      type: "color"
      value: "oklch(0.72 0.14 256)"
    file-link-subtle:
      type: "color"
      value: "oklch(0.275 0.05 256)"
    file-link-text:
      type: "color"
      value: "oklch(0.75 0.13 256)"
    file-mono:
      type: "color"
      value: "oklch(0.985 0 0 / 0.08)"
    file-mono-ink:
      type: "color"
      value: "oklch(0.708 0 0)"
    file-other:
      type: "color"
      value: "oklch(0.72 0 0)"
    file-other-subtle:
      type: "color"
      value: "oklch(0.275 0 0)"
    file-other-text:
      type: "color"
      value: "oklch(0.75 0 0)"
    file-page:
      type: "color"
      value: "oklch(0.72 0 0)"
    file-page-subtle:
      type: "color"
      value: "oklch(0.275 0 0)"
    file-page-text:
      type: "color"
      value: "oklch(0.75 0 0)"
    file-pdf:
      type: "color"
      value: "oklch(0.72 0.15 25)"
    file-pdf-subtle:
      type: "color"
      value: "oklch(0.275 0.05 25)"
    file-pdf-text:
      type: "color"
      value: "oklch(0.75 0.13 25)"
    file-sheet:
      type: "color"
      value: "oklch(0.72 0.15 150)"
    file-sheet-subtle:
      type: "color"
      value: "oklch(0.275 0.05 150)"
    file-sheet-text:
      type: "color"
      value: "oklch(0.75 0.13 150)"
    file-skill:
      type: "color"
      value: "oklch(0.72 0.15 295)"
    file-skill-subtle:
      type: "color"
      value: "oklch(0.275 0.05 295)"
    file-skill-text:
      type: "color"
      value: "oklch(0.75 0.13 295)"
    file-slides:
      type: "color"
      value: "oklch(0.72 0.15 52)"
    file-slides-subtle:
      type: "color"
      value: "oklch(0.275 0.05 52)"
    file-slides-text:
      type: "color"
      value: "oklch(0.75 0.13 52)"
    file-table:
      type: "color"
      value: "oklch(0.72 0.13 226)"
    file-table-subtle:
      type: "color"
      value: "oklch(0.275 0.05 226)"
    file-table-text:
      type: "color"
      value: "oklch(0.75 0.13 226)"
    file-video:
      type: "color"
      value: "oklch(0.72 0.15 323)"
    file-video-subtle:
      type: "color"
      value: "oklch(0.275 0.05 323)"
    file-video-text:
      type: "color"
      value: "oklch(0.75 0.13 323)"
    font-family-display:
      type: "fontFamily"
      value: "Geist, sans-serif"
      description: "Display tier face — the same family as sans today, split as a token so a consumer can retune large type without moving body copy."
    font-family-mono:
      type: "fontFamily"
      value: "'Geist Mono', monospace"
    font-family-pixel:
      type: "fontFamily"
      value: "'Geist Pixel', ui-monospace, monospace"
      description: "TYP-22 (ours, Regent operator 2026-12-15, polish program L3): Geist Pixel (Square) draws the machine: an agent working or thinking, dot-matrix and ASCII marks in empty and blocked states, streaming placeholders. Never body copy, controls or navigation."
    font-family-sans:
      type: "fontFamily"
      value: "Geist, sans-serif"
    font-family-serif:
      type: "fontFamily"
      value: "'Geist Serif', serif"
      description: "Serif accent for Library documents only: a page's title and its reading view (R3), never running UI text, AI text, greetings or empty states."
    foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    glass-blur:
      type: "dimension"
      value: "24px"
      description: "R2 (was a constant in the phone's AppGlass): how far the phone chrome blurs what is under it, as a CSS blur radius. Flutter's sigma is half of it."
    glass-dim:
      type: "color"
      value: "oklch(0 0 0 / 0.35)"
      description: "Desktop glass (operator 2026-11-14): only for a surface that sits on a NATIVE OS glass backing (the VegaStack desktop app's floating windows), never a CSS blur in a web page. RESERVED: the HIG dimming layer for the clear glass style over bright content. VegaStack uses the regular style, so nothing reads it yet. Theme-invariant."
    glass-edge:
      type: "color"
      value: "oklch(1 0 0 / 0.07)"
    glass-edge-width:
      type: "dimension"
      value: "0.5px"
      description: "R2 (was a constant in the phone's AppGlass): the width of glass-edge and of the top highlight."
    glass-fill:
      type: "color"
      value: "oklch(0.269 0 0 / 0.72)"
    glass-highlight:
      type: "color"
      value: "oklch(1 0 0 / 0.12)"
    glass-ink:
      type: "color"
      value: "oklch(0.985 0 0)"
    glass-ink-muted:
      type: "color"
      value: "oklch(0.922 0 0)"
    glass-saturate:
      type: "string"
      value: "1.8"
      description: "R2: how much the phone chrome saturates what it blurs, so colour carries through the frosting."
    glass-shadow:
      type: "color"
      value: "oklch(0 0 0 / 0.6)"
    glass-solid:
      type: "color"
      value: "oklch(0.205 0 0)"
    hero-a:
      type: "color"
      value: "oklch(0.72 0.14 256)"
    hero-b:
      type: "color"
      value: "oklch(0.72 0.15 295)"
    hero-c:
      type: "color"
      value: "oklch(0.72 0.13 226)"
    hero-conic-period:
      type: "duration"
      value: "14000ms"
      description: "DS-2.5/2.6: the conic ring's turn, linear."
    hero-ink:
      type: "color"
      value: "oklch(0.985 0 0)"
    hero-ink-muted:
      type: "color"
      value: "oklch(0.922 0 0)"
    hero-lilac-a:
      type: "color"
      value: "oklch(0.376 0.126 290.2)"
    hero-lilac-b:
      type: "color"
      value: "oklch(0.314 0.088 291.4)"
    hero-lilac-c:
      type: "color"
      value: "oklch(0.252 0.05 292.6)"
    hero-period:
      type: "duration"
      value: "18000ms"
      description: "DS-2.5/2.6: the aurora's drift."
    hero-warm-a:
      type: "color"
      value: "oklch(0.72 0.15 52)"
    hero-warm-b:
      type: "color"
      value: "oklch(0.72 0.15 356)"
    hero-warm-c:
      type: "color"
      value: "oklch(0.72 0.15 295)"
    illustration-fill-offset:
      type: "dimension"
      value: "4px"
      description: "DS-2.5: an illustration's accent fill sits 4 px down-right of its strokes, with no stroke of its own."
    info:
      type: "color"
      value: "oklch(0.72 0.15 256)"
    info-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    info-text:
      type: "color"
      value: "oklch(0.76 0.124 256)"
    ink:
      type: "color"
      value: "oklch(0.922 0 0)"
    ink-foreground:
      type: "color"
      value: "oklch(0.205 0 0)"
    input:
      type: "color"
      value: "oklch(1 0 0 / 0.15)"
    input-focus:
      type: "color"
      value: "oklch(0.985 0 0 / 0.37)"
      description: "FOC-14 (ours, 2026-11-17; FOC-17 amended 2026-12-15): the dark half of text entry's focus border — the same three steps as light (rest `border`, hover 2.10:1, focus 3.16–3.36:1 on the page; at least 3:1 on every neutral surface, FOC-10)."
    input-hover:
      type: "color"
      value: "oklch(0.985 0 0 / 0.25)"
      description: "FOC-16: the dark half of text entry's hover border (2.10:1 on the page; FOC-17 amended 2026-12-15 returns it here from 0.44)."
    light-pass:
      type: "duration"
      value: "3400ms"
      description: "How long the progress fill under a signed-out page's greeting runs, and the band of light's glide across the words (its keyframes hold it at 37.78% of light-pass-period: change both together)."
    light-pass-period:
      type: "duration"
      value: "9000ms"
      description: "A signed-out page's line: once in this time a band of light in the hero colours passes through its words."
    link:
      type: "color"
      value: "oklch(0.76 0.124 256)"
    link-hover:
      type: "color"
      value: "oklch(0.76 0.124 256 / 0.88)"
    mark:
      type: "color"
      value: "oklch(0.922 0 0 / 0.15)"
    media-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
      description: "Theme-invariant media chrome ink: the warm off-white used for every icon, label and track drawn over media-scrim or media-scrim-strong. Labels are allowed on EITHER scrim — both are gated at the AA text floor (4.5:1) against this ink over the white worst case. Not overridden in dark on purpose."
    media-scrim:
      type: "color"
      value: "oklch(0.13 0.002 75 / 0.6)"
      description: "THEME-INVARIANT media chrome scrim (B4-01): the gradient/backdrop behind controls laid over video or imagery. Always a warm-black alpha, never a theme token, so the chrome reads dark-scrim + light-ink in both themes (`primary` flips with the theme and inverted the chrome in dark). TEXT IS PERMITTED on this scrim: media-foreground clears 5.2:1 on it over a white worst-case backdrop, and tooling/contrast-check.mjs gates the pair at the AA TEXT floor (4.5:1), not the 3:1 non-text floor — so a retune that thins this scrim under AA fails the build rather than silently demoting its labels."
    media-scrim-strong:
      type: "color"
      value: "oklch(0.13 0.002 75 / 0.8)"
      description: "Theme-invariant strong scrim for opaque media pills (volume popover, time badge) — 11:1 for media-foreground over a white worst case. Use it for any block of media text that needs headroom beyond the soft scrim's ~5.2:1, and for text over unusually bright or busy frames."
    motion-ease-emphasized:
      type: "cubicBezier"
      value: "cubic-bezier(0.3, 0, 0, 1)"
    motion-ease-enter:
      type: "cubicBezier"
      value: "cubic-bezier(0.16, 1, 0.3, 1)"
      description: "MOT-14: the chat's entrance curve (a fast start that settles softly) for quick, state and layout arrivals; every exit uses `motion-ease-exit`."
    motion-ease-exit:
      type: "cubicBezier"
      value: "cubic-bezier(0.4, 0, 1, 1)"
    motion-ease-spring:
      type: "easing"
      value: "linear(0, 0.5 60%, 1.05 80%, 0.98 90%, 1)"
      description: "CSS linear() spring with a very small overshoot — the success-bounce/appear curve for state-feedback micro-interactions (Phase M). Subtle by design: dense dev-tool aesthetic, not playful."
    motion-ease-standard:
      type: "cubicBezier"
      value: "cubic-bezier(0.2, 0, 0, 1)"
    motion-spring-drawer:
      type: "string"
      value: "linear(0, 0.051, 0.164, 0.301, 0.438, 0.562, 0.668, 0.755, 0.823, 0.876, 0.915, 0.944, 0.964, 0.978, 0.988, 0.994, 0.998, 1, 1.001, 1.002, 1.002, 1.002, 1.001, 1.001, 1)"
      description: "DS-2.6: a phone drawer's spring (mass 1, stiffness 360, damping 34), scaling the pushed screen to drawer-scale with drawer-radius corners."
    motion-spring-sheet:
      type: "string"
      value: "linear(0, 0.05, 0.16, 0.291, 0.42, 0.536, 0.636, 0.719, 0.786, 0.838, 0.879, 0.91, 0.934, 0.952, 0.965, 0.975, 0.982, 0.987, 0.991, 0.994, 0.996, 0.997, 0.998, 0.999, 1)"
      description: "DS-2.6: a sheet's spring (mass 1, stiffness 420, damping 40) as a CSS linear() easing; the phone builds a SpringDescription from the same three numbers."
    muted:
      type: "color"
      value: "oklch(0.269 0 0)"
    muted-foreground:
      type: "color"
      value: "oklch(0.708 0 0)"
    nav-selected:
      type: "color"
      value: "oklch(0.985 0 0 / 0.07)"
    nav-selected-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    nav-selected-icon:
      type: "color"
      value: "oklch(0.708 0 0)"
    page-lift:
      type: "dimension"
      value: "4px"
      description: "DS-2.6: the page content rises this far as it enters."
    paper-mark:
      type: "color"
      value: "oklch(0.922 0.087 94.2)"
    pattern-aurora-grain:
      type: "string"
      value: "0.18"
      description: "DS-2.5: the faint grain of a hero ground, 18%: `HeroSurface` `grain-soft` lays it in overlay. `surface-aurora` carries its own drawn grain tile. Dart `DesignHero.auroraGrain`."
    pattern-dot:
      type: "dimension"
      value: "1px"
      description: "DS-2.5: a dot's size."
    pattern-dots-gap:
      type: "dimension"
      value: "14px"
      description: "DS-2.5: the dot grid."
    pattern-dots-ink:
      type: "color"
      value: "oklch(0.985 0 0 / 0.14)"
    pattern-grain-alpha:
      type: "string"
      value: "0.35"
      description: "DS-2.5 (COL-31 amended): the grain noise's own alpha. Written into the noise SVG of `surface-grain` and `surface-aurora` (an SVG data URI cannot read a variable); Dart `DesignHero.grainAlpha`."
    pattern-grain-opacity:
      type: "string"
      value: "0.3"
      description: "DS-2.5 (COL-31 amended): the opacity the grain is laid at (multiply light, screen dark); `surface-grain` reads it. Dart `DesignHero.grainOpacity`."
    pattern-iso-gap:
      type: "dimension"
      value: "18px"
      description: "DS-2.5: the iso grid."
    pattern-iso-ink:
      type: "color"
      value: "oklch(0.985 0 0 / 0.08)"
    popover:
      type: "color"
      value: "oklch(0.205 0 0)"
    popover-border:
      type: "color"
      value: "oklch(1 0 0 / 0.1)"
    popover-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    popover-raised:
      type: "color"
      value: "oklch(0.225 0 0)"
    presence:
      type: "color"
      value: "oklch(0.68 0.09 276)"
      description: "COL-32 (ours, Regent operator 2026-12-15, polish program amendment 1 L11): agent presence, the one warm note, used only where an agent is present (an agent toast's dot) and never for chrome. Black: a warm amber; an accent: its fill in light, `primary-text` in dark (accents.mjs). Non-text, 3:1 on every surface."
    presence-glow:
      type: "color"
      value: "oklch(0.66 0.1 276 / 0.22)"
      description: "COL-32: the presence hue at low alpha, for the phone app (`presenceGlow`). The web draws no glow. Never a fill a person reads text on."
    primary:
      type: "color"
      value: "oklch(0.922 0 0)"
    primary-focus:
      type: "color"
      value: "oklch(0.605 0.15 256)"
    primary-foreground:
      type: "color"
      value: "oklch(0.205 0 0)"
    primary-hover:
      type: "color"
      value: "oklch(0.922 0 0 / 0.8)"
    primary-pressed:
      type: "color"
      value: "oklch(0.922 0 0 / 0.7)"
    primary-text:
      type: "color"
      value: "oklch(0.922 0 0)"
    priority-high:
      type: "color"
      value: "oklch(0.72 0.15 52)"
    priority-high-subtle:
      type: "color"
      value: "oklch(0.275 0.05 52)"
    priority-high-text:
      type: "color"
      value: "oklch(0.75 0.13 52)"
    priority-low:
      type: "color"
      value: "oklch(0.72 0 0)"
    priority-low-subtle:
      type: "color"
      value: "oklch(0.275 0 0)"
    priority-low-text:
      type: "color"
      value: "oklch(0.75 0 0)"
    priority-medium:
      type: "color"
      value: "oklch(0.72 0.14 256)"
    priority-medium-subtle:
      type: "color"
      value: "oklch(0.275 0.05 256)"
    priority-medium-text:
      type: "color"
      value: "oklch(0.75 0.13 256)"
    priority-urgent:
      type: "color"
      value: "oklch(0.72 0.15 25)"
    priority-urgent-subtle:
      type: "color"
      value: "oklch(0.275 0.05 25)"
    priority-urgent-text:
      type: "color"
      value: "oklch(0.75 0.13 25)"
    radius:
      type: "dimension"
      value: "0.625rem"
      description: "shadcn base-nova's radius. `--radius-sm/md/lg/xl/2xl/3xl/4xl` are still DERIVED from it in the @theme bridge exactly as upstream derives them, but components never use that ramp: BRD-12 (ours, operator 2026-11-16) gives every element a role corner (`rounded-control`, `-icon`, `-chip`, `-inline`, `-mark`, `-item`, `-block`, `-card`, `-bubble`, `-overlay`, `-tile`), and design-lint `no-radius-ramp` enforces it."
    raised:
      type: "color"
      value: "oklch(0.205 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): the third step, a surface that floats (a dialog, sheet, menu, popover). It keeps a hairline edge under its shadow. Same value as `popover`; an anchored popup over it reads `popover-raised`."
    readonly:
      type: "color"
      value: "oklch(0.985 0 0 / 0.03)"
    ring:
      type: "color"
      value: "oklch(0.922 0 0)"
      description: "FOC-2 (ours) — the dark half of the ink ring."
    row-inset:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: a row's surface sits this far in from its list's edge (row-surface)."
    row-inset-card:
      type: "dimension"
      value: "6px"
      description: "DS-2.3: the row inset inside a settings card."
    scrim:
      type: "color"
      value: "oklch(0 0 0)"
      description: "THEME-INVARIANT photo scrim: the dark wash a tile's image wears under a corner control (Attachment tiles, SortableList grid handle/actions, AvatarPicker's edit overlay, all through the tile-overlay recipe). Opaque on purpose and always read through an opacity modifier — `bg-scrim/40` at rest, `bg-scrim/60` on hover or open — the same way the status families take `/10`-`/30`. Identical in both themes, because it lies over a photograph, not over the page. Not AA-gated: it carries icons over arbitrary imagery, not text; text over media reads through `media-scrim`."
    scrim-drawer:
      type: "color"
      value: "oklch(0 0 0 / 0.4)"
    scrim-foreground:
      type: "color"
      value: "oklch(1 0 0)"
      description: "Theme-invariant ink drawn on `scrim`: the icon (and pencil) colour of every tile-overlay control. Not overridden in dark on purpose."
    scrim-menu:
      type: "color"
      value: "oklch(0 0 0 / 0.2)"
      description: "DS-2.2: the dim under a phone menu (kit/phone.tsx:357). Theme-invariant."
    scrim-palette:
      type: "color"
      value: "oklch(0 0 0 / 0.4)"
      description: "DS-2.2: the dim under command search. Theme-invariant."
    scrim-sheet:
      type: "color"
      value: "oklch(0 0 0 / 0.35)"
      description: "DS-2.2: the dim under a sheet (kit/phone.tsx:325). Theme-invariant."
    scroll-edge:
      type: "dimension"
      value: "28px"
      description: "DS-2.5: the top fade under a scrolled header."
    scroll-edge-x:
      type: "dimension"
      value: "16px"
      description: "DS-2.5: the fade at both ends of a horizontal scroller."
    scrollbar-thumb:
      type: "color"
      value: "oklch(0.985 0 0 / 0.2)"
    scrollbar-thumb-hover:
      type: "color"
      value: "oklch(0.985 0 0 / 0.36)"
    secondary:
      type: "color"
      value: "oklch(0.269 0 0)"
    secondary-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    sheet-bar:
      type: "dimension"
      value: "3.5rem"
      description: "OVL-33 (the sheet header sizes, via the Tables coordinator 30-12-2026): 56px, a phone sheet header's bar: its `--sheet-control` circles 6px from its top and bottom, the title's first line centred on it. The phone app's `SheetHeader.height` (lib/ds/app_sheet.dart)."
    sheet-control:
      type: "dimension"
      value: "2.75rem"
      description: "OVL-33 (the sheet header sizes, via the Tables coordinator 30-12-2026): 44px, the one size of a phone sheet header's circles (the × at the start, the ‹, an icon action, the green ✓ at the end) and the height of a worded action's capsule; the whole circle is the touch. The phone app's `SheetHeader.closeSize`, `AppSizes.glassCircle` (lib/ds/app_sheet.dart). Read it as `size-(--sheet-control)`."
    shell-assistant-width:
      type: "dimension"
      value: "25rem"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): 400px: the assistant docked beside the page as a second card (split view)."
    shell-bottombar-height:
      type: "dimension"
      value: "3.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 56px: the phone bottom tab bar, plus `env(safe-area-inset-bottom)` (L13)."
    shell-canvas:
      type: "color"
      value: "oklch(0.205 0 0)"
    shell-card:
      type: "color"
      value: "oklch(0.145 0 0)"
    shell-card-inset:
      type: "dimension"
      value: "0.5rem"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): 8px: the gap between the page card (and the docked assistant's card) and the window's end and bottom edges. The card meets the rail and the global bar with no gap of its own. Not on phones (under 40rem), where the page is full bleed."
    shell-card-radius:
      type: "dimension"
      value: "0.75rem"
      description: "LAY-26 (ours, Regent operator 2026-11-18, rounded-card frame signed off): 12px: the corners of the page card and of the docked assistant's card. It is the frame's own radius, like `--chat-card-radius`, not a component role."
    shell-column:
      type: "color"
      value: "oklch(0.165 0 0)"
    shell-column-width:
      type: "dimension"
      value: "16.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 264px (240px until 2026-12-25): the module column's default width (L1); resizable between `--shell-column-width-min` and `--shell-column-width-max`, folds to 0."
    shell-column-width-max:
      type: "dimension"
      value: "22.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 360px: the widest a person can drag the module column."
    shell-column-width-min:
      type: "dimension"
      value: "12.5rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 200px: the narrowest a person can drag the module column."
    shell-globalbar-height:
      type: "dimension"
      value: "2.75rem"
      description: "LAY-24 (ours, Regent operator 2026-11-17, Layout v2 D1): 44px: the global bar over the rail, the column and the page; the desktop app's title row."
    shell-rail-width:
      type: "dimension"
      value: "4rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 64px: the module rail, icon with a short label under it (L1, L2). Read it as `w-(--shell-rail-width)`."
    shell-titlebar-mac-inset:
      type: "dimension"
      value: "4.875rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 78px: the macOS traffic-light zone measured from the window's left edge, for the desktop app's one title row (L10)."
    shell-titlebar-win-inset:
      type: "dimension"
      value: "8.625rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 138px: the Windows caption buttons' zone at the window's right edge, for the desktop app's one title row (L10)."
    shell-topbar-height:
      type: "dimension"
      value: "3rem"
      description: "LAY-22 (ours, operator 2026-11-16, shell layout L1–L13): 48px: one row height for the top bar, the column title row, the panel head and the desktop title row (L9, L10)."
    shimmer-highlight:
      type: "color"
      value: "oklch(0.88 0 0)"
    sidebar:
      type: "color"
      value: "oklch(0.205 0 0)"
    sidebar-accent:
      type: "color"
      value: "oklch(0.269 0 0)"
    sidebar-accent-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    sidebar-border:
      type: "color"
      value: "oklch(1 0 0 / 0.1)"
    sidebar-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    sidebar-primary:
      type: "color"
      value: "oklch(0.488 0.243 264.376)"
      description: "shadcn base-nova's dark sidebar-primary, verbatim — the one chromatic value in the neutral base (COL-15 = shadcn)."
    sidebar-primary-foreground:
      type: "color"
      value: "oklch(0.985 0 0)"
    sidebar-ring:
      type: "color"
      value: "oklch(0.922 0 0)"
    skeleton:
      type: "color"
      value: "oklch(0.985 0 0 / 0.09)"
    skeleton-highlight:
      type: "color"
      value: "oklch(0.985 0 0 / 0.17)"
    skeleton-period:
      type: "duration"
      value: "2200ms"
      description: "MOT-19 (2026-12-25): one breath of every loading skeleton, down and up."
    space-card:
      type: "dimension"
      value: "16px"
      description: "DS-2.3: a card's padding."
    space-gutter:
      type: "dimension"
      value: "24px"
      description: "DS-2.3: the page gutter (40 from 1280 wide; phone 16)."
    space-gutter-wide:
      type: "dimension"
      value: "40px"
      description: "DS-2.3: the page gutter from 1280 wide."
    space-row:
      type: "dimension"
      value: "8px"
      description: "DS-2.3: the gap between rows in a list."
    space-section:
      type: "dimension"
      value: "32px"
      description: "DS-2.3: between page sections (phone 24)."
    spacing-page-bar:
      type: "dimension"
      value: "48px"
      description: "DS-2.3: the page bar's height."
    spacing-panel:
      type: "dimension"
      value: "320px"
      description: "DS-2.3: a side panel's width."
    stage-1:
      type: "color"
      value: "oklch(0.623 0.214 259.81)"
    stage-2:
      type: "color"
      value: "oklch(0.75 0.16 55)"
    stage-3:
      type: "color"
      value: "oklch(0.74 0.13 185)"
    stage-4:
      type: "color"
      value: "oklch(0.68 0.2 314)"
    stage-5:
      type: "color"
      value: "oklch(0.88 0.17 100)"
    stage-6:
      type: "color"
      value: "oklch(0.7 0.2 347)"
    stage-won:
      type: "color"
      value: "oklch(0.72 0.19 142)"
    stagger-max:
      type: "string"
      value: "8"
      description: "DS-2.6: the stagger stops after this many items; the rest enter together."
    state-focus:
      type: "color"
      value: "oklch(0.72 0.15 256 / 0.18)"
    state-hover:
      type: "color"
      value: "oklch(0.985 0 0 / 0.04)"
    state-pressed:
      type: "color"
      value: "oklch(0.985 0 0 / 0.09)"
    state-selected:
      type: "color"
      value: "oklch(0.985 0 0 / 0.07)"
    state-tile:
      type: "color"
      value: "oklch(0.985 0 0 / 0.07)"
    strength-track:
      type: "color"
      value: "oklch(0.985 0 0 / 0.22)"
    success:
      type: "color"
      value: "oklch(0.72 0.17 150)"
    success-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    success-text:
      type: "color"
      value: "oklch(0.748 0.17 150)"
    surface:
      type: "color"
      value: "oklch(0.178 0 0)"
      description: "BRD-14 (ours, Regent operator 2026-12-15, polish program L1): one tonal step off the canvas, the ground of a resting card, panel, list container or section box. It carries no border: depth comes from tone and space. Light about #F9F9F9, dark about #111111. `card` takes the same value."
    surface-edge:
      type: "color"
      value: "oklch(0.985 0 0 / 0.04)"
    tag-blue:
      type: "color"
      value: "oklch(0.72 0.14 256)"
    tag-blue-subtle:
      type: "color"
      value: "oklch(0.275 0.05 256)"
    tag-blue-text:
      type: "color"
      value: "oklch(0.75 0.13 256)"
    tag-cyan:
      type: "color"
      value: "oklch(0.72 0.13 226)"
    tag-cyan-subtle:
      type: "color"
      value: "oklch(0.275 0.05 226)"
    tag-cyan-text:
      type: "color"
      value: "oklch(0.75 0.13 226)"
    tag-gray:
      type: "color"
      value: "oklch(0.72 0 0)"
    tag-gray-subtle:
      type: "color"
      value: "oklch(0.275 0 0)"
    tag-gray-text:
      type: "color"
      value: "oklch(0.75 0 0)"
    tag-green:
      type: "color"
      value: "oklch(0.72 0.15 150)"
    tag-green-subtle:
      type: "color"
      value: "oklch(0.275 0.05 150)"
    tag-green-text:
      type: "color"
      value: "oklch(0.75 0.13 150)"
    tag-lime:
      type: "color"
      value: "oklch(0.78 0.19 128)"
    tag-lime-subtle:
      type: "color"
      value: "oklch(0.275 0.05 128)"
    tag-lime-text:
      type: "color"
      value: "oklch(0.8 0.17 128)"
    tag-magenta:
      type: "color"
      value: "oklch(0.72 0.15 323)"
    tag-magenta-subtle:
      type: "color"
      value: "oklch(0.275 0.05 323)"
    tag-magenta-text:
      type: "color"
      value: "oklch(0.75 0.13 323)"
    tag-orange:
      type: "color"
      value: "oklch(0.72 0.15 52)"
    tag-orange-subtle:
      type: "color"
      value: "oklch(0.275 0.05 52)"
    tag-orange-text:
      type: "color"
      value: "oklch(0.75 0.13 52)"
    tag-pink:
      type: "color"
      value: "oklch(0.72 0.15 356)"
    tag-pink-subtle:
      type: "color"
      value: "oklch(0.275 0.05 356)"
    tag-pink-text:
      type: "color"
      value: "oklch(0.75 0.13 356)"
    tag-purple:
      type: "color"
      value: "oklch(0.72 0.15 295)"
    tag-purple-subtle:
      type: "color"
      value: "oklch(0.275 0.05 295)"
    tag-purple-text:
      type: "color"
      value: "oklch(0.75 0.13 295)"
    tag-red:
      type: "color"
      value: "oklch(0.72 0.15 25)"
    tag-red-subtle:
      type: "color"
      value: "oklch(0.275 0.05 25)"
    tag-red-text:
      type: "color"
      value: "oklch(0.75 0.13 25)"
    tag-yellow:
      type: "color"
      value: "oklch(0.72 0.14 86)"
    tag-yellow-subtle:
      type: "color"
      value: "oklch(0.275 0.05 86)"
    tag-yellow-text:
      type: "color"
      value: "oklch(0.75 0.13 86)"
    task-done:
      type: "color"
      value: "oklch(0.72 0.15 150)"
    task-done-subtle:
      type: "color"
      value: "oklch(0.275 0.05 150)"
    task-done-text:
      type: "color"
      value: "oklch(0.75 0.13 150)"
    task-in-progress:
      type: "color"
      value: "oklch(0.72 0.14 256)"
    task-in-progress-subtle:
      type: "color"
      value: "oklch(0.275 0.05 256)"
    task-in-progress-text:
      type: "color"
      value: "oklch(0.75 0.13 256)"
    task-overdue:
      type: "color"
      value: "oklch(0.72 0.15 25)"
    task-overdue-subtle:
      type: "color"
      value: "oklch(0.275 0.05 25)"
    task-overdue-text:
      type: "color"
      value: "oklch(0.75 0.13 25)"
    task-upcoming:
      type: "color"
      value: "oklch(0.72 0 0)"
    task-upcoming-subtle:
      type: "color"
      value: "oklch(0.275 0 0)"
    task-upcoming-text:
      type: "color"
      value: "oklch(0.75 0 0)"
    thread-day-after:
      type: "dimension"
      value: "16px"
      description: "DS-2.3 (LAY-33): after a day divider."
    thread-hairline:
      type: "color"
      value: "oklch(0.985 0 0 / 0.1)"
    thread-more:
      type: "dimension"
      value: "14px"
      description: "DS-2.3 (LAY-33): before a follow-up by the same speaker after a pause."
    thread-same:
      type: "dimension"
      value: "8px"
      description: "DS-2.3 (LAY-33): between two messages of the same speaker."
    thread-turn:
      type: "dimension"
      value: "40px"
      description: "DS-2.3 (LAY-33): between turns of a thread."
    unread:
      type: "color"
      value: "oklch(0.72 0.15 256)"
    warning:
      type: "color"
      value: "oklch(0.75 0.15 70)"
    warning-foreground:
      type: "color"
      value: "oklch(0.145 0 0)"
    warning-text:
      type: "color"
      value: "oklch(0.776 0.15 70)"
    working-shimmer-period:
      type: "duration"
      value: "2400ms"
      description: "DS-2.5/2.6: the working shimmer on text, linear; still under reduced motion."
recipes:
  button-primary:
    background: "{primary}"
    foreground: "{primary-foreground}"
    hover: "{primary-hover}"
    pressed: "{primary-hover}"
    focus: "{primary-focus}"
    radius: "{radius}"
    typography: "text-sm/500"
  button-secondary:
    background: "{secondary}"
    foreground: "{secondary-foreground}"
    hover: "{state-hover} layer"
    pressed: "{state-hover} layer"
    radius: "{radius}"
    typography: "text-sm/500"
  button-destructive:
    background: "{destructive}/10 (dark: /20)"
    foreground: "{destructive-text}"
    hover: "{destructive}/20 (dark: /30)"
    radius: "{radius}"
    typography: "text-sm/500"
  input:
    background: "transparent"
    foreground: "{foreground}"
    border: "{border}"
    hoverBorder: "{input-hover}"
    focusBorder: "{input-focus}"
    readOnly: "{readonly}, transparent border"
    radius: "{radius}"
    typography: "text-sm"
  card:
    background: "{card}"
    foreground: "{card-foreground}"
    border: "{border}"
    radius: "{radius}"
    shadow: "none"
  overlay:
    background: "{popover}"
    foreground: "{popover-foreground}"
    border: "{border}"
    radius: "{radius}"
    shadow: "shadow-md"
  menu-item:
    foreground: "{foreground}"
    hover: "{state-hover}"
    selected: "{state-selected}"
    radius: "{radius}"
    typography: "text-sm"
---

# VegaStack design

This system **is** shadcn `base-nova`, plus 224 recorded exceptions. Every component we share with
shadcn is upstream's own file with an approved patch applied; every difference traces to a decision
ID; and three offline gates prove both claims on every pull request. That is the whole doctrine, and
this document is deliberately thin because most of what used to be written here is now upstream's
answer rather than ours.

Rebuilt 2026-09-18 by the shadcn reset (`docs/plans/2026-09-18-shadcn-reset/`). Before it, this file
described a fork: a warm neutral ramp, a three-rung surface ladder, a 22-entry alpha ladder with an
"alpha twin" for every rung, a 14px product type scale with named role utilities, a 400/500 weight
ladder, a 12px radius cap, one sanctioned shadow, named z-index bands, a ban on colour transitions, a
mandatory pressed step on every control, and a marketing layer with its own tokens and scope
mechanism. **None of that exists.** It was not deprecated; it was deleted, with no compatibility
layer — see `docs/MIGRATING-SHADCN-RESET.md`.

## The genesis — calm, precise, alive

VegaStack is the operating system a business runs its work on, with AI agents as teammates; the
interface is **calm** (people spend their day in it), **precise** (it holds a company's facts) and
**alive** (agents work inside it). Three moves carry that (Regent operator, polish program,
2026-12-15): **depth from tone, edge or border, chosen** (BRD-14, amended by R1) — surfaces separate
by shade and space first, and a border is chosen wherever it separates best, never left out where
surfaces would melt; **type with a voice** (TYP-22) — Geist
Sans does the work (AI text, greetings and empty states included), Geist Serif is for Library
documents only (R3, 2026-12-15), Geist Mono carries ids and
code, Geist Pixel draws the machine; and **motion where work happens** (MOT-16) — things move only
when something real changes, everything else is still. Grain (COL-31) marks canvas-level moments
only. Personality is spent in those named places: neutral ink, one muted blue-violet for agent presence (R14),
generous space, a signature visual per module drawn from the same parts, and cards that show a
living preview of their content rather than a list of fields. A card, a row and a
cover answer hover with a background fill only (MOT-20): they never grow, widen, lift or gain a
shadow, and their content never moves. The one cover that moves is the band above a page's title
(`PageCover`), and only when the page gets one, changes it or loses it: it opens in 800 ms and takes the
title down with it, the next one fades over in 400 ms, and one that is taken away closes in 400 ms. A page
that is opened shows its cover at once;
starters, heroes, feature intros and the download page show real slices of the product on a toned
stage (`stage-tone`), never device frames or clip-art (API-53 to API-56). A thumbnail that has not loaded waits
in its type's colour, a flat tag-hue fill with the type's icon, never a grey box (COL-33, Regent
operator 2026-12-16: `Thumbnail` and `MediaCard` `hue`, `FILE_KIND_HUE`).

Two densities, never mixed in one region: **comfortable** (lists, tables, the Inbox: 40px rows,
14px text, 24px between sections) and **airy** (Home, overviews, empty states, onboarding, a
settings landing: 48px rows, 16px body at 1.65, 32px sections, 24px card gaps); `ShellPage density`
or `pageDensityProps` writes `data-density`, and parts read it through `min-h-row`, `gap-section`,
`gap-card` and `text-body`. **Progressive
disclosure**: show the next step and reveal the rest on intent — the composer's pickers open on
click, filters appear as chips once set, row actions on hover and focus (always visible on touch),
advanced settings behind "More options"; a common task is three clicks from where you are.

## How to read this document

The **frontmatter is generated** from the live DTCG sources by `pnpm design:sync`, and
`pnpm design:sync:check` fails the build if it drifts: the resolved token values and the component
recipes there are machine-true. The **prose below is hand-written doctrine**, and it is the weaker
authority. When prose and an enforcing script disagree, the script wins and the prose is the bug —
`tooling/design-lint.mjs`, `tooling/contrast-check.mjs`, `tooling/upstream/*`, the declared
invariant tests and the Sonnet preview pass are what actually hold the line.

Three things this document deliberately does **not** contain:

- **A component catalogue.** A component's live contract is its docs page, which mirrors upstream's
  own section list and closes with a `## Deviations` list of the decision IDs its patch implements.
- **Counts.** `packages/ui/component-contracts.json` is the machine authority; README § Inventory is
  generated from it.
- **Values.** They are in the frontmatter, and in `packages/design-tokens/dist/theme.css`.

## The baseline — shadcn `base-nova`, used as-is

| Thing        | Value                                                              | Where it is checked                                                   |
| ------------ | ------------------------------------------------------------------ | --------------------------------------------------------------------- |
| shadcn CLI   | 4.21.0                                                             | `vendor/shadcn/4.21.0/manifest.json`; `upstream:pull` refuses another |
| Style / base | `base-nova` (`-b base` + `-p nova`), i.e. Base UI                  | `components.json`, the pull manifest                                  |
| CLI flags    | `--pointer` (INT-1), `--rtl` (logical properties throughout)       | the pull manifest                                                     |
| Colour base  | `neutral`, shadcn's own values                                     | the token sources, `verify-theme-parity`                              |
| Fonts        | Geist Sans + Geist Mono (TYP-10)                                   | the preset                                                            |
| Runtime      | Next 16 · React 19 · Tailwind v4 · Node 24.24.0 · TypeScript 6.0.3 | `package.json`, the pnpm catalog                                      |

`vendor/shadcn/4.21.0/` is the pristine upstream tree — components, blocks, CSS, `components.json`
and a per-component docs cache — committed, hashed file by file in its own `manifest.json`, and
never hand-edited. Everything the system shares with shadcn is derived from it.

**Canonical = upstream + patch.** `packages/ui/registry/ui/<name>.tsx` is the file we edit, and it
must equal `vendor/shadcn/4.21.0/ui/<name>.tsx` with `packages/ui/upstream/patches/<name>.patch`
applied, byte for byte. A patch header names the decision IDs its hunks implement; a hunk that
implements nothing on that list has no right to exist. Components we have that shadcn does not are
recorded in `packages/ui/upstream/ours.json`; names that DO NOT SHIP here whatever upstream does —
both the ones we deleted in favour of an upstream replacement and the ones upstream ships that this
system does not want — are in `packages/ui/upstream/excluded.json`. **There is no third category** — a file that is neither
upstream-backed nor a recorded extra fails the gate.

Three offline gates carry that, in `pnpm upstream:check`, inside `pnpm lint`:

1. **`upstream:integrity`** — every committed file under `vendor/shadcn/4.21.0/` is re-hashed against
   the manifest. A tampered vendor file, a recorded file that is gone, or a file no pull produced all
   fail.
2. **`upstream:parity`** — patch-onto-upstream reproduces each canonical file byte for byte; a
   component with no patch must equal upstream exactly; a patch may only name an ID that
   `packages/ui/upstream/decisions.json` marks **ours**; a retired name must stay absent; an
   exception the map assigns to a component must appear in that component's patch header.
3. **`upstream:variants`** — every section on upstream's own docs page exists on ours, in order,
   each with a live `<ComponentPreview>` whose name the preview barrel actually exports, and no two
   required sections may answer with the same preview.

All four scripts under `tooling/upstream/` carry a `--self-test` that observes them failing
(`pnpm upstream:selftest`), because a gate nobody has seen fail is an assumption.

## What we add — the recorded exceptions

`docs/plans/2026-09-18-shadcn-reset/decisions.md` is the register: 224 rows, every one **ours**.
Everything it does not list follows base-nova. `packages/ui/upstream/decisions.json` is its machine
copy and the only thing a gate reads; `packages/ui/upstream/exception-map.json` records which shared
component each exception is assigned to. Re-opening a row is the operator's decision. They group into
six themes.

### 1. Focus — no rings anywhere; a background tint everywhere

`FOC-5 · FOC-6 · FOC-7 · FOC-8 · FOC-9 · FOC-10 · FOC-12 · FOC-13 · FOC-14`

**The foundation rule (FOC-13, MK 2026-09-25): nothing draws a focus ring, Tabs included.** `base.css`
owns the one focus cue: `:focus-visible { outline: none }`, plus a background TINT —
`--state-focus`, a soft info-hue wash (FOC-15, operator 2026-10-31: `info` at 18% light / 24% dark,
the one cue that differs by hue from the neutral hover/selected/pressed layers, 1.28–1.54:1 against
the ground — no tint reaches 3:1, and that is recorded rather than hidden), laid as a background image
over whatever fill the control already has, replacing the hover layer while focused — on every
focusable element (tab triggers and panels included), so a button, a chip, a row, a menu item, a toggle, a
checkbox or a link shows where the keyboard is without any component restating it. A solid primary
fill (a primary Button, a pressed `solid` Toggle, a Badge link) cannot show a tint, so it steps to
`primary-focus` instead — 3:1 or more against the resting fill, label still AA, still no ring (MK
2026-12-13). Text entry is
the exception: it takes NO fill (base.css excludes text inputs and textarea from the tint) and
shows focus as a subtle darker border instead — below — with `outline-hidden` so forced colours can
repaint it (FOC-16, FOC-8). The contenteditable document editor (TextEdit's default `document`
variant, `data-focus-cue="caret"`), Input's borderless `ghost` variant and a popup panel's
PanelSearch field (its hairline is a divider in the default `border` colour, MK 2026-10-30) are
caret-only.

**A border never changes colour on focus or while active (FOC-14, MK 2026-09-26) — except text
entry, which darkens its border subtly with an ease (MK 2026-09-27).** Every other control, and
every wrapper, keeps its resting `border-border`/`border-input` in every state — no `focus:`,
`focus-visible:`, `focus-within:`, `data-focused:` or `data-popup-open:` border change. Text entry —
Input, Textarea, the Questionnaire answer, the InputOTP active slot, the bordered field groups that
frame a text control (InputGroup and everything built on it: NumberField, ChipInput, Combobox,
Command, the popup search rows; the combobox chips), a `DraftBlock`'s fields (no border at rest) and
TextEdit's `boxed` variant and the composer's card — shows focus as `border-input-focus` easing in over
`duration-quick ease-standard`, on the element that draws the border (the group, never the control inside
it), and no background change at all. **No shadow, ring or glow comes with it
(FOC-18 withdrawn, Regent operator 2026-12-24): the darker border is the whole cue.** Invalid shows its destructive border in every state, focused
or not: the focus class carries a `not-…invalid` guard, so focus never replaces it; never a ring.
`design-lint`'s **`no-focus-border`** rejects a focus-variant border colour in the registry except
the one text-entry shape (`…:border-input-focus`) in the named text-entry files, and the geometry
lane's focus sweep fails a non-text control whose border colour moves, a text-entry control whose
background moves or whose border does not, and an invalid field whose border moves on focus. A forced-colours block restores
`outline: 2px solid Highlight` on every focused element, because forced colours drop the tint and
the border cue (FOC-7); a field group carries it and the control inside stands down. Dialog and Sheet open onto the first field or the popup itself, never the close ×.

**Upstream's `ring-3 ring-ring/50` halo is removed everywhere** — button, badge, input, checkbox,
switch, slider, scroll-area, tabs, toast, field cards, all of it (FOC-6). This is the exception most
likely to creep back on a future pull, so it has a machine check:
`design-lint`'s **`no-focus-ring-glow`** rejects `ring-3`, `ring-[3px]`, `ring-ring/NN`,
`focus:`/`focus-visible:ring-*`, `focus-visible:outline-*`, `aria-invalid:ring-*` and a focus-variant
`shadow-[0_0_0_…]` anywhere in `packages/ui/registry/**`, so no ring creeps back.
A **resting** `0 0 0 1px` hairline — a border technique — is not a
glow and is accepted; the structural self-test observes both halves.

### 2. Cursor and touch

`INT-1 · INT-7 · INT-9 · INT-11 · INT-12 · INT-13`

A global `cursor: pointer` on every control, delivered by upstream's own `--pointer` flag plus a
wider selector list (INT-1) — which also means upstream's explicit `cursor-default` on menu, select
and command rows is patched out. `touch-action: manipulation` and no tap-highlight colour, so there
is no 300ms delay and no grey flash on mobile (INT-7). The grab cursor appears only where a pointer
drag can actually start — never under `readOnly`, `dragDisabled`, or below the breakpoint where the
"Move to…" menu is the only path (INT-9). A global shortcut ignores an editable target (input,
textarea, select, contenteditable) and an event already `defaultPrevented` — `isEditableTarget` from
`use-platform` — and can be switched off (INT-11). On a mouse or trackpad (`pointer: fine`) the page never
rubber-bands at its vertical edge and an inner scroller at its end does not chain into the page
(`overscroll-behavior-y: none` on `html, body`); horizontal stays free for swipe back/forward, and
touch keeps pull-to-refresh (INT-12). On a touch pointer (`pointer: coarse`) every text-entry control
renders at 16px at least, and a larger one keeps its size, so iOS Safari never zooms on focus and a
30px title stays 30px as it is typed; desktop keeps 14px (INT-13).

Note what is **not** here, because it used to be: there is no disabled-cursor rule (base-nova
decides it) and **no click effect** (INT-4, amended by the operator 2026-12-25): nothing shrinks, sinks, shifts or darkens under a press.
The `state-layer` utility gives every clickable surface its hover and keeps that same step while the
pointer is down, so a finger, which has no hover, still sees its touch.

### 3. Accessibility beyond upstream

`A11Y-1 · A11Y-2 · A11Y-3 · A11Y-4 · A11Y-5 · A11Y-6 · A11Y-7 · A11Y-8 · A11Y-9 · A11Y-11 ·
A11Y-12 · A11Y-13 · A11Y-16 · A11Y-17 · A11Y-18 · A11Y-19 · A11Y-20 · A11Y-22 · A11Y-23 · A11Y-24 ·
A11Y-26 · FRM-4 · FRM-15`

- **A11Y-1** — WCAG 2.2 AA for every gated foreground/background pair in both themes, as a
  fail-closed gate (`tooling/contrast-check.mjs`, with its own `--self-test`).
- **A11Y-2** — target size ≥24px through an **invisible** hit area, verified with a real
  `elementFromPoint` probe rather than `getComputedStyle`. Measured per case, at every width:
  an upstream part that grows its hit area at one width and switches it off at another is only
  caught by a sweep at every width.
- **A11Y-24** (MK, 2026-10-14) — on a touch pointer every `Button` size answers a tap 44×44: a
  `pointer-coarse:` `::after` hit area, inset per size from the padding box, so nothing moves
  visually. It never grows into an interactive neighbour — beside a sibling control that side stays
  flush — so a dense row never overlaps; the geometry lane probes every pixel of a 2px-gap row.
  A row of a menu, a select, a combobox or a command list is drawn at least 44px tall instead, with 16px text (the
  `touch-row` utility; the Regent table drawings TBH-7 and TBH-14, the newest approved, coordinator,
  2026-12-28, replacing the phone menu's 17px of 2026-12-23): by the pointer, never the width. A
  mouse keeps its 28px.
- **A11Y-26** (coordinator ruling, 2026-12-15) — a disabled or booked calendar day carries
  `aria-disabled`, so it is announced as unavailable and its dimmed digits are an inactive
  control's, not body text under the contrast floor.
- **A11Y-3 / A11Y-4** — live regions are polite `status` by default; `alert` only for destructive or
  warning content rendered after mount; page chrome present at load gets no live role at all.
  `useAnnouncer` is the one implementation: one region per component, mounted empty from first paint,
  keyed by a monotonic sequence. Where an engine already ships the region (Base UI's toast,
  `@shadcn/react`'s message-scroller and questionnaire), the row resolves as **no hunk** with a test
  pinning the engine's shape, so it fails the day the engine drops it.
- **A11Y-5** — an `sr-only ", "` separator between sibling name parts laid out with `gap`. Its one
  live call site is a deliberate **non**-application: `ToolCallChip`'s parts are flex children, CSS
  blockifies them, and accname already inserts the spaces — adding a comma would name the control
  `Search files , 1.2s`.
- **A11Y-6** — a scroll viewport is a tab stop only while it can actually scroll; a named viewport is
  `role="region"`. Base UI's `ScrollArea.Viewport` implements this itself, so the row is a no-hunk
  with a test. **It is not implemented for tables**: upstream's `Table` wraps itself in a plain
  container, and the gap is pinned by `data-list.test.tsx` rather than hidden. The orphaned
  `table-scroll-region.tsx` that nothing imported was deleted in the shell clean-up (2026-11-16); a
  rebuild that closes the gap measures the way `terminal-body.tsx` does.
- **A11Y-7** — a role that requires a parent is licensed by a **context**, never by a default.
  `Item` takes `listitem` only inside `ItemGroup`; cmdk's empty palette takes its roles the same way.
  An `Item` that renders a link or a button inside `ItemGroup` moves `listitem` to a wrapper
  (`data-slot="item-listitem"`), so the control keeps its own role.
- **A11Y-8** — never signal by colour alone: an alert always carries an icon, a field error a leading
  glyph.
- **A11Y-9** — what is hidden from assistive technology must not be reachable by keyboard. Native
  `inert` mirroring for modal backgrounds (`use-modal-inert`) on dialog, alert-dialog, sheet and
  drawer; plus two engine defects fixed under the same invariant — Base UI's high-priority toast
  (`aria-hidden` on a tabbable root) and its `aria-hidden` combobox addon (a tabbable toggle inside
  it). Both are pinned to the engine's exact shape, so the hunk fails as stale the day upstream fixes
  it, and **neither is carried as an axe suppression**.
- **A11Y-11** — a stepper is an ordered list with `aria-current="step"`, never tab semantics.
- **A11Y-12** — a loading button keeps its label at `opacity-0` under the spinner, never
  `visibility: hidden`, so the box and the accessible name both survive. **The label wrapper has
  to generate a box for that to mean anything**: `display: contents` generates none, so it
  accepts no `opacity` and the label paints at full strength under the spinner — which is how
  Toggle shipped for a release while a unit assertion on the `opacity-0` CLASS stayed green. Live
  at Button and Toggle.
- **A11Y-13** — **a soft status surface takes the family's `-text` ink, never the fill as ink.**
  `bg-<family>/10 text-<family>-text`. The row is the rule, not a roster: it reaches a tinted status
  surface whenever the pair **measures** under the AA floor A11Y-1 enforces. Upstream's
  `text-destructive` on its own `/10` is 3.987:1 in light; the `-text` ink is 6.966:1 on the same
  composite. Live at Button's `destructive` variant, Badge's tinted variants, Alert's status
  variants, Field's error copy, Bubble's `destructive` variant and Attachment's error description.
  What measures **over** the floor stays upstream verbatim — Attachment's error icon at 3.973:1
  against the 3:1 non-text floor does.
- **A11Y-16** — every interactive control carries an accessible name. Where upstream ships one that
  does not — Base UI's Slider keeps the real `<input type=range>` visually hidden, so `role="slider"`
  is anonymous in every composition; Combobox's toggle, clear and chip-remove are icon-only buttons —
  the patch supplies it.
- **A11Y-17**, **A11Y-18** — superseded with `sidebar` (2026-11-17): a rail item's count is part of
  its name and the current module carries `aria-current="page"` (`RailItem`, LAY-22).
- **A11Y-19** — Checkbox's mixed state has its own glyph: a minus replaces the check.
- **A11Y-20** — `orientation` reaches the Base UI root on Tabs and ToggleGroup, so
  `aria-orientation` and the arrow keys follow a vertical list.
- **A11Y-22** — ScrollArea exposes `viewportRef`, a ref to the focusable viewport, for programmatic
  scrolling.
- **A11Y-23** — pagination links render as `<a className={buttonVariants()}>` and keep the link
  role; `aria-current="page"` marks the current page.
- **FRM-4** — a disabled control renders `aria-disabled` and **keeps its pointer events**, so a
  tooltip can explain why it is unavailable. Upstream's `disabled:pointer-events-none` is patched out
  wherever it appears.
- **FRM-15** — disabled styles key on `data-disabled` where the Base UI root is not a native control
  (Checkbox and RadioGroupItem render a `<span>`), so a disabled checkbox or radio dims outside a
  `Field` too.

### 4. Tokens and semantics we add

`COL-12 · COL-18 · COL-20 · COL-22 · COL-23 · COL-25 · COL-27 · COL-28 · TYP-10 · TYP-14 · TYP-15 · TYP-16 · TYP-17 · TYP-18 · TYP-21 ·
ICO-1 · ICO-3 · ICO-6 · ICO-8`

Four status families written in upstream's own `destructive` shape (COL-12); a status hue means
status, not sentiment — a favourite star is `foreground`, not `warning` (COL-18); semantic tokens
only, no authored hex and no numbered Tailwind palette (COL-20); `color-scheme` set per theme
(COL-22); a toast's first text line carries the default ink even when Base UI renders no title
(COL-23). Geist Sans and Geist Mono (TYP-10): numbers — counts, dates, amounts, quantities — are Geist Sans with tabular digits (`tabular-nums`), and Geist Mono is for code and identifiers only; the heading tier
(`text-lg` and up) takes Geist's line-height and letter-spacing from the `@theme inline` bridge, with
sizes and the copy tier untouched (TYP-15); smoothed font rendering on `body` (TYP-16); a declared
14px body size on `body`, never on `html` (TYP-17); no arbitrary font size, so upstream's 12.8px `sm`
half-step resolves down to `text-xs` (TYP-18), with one exception: the count badge on a navigation
icon (`RailBadge`, the rail and the phone bar) is 10px tabular numerals so it never covers the icon
(operator, 2026-11-17), and the `MembersStack` "+N" pill is 11px semibold tabular numerals so it
keeps its faces' 24px height (operator, UI ground rules M2, 2026-11-18); Avatar's fallback initials are `text-xs` at every
size (TYP-14). Icons are lucide,
the lucide-animated mirrors and `thesvg` brand glyphs through `Icon`/`BrandIcon` and nothing else
(ICO-1); no inline `<svg>` as an icon (ICO-3); the animated-icon factory owns the trigger and
reduced-motion rules (ICO-6); **the indeterminate loading mark is lucide `Loader`, never
`Loader2`/`LoaderCircle`**, for anything that loads or saves, and an agent or AI at work is the dotted bolt everywhere, one drawing behind `StatusGlyph state="working"` and `TextSpinner` (ICO-8). The token additions themselves are the next section.

**COL-20 is narrower than it was.** `bg-black/10` and `bg-white` pass — they are upstream's own scrim
vocabulary — and a raw `/NN` alpha or an `opacity-50` is ordinary Tailwind now, because the alpha and
opacity ladders are deleted. What is still rejected is an **authored** hex and a numbered palette
class. A hex appearing inside an attribute selector is masked by position, not by a file allowlist,
because upstream's `chart.tsx` matches recharts' own `stroke='#ccc'` in order to replace it with a
token — that is COL-20 being enforced, not broken.

### 5. Our own recipes and behaviours

`MOT-5 · MOT-6 · MOT-7 · MOT-13 · MOT-14 · TYP-13 · TYP-20 · BRD-1 · LAY-9 · LAY-10 · LAY-11 · LAY-14 ·
LAY-15 · LAY-16 · LAY-18 · LAY-22 · LAY-23 · LAY-24 · LAY-25 · LAY-26 · FRM-9 · FRM-10 · FRM-12 · FRM-13 · OVL-10 · OVL-11 · OVL-13 · OVL-14 · OVL-15 ·
OVL-16 · OVL-17 · OVL-18 · OVL-20 · OVL-21 · OVL-25 · API-5 · API-9 · API-17 · API-18 · API-19 · API-20 · API-21 · API-22 · API-23 ·
API-24 · API-26 · API-27 · API-28 · API-32 · VOI-1`

- **Motion.** The global reduced-motion reset in `base.css` is the one sanctioned `!important`, and a
  `motion-reduce:` restatement of it is a violation (MOT-5). Keyed-presence utilities
  `motion-pop-in` / `motion-enter-up` / `motion-shake` / `motion-flash` (MOT-6); docked-presence `motion-dock-in` / `motion-dock-out`, 150ms in on `emphasized` and 100ms
  out on `exit`, no scale, an exit never slower than its enter (MOT-7). Excluded by design and not to
  be added speculatively: avatar hover-lift, card tilt, FAB morph (MOT-13). The chat motion set
  (MOT-14) is the one cadence for agent UI — `instant` 100, `quick` 160/120, `state` 220/160,
  `layout` 280, `ease-enter` in and `ease-exit` out — and `CollapsibleContent` animates its height
  both ways on it. Motion never shifts layout (fixed-width glyphs, tabular figures), completion is a
  state change rather than a celebration, and nothing animates on history load. The dotted
  bolt marks an agent at work (ICO-8, amended 2026-12-24), Strike for work and Pulse for waiting; a row shows at most one, never on or round a face.
- **Dictation** (composer and check-in, Regent operator 12-12-2026) — dictation's words not yet settled are
  muted at the caret, never italic and never part of the text; a listening mic is a stop square with a pulse
  that follows the voice. The pulse is two rings, a transition driven by the sound level
  (MOT-8: no loop), except in a check-in: `CheckInMic` has three soft lights in the hero colours behind it
  instead of rings, a glow and the word Listening; quiet at rest, up with the voice, a slow breath while it
  connects or settles (for as long as the spinner turns), and under reduced motion they only brighten
  while "Listening" stays. In a composer (`ComposerMic`) + turns into ✕ and the model gives way to the sound line,
  bars that lie flat in silence; a check-in (`CheckInMic`, 64px) has no line. Every mic is
  neutral, and red while it listens: a message box, a record, a form. On a page someone writes, where the
  design draws it so, the mic that changes the page (`MicButton tone="ai"`) is the tag purple, as is the
  frame of the box it listens in; it is the one control with a colour for AI, off unless a screen asks for
  it. A box with room for one round button shows the mic while it is empty and Send in its place once
  there is text and the mic rests.
- **The composer** (`Composer`, Regent operator 24-12-2026) — one white box with a thin edge, and a soft
  drop where it floats over the page (the Assistant's); a comment's box stands in the page and has its edge
  alone: one line at rest, then the text over one row (+, the model and effort, the
  mic, Send). It is one box that changes size, never two that swap: it grows from its foot on
  `duration-state` and `ease-spring`, the row stays put, the text glides and never jumps, and under reduced
  motion it fades in place. Nothing stands under it; what goes next is a strip behind its top edge.
- **Home** (`home`, Regent operator 12-12-2026, catch-up DS-6) — no serif since R3 (2026-12-15):
  the AI-written opening reads in body text (16/24), a thought a step up; the Check-in card is a tile on the normal surface tone with ink text, no gradient and no agent violet (R14, 2026-12-15); Your work is one
  list with one card open, so Your work shows one filled answer button at a time. The frame reads its own width (a container
  query): two columns with a right column that stays over 860px, one column below.
- **Prose** (TYP-13) — one recipe, `proseClassName` from `@vegastack/design`, expressed as descendant
  variants, with no `@tailwindcss/typography`. `MarkdownView` and `TextEdit` both wear it, so rendered
  rich text is identical in both. Because it is descendant-expressed, an element-level class on a
  child **loses** to it; restyle by composing the recipe, never by classing the rendered element.
- **Document type scale** (TYP-20, MK 2026-10-14, amended 2026-12-22) — a page read as a document
  wears the `proseDocument` overlay (`typeScale="document"` on `MarkdownView` and `TextEdit`): 16/28
  text at every pointer and width (operator 18-12-2026, "Library: pages at 16/28 (phone 17/28)"), so
  reading and editing never jump, 16px between paragraphs, `#` 22/30 · `##` 18/26 · `###` 16/24,
  inline code in the body's ink, in `DocumentLayout`'s fixed 680px column (`max-w-document`, about
  72 characters), centred in the room a side panel or the comment margin leaves. Compact prose stays
  the app's own 14px scale everywhere else.
- **Reading type scale** (TYP-20's reading overlay, operator 2026-11-10, "Agent chat, ground up") —
  long-form text an agent or an AI wrote, read beside the work (a chat answer, an Ask AI answer, a
  generated summary), wears `proseReading` (`typeScale="reading"` on `MarkdownView`): a
  body a step under a document's (14/24, 16/26 on a coarse pointer or a narrow window) with the compact headings,
  12px between paragraphs and lists, 4px between list items, quotes, tables and inline code at the
  body's size. A person's message beside it (`MessageBubble`) reads at the same metrics. Its sizes
  come from the type tokens (TYP-18). A citation is a numbered pill on the
  text's middle line, never a superscript; adjacent markers group into one pill ("1 +2"), and a
  click opens its card, never the page.
- **Who is speaking** (API-52, operator 16-12-2026: "Clearly distinct") — in a conversation the
  person's own message is a filled bubble (`MessageBubble`), the agent's reply is plain text with no
  bubble, and a system note is one small muted centred line (`MessageSystemNote`). `Bubble` has no
  `secondary` or `tinted` variant.
- **Surfaces** (BRD-14, amending BRD-1 for resting surfaces, 2026-12-15) — three tonal steps:
  `canvas` (the page), `surface` (a resting card, panel, list container or section box;
  `card` takes its value) and `raised` (dialogs, sheets, menus, popovers). A
  resting surface has **no border**: it is `bg-card` one step off its parent and sets
  `data-surface`, so base.css draws a `CanvasText` edge under forced colours; rows inside it
  separate by spacing and the hover fill, not dividers. `Card variant="outline"` is the one
  bordered, tone-less card. Borders stay on inputs, table row hairlines, floating surfaces (BRD-1's
  real 1px border under their shadow, never upstream's `ring-1 ring-foreground/10`; the floating
  sidebar's `border-sidebar-border`), a sticky bar once content scrolls under it, and dashed drop
  targets. Avatar's `ring-2 ring-background` is a stacking gap, not an outline, and stays.
  `design-lint`'s `no-surface-ring` keeps the ring from returning.
  The record side panel is not a surface step (COL-26, reaffirmed 16-12-2026): it keeps the page's
  ground, a hairline on its inner side and hairlines between its sections.
- **Tone, edge or border, chosen** (BRD-14 amended by the operator's R1, 2026-12-15: "borders are
  not banned, they are chosen … never none where the surfaces would melt") — each surface separates
  by whichever works best on its ground: **tone** where the step is ΔL ≥ 0.03 and the surface is a
  calm block; **edge** (`data-surface`) where the step is smaller and the surface is one quiet block;
  **border** where a person must read the boundary at a glance (a grey surface holding controls on a
  white page, tables, inputs, floating surfaces, a sticky bar under scroll). One means per boundary,
  never edge plus border; a component's defining line (a tab baseline, a segmented track, an input
  border) is never removed (R9). Foundation: Elevation › Tone, edge or border.
- **Surface steps** (BRD-14 amended, 2026-12-15) — every adjacent tone pair is measured in OKLCH
  lightness by `contrast-check`, both themes, all seven accents: ΔL 0.03 separates by tone alone;
  below it a resting surface draws `--surface-edge` (6% light, 4% dark, a 1px outline that
  `data-surface` applies in base.css; light's 0.018 cannot rise without status text losing AA) and a
  floating one its hairline, each line ΔL ≥ 0.025 from both sides. State fills step ≥ 0.03 over
  every tone, in order, and every ink holds AA on every tone and fill (the focus wash is 13%/18%
  for it). Nesting is two levels: `data-surface="nested"` on `bg-raised`, nothing tonal inside
  (`design-lint` `surface-edge`, `surface-depth`). One exception, from the design file: a `Board`'s cards
  are `data-surface="flat"`, their fill alone with no edge, so a board stands on the page's ground.
- **Settings and designed cards** (BRD-14, API-50, polish L12) — `SettingsSection` groups
  `SettingsRow`s in a borderless `SettingsCard` (the tonal card; rows part by space, no dividers),
  720px wide. A card that introduces, summarises or launches something is a `PreviewCard` (title ·
  one line · a living preview drawn with real data in the mini parts — `MiniList`, `MiniChart`,
  `MiniDoc`, `MiniStages` — · one action) in a
  `PreviewCardGrid`, never a list of fields; hover is a background fill.
- **One record anatomy** (API-51, polish L19–L21) — every record type is a header (title, one
  line, at most four tabs), an Overview in the reading width that answers the record's one question
  first — `RecordBrief`, two sentences in Geist Sans body text (R3) with sources, at most two
  suggested actions and an agent's change with Undo — then `UpNext`, related `PreviewCard`s,
  the people ("People at {company}": one line of faces, `MembersStack`) and Recent, all in `RecordOverview`; and a side panel of essentials with
  the rest under `MoreDetails`, empty fields left out, never "—". Each fact is said once per
  screen; where a board is denser, the fact moves (Foundations › Record anatomy). Amendment 5
  (Regent operator, 2026-12-15): never a heading over nothing — an empty section is one quiet line
  and one starter, or folds away (R4, `RecordOverviewSection empty`); function before minimalism —
  every needed action is one click away, "Contact ▾" and the primary on the title row
  (`RecordHeader` `actions`), create-linked actions in their section header, and the panel shows the
  handy facts up front with only rare fields under "More details" (R5); the app frame is fixed, the
  panel flush to the top bar (R2).
- **Identity shapes** (operator, 03-11-2026; agents amended 27-11-2026, BRD-13) — the shape says
  what something is before any label: a circle is a person, a rounded square a group or workspace,
  and an agent is its face ("agent avatars are no longer hexagones"). `PersonAvatar` owns all
  three, in six size steps (`2xs` 16px to `xl` 64px) whose initials, icons (about 60% of the
  shape) and faces scale with the step, so an avatar is never resized with a `className`. An
  agent's face (`AgentFace`) is one of 18 preset characters in one of 9 palettes built from the
  accent theme colours: the Pebble (the soft character) from 40px and the Mini (the same
  silhouette, its eyes and mouth drawn bolder) below. A Pebble is one palette throughout, and its
  eyes and mouth stay inside the face area the generator works out per preset. No preset's silhouette may read as a circle or a rounded square
  (`tooling/agent-face-spec.mjs` fails the build). A vendor's logo goes in the hover card's footer,
  never on the face. The face shows what the agent is doing (`FaceState`): motion means busy, the
  cue's colour says who acts next, grey means it can't act; it moves only where the person is
  looking at that agent (MOT-15). A face at work beside the bolt stays plain (operator, 2026-12-24); on its own page a
  Pebble has a thought cloud (thinking) and a speech bubble (writing). In a stack its Mini draws a halo round its own silhouette, and an
  `AgentStateRing` hands its state to the face instead of ringing it. The one ring is the small mark
  beside a record's title, in a task's people and on a board card (`AgentActivity size="mark"`,
  refresh decision 36): the plain face with the bolt beside it while the agent works, a still amber ring when it needs you, and none otherwise.
- **Micro-craft** (LAY-27, polish 15-12-2026). A row's leading icon sits on its first line; a tile, a
  picture or a face taller than 22px sits on the first two, so it is centred beside two lines and stays
  at the top beside three (amended 2026-12-25). Every
  line of text (title, description, meta) starts in one text column beside it, and trailing parts
  (chevron, count, actions) align to the first line too: `Item`, `DataList` (`leading`), `NavTree`.
  A list folded to one column drops its column header and row hairlines. A label is never cut short
  in a nav column; it wraps to a second line. A separator renders only between two present groups
  (the page bar's divider before ▥ is drawn by `:has()`, never a fixed element). "Share" always
  opens the Share dialog; a page with only a link uses `PageCopyLinkButton` ("Copy link"). A change
  is coloured by the metric's `goodDirection` (`deltaTone`), never by its direction alone: no change
  is neutral. A row of tiles shares one sparkline hue, one `asOf` rule and states any `range` that
  differs from the filter. An ordered status group fills each pie by place
  (`statusFillFraction`: `(i + 1) / n`, the last `1 − 1/(2n)`).
- **Layout** (LAY-9…LAY-16) — container queries first, then viewport breakpoints, then
  `useMediaQuery` last, and a JS branch must declare its `serverFallback`; safe-area insets on
  edge-pinned surfaces, `dvh` over `vh`; truncation is `min-w-0` on the flex child with `truncate`
  on an inner span, never both on one element; `Shell` owns the landmarks, the skip link and the
  content container, and `ShellStateScript` sets the column state before the first paint
  (LAY-22). A line tab list scrolls inside
  itself, with edge fades and the active trigger kept in view — `TabsList overflow="scroll"`, the
  default for `variant="line"` (LAY-14). `AlertAction` takes its own top-aligned grid column and
  drops below the text under `@md`, so it never overlaps the title (LAY-15). Skeleton widths cycle by
  index, never `Math.random()`, so server and client markup agree (LAY-16). Menu rows take `min-w-0`, so a
  row in a grid or narrow column truncates its label (LAY-18) — a deliberate deviation MK approved
  (31-10-2026) so an app needs no class on these shadcn-copied parts; a shadcn refresh keeps it
  (the sidebar's icon-rail row and scroll cues went with `sidebar`). The app shell's regions — a 44px global bar across the top, a 64px labelled rail, a 264px module
  column that opens on a 48px title row level with the page's 48px top bar, the page, and a 56px phone
  bar — take their sizes from the `--shell-*` tokens (LAY-22). The frame has no right panel (layout v2,
  D11): a record opens in `Peek` over the page area, or on its page, where `RecordLayout`'s side panel
  docks beside the main column from 1200px of record width and floats over it below. The
  phone bar steps aside as the browser's own bars compact and while the keyboard is open (LAY-23), the
  desktop app's title row is the global bar, which drags the window and clears the traffic lights or
  caption buttons, and edge-anchored overlays (`Sheet`, `Drawer`, the file viewer) start below it (LAY-24), and on a tablet the column slides over the page (LAY-25). From 40rem
  the frame is a rounded card (LAY-26): the global bar and the rail sit on the window's canvas, the
  column and the page share one card inset 8px from the window's end and bottom, the rail's ends
  are the workspace's tile and the person's avatar (Create and Settings stand above the avatar, all
  three evenly apart as drawn), and the assistant docks beside the page as a
  second card (the split view; on a phone its parts sit in a bottom sheet).
- **Forms** (FRM-9…FRM-13, API-26) — `Field` wires its control through Base UI Field (API-26): the label, the
  description and error ids, and `aria-invalid` from the Field's `data-invalid`, on every control
  including the composite ones (Select, Combobox, RadioGroup, NumberField, DatePicker, TextEdit). Pass
  ids only to override; an explicit `aria-*` prop merges with the Field's. The invalid shake is the field's, not the control's, and fires only on a
  live valid→invalid transition (FRM-9; no canonical component calls it today, because `field.tsx` is
  upstream's file and upstream's Field has no validation motion — the hook ships for consumers).
  `SearchableSelect` is the one combobox-shaped select, and its clear control is a sibling of the
  trigger, never a child (FRM-10). One async-write vocabulary, `idle | saving | saved | error`, shared
  by every field that persists; a rejected commit reverts and announces (FRM-12). NumberField's
  steppers are full-height flanking buttons, measured against real CSS at ≥24px inside a 32px group
  (FRM-13). Reusable clearable search fields compose `InputGroup` through `SearchInput`: the native
  search-cancel paint is suppressed, a token-colored 24px clear button owns the action, and generic
  `Input` keeps its single-input DOM and behavior contract. A Select trigger is `w-full` by default
  and takes `variant="ghost"` for an inline row (API-24).
- **Overlays** (OVL-10, OVL-11, OVL-13…OVL-18, OVL-20, OVL-21, OVL-25) — Toast is the one notification engine;
  `sonner` is retired (OVL-10), and it keeps one store: the provider passes the module manager and
  `Toaster` reuses a provider above it, so `toast()` and `useToastManager()` feed one queue (OVL-17). Toast adds a logical `position` prop, the anchored
  `ToastPositioner`/`ToastArrow` parts, and a `z-60` viewport band — the one surface above the single
  `z-50` overlay band, so a toast fired over a Dialog is not behind its scrim (OVL-15). A portaled
  tooltip or dropdown accepts a `container`, so chrome over a fullscreen surface portals into it
  (OVL-14). `DialogContent` takes a `size` prop — `sm`, `default` (upstream's `sm:max-w-sm`), `md`, `lg`,
  `xl`, `page` (a large sheet at most 1200px wide, the viewport less a 32px inset, fullscreen on a
  phone), `fullscreen` — reflected as `data-size`, the axis `AlertDialogContent` already carries; `CommandDialog`
  takes the `sm`, `default`, `lg` and `xl` steps of it (OVL-16). Overlay footers are as plain as their headers — no muted band, no top border — with actions right-aligned and secondary actions (Cancel, Back, Keep editing) on `variant="secondary"` (OVL-18). A panel's search is a sticky header row with no nested bordered
  input and a hairline between it and the list, and every popup that searches draws that one row:
  `panel-search` and `panelSearchClasses`, which `CommandInput`, `SearchableSelect` and `RecordPicker`
  wear too (OVL-11, amended 2026-12-27). A searchable
  list's static actions ("Assign to me", "Unassign", "Clear") are a sticky footer of real options
  below the results, behind a hairline — `CommandActions` in a cmdk list, `PanelActions` under a
  `PanelList` in a menu — never filtered and never counted as results; give each a leading icon
  (OVL-20). A drawer floats inset by default — `--spacing(2)` off every viewport edge, every corner
  rounded, a full border — and `<Drawer flush>` restores upstream's edge-to-edge sheet (OVL-21). Forms
  and record editing open in a side Drawer (`swipeDirection="right"`), and so does every side panel
  over a page: 12px off the frame, raised with the overlay shadow and edge, `size` `sm`/`md`/`lg`/`xl`,
  a sticky header with the close ×, one scrolling `DrawerBody` with its edge fade, a sticky
  Cancel-then-action footer, and a bottom drawer with the handle below 640px that sits on the phone
  keyboard and whose × is its one Cancel: the footer's own goes while another action stands beside it. `dirty` makes every way out but the host's own ask before unsaved changes are lost.
  `FormDialog` writes one for a plain form. A Dialog is for a short confirmation or choice, a menu or
  Popover for a quick pick. `Sheet` is Drawer's deprecated old name (OVL-33). The
  modal backdrop is quiet — `bg-black/20`, `dark:bg-black/50`, never a blur — on Dialog, AlertDialog
  and Drawer alike (OVL-25). Every portal
  re-applies the theme scope so a popup opened from inside a scoped subtree paints in that scope
  (OVL-13); `verify-portal-theme-scope` discovers every Base UI portal host and requires its owner to
  attach the scope, so an added, missing or unscoped portal fails.
- **API** (API-5, API-9, API-17…API-24, API-27, API-28, API-32) — `loading` holds a committing control's box and sets `aria-busy`
  (API-5; audited per component, and a tab does not commit anything, so it has none). Chip/Tag is one
  primitive with a real 24px remove control (API-9). `intent` is the name for a hue-only axis on a
  component that is **ours**; never `color` or `status` (API-17). A component reset onto upstream does
  **not** get an `intent` axis — it takes upstream's flat `variant` list, and our status families
  surface as extra `variant` values in upstream's own `destructive` shape. Parts added to upstream
  components: Command's `CommandLoading` and a `CommandFooter` outside the listbox (API-18); a
  two-line option or menu row composes `ItemTitle` + `ItemDescription`, and the row links the
  description as its accessible description (API-19); `ItemGroupLabel`, a heading (default `h3`)
  that names the `ItemGroup` after it (API-20); `SheetBody` and `DialogBody` scroll between a fixed
  header and footer, `SheetAction` is an end seat in `SheetHeader`, and `closeLabel` renames the
  close control (API-21); `CardTitle` and `EmptyTitle` take `render`, so the heading level is set on
  the part (API-22); ToggleGroup's `deselectable` (default `true`) and `wrap` (API-23); Combobox's
  `ComboboxStatus`, Base UI's own polite region, kept mounted beside the list (API-27);
  Attachment's `AttachmentGroup layout="scroll" | "grid"`, `AttachmentProgress` with
  `aria-valuetext` "{n}%", `muted`, and nested-image styling (API-28); and `AvatarFallback`'s `hue`,
  a person's colour from the ten `--tag-*` hues behind their initials (API-32).
- **Voice** (VOI-1) — upstream's default English copy is rewritten to sentence case with the ellipsis
  character, and every built-in string can be overridden: through an `<action>Label` prop on a part
  we add, and through the prop upstream already names where it has one (`PaginationPrevious` /
  `PaginationNext` `text`, `CommandLoading` `label`), which is not renamed. § Voice & content has
  the rules.

### 6. Engineering conventions

`API-15 · API-16 · API-25 · DOC-1 · DOC-2 · DOC-7 · DOC-9 · DOC-13`

Flat exports, React 19 ref-as-prop (never `React.forwardRef`), CVA plus `cn()`, `data-slot` on every
part, and Base UI's `render` prop never `Omit`ed from a single-polymorphic-root component (API-15).
`'use client'` at the lowest interactive leaf only — a runtime claim, enforced by
`tooling/verify-rsc-safety.mjs` under the `react-server` condition, which is why the client-only
theme-scope plumbing lives at the `@vegastack/design/theme-scope` subpath and is never re-exported
from the root (API-16). Variant unions and class recipes are exported from upstream components too
(`BadgeVariant`, `tabsTriggerVariants`), so a consumer types a status map from the system's own
recipe (API-25). Three synced copies per component with `meta.integrity` and a Sigstore-signed
manifest (DOC-1); hybrid distribution — public npm for the runtime and tokens, a private registry for
components, model "own it" with no `Vega*` prefix (DOC-2). The engine list is closed, and everything
upstream itself depends on was pre-approved with it; anything else is a new MK decision (DOC-7).
TypeScript is pinned (DOC-9, and the reason is in § Toolchain). Tests hold invariants only (DOC-13):
a component needs its source, docs page and preview, and the preview is what the Sonnet preview
pass captures; a browser test exists only for a behaviour invariant its contract record declares in
`invariants` (async once-per-press, data loss, sanitisation, keyboard and focus contracts).

## Conventions for components we own

A component shadcn ships takes upstream's names verbatim. A component that is **ours** has no
upstream to copy, so these are the spellings it uses — one per concern. A new prop follows the table;
a shipped component that still differs is listed under **Known deviations in components we own** below and is brought in
line when its file is next touched, never in a drive-by rename.

| Concern                 | One spelling                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Axis words              | `size` is a tier, `xs · sm · default · lg` (+ `icon-*`); an overlay width is `sm · default · lg · xl`; never `md`. `variant` is the look. `intent` is a hue-only axis (API-17). `state` is a lifecycle enum. `orientation` is upstream's word. `layout` is an arrangement.                                                                                                                                               |
| Identity accessors      | The combobox family uses Base UI's names — `itemToStringLabel`, `itemToStringValue`, `isItemEqualToValue`, and `itemToDescription` / `itemToDisabledReason` for new ones. The table and board family spells them `getRowId`, `getRowHref`, `getRowLabel` and `getItemId`, `getItemHref`, `getItemLabel`; `getRowId` (DataList, DataGrid) and `getItemId` (Board) ship today, and a new accessor takes the matching name. |
| Second-line option text | Compose `ItemTitle` + `ItemDescription` inside the row; a preset exposes an `itemToDescription` accessor. No per-component title and description props.                                                                                                                                                                                                                                                                  |
| Why unavailable         | `disabled` plus a description line saying why. The prop is `<noun>Reason: string` (`lockedReason`). A disabled control stays focusable (FRM-4).                                                                                                                                                                                                                                                                          |
| Empty-state copy        | A region takes `emptyState: ReactNode`; a popup list takes `emptyMessage: string`.                                                                                                                                                                                                                                                                                                                                       |
| In flight               | `loading`, never `pending`. `error?: ReactNode` renders a `role="alert"` line in the `-text` ink with the retry "Try again".                                                                                                                                                                                                                                                                                             |
| Paging                  | One `loadMore` object on a collection — `{ hasMore, onLoadMore, loading? }`, as `DataGrid`'s `loadMore` is today, plus an `error?` when a collection shows its own load failure. No page numbers on a keyset list.                                                                                                                                                                                                       |
| Element choice          | `render` on parts. A props-API component takes a `<slot>Render` element prop — a slot named `back` takes `backRender`. No new `as` or `titleAs`.                                                                                                                                                                                                                                                                         |
| Default copy            | Every rendered string is an overridable `<action>Label` (or `…Message`) prop with a sentence-case default; a `labels` object only past about six strings. Progress text and search placeholders end with the ellipsis character; a one-line state has no full stop.                                                                                                                                                      |
| Settled value           | `onValueCommitted` — Base UI's word.                                                                                                                                                                                                                                                                                                                                                                                     |
| Counts in controls      | The visible count plus an `sr-only` suffix inside the control's accessible name; the visual badge is `aria-hidden`. A new prop that supplies the host noun is `countLabel?: (n) => string` (or `badgeLabel` for a fixed string). A `Badge` shows a count only for unread or attention.                                                                                                                                   |
| Headings                | Page: `font-heading text-page-title` (26/600, TYP-21), through `PageHeader`. Section `h2`: `font-heading text-base font-medium` (a plain `h2` with those utilities, or `CardTitle`; the `SettingsSection` title is the same size and weight). Group label: `text-xs font-medium text-muted-foreground` (table section rows, Board lanes).                                                                                |
| Numbers                 | Counts, dates, amounts and quantities are the regular font with `tabular-nums`; `font-mono` is for code and identifiers only (TYP-10).                                                                                                                                                                                                                                                                                   |
| Announcements           | `useAnnouncer` for events; the engine's own region where it ships one (Base UI's `Combobox.Status`, the toast viewport); a persistent status that is the component's own content may be `role="status"`.                                                                                                                                                                                                                 |
| Slots                   | `data-slot` on every part, prefixed with the exported component's kebab-case name; a container-query name is the slot name.                                                                                                                                                                                                                                                                                              |
| Exports                 | `XProps` for every component that is ours; `XVariant` / `XSize` unions and the class recipe for every CVA'd component.                                                                                                                                                                                                                                                                                                   |
| Tones                   | success · info (in flight) · warning · destructive · neutral, mapped the same way across `Badge`, `Alert`, `StatusIcon`, `Stepper` and `Attachment`'s `state`.                                                                                                                                                                                                                                                           |

**Known deviations in components we own**, each fixed when its file is next touched: `md` on
`Stat`, `StatusIcon` and `Chip` (add `default`, keep `md` as an alias); `SettingsSection`'s `titleAs`
and `TruncatedText`'s `as` (→ `render`); `ActionBar`'s `pending` (→ `loading`); `MultiStepForm`'s `Back`, `Next`, `Skip` and `Exit` parts,
which export no `…Props` type; `DataList`'s "Loading rows" status (→ "Loading rows…");
`PanelSearch`'s look differing from `SearchableSelect`'s in-popup search; and per-component
async-write status (→ one shared shape).

**Differences in upstream components** do not follow this table — each would need its own decision
row, so they are listed only so nobody copies them into a component we own: `md` on
a physical `side` on `Sheet`, three option-row recipes across
`Select`, `Combobox` and `Command`, and `ComboboxChip` rendering Base UI's own chip rather than
`Chip`.

## Tokens we add

shadcn's `neutral` base is adopted verbatim — `background`, `foreground`, `card`, `popover`,
`primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `radius` and the
seven `sidebar-*` tokens all carry upstream's values. On top of it:

| Family                                                                                                   | Why it exists                                                                                                                                                                                                                                                                                                                       | Gate                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `info` · `success` · `warning`, each `-foreground`/`-text`                                               | Upstream ships only `destructive`. A product surface needs four status families, written in upstream's own shape (COL-12)                                                                                                                                                                                                           | `contrast-check.mjs`, both themes, on every surface and tint                                                                                 |
| `destructive-text`                                                                                       | The page-readable half of upstream's own family. `destructive` is tuned to carry `-foreground` on top of it, not to be read as ink (A11Y-13)                                                                                                                                                                                        | same                                                                                                                                         |
| `chart-1 … chart-8`, `chart-single`                                                                      | shadcn's `neutral` base ships a **greyscale** chart ramp, which cannot carry a two-series chart. Kept and retuned; `chart-1…5` keep upstream's names so upstream's own chart blocks resolve unchanged (MK, 2026-09-18)                                                                                                              | 3:1 (WCAG 1.4.11) on `background`, `card` and `muted`, both themes                                                                           |
| `chart-muted`, `chart-unknown`, `chart-seq-1…7`, `chart-div-1…7`                                         | The comparison period (a dashed grey, never a hue), a value with no basis (never read as zero), and the sequential (heatmaps, cohort grids) and diverging (change maps) scales. Meanings and the calm order live in `chart-tones` (web app workspace-analytics plan §18.2)                                                          | 3:1 on `background`, `card` and `muted` for `chart-muted` and `chart-unknown`; scale steps carry their value in a tooltip and the table view |
| `tag-<hue>` × 10, each `-subtle`/`-text`                                                                 | The decorative label palette behind `Chip`/`Tag` — categorical identity, never status                                                                                                                                                                                                                                               | `contrast-check.mjs`                                                                                                                         |
| `brand`, `brand-text`                                                                                    | The phosphor-green marker accent and its page-readable ink. A marker role only — never a functional state colour, and `brand` is not a text ink                                                                                                                                                                                     | `contrast-check.mjs`                                                                                                                         |
| `media-scrim`, `media-scrim-strong`, `media-foreground`                                                  | Chrome laid over video must not flip with the page theme. Dark scrim, light ink, identically in both themes                                                                                                                                                                                                                         | the Sonnet preview pass (DOC-13)                                                                                                             |
| `glass-ink`, `glass-ink-muted`, `glass-edge`, `glass-dim`                                                | Desktop only (operator 2026-11-14): text and edge for a window on native OS glass, read through `surface-glass`, which is transparent only under `data-native-glass` and opaque `popover` otherwise, under Reduce Transparency and under Increase Contrast. Never a CSS blur in a web page; the retired frosted glass stays retired | `contrast-check.mjs` (fallback + modelled worst-case backdrop)                                                                               |
| `popover-raised`, `popover-border`                                                                       | The fill and edge of an anchored popup or floating bar (read through `surface-popup` and `border-popover-border`), so a popup over a dialog reads as raised in dark: 0.225 L there; white in light. The edge is the `border` hairline in both themes (BRD-1, Regent F32; operator 2026-11-22)                                       | `contrast-check.mjs` § 4a (dark), `verify-theme-parity`                                                                                      |
| `primary-hover/-pressed/-text`, `link`, `link-hover`, `unread`, `nav-selected*`, `check`, `mark`, `ink*` | The roles an accent theme re-points (or never does: `check`, `mark`, `ink`), so one attribute recolours the product (COL-27)                                                                                                                                                                                                        | `contrast-check.mjs` § 10 (7 × 2), `verify-theme-parity` (Black unchanged)                                                                   |
| `duration-*`, `motion-ease-*`                                                                            | The values the `motion-*` utilities consume (MOT-6, MOT-7)                                                                                                                                                                                                                                                                          | `verify-token-references`                                                                                                                    |
| `chat-card`, `chat-hairline`                                                                             | The one card surface in agent UI, for what a person acts on or opens: the foreground at 3% with a 10% hairline and the `card` corner (BRD-12), the same formula in both themes, no shadow (COL-25)                                                                                                                                  | `verify-theme-parity`, `design-lint`                                                                                                         |
| `duration-instant … loader-dots`, `motion-ease-enter`                                                    | The chat motion set: hover, quick (menus, a check appearing), state (folds), layout (arrivals), the streamed-word fade and the loader cadences; all 0ms under reduced motion (MOT-14)                                                                                                                                               | `design-lint` `chat-motion-tokens`                                                                                                           |
| `font-family-*`                                                                                          | Geist Sans / Geist Mono (TYP-10)                                                                                                                                                                                                                                                                                                    | `verify-theme-parity`                                                                                                                        |

**Status colour has two inks, and this is the rule most often got wrong.** `-foreground` is the ink
**on the solid fill**. `-text` is the ink **on the page and on the family's own `/10`–`/30` tint**.
Using the fill itself as text on its own tint measures 3.98–4.35:1, which is a live AA failure
(A11Y-13).

**There is no surface ladder.** The surfaces are `background` → `card` (= `popover` = `sidebar`) →
`muted` (well, track, skeleton). `muted`, `accent` and `secondary` share one value in this base and
all three are kept, so name the one whose **role** you mean and a consumer can retune one without
moving the others.

**A popup over a dialog reads as raised (BRD-1, amended for Regent F32, 2026-11-20).** A Dialog,
Sheet or Drawer and every anchored popup paint `bg-popover`, so in dark a Select, Combobox, menu or
people picker inside a dialog used to be the dialog's own colour behind a faint hairline. Every
anchored popup (Popover, Select, Combobox, the menus, HoverCard, Tooltip, NavigationMenu) and
floating bar (Toast, the editor, find, upload, audio, PDF and drag-preview bars) wears
`surface-popup`, which sets `--popover` to `popover-raised` on the popup itself: 0.225 L over the
modal's 0.205 in dark, white in light. Its own `bg-popover` and everything inside it that paints the
popover surface follow, wherever it renders (portaled to `body`, into a dialog, or inline in one).
Its edge is `border-popover-border`, the ordinary `border` hairline in both themes (Regent operator,
2026-11-22: a heavier 0.52 L edge in dark read as a darker, non-standard border); the lift and the
elevation shadow carry the boundary, and `contrast-check.mjs` holds the edge equal to `border`. Dividers inside a popup stay `border-border`. A new floating
surface takes `bg-popover border border-popover-border surface-popup`.

**Interaction states are one formula, not a colour (COL-24, INT-4, FOC-15, FOC-16; operator
2026-10-31).** Every hover, press, selected/current, open and highlighted fill is a TRANSLUCENT
foreground layer over whatever is underneath, so the step reads the same on page, card, popover,
sidebar and muted, in both themes:

| state                                                                  | token (light / dark)                                                                                                                                                                                                                   | how a part gets it                                                                           |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| hover                                                                  | `--state-hover` (5% / 4% foreground)                                                                                                                                                                                                   | `state-layer` (a background image over any rest fill)                                        |
| pressed                                                                | `--state-hover`, unchanged: a press adds nothing (INT-4, 2026-12-25); `--state-pressed` is the phone's                                                                                                                                 | `state-layer`, on `:active`                                                                  |
| selected · current · open                                              | `--state-selected` (8% / 7%) + weight 500 on the current row                                                                                                                                                                           | `bg-state-selected`, or `layer-selected` over a filled part; it holds through hover          |
| highlighted (menu / list cursor)                                       | `--state-hover`                                                                                                                                                                                                                        | `data-highlighted:bg-state-hover`                                                            |
| keyboard focus                                                         | `--state-focus` (info hue, 18% / 24%)                                                                                                                                                                                                  | base.css, replacing the hover layer; `layer-focus` where a filled part shows a child's focus |
| inner tile (icon tile, count chip, quick-action card), track, skeleton | `--state-tile` (6% / 7%)                                                                                                                                                                                                               | `bg-state-tile` — it composes with what it sits on, so it stays one step above it everywhere |
| text entry                                                             | `--border` at rest (its fill, content and chevron identify it; FOC-17 amended) → `--input-hover` border on hover → `--input-focus` border on focus (no shadow, ring or glow); `--readonly` fill on a transparent border when read-only | the component's own classes                                                                  |

"Open" in that row is a popup trigger: a menu, popover or select whose `aria-expanded` paints
`bg-state-selected`. A field that opens a list or a calendar (Select, `SearchableSelect`, the date
pickers, `PeoplePicker`) is a form field first: it takes an input's ground, edge and hover from
`fieldTriggerClasses` and has no hover or open fill (amended 2026-12-27); its ghost and flat forms do. An inline disclosure (a chat fold, a collapsible section header, a
section toggle, a nav-tree fold) is expanded as its resting state and has no open fill, so it marks
itself `data-disclosure` (with `disclosureTriggerClasses` on a ghost Button): `state-layer` keeps its
hover and press on it while open, and a table row holding it is not painted selected (COL-24,
amended 2026-12-01).

**Status in agent UI is one quiet language (COL-25; operator 2026-11-13, agent chat ground up).**
A done check is `StatusGlyph`'s, one drawing: a disc in its ink with the check cut out, so the surface
shows through, green (`success`) for `state="done"` (beside a name, on Sent, an accepted plan) and
`muted-foreground` for a finished step (`status="done"`; COL-25, amended 2026-12-24). A check
that says something else (selected, allowed, remembered, uploaded) is the `check` ink (`text-check`: a
near-black circle-check in light, a near-white one in dark) and never green, outside the icon of a
success `Alert`, which takes its family's ink like the other three; pending ◌, skipped ⊘ and failed ✗ are `muted-foreground`, failed
always with words; ⚠ (partial, a cost warning) is `warning-text` as a glyph only. Needs you is the
person's turn, not an error: a still ✋ in the body ink with "Needs you" in weight, never ⚠ or amber
(COL-25, amended 2026-12-15).
`success`, `warning` and `destructive` are never a fill in agent UI (the destructive Button excepted)
and never the ink of any other check. `StatusGlyph` draws the six states; `design-lint` (`no-success-check`,
`no-status-fill`) and `vegastack-design doctor` (`no-success-check`, over app code) keep it. A card
appears only for something a person acts on or opens — a waiting request, question or plan, the
task list, a file preview, and in a thread every block of a reply (a draft, a review, a file, a
diagram, a request) — and it is `ThreadBlock` (which replaces `ChatCard`): `bg-chat-card`,
`border-chat-hairline`, `rounded-card`, `p-4` (`p-3` under 640px), no shadow; the app's icon, the
title, an outlined kind badge and "Made by" the agent in the header, the actions in a row at the
right, and once answered one muted settled line with a check or a cross. Work, memory saves,
answered asks and errors are flat lines in the column.

**Files and records in a chat: shown where they were made, one viewer (chat artifacts A4, A7–A9,
16-12-2026; API-58 to API-60).** A step's pictures are one `MediaGroup`, laid out by count and
each whole at its own shape: one alone, two to four in rows of one height, five or more as a
carousel with a counter, never autoplaying. Every other file is a `FilePreview` showing what is in it (a spreadsheet's first
rows with its sheet tabs, a document's first page, a video's poster, an audio player). The whole
chat sits in one `AttachmentPreview`, so every picture, card and player pages through one viewer
in reading order, and a file the reader loses access to leaves it. Office files are read inside
hard caps (20 MB, a zip-bomb check before unpacking, the first rows only); a damaged one is the
header alone. A record a step made or changed is a card led by "Created" or "Updated",
in the mention states' words: "Restricted task" with a lock and nothing identifying, "Deleted
task", or the title muted with "In Trash".

**What an agent made shows in place, and opens in one viewer (chat artifacts, operator 16-12-2026,
A5, A6, A8; OVL-34, API-62, API-63).** Stills an agent looked at in a recording are a `FrameStrip`
(16:9 `Thumbnail`s with their `m:ss` moments, each playing from there) and a deck is a
`DeckPreview` (the cover, the other slides as thumbnails, Present the main button, last), both on the `ChatCard`
surface. The design system never parses a file the host should read: a deck's slides come from the
host, as words or rendered pages. Every file in a chat opens one `FileViewer` that pages through
them all in reading order, with "In this chat" in its rail, Present for a deck, and on a phone a
bottom drawer with detents.

**Agents and work: the server decides, the card draws (operator 19-11-2026, AI teammates; thread
cards 12-12-2026, catch-up DS-7).** An agent asking a person's OK in a thread is one
`RequestCard`, on the web and in the phone's push sheet. It draws only the answers the
server offered, with its words, the no first and the yes last at the right edge, so a press can never be refused, and settles into
one line with no Undo, Revoke or expiry. Outside a thread — the Inbox's opened item,
a Home card — the same answers show through `RespondMenu` and `AnswerPair`, and no other card, row
or bundle in agent UI draws a filled primary, which belongs to the page; the thread's request card
and a draft's Send are the filled exceptions, and an opened Inbox item's Respond is the page's
one primary. `AskCard` remains for surfaces not yet moved to threads. A send or delete shows
its words before its buttons. What only a person decides, a payment or a permission, is a `RequestCard`: the
change as its title, the old value and the new, and plain answers side by side, with no menu, Always or
Block. A draft to send is a `DraftBlock` (API-57), the same card: the finished message, whole, under a
title that names the act (one email's title is its subject), edited where it stands; Send is the
approval, beside Don't send, or in one email after More (with Don't send in it) and Save as draft; who may edit is the host's `editable`, never the block's. A message
the person sends from their own app (SMS, WhatsApp, Teams) is its `message` variant: a bubble with
its count, Edit, Copy and Open. While it sends, Send becomes the bolt; then the card folds into its
line with a trailing link (MOT-21), but for a sent email, which stays to be read; a send that failed says why in red over
its buttons and offers Copy beside Try again; one that may have gone keeps its line and adds a neutral Alert. What an agent may do with a source's tools is one
`ToolPermissionList`: Always allow, Needs approval or Blocked for All tools, per class and per tool,
followed answers muted with their source ("From workspace"), "Use the default" at the end of the
answer menu while a row holds its own rule, locks read-only with who set them. An agent in a directory is an
`AgentCard`, drawn as the app's other directory cards so agents, spaces and groups read as
one family: one link, tags on the name line, the people, and one secondary action. What waits on
one person is an Inbox row, laid out for the 26rem Inbox panel first, with an `AskCard` inline
where the person answers in place. A digest is `DigestGroup`s of the caller's own rows, each with only the
actions its person may take, and one group action. A run's page reads its steps as the chat's work
log does (`RunTimeline`), with one live bolt for the run, never one per row.

**The Inbox is calm rows and one Respond (catch-up DS-5).** A For you or Done row is an `InboxRow`:
a 28px tile, a 12px line that prints the server's `kindLine` ("Approve · Priya") as served — never a
label of its own — then the due text, the connected app's logo and the unread dot, the 14px title
and one muted `why` line, with no button at rest (a snoozed row's Unsnooze is the one). The Updates
tab is one `InboxUpdateGroup` per record, opened into `InboxUpdateLine`s, Undo on any line that can
be undone. An opened item's answers are `RespondMenu`, the filled Respond — the one exception to
"no filled primary in agent UI" — whose list gives every answer a line saying what it does, and an
answer that needs more continues in place (`RespondStep`) until the button that names the result;
one or two answers are an `AnswerPair`. Snooze is one `SnoozeMenu` for the Inbox and Home, Undo is
`UndoToast` for `UNDO_MS` (ten seconds, OVL-28), a list that fails to load is `ListError` with
Retry, and a shortcut shows where its action is, in the tooltip (`TooltipContent shortcut`).

**Work over time keeps the same quiet language (AI teammates P4.2).** How work is going is a
`HealthIndicator`: a glyph and its words (On track in the `check` ink, At risk and Off track in the warning
and destructive inks as glyphs, No update grey), never a fill. A `Timeline` colours its bars by the
work's status only — active the solid ink, planned an outline, paused and completed stepped back,
canceled faded — and carries health as that glyph in its leading slot; it scrolls sideways inside
its own box and becomes a list grouped by month under 40rem. Milestones are diamonds everywhere
(`MilestoneList`, the timeline's markers): filled `ink` when done, hollow while open, hollow in
the warning ink once late.

**An accent is one person's colour, and it means "yours", never "good" (COL-27; operator
25-11-2026).** Seven accents — Black (the default), Blue, Violet, Pink, Orange, Green, Teal — are one
attribute, `data-accent`, on `<html>` or on any element, over concrete values from one file
(`tokens/accents.tokens.json`). Black changes nothing: every role's Black value is what its
components painted before, and `verify-theme-parity` holds it. Each use names its role:

| role                                             | utility                                        | takes the accent on                                                                        |
| ------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `primary`, `-foreground`, `-hover`, `-pressed`   | `bg-primary hover:bg-primary-hover`            | primary and send buttons, chosen controls, progress, drop targets                          |
| `primary-text`                                   | `text-primary-text`                            | accent ink on page or tint; an unread dot that is black today                              |
| `link`, `link-hover`                             | `text-link underline`                          | a link inside text, always underlined; titles, breadcrumbs, cells and mentions are neutral |
| `unread`                                         | `bg-unread`                                    | unread dots and bars (Black: blue); the Help dot stays `info`                              |
| `nav-selected`, `-foreground`, `-icon`           | `bg-nav-selected text-nav-selected-foreground` | the selected row of navigation; tabs, chips, menus, table rows stay `state-selected`       |
| `check`, `mark`, `ink`, `ink-foreground` (never) | `text-check`, `bg-mark`, `bg-ink`              | nothing: done checks, highlights, neutral solids                                           |
| `paper-mark` (never)                             | `bg-paper-mark mix-blend-multiply`             | nothing: the marked line on a picture of a paper, one yellow in both themes                |
| `comment-mark` (never)                           | `bg-comment-mark/21`, open `/53`               | nothing: the amber under a comment's words, one value in both themes                       |

Status, charts, tags, mentions, focus and destructive never take it; print is neutral. A hover or
press is a real shade, never an opacity, so a coloured label keeps AA (`design-lint` `accent-role`).
`contrast-check.mjs` measures all seven in both modes. `setAccent`, `useAccent`, `AccentScript`,
`AccentScope` and `AccentPicker` are the `accent-scope` component; in the product it is called
"Colour", never "accent", and the option that follows the workspace is "Workspace theme"; Foundations › Accent has the values.

A rest fill never carries state, and no part swaps an inner tile's fill on its row's hover. A row's
fill sits 8px inside its container (LAY-20: `ItemGroup variant="flush"`, the Inbox list); menus keep
their 4px, and table rows stay full-bleed. `surfaceInteractive`, `fillInteractive`,
`fieldControl`, `fieldControlGroup` and `selectedChipVariants` stay deleted: the utility lives in the
token CSS, so a consumer gets it with the preset.

**Overriding a token** is one runtime variable in a consumer's global CSS — `:root { --primary: … }`
— and every component repaints in both themes (with `--primary`, override `--primary-hover`,
`--primary-pressed` and `--primary-text` too: they are their own values). Never override a `--color-*` variable: that is the
build-inlined Tailwind bridge, not the runtime contract.

## Corners — the shape says what it is (BRD-12)

Operator, 2026-11-16 (corner system, Regent web app `.vegastack/plans/radius-system/`): "see that
consistently tokens are being declared globally in web and mobile and desktop and they're being
followed thorhgout in all apps and components consistently". Amended 2026-11-18 (corner shapes round
1: where a control sits decided its shape) and 2026-11-19 (round 2, `.vegastack/plans/corner-shapes/`:
"we have to get it right now, one last time … consistently throughout"): **the shape says what the
thing is**, never where it sits or how tall it is. The same thirteen role names exist on web
(`rounded-<role>`, from `--corner-<role>`), in the Flutter app (`AppRadii.<role>`) and in the Mac
app's native windows. Amended 2026-12-26 (Regent operator: "Even badges suddenly became rectangles
everywhere … update it back meticulously"; the 6px chip of 2026-12-15 is withdrawn): **a label is a
pill wherever it sits** (`chip`): a badge, a tag, a status, a value, record or file chip, and the ×
inside one. **The field that holds a value is a 10px rounded rectangle** (`control`): a Type select,
an input, a picker. A token inside running text keeps 6px (`inline`).

| Shape                  | For                                   | Examples                                                                                                                                                     |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| pill (`chip`)          | labels: tags, states and values       | badges, tags, a Type ("Company"), "Primary", status, record and file chips, combobox chips, a chip's remove ×                                                |
| pill (`capsule`)       | counts and standalone tokens          | counts (`default` Badge, rail and citation counts), reactions, filter chips and the filter row's + Filter and Clear, quick-filter toggles, switches, avatars |
| pill (`capsule-scope`) | the app frame and anything floating   | the top bar (`GlobalBar`: search, Ask, Help, History), floating action bars and toolbars and their circle buttons, controls over media                       |
| `control` 10px         | actions and inputs in page content    | buttons (toolbars, page bar, Settings rows, dialog footers), inputs, selects, in-page search, segmented tracks, cell editors, a row's ⋯                      |
| `segment` 8px          | a control in a control; 24px controls | tab inside its track, Menubar item, button inside an InputGroup; Button `xs`, `icon-xs`, inline cell editors                                                 |
| `item` 10px, inset     | rows in a list without dividers       | menus, select and combobox options, sidebar, nav tree, settings nav                                                                                          |
| square, full width     | rows between lines                    | Table, DataList, DataGrid (`row-fill`), a settings card's rows: the fill is a band, edge to edge and line to line, and no line ever hides (2026-12-25)       |
| concentric             | anything inside anything              | inner = outer − (border + padding); errs one step round, never sharper                                                                                       |

| Role      | Value | Role     | Value | Role      | Value |
| --------- | ----- | -------- | ----- | --------- | ----- |
| `control` | 10px  | `inline` | 6px   | `card`    | 16px  |
| `segment` | 8px   | `mark`   | 4px   | `bubble`  | 20px  |
| `icon`    | 10px  | `item`   | 10px  | `overlay` | 24px  |
| `capsule` | pill  | `block`  | 12px  | `tile`    | 25%   |
| `chip`    | pill  |          |       |           |       |

Operator on 10px (2026-11-19): "rectangles are okay, but i think 8px is very sharp … 10px, same as
rows". Three rules: **one shape per row** (a button added to a row takes the row's shape — the

- Filter beside pill chips is a pill); **shape comes from the component and its context** (the
  `shape` prop on Button, Input, InputGroup and ToggleGroup; `capsule-scope`, which re-points
  `control`, `segment` and `icon` to the capsule for a subtree), never an ad-hoc `rounded-*` in app
  code; **height alone never picks the shape**, except the 24px compact tier, which takes `segment`
  (10px on 24px reads as a pill). The filter row is one chip tier: every facet, chip, + Filter and
  Clear is a 28px pill with 12px medium text (`FILTER_ROW_ACTION`), at every width. The list toolbar row
  above it is one 32px line — search field, icon tools, state button and the filled primary, a default
  `Button` (the `primary` and `state` slots hold their child to the row's height); a compact toolbar is
  one 28px line. The top bar's search is a capsule
  whose search and Ask fills sit 3px in on every side (1px border + `p-0.5`). A floating panel that
  wraps or holds a form stays `rounded-card`. Calendar days, colour swatches and a chip's remove button
  are circles; indicators (progress, meters, grips, connectors, scrollbar thumbs) have pill ends;
  people are circles and agents are their faces. `none`, `full` (a dot or a true circle that is not
  a button) and `[inherit]` stay structural.

The Flutter app is a touch platform (`corner-platforms.json`) and follows the same thesis with touch
numbers: `control`, `icon` and `field` are 12pt (a field and its button share one shape), `segment` is
8pt, and only the frame, the tab bar and floating controls are capsules. Continuous
corners (squircles) are drawn natively on mobile; on the web they wait for stable Safari to ship CSS
`corner-shape`. `--radius` and its derived ramp remain only so upstream's math still holds.

**Enforced by:** design-lint `no-radius-ramp` (a ramp step, bare `rounded`, an arbitrary length or a
radius variable in registry source) and `floating-capsule` (a `fixed`, `sticky` or shadowed
`absolute` part can't wear `rounded-control` or `rounded-icon`); the Sonnet preview pass
(concentric menu, select, dialog, command palette, and the top bar's search: 3px even inset); the
`row-fill` utility in `packages/design-tokens/src/utilities.css` (the square table band).

## Scrolling — one scrollbar, one scroller per axis (BRD-SCR)

Operator, 2026-11-19: "create and use custom scroll … where vertical scroll or double scroll
sometimes is coming"; picked "Global thin + shell ScrollArea".

1. **One scrollbar everywhere.** `base.css` sets `:where(*) { scrollbar-width: thin; scrollbar-color:
var(--scrollbar-thumb) transparent }`, stronger (`--scrollbar-thumb-hover`) while the pointer is
   over the scroller. No per-component scrollbar classes; `scrollbar-none` only for strips that show
   fades or arrows instead, `scrollbar-gutter-stable` when content must not shift.
2. **`ScrollArea` (overlay bar) for the shell's regions** — the secondary sidebar: `ShellColumn`
   renders a ScrollArea whose viewport is the `<nav data-slot="shell-column">`
   (`viewportRender`, `viewportProps`, `viewportClassName`).
3. **One scroller per axis per region.** The shell's content area is a page's only vertical
   scroller; a view that scrolls inside it (RecordLayout, `Board height="fill"`) takes exactly the
   remaining height. A fill board measures the real scroll area minus what the page lays out after
   it; `fillOffset` defaults to `0px` (extra room only).
4. **A scroller is positioned** (`relative`), or an absolute descendant (a screen-reader-only label)
   escapes to the next scroller up and gives it a second scrollbar — the task page's double scroll.
   `shell-content` and RecordLayout's main are positioned.
5. **Sideways scrollers always show something**: an edge fade (`scroll-fade-x`) or arrows, never a
   hidden bar with nothing in its place.

**Enforced by:** `base.css` (rule 1); design-lint `scroller-positioned` (rule 4, registry source);
`ScrollArea`, `ShellColumn`, `RecordLayout` and `Board` (rules 2–3).

## Size, shadow, z-index, alpha, type, motion — upstream's vocabulary

There is almost no doctrine in this section, and that is the point. These are plain Tailwind
utilities: `h-8`, `size-4`, `shadow-md`, `z-50`, `bg-foreground/10`, `opacity-50`,
`font-semibold`, `text-4xl`. Corners are the exception above, and **motion is the other**: since
MOT-16 (2026-12-15) every duration and easing in a component reads a motion token
(`duration-instant|quick|quick-exit|state|state-exit|layout`, `ease-standard|enter|exit|emphasized|spring`),
never `duration-<number>`, `ease-[…]`, a literal `cubic-bezier` or `transition-all`; transform and
opacity only; exits faster than entries. Menus, selects, comboboxes and popovers enter on
`instant` (100ms, the dropdown standard TBH-7, so a menu is there as the finger lifts; their
`quick-exit` leave is the one exit not faster than its entry); tooltips and dialogs enter on `quick`
(scale .98→1, 4px from the trigger) and leave on `quick-exit`; sheets enter on `layout`/`enter`
and leave on `state-exit`; toasts enter on `layout` and leave on `quick-exit`; a switch knob moves
on `instant`; a check glyph arrives scale .9→1 on `quick`; tabs share one sliding `TabsIndicator`
on Base UI's `--active-tab-*` (`motion-indicator`); lists insert and remove with
`motion-list-insert`/`motion-list-remove`; a changed number rises with `motion-number`; a sent
message lifts with `motion-send`; a start page's prompt may cycle the person's own example asks (`typePlaceholder={{ examples }}`, `TypingPlaceholder`; reduced motion shows the first, still) (MOT-18, `ComposerInput typePlaceholder`);
the words of a live agent state (the live line's "Thinking" and step verbs, a
thread row's step, a running subagent, a composer or Quick ask sending, the Assistant's "Reading…") carry
`shimmer-live`, one soft sweep of `shimmer-highlight` through muted ink every 2.1s that stops the moment the state
ends, AA at every point, one per row, never on headings or body text; every skeleton carries `skeleton-breathe`,
one slow fade down and up, all in step and `opacity` only, so a loading page never repaints, both
still under reduced motion (MOT-19, operator 16-12-2026); a page change plays nothing: the
new page or its skeleton is there at once, the frame and open overlays still. Never animated: page and history load,
focus, selection, sort and filter results, scrolling, typing, streaming code and tables, layout
properties, polled refreshes, celebrations. Type SIZES are Tailwind's stock scale —
`text-sm` is 14px and `text-base` is 16px, everywhere, including the docs shell. One named step
sits on top of it (TYP-21): `text-page-title`, 26/32/600 at the heading tier's −0.04em, the size and weight of a
page's title (`PageHeader` and `RecordHeader` wear it) and of nothing else (Regent UI ground rules T1, 2026-11-18;
the role carries its weight since polish Phase A, so no title needs `font-semibold` beside it).
TYP-22 (2026-12-15) adds the voices: `text-reading-title` (Geist Serif 32/40) for a Library page's
title in its reading view and a generated report; `prose-reading` (16/1.65 in the 720px measure)
for long-form reading; and `font-pixel` (Geist Pixel) for agents working and thinking, dot-matrix
marks and streaming stand-ins. **R3 amends it (Regent operator, 2026-12-15, polish Amendment 5:
"AI briefs, summaries and AI lines use Geist Sans at body size, normal tone. Serif is only for
Library documents (titles and reading view) — not for AI text, greetings or empty states"):** the
brief is `text-sm` body ink, Home's opening `text-base`, a tier-1 empty headline 18/600 sans, and
`text-hero`, `text-opening` and `text-quote` are retired. Serif and Pixel are never controls,
navigation, tables, tabs, badges or settings. Layout measures are named too (LAY-27): `max-w-reading` 45rem,
`max-w-document` 42.5rem (a Library page's text), `w-panel` 20rem, `h-page-bar` 3rem.

**Type metrics are the one exception, and they are global** (TYP-15/16/17/18, MK 2026-09-22).
Geist's own spec splits a COPY tier from a HEADING tier, and so does this system:

- **The copy tier — `text-xs` / `text-sm` / `text-base` — keeps its stock size and leading**,
  with zero letter-spacing, exactly as Geist's `copy-*` scale specifies. The `@theme` bridge
  declares only that zero, so copy-size text nested in heading type (a count, a badge, a meta line
  under a title) does not inherit the heading's negative tracking (MK 2026-10-21). A slash form
  (`text-xs/6`) sets no tracking: inside heading type use `text-xs leading-6`.
- **The heading tier — `text-lg` and above — carries optical metrics**, declared once in the
  `@theme inline` bridge as per-size `--text-*--line-height` and `--text-*--letter-spacing`.
  Tracking runs -0.012em at 18px to -0.06em at 72px, and leading is a designed ramp rather than
  Tailwind's stock ratios (which are non-monotonic — stock `text-lg` is looser than `text-base` —
  and collapse toward 1.0 at display sizes, clipping Geist's descenders under negative tracking).
  Sizes do not move, so a pasted shadcn snippet still renders at upstream's size.
- **A component never writes its own `tracking-*`.** `design-lint`'s `raw-tracking` rejects it,
  because Tailwind compiles the ramp as `letter-spacing: var(--tw-tracking, …)` and a local class
  silently wins. `tracking-widest` is the one allowance — the keyboard-shortcut hint idiom, a role
  the ramp does not cover.
- **No arbitrary font size.** `arbitrary-text-size` rejects `text-[13px]` and friends: an arbitrary
  value bypasses the `--text-*` namespace and receives neither half of the ramp. Upstream's
  ladder — which genuinely does scale type with control size — is kept, with its half-steps
  resolved onto the ramp rather than flattened.
- **Rendering and default size are global too.** `body` carries
  `-webkit-font-smoothing: antialiased` (Geist is drawn for it) and a declared 14px default, set on
  `body` and never on `html` — `rem` resolves against the root, so an `html` size would rescale
  every token and override the reader's own browser preference (WCAG 1.4.4). The docs shell keeps
  its 16px reading size and is the deliberate exception.

Deleted with their rules, and with the lint rules that enforced them: `--surface-1/2/3`,
`--surface-raised`, the alpha ladder and its "alpha twin" doctrine, the opacity ladder, `--size-*`,
`--icon-*`, `--panel-width-*`, `--layout-*`, `--z-*`, `--shadow-overlay`, `--radius-xs`,
`--radius-sharp`, `--overlay`, `--muted-foreground-faint`, the whole role /
display / product / doc type scale, and the `<family>-subtle`/`-hover`/`-active` steps. Seventeen
design-lint rules went with them — the radius cap, the shadow ban, the weight ladder, the
`transition-colors` ban, `hover-without-pressed`, the uppercase-mono rule, the off-scale-text rule,
the alpha/opacity role rules and the z-band rules among them. The complete rule-by-rule state is
`skills/internal/ds-review/references/lint-rules.md`, and the token vocabulary is
`skills/internal/component/references/tokens.md`; both are gated against the script by
`tooling/skill-lint.mjs`.

**The marketing layer is gone, not deprecated.** Ten components, the `MarketingSurface` theme scope
and its `.vs-marketing` selectors, the marketing tokens and every marketing lint rule were deleted on
2026-09-18. `terminal` and `code-block` were explicitly kept and moved to Feedback and Content
(`announcement-banner` too, until the shell clean-up deleted it unused on 2026-11-16). The portal half of the theme scope stays — OVL-13 depends on it.

## Iconography

One library: **lucide** (functional line icons), the lucide-animated mirrors for motion, and `thesvg`
for brand glyphs — through `Icon` / `BrandIcon`. A brand named in a list or picker (a model
provider, a coding tool, a connected app) is a `BrandLogo`, the way integrations pages show one
(ICO-11): the provider's official mark, unaltered, in its own colours and with its light or dark file,
where its kit lets an app show it, loaded only where it is drawn; else the provider's own site icon
through the host's favicon route; else its first letter. In `Logo` and `ConnectionIcon`, Google
Workspace, Gmail, Google Drive, Calendar and Contacts, Microsoft 365, Outlook and OneDrive never take
the letter: while the logo loads or if it fails nothing is drawn, plate included, at the same size. Each mark's source and licence clause open its
own file (`registry/brand-marks/`); Google's and Microsoft's are drawn, on web and phone, from a
transparent PNG rendered from it. A sign-in button uses the provider's own button assets, never a tile. Icon sizes are ordinary utilities (`size-3`,
`size-3.5`, `size-4`) sitting on the control tier that carries them; never pass `size`/`width`/
`height` to a lucide component. Stroke 1.5–2px, always `currentColor`, so an icon inherits text
colour and every state. Never inline an ad-hoc `<svg>` as an icon, and never mix icon libraries.

**One "more", one tool cluster** (ICO-9). An overflow menu's trigger is the horizontal ⋯
(`MoreHorizontal`), never a vertical ellipsis. A run of icon-only tools — Watch, Star, Comments,
More — is one cluster of ghost `icon-sm` (28px) buttons two pixels apart, each named by its tooltip,
a count beside its icon rather than a badge floating over it.

**Meetings and recording** (22-11-2026). A meeting's icon follows its speakers — a single person
for one, a group for two or more or while unknown — and is the loading `Spinner` while it records or
is processed: `MeetingIcon`, everywhere, mixed lists included. The microphone is only voice input;
recording is the record dot (`CircleDot`, destructive ink on Start). The controls say "Start
recording", "Pause recording", "Resume recording" and "Stop recording" (`RECORDING_ACTIONS`), in
Title Case only in macOS menus.

With text that can wrap, align the icon to the **first line**, not the block midpoint: an
`items-start` row with a line-height-sized icon wrapper.

**The factory owns the controller; icons are data** (ICO-6). Every mirrored lucide-animated icon is a
`createAnimatedIcon({ … })` call describing only its geometry, its Motion variants and — where
upstream choreography is not a plain play/rest pair — its start/stop steps. The controller lives once
in `@vegastack/design/create-animated-icon`: the animation controls, the reduced-motion gate, the
imperative `startAnimation`/`stopAnimation` handle, and the multi-input trigger rules (hover plays on
a fine pointer, a tap plays on touch, focus plays and blur rests, and every one of them stands down
once a consumer attaches a ref — including the tap driver, so a ref-controlled icon that omits its own
`pointerdown` handler is dead on touch). The host is an **`inline-flex` `<span>`**. Reduced motion is
a **live subscription**, not a one-shot read, so turning the preference on settles every icon already
on screen.

**Identity marks** (L33, operator 15-12-2026: "Map to icons"). Spaces, projects and groups are
identified by an icon from the identity catalogue on a tonal tile in their hue — `IdentityMark`,
drawn on `PersonAvatar`'s `IdentityTile`, at the avatar steps. Agents are their faces, connections
their brand logos. Emoji are never identity: a stored emoji draws as its nearest icon
(`emojiToIcon`), and `markFromLegacyEmoji` is the same map for moving stored data.

**Stable navigation** (L34). A navigation list never reorders while it is in use: `NavTree` holds a
section's order while the pointer or focus is inside and it is on screen, adds new rows at the end,
and applies the new order when they leave; pinned rows lead and never move; fold state can live in
the app's store and a parent holding the current row opens; the current row scrolls into view at
the nearest edge, never smoothly (Foundations › Shell layout).

## Components and blocks

**A component is reusable, prop-configured, imported in several places and tracked for updates**
(`registry:ui`). **A block is a screen or section someone copies once and then owns** (`registry:block`)
— sample data inline, no primitive invented inside it, never updated after install. When a thing is
both, it ships as both: `board` is a component and `board-01` is a block, exactly as `shell` pairs
with `shell-01`. Two narrower types exist: `registry:hook` for a pure hook, and
`registry:lib` for a module with no React in it at all.

**Where a new thing goes — the decision tree.** Ask in order and stop at the first yes:

1. **An existing component already owns the job** → a `variant` or a prop on it.
2. **It is a new named region of an existing compound** → a part (a new flat export).
3. **It is reused, configured through props and tracked for updates** → a component.
4. **It is a page composition copied once that composes at least two components in a way no single
   docs example shows** → a block. A block uses `PageHeader`, `ListToolbar`, `DataList`, `Empty` and
   `ActionBar` wherever the page has that region, never an `href="#"`, container queries rather than
   viewport breakpoints for its own layout, `dvh` for viewport heights, and sentence case.
5. **Otherwise** → a docs example on the owning component's page.

Rules that survive the reset, because they are ours and not upstream's:

- **A keeper that wraps an upstream component imports it**, never a copy of it. `date-picker` mounts
  upstream's `calendar`; `number-field` and `chip-input` are upstream's `input-group`;
  `settings-row` is upstream's `Card`; `tool-call-chip` is upstream's `Badge`. A re-derived box is drift with a
  different spelling.
- **A form control never owns its width.** Every one is `w-full`; the parent decides. A fixed `w-56`
  reads fine on the page it was tuned for and overflows at 320px.
- **One engine, one file.** A sanctioned outside engine is imported by exactly one registry item, so
  swapping it touches one file; everything a user sees or reaches — tokens, chrome, focus order,
  keyboard model, announcements — stays ours. The list is closed and each entry is a named MK
  decision (`docs/decisions.md` § Sanctioned dependency exceptions). An engine that starts rendering, owning
  focus, or spreading past its one file has outgrown its sanction, and the decision is reopened rather
  than stretched.
- **A shared internal is not a catalogue entry.** `data-table-parts` and `panel-search` are installed
  as dependencies of the components that need them and documented where those components are
  documented (`coverage.navigation: "exempt"` + `docs: "shared-guide-only"`), the way `drag-item` is. The contract gate asserts the whole shape, so the exemption cannot be
  half-declared.

## Names

**A person or agent is always named through PersonName or AgentName; plain text uses plainName.**
One part names each kind (`PersonName` and `AgentName`, both in `person-hover-card` with the cards
they open, above the faces in `person-avatar`), so every
name looks the same, opens its card on hover, keyboard focus or a tap, and reads the same states:
"Inactive" for someone who left, "Removed" for a removed agent, "Archived" for an archived one, "Someone" for no one. "Agent, for
person" is two names, each with its own card. Inside a link, a button or a picker option the row is
the action, so `NoNameCards` keeps its names plain text. Where a name can't be drawn — a notice, an
email, a toast, an accessible label — `plainName` and `plainAgentName` (`lib/person-name`) write it
and tell two people with the same name apart by group, then email. A screen that prints
`person.name` on its own skips the card and the states.

## Voice & content

Copy is part of the design — precise, no filler. The built-in strings follow the same rules:
upstream's Title Case defaults ("Toggle Sidebar") and three-dot ellipses are rewritten, and each one
can be overridden — an `<action>Label` prop where we add the string, upstream's own prop where it
already has one (VOI-1).

- **Case:** sentence case for everything (buttons, headings, labels, body, toasts). Enforced
  by `design-lint`'s `uppercase-transform` since 2026-09-22 — the rule bans the CSS
  transform, not uppercase text. A transform rewrites whatever it is handed, which is how
  the docs home page came to render the token name `--text-lg` as `--TEXT-LG`. If a string
  is uppercase, write it uppercase in the string.
- **Actions** name a verb + noun (`Deploy project`, `Delete member`) — never `Confirm`, `OK`, or a
  bare verb.
- **Errors** state what happened plus what to do: `Bundle exceeds the 50 MB limit. Remove unused
assets or raise the limit in Settings.` — never just "Something went wrong."
- **Toasts** name the specific thing, drop the trailing period, never say "successfully":
  `main@a1f7c2 deployed`, not `Successfully deployed.`
- **Empty states** point to the first action: `No deployments yet. Deploy your first project →`.
- **In-progress** uses the present participle + ellipsis: `Deploying…`, `Reasoning…`.
- Use numerals (`3 projects`), tabular figures, curly quotes, and the ellipsis character; skip
  "please" and superlatives.

## Accessibility

WCAG 2.2 AA, preserving every 2.1 assertion that was already true. The rules are the A11Y rows above;
what follows is where each one is **proved**, because an accessibility claim with no lane behind it
is a wish.

- **Contrast** — `tooling/contrast-check.mjs` computes every gated pair from OKLCH and fails closed,
  in both themes, including alpha composites.
- **Automated checks** — accessibility is checked by one sweep over every preview, not per component
  (`tooling/a11y-sweep.mjs`, serious and critical fail): axe in Chromium on the compiled site, each
  preview frame in light and dark, at rest and with its dialogs, menus, listboxes and tooltips opened
  (DOC-13). CI runs it in the docs job; the Sonnet capture pass runs `pnpm a11y:sweep --base <url>`.
- **Look and layout** — the Sonnet preview pass captures every affected preview in light and dark, at
  320px and wide, with its states (DOC-13): reflow, containment, the 24px pointer target and the
  focus tint are judged there, not in per-component render tests.
- **Keyboard** — every interactive affordance reachable and operable by keyboard alone. Base UI gives
  this for its own interaction model; anything hand-rolled (a roving-tabindex group, a hit-area
  expansion, a grid navigation layer) declares that keyboard contract as an invariant and carries its
  test (DOC-13).
- **States** — default, hover, focus, loading, empty, error, success, disabled, wherever applicable.

Two open accessibility gaps are recorded rather than hidden, each pinned by a test that fails the day
it closes: a wide table scrolls in upstream's plain container and is **not** a tab stop (A11Y-6's
second clause, see above), and `@shadcn/react`'s message-scroller viewport is an unconditional tab
stop even when the transcript does not scroll.

## Docs canon

A component's documentation page is part of the component, and it serves humans and agents from the
same source. `tooling/content-lint.mjs` enforces the shape, with a `--self-test` that observes each
rule failing; `tooling/upstream/verify-variant-coverage.mjs` enforces the **content** of row 5 for a
component that is upstream-backed; `tooling/verify-docs-export.mjs` owns the Explorer policy and the
markdown export.

| #   | Section                          | Required content                                                                                                                                                                         | Source of truth                                                                               |
| --- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 0   | **Frontmatter**                  | `title`, `description`, `preview`, `registry` (required, never inferred from the slug), `status`, `since`, `a11y`                                                                        | shape validated by `apps/docs/source.config.ts`; `status`/`since` GENERATED from the contract |
| 1   | **Install**                      | one `<InstallSteps>` block — the `shadcn add` command, the item's `registryDependencies` and the engines it pulls in. Never a hand-typed `shadcn add` fence                              | generated from `registry.json`                                                                |
| 2   | **Usage**                        | the minimal import plus one canonical snippet, ≤12 lines                                                                                                                                 | hand-written                                                                                  |
| 3   | **Scope** _(composites)_         | at most three bullets: owns / does not own / compose with                                                                                                                                | hand-written                                                                                  |
| 4   | **Anatomy** _(compounds)_        | every exported part with the `data-slot` names it renders                                                                                                                                | generated from the contract                                                                   |
| 5   | **Examples**                     | **for an upstream-backed component, one `###` per section on upstream's own docs page, in upstream's order**, each with its own live `<ComponentPreview>`; for one of ours, our own list | `vendor/shadcn/<cli>/docs/<name>.json` + `components/preview/<name>.tsx`                      |
| 6   | **Playground** _(where curated)_ | the curated `PropsPlayground`, or the Story explorer where none exists, or neither — never both                                                                                          | `components/*-playground.tsx`                                                                 |
| 7   | **API Reference**                | one flat, expanded table per exported part — name · literal union · default · description. Own props only; a part with no own props gets one sentence, never placeholder rows            | `fumadocs-typescript` + the contract                                                          |
| 8   | **Accessibility**                | the pattern name, the keyboard table, announcements, and `<StatesTested>`                                                                                                                | keyboard table hand-written; states generated                                                 |
| 9   | **Do / Don't**                   | at least two pairs. Closes a page for a component that is **ours**                                                                                                                       | `DoDont`                                                                                      |
| 10  | **Deviations** _(reset pages)_   | one bullet per decision ID the component's patch implements, in the patch header's order. Closes the page, and nothing follows it                                                        | `packages/ui/upstream/patches/<name>.patch`                                                   |

Row 10 is what makes the third success sentence of the reset — "every difference traces to a decision
ID" — checkable by a reader rather than only by a gate.

**A block page is not under this canon.** A block has no prop surface to document, so it lives in
`apps/docs/content/docs/blocks/`, carries `registry`/`preview` frontmatter and a free section list.
The 68 ported chart blocks share seven family gallery pages rather than a page each — the same
shared-surface exemption the animated icons carry, reconciled member by member by
`verify-component-contracts.mjs`.

**Humans and agents read the same page.** Every MDX component renders to markdown for the per-page
`.md` route and `llms-full.txt`; a browser-only surface is replaced by an explicit one-line note
rather than dropped silently. `verify-docs-export.mjs` fails the build on any JSX tag surviving
outside a code fence, any unresolved placeholder, and any empty API table.

**The docs shell obeys this system end to end.** Fumadocs' chrome and the typography plugin are
compiled against Tailwind's stock theme, so their values are remapped once in
`apps/docs/app/global.css`, and `design-lint --docs-shell --emitted-css` reads the **built**
stylesheet to prove it — source linting cannot see a value this repo never wrote.
`tooling/verify-docs-shell.mjs` asserts the rest in a real browser against the built public export,
inside `pnpm verify:distribution`, and its `--self-test` injects, per assertion, the defect that
assertion exists to catch.

## Toolchain — two pinned decisions

Both taken by MK on 2026-09-09, and both are decisions to **hold a version** — the kind that rots
quietly unless the reason is written beside it.

### TypeScript stays at 6.0.3 (DOC-9)

`typescript@7.0.2` is the latest release; this repo pins `6.0.3` through the pnpm catalog.
**Nothing downstream forces the upgrade** — `next@16` declares no `typescript` peer and `react@19`
declares no peers at all, so a consumer's own version is unconstrained by anything we publish.
**The lint toolchain forbids it** — `typescript-eslint@8.70.0`, the latest release, declares
`typescript: ">=4.8.4 <6.1.0"` wherever it declares the peer; no shipped typescript-eslint supports
TypeScript 7, so upgrading would run every type-aware rule on a compiler its authors have not
validated. **fumadocs at 7.0.2 is not drift**: `@fumadocs/story` and `fumadocs-typescript` take their
own copy as a direct dependency for type-table generation, and nothing here type-checks against it.
Revisit when typescript-eslint ships TypeScript 7 support — one
`npm view typescript-eslint peerDependencies` away.

### `tw-animate-css` stays in the public preset

`packages/design/preset.css` opens with `@import "tw-animate-css"`, and the package is a regular
dependency of `@vegastack/design`. It was once argued to be dead weight, on a measurement of zero
`animate-in` / `fade-in` / `zoom-in` / `slide-in-from-*` usages in this repo. **That measurement no
longer holds either way**: since the reset adopted upstream's overlay files verbatim, eleven registry
components use those utilities directly, because that is how shadcn writes an overlay's enter and
exit. And the original reason still stands — the preset is consumer-facing API, `guides/quickstart`
and `guides/troubleshooting` both document that it bundles the package, and `@vegastack/design` older
than 0.1.1 marked it an optional peer pnpm never installed. Removing it would reopen that defect in a
subtler form: a consumer's `animate-in` would compile to nothing and their UI would silently stop
animating. `tooling/verify-test-css-layers.mjs` takes the `@import` **specifier** as its unit, so
every compiled-CSS test lane imports exactly what production imports.

---

> **Provenance.** This is the canonical design contract, rebuilt on shadcn `base-nova` by the shadcn
> reset (`docs/plans/2026-09-18-shadcn-reset/`, approved by MK 2026-09-18) and shipping as a MINOR
> bump, not a 1.0. The decision register is `decisions.md` there, with its machine copy at
> `packages/ui/upstream/decisions.json`; the consumer-facing break is
> `docs/MIGRATING-SHADCN-RESET.md`. The pre-reset v2 fork is history: read
> `docs/ledger/`, `docs/audits/` and `docs/plans/` for **why** something was once decided, never as
> evidence of what is true now. v1, the pre-overhaul grey/`action`+`agent` system, is preserved at
> `docs/archive/design-v1.md`. Append-only normative `VS-*` rule IDs and external-source dispositions live in
> `docs/research/design-md-audit/unified-reference.md`.
