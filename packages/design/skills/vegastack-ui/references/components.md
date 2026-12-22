# Component roster

<!-- GENERATED — do not hand-edit. Regenerated from the design system's component contract,
     which is the authority for membership and counts. -->

**389 components**, plus 467 animated-icon items, 17 hooks (`use-announcer`, `use-async-search`, `use-delayed-pending`, `use-drag-reorder`, `use-file-drop`, `use-grid-selection`, `use-inline-edit`, `use-media-query`, `use-mobile`, `use-modal-inert`, `use-overflow-fold`, `use-overflow`, `use-platform`, `use-roving-focus`, `use-stick-to-bottom`, `use-tabs-swipe`, `use-view-transition`), 20 starter blocks (`shell-01`, `board-01`, `issue-detail-01`, `page-editor-01`, `command-search-01`, `list-page-01`, `library-01`, `login-01`, `notifications-01`, `review-split-01`, `settings-01`, `settings-02`, `status-pages-01`, `email-kit`, `share-01`, `make-01`, `start-page-01`, `feature-intro-01`, `get-app-01`, `download-01`), 68 chart blocks across 7 families, and 43 data libs (`agent-face-spec`, `agent-face-anchor`, `code-highlight`, `chart-check`, `chart-spec`, `chart-tones`, `stage-color`, `chart-format`, `chart-scene`, `chart-csv`, `analytics-range`, `date-time`, `disclosure-trigger`, `add-row`, `server-label`, `drag-item`, `embed-providers`, `emoji-data`, `file-kind`, `grid-clipboard`, `icon-components`, `icon-data`, `markdown-as-typed`, `media-probe`, `page-layout`, `composer-surface`, `picker-preferences`, `picker-search`, `shell-layout`, `text-anchor`, `text-anchor-doc`, `text-edit-grammar`, `text-edit-markdown`, `text-edit-schema`, `tile-overlay`, `upload-progress`, `site`, `module-icons`, `resource-kind`, `number-format`, `undo`, `person-name`, `contact-values`) — 1004 registry items in total.

Install any of them with `shadcn add @vegastack/<name>`. Animated icons install as
`@vegastack/icon-<name>`; the bare name is reserved for components, so a component whose name
starts with `icon-` is a component and never an icon.

## Contents

- [Actions](#actions)
- [Form](#form)
- [Display](#display)
- [Data display](#data-display)
- [Data](#data)
- [Overlay](#overlay)
- [Navigation](#navigation)
- [Feedback](#feedback)
- [Layout](#layout)
- [Media](#media)
- [Rich text](#rich-text)
- [Chat](#chat)
- [Communication](#communication)
- [Marketing](#marketing)
- [forms](#forms)
- [action](#action)
- [ai](#ai)

## Actions

- **`button`** — Trigger an action — upstream's six variants and eight sizes, plus a loading state (API-5).
- **`button-group`** — Joins buttons, inputs, selects and dropdowns into one connected control group — horizontal or vertical, with a separator and a text addon.
- **`copy-button`** — Copy a value to the clipboard with transient check feedback — a ghost icon button that swaps Copy → Check and fires onCopied.
- **`quick-actions`** — A person's quick actions on Home: a row of cards that scrolls sideways with snap and Edit always last, and the sheet where they switch actions on and order them (On Home in their order, More alphabetically, one Done).
- **`reference-chip`** — A record's system reference, shown short and copied whole on a click, with a toast.
- **`toggle`** — A two-state button that can be pressed on or off, with a loading state (API-5).
- **`toggle-group`** — Toggle buttons sharing one selection — single or multiple, horizontal or vertical.

## Form

- **`accent`** — The accent themes: set and read the person's colour, mark it before the first paint, give one page its own, a picker of the seven and a preview.
- **`accent-scope`** — The accent themes: set and read the person's colour, mark it before the first paint, give one page its own, a picker of the seven and a preview.
- **`auto-save-input`** — An input that debounces edits and persists them via an async onSave, with an inline idle/saving/saved/error status; plus useAutoSave (debounced, serialised changed-fields save for a whole form) and AutoSaveIndicator.
- **`block-toolbar`** — The one place a block's own controls sit — its top-right corner, 28px icon buttons, at most four and a ⋯ menu for the rest — shared by code blocks, images and diagrams.
- **`calendar`** — A date-field calendar on React DayPicker — single, multiple and range selection.
- **`checkbox`** — A binary (or indeterminate) toggle on Base UI Checkbox, with a 24px invisible hit area (A11Y-2).
- **`chip-input`** — Free-token entry field — Enter/comma/paste commits chips, Backspace removes, per-chip validation marks invalid entries instead of dropping them. InputGroup field chrome + real Tag chips.
- **`choice-card`** — A radio option drawn as a card — icon, title, description and the radio — in a group that is two across from @sm and stacked below. A thin wrapper over the Field choice-card pattern.
- **`choice-carousel`** — A few looks to choose between, each a small picture with its name under it, as one radio group that scrolls when it doesn't fit. ThemePreview draws the System, Light and Dark pictures.
- **`color-picker`** — A swatch-triggered popover presenting a grid of preset colors — pick one, fire onValueChange, mark the selection.
- **`combobox`** — A filterable listbox behind a text input — grouped items, an announced empty state and a chips mode.
- **`date-picker`** — Pick a single date, a date and a time, or a date range from a calendar popover — token-styled, keyboard-navigable, with optional quick presets.
- **`day-toggle-group`** — Days of the week as seven chips, the chosen ones filled. A day is its ISO number, 1 for Monday to 7 for Sunday; names come from the reader's language.
- **`dropzone`** — File acquisition surface — drop, click-to-browse, and paste — as a thin shell over use-file-drop; the surface is the named focusable control over a hidden picker-bridge input; data-dragging/data-drag-invalid styling flags.
- **`editable-cell`** — Inline-editable value whose edit mode looks like view — same box, inherited type, no border — with optimistic saves, a delayed spinner, rollback plus a Retry toast on failure, required, multiline, table-cell and heading variants, and a typed text/select/custom editor registry (select options may lead with an icon, such as a stage's StageDot).
- **`emoji-picker`** — A popover with a quick row, search, a category bar, recents and a category-grouped grid of emoji that returns the selected character via onValueChange (curated set, loaded lazily).
- **`field`** — The form-field scaffold — label, description, error, legend, separator and choice-card layouts.
- **`field-cell`** — One display and one editor per field type — text, long text, number, currency, percent, date, date-time, choices, checkbox, person, link, file, URL, email, phone, address and the read-only computed types — for a grid cell (FieldCellEditor), a panel or a form (FieldInput), shown the same everywhere (FieldCellDisplay).
- **`field-grid`** — A responsive one-to-three column grid of Fields by container width, plus FieldChoices: radios or checkboxes in a wrapping row.
- **`health-picker`** — On track, At risk or Off track, one chosen: three pills, each the health's own glyph and words.
- **`input`** — A styled Base UI input for every text-entry type: a bordered default whose border darkens subtly on focus with no fill, or a borderless ghost title field tinted on hover; sm, default and lg sizes.
- **`input-group`** — An input or textarea with addons — icons, text, buttons, kbd hints and spinners on one surface.
- **`input-otp`** — A one-time-password field with per-character slots, driven by one hidden input.
- **`label`** — A styled native label for form controls.
- **`native-select`** — The platform <select>, tokenized — the OS picker on mobile, with option groups.
- **`number-field`** — Locale-aware numeric input on Base UI's NumberField in upstream's InputGroup chrome, with full-height flanking steppers.
- **`one-time-code-input`** — The field for a code someone was sent or reads off their phone: six boxes over one input, with paste, autofill, one label and an error state.
- **`option-list-editor`** — The one editor for every option list — add, rename, reorder, colour, deactivate, merge, see what uses it, delete — compact or page.
- **`password-input`** — A password field with a show/hide toggle, composed from InputGroup, forwarding native input props and the ref to the inner input.
- **`people-picker`** — The one picker for people, groups and agents — a field (single or multiple), a popover body for a host trigger, or a dropdown submenu — with avatar rows whose second line tells namesakes apart ("Group · email"), "(you)", group sizes, agents and people under their own headings (PEOPLE_AND_AGENTS_GROUPS), skeleton loading, footer actions and active people only.
- **`radio-group`** — Mutually-exclusive options with arrow-key navigation and a 24px invisible hit area (A11Y-2).
- **`record-chip`** — A pill that shows the record something belongs to and picks another: icon, name and a chevron as a picker trigger, plus an arrow link to the record.
- **`recurrence-picker`** — The body of a repeat popover: presets, a custom editor (every n days, weeks, months or years; weekdays; month day; ends; time) and the host's preview of the next dates. Never computes a date.
- **`search-field`** — The one search field: a list's filter, a panel's search, the palette's input and the top bar's capsule, at three sizes and three looks.
- **`search-input`** — A token-safe search field with a consistent clear action and controlled or uncontrolled native input semantics.
- **`searchable-select`** — The Select-shaped Combobox preset: a full-width trigger, an in-panel search field, a tick on the selected row (matched by key, so async options tick too), a standard person option (name plus muted email, both searched) and an optional clear control. Single or multiple, controlled through value/onValueChange.
- **`select`** — A dropdown for one value — trigger, grouped scrollable popup and item-aligned positioning.
- **`slider`** — A number or range over a continuous track — horizontal or vertical, any number of thumbs.
- **`space-picker`** — SpaceChip — a space as a quiet property chip (tile, name, chevron), or an outlined one for a create dialog's header — and SpacePicker, that chip opening a searchable list of spaces, one line each, with My space first, a check on the current one and disabled rows that say why.
- **`status-chip`** — StatusChip — a status as its group's glyph in its hue and its name, plain or on a quiet capsule, never a filled pill — and StatusPicker, that look opening the statuses grouped under their group names, searchable, keys 1–9, as a property chip, an inline cell or card value, or the glyph alone.
- **`status-group-editor`** — A record kind's statuses in their fixed groups, each a box with Add status and a reorderable list, the default bindings under them, and the delete-and-move dialog.
- **`status-picker`** — StatusChip — a status as its group's glyph in its hue and its name, plain or on a quiet capsule, never a filled pill — and StatusPicker, that look opening the statuses grouped under their group names, searchable, keys 1–9, as a property chip, an inline cell or card value, or the glyph alone.
- **`switch`** — An on/off toggle for instant settings — two sizes and a 24px invisible hit area (A11Y-2).
- **`task-inline`** — A task in running text — one box (its done state), the title that opens it, the assignee's avatar, a due chip and ↗ to its page — and MakeTaskPopover, which makes that task from a checklist line in place.
- **`textarea`** — A styled native textarea that grows with its content; focus darkens its border subtly with an ease and paints no fill.
- **`time-field`** — A time of day as one typed field: "HH:mm" in and out, shown on the locale's 12- or 24-hour clock, stepped by the arrow keys within min and max.

## Display

- **`activity-feed`** — A record's history, Linear style: comment threads and activity events ("Priya changed status from Open to Done · 2h") in one list, with an All / Comments / Activity filter, an order toggle, one actor's runs of changes as one line (a chain of one field's values, or "made 3 changes" expanding), collapsible event groups, a New divider, a floating Jump to latest, J/K/X keyboard navigation and a skeleton.
- **`activity-item`** — One entry on a record's Activity tab: the kind's tinted tile, one title line, one muted line and the time; a rolled-up entry names its related record; no buttons.
- **`basis-badge`** — A number's basis (Measured, Estimated, Billed, Included, Unknown, "Estimated, price missing", Written by the agent) as a 20px tag-hue label with its meaning in the title; Measured shows nothing unless asked.
- **`block-header`** — A live block's header row in a page — icon · title · controls (View ▾, Filter) · ⋯ · ↗ Open — with an empty state that hosts the source picker ("Pick a table…").
- **`block-view`** — The frame TextEdit and MarkdownView draw a fenced block in when a blockViews entry renders its language: label, Preview / Code, split on a wide editable block, Expand with pan and pinch, and a ⋯ menu.
- **`brand-logo`** — A provider, tool or connected app named by its own logo (ICO-11): its official mark where its kit allows it, unaltered, light and dark, each loaded only where it is drawn; else the provider's site icon through the host's favicon route; else its first letter. Server-safe; the site icon's load check is a client leaf.
- **`change-line`** — One plain line that says what changed in a period: a lead, each figure with its change in its tone, a muted tail and one action; stacks in a narrow container.
- **`chart-card`** — The frame every chart sits in: title, (i), sub-line, basis badge and freshness (Since / As of); Ask AI and Full screen on hover or focus (in ⋯ on touch); Show as table and Download CSV; loading, empty and error states; a full-screen view with filters, the whole takeaway, the chart large and its numbers, also drawn on its own (ChartFullScreen); provenance; and the AI disclosure and source line.
- **`chart-view`** — Draws a ChartSpec payload (bar, stacked bar, line, area, donut, ranked, heatmap, stat cards, table) from chart-scene's marks with hover and tap values, a dashed comparison, legend toggles, keyboard navigation with announcements, a table view, and the summary as its description; an invalid payload shows its summary.
- **`chip`** — The one labelled pill primitive — eleven decorative hues, two tiers, an optional selection rung, and a real 24x24 remove control. Behind Tag and FilterChip; ComboboxChip is Base UI's own chip, not this primitive.
- **`code-block`** — A code panel with a language header and copy affordance — the shared code surface for chat transcripts, docs, and examples.
- **`cohort-grid`** — Retention by cohort as a table: one row per cohort with its size, one column per period, each cell the share still active on the sequential scale; periods not reached are empty, never 0%.
- **`comment-margin`** — Comment cards laid beside the text they are about — level with their highlight, stacked without overlap, the active card aligned with its text — and a CommentPopover anchored to a highlight for narrow screens.
- **`comments`** — A record's comments, Linear style: thread cards (first comment, Show N more replies, indented replies over hairlines, a flat reply row with the viewer's avatar), a bordered composer with a toolbar row and file drop, day labels, a list with a count, order toggle, Load earlier, skeleton and empty states, edit/delete/copy link/copy text, emoji reactions and an attachments slot.
- **`confirm-row`** — A proposed change with Dismiss and Confirm, its before → after (one or several lines) and source quote, in every state, with optional selection, meta fields and hover-only actions; ConfirmBox frames a new project with its rows; ConfirmStrip lists them under "3 to confirm", or "2 waiting" read-only.
- **`connection-icon`** — A connected app's logo by its connection key (Gmail, Slack, GitHub, Microsoft 365, an AI app, a custom MCP server): a built-in's official mark where its kit allows it, else its site icon; a custom one's site icon, MCP's or a plug when there is none. Server-safe.
- **`contact-history`** — How a record has been in touch: First interaction, Last interaction and Next activity tiles, the Interactions (90 days) strip, and Connections with the strongest first and a five-bar strength meter.
- **`contact-menu`** — A record header's Contact ▾: Call and WhatsApp per number, Email per address, then Copy for each; Do not contact leaves only Copy; nothing to show, no button.
- **`contact-value`** — A stored phone, email, domain, URL or address as a link — the phone with its flag in national or international format — with Call, WhatsApp, Email, Open website and Copy on hover, focus or long press; Do not contact hides Call, WhatsApp and Email; Needs repair for a number that didn't parse.
- **`country-flag`** — A country's flag, 3:2 at 12px, from country-flag-icons — the flag set loaded in its own chunk the first time one is drawn; decoration beside the country's name or dial code.
- **`data-cells`** — Analytics cells for tables and lists: InlineBar (a value with a bar scaled to its column) and DeltaText (a change against the previous period, green when good, red when bad, with an arrow and words).
- **`decision-line`** — One quiet line of what smart input decided: each value dotted, at most three then +n more, amber Check this when one is unsure.
- **`decisions-sent`** — What smart input decided, after: one quiet row each under a sent message, you chose on the ones set by hand.
- **`diff-view`** — What changed between two texts — changed lines, then the words inside them, removed struck through and added tinted — with the sanctioned diff engine in its own lazily loaded chunk; line-only above 200 KB.
- **`entry-list`** — A short, compact list of plain entries in a sheet, dialog or popover: a line of text, its muted details and small actions at its end.
- **`file-chip`** — One file in a row: FileTypeIcon or a 20px thumbnail, the name and formatBytes size, Google's Docs, Sheets or Slides mark from resource-kind; a button (onOpen) or link (href); uploading shows a spinner, failed a warning icon and "Upload failed".
- **`file-tile`** — A file's or a Library item's tile: its type colour and glyph, or mono in a thread; FileGlyph is the glyph alone in the text colour.
- **`fill-from-text`** — The optional sentence above a form: it fills only the empty fields.
- **`fill-value`** — A field's value by who decided it: smart input sure (dotted), unsure (amber, Check this), you (plain with a lock), or empty.
- **`first-line`** — A record's first activity line when made from a sentence: who made it and how, the time, and each decision.
- **`form-row`** — A row of a form that fills itself: the label, then the value as it was filled.
- **`funnel-chart`** — How many reach each step: one bar per step against the first, the count and the share from the step before, worked out once from whole numbers; a list that reads in full.
- **`heatmap`** — Counts over two dimensions (weekday × hour, agent × day) as a keyboard-navigable grid of cells in five quintile steps of the single-series chart ink, with row and column headers, a tooltip per cell and an optional legend.
- **`hero-panel`** — The top of a start page: a headline, the prompt, and real artifacts at one scale rising from the bottom edge; neutral (surface with grain), ink (a faint brand light from below) or a HeroSurface ground (aurora, conic, grain-soft). HeroArtifact is the card one artifact is drawn on.
- **`icon-tile`** — The one tinted rounded square: a glyph or a letter on a tag hue, a file's type colour, neutral or the accent, at eight sizes with a 28% corner.
- **`illustration`** — VegaStack's hand-drawn illustrations: fourteen sketches for empty and end states, four check-in drawings and three thread drawings, one ink and one accent in a tag hue or the agent's colour; `animate` draws one on or erases it, once.
- **`interaction-summary`** — How a record has been in touch: First interaction, Last interaction and Next activity tiles, the Interactions (90 days) strip, and Connections with the strongest first and a five-bar strength meter.
- **`kpi-card`** — A dashboard KPI tile — a large Stat in Card chrome with an optional hint, delta line, sparkline and whole-tile link — plus KpiGrid, the grid of tiles sized by its container width.
- **`leave-empty`** — A picker's None fits row: leaves the field empty, because an empty field beats a wrong guess.
- **`link-chip`** — An outside web page in running text: an InlineChip with the site's icon (SiteIcon through the host's favicon route, a globe when it fails) and the page's title or the site, opening in a new tab; the hover card shows the full address.
- **`logo`** — A company's or a provider's logo on a logo plate: the official mark, else the site's own icon, else the name's monogram (never a monogram or a blank plate for Google, Gmail, Drive, Calendar, Contacts, Microsoft, Outlook and OneDrive), at eleven sizes as a tile or a circle.
- **`member-list`** — The people in a team, a space or a share list — an add row (picker · optional role · Add) and 40px rows (avatar · name over a muted sub line · role chip menu or text · ⋯ with Remove) that scroll after eight.
- **`mermaid-block`** — A mermaid diagram drawn in the browser with the engine loaded lazily and its configuration pinned (strict security, SVG labels, dagre), in token colours for light and dark, keeping the last diagram that worked on an error — plus renderMermaid, useMermaidSvg and the ready blockViews entry for TextEdit and MarkdownView.
- **`meta-line`** — An icon + text meta line under a record title: wrapping facts such as type, date and time, duration and owner, in the muted ink.
- **`meter`** — An allowance or quota and how much of it is used: the amount, of the limit, a role=meter bar toned by the allowance thresholds (attention from 80%, reached at 100%), Over the limit in words, and lines under it. MeterRow is the same as one row of a settings card.
- **`mini-stages`** — A deal's stages as one compact track: the passed stages filled in their stage colours, the current one marked, the rest empty. Split from preview-card (DS-2.27).
- **`number-cells`** — Analytics cells for tables and lists: InlineBar (a value with a bar scaled to its column) and DeltaText (a change against the previous period, green when good, red when bad, with an arrow and words).
- **`number-source`** — A number's basis (Measured, Estimated, Billed, Included, Unknown, "Estimated, price missing", Written by the agent) as a 20px tag-hue label with its meaning in the title; Measured shows nothing unless asked.
- **`overview-grid`** — The overview of spaces, projects or agents: your items as LivingCards (who is working now, what needs you, one AI line), the rest as compact JoinRows that join at once with Undo; skeletons, empty, no access and "All …" past six.
- **`period-summary`** — One plain line that says what changed in a period: a lead, each figure with its change in its tone, a muted tail and one action; stacks in a narrow container.
- **`pick`** — Smart input's picker: one question with the current answer, one body of options, then Something else.
- **`pick-sheet`** — Pick on a phone: the same question, body, None fits and Something else, in a bottom sheet with larger rows.
- **`place-chip`** — The one place picker: a chip for where an item lives, a space or a project inside it, opening the place tree.
- **`place-tree`** — Spaces holding their active projects: a searchable picker with a suggested place, or the Spaces column with All spaces and All projects.
- **`preview-card`** — A designed card — title, one line, a living preview drawn with real data and one action — on a borderless tonal surface that lifts on hover; PreviewCardGrid, PreviewCardSkeleton and the mini previews.
- **`project-ring`** — A project's mark: a ring in its hue that fills as its tasks close; paused is dashed, done a filled disc with a check.
- **`qr-code`** — A QR code for a value, drawn as one crisp SVG path — dark modules on a light rounded tile in both themes, with the standard quiet zone — encoded during render (server or client) by uqr; an empty or unencodable value draws the empty tile.
- **`reactions`** — Slack-style emoji reactions: pills with counts that toggle, a hover card naming who reacted, and an add-reaction button with quick reactions.
- **`record-header`** — One head for every record, on its page and in a peek.
- **`record-overview`** — A record's Overview in one reading column (Brief, Up next, related records, People, Recent) with its parts: UpNext (the next activity and open work as one short timeline), PeopleStrip (the record's people as small cards: face, name, role, last touch and one quiet strength meter) and MoreDetails (the side panel's essentials and its fold).
- **`retention-table`** — Retention by cohort as a table: one row per cohort with its size, one column per period, each cell the share still active on the sequential scale; periods not reached are empty, never 0%.
- **`section-header`** — A section title row in a page or a panel: the title, an optional count in tabular figures, and an optional action right-aligned on the title line.
- **`source-mark`** — The small mark after a value an agent or a source filled; hover, focus or tap shows who filled it, how sure, and each source with its date and quote.
- **`stack-bar`** — Parts of one whole as one segmented bar with a row per part: its count and share, worked out once from whole numbers; colour by meaning, never order.
- **`stat`** — A labelled value block — muted label over a value, honest faint empty state, optional delta line. Two scales.
- **`streak-count`** — The check-in streak as a quiet count beside the check-in box, in a Group's members list and on a profile, and StreakDays: the four weeks behind it, kept, forgiven, missed and off days told apart.
- **`tag-group`** — Hue-tinted label chips on the tag palette, with +N overflow collapsing and removable tags.
- **`template-card`** — A starter to begin from: a small scene built from real UI parts on a toned stage (one height, one tone for every card), then the name and one line; borderless, with the width-only hover lift (MOT-20). TemplateSheet is the raised paper scenes are drawn on.
- **`touchpoint-item`** — One entry on a record's Activity tab: the kind's icon tile, one title line, one muted line and the time; a rolled-up entry names its related record; no buttons.
- **`underline`** — The look of a word smart input will interpret or a value it decided: dotted when sure, amber to check, plain when you set it.
- **`value-change`** — An inline before → after diff of one value: the old value struck in a del, a muted arrow, the new value in an ins, with a spoken "changed from A to B".
- **`vegastack-mark`** — The canonical VegaStack V (or the wordmark) in currentColor, shared by web, desktop and phone, with an optional quiet arrival.
- **`version-compare`** — A document's version history at full size — the selected version (or its changes through DiffView) beside a day-grouped VersionList on resizable panels, with Restore and Copy pinned in a footer; on a phone the list first and the preview pushed in.
- **`version-list`** — A document's version history — time, author, name, kind badges (Current, Restored, Unsaved copy), a Named only switch and Load more — as a keyboard listbox.

## Data display

- **`accordion`** — A vertically stacked set of interactive headings that each reveal a section of content — one open at a time, or several.
- **`avatar`** — A circular user or entity image with a fallback, a badge, and an overlapping group.
- **`badge`** — A compact label or status chip — upstream's six variants plus our four status tones (COL-12).
- **`card`** — A content surface with composable header, content, footer and action parts.
- **`carousel`** — A slide track with previous and next controls — horizontal or vertical, any slide size or spacing, Embla options, events and plugins.
- **`chart`** — A themed Recharts wrapper — a ChartConfig that maps each series to a colour and a label, a bordered tooltip and legend, and Recharts' own built-in keyboard + screen-reader layer.
- **`collapsible`** — An interactive component which expands and collapses a panel, with an animated height and a trigger you supply.
- **`empty`** — A zero-data placeholder — always an icon (the icon prop, Inbox by default), title, description and a content slot, with a compact sm size for inline empties. The one empty-state markup: DataList's emptyState and noResults (SearchX, "No matches", Clear filters) are built on it.
- **`health-indicator`** — How work is going, as its latest update set it: a glyph and its words for On track, At risk, Off track and No update; never a fill.
- **`home`** — Home's parts: HomeFrame (two columns over 860px with a right column that stays, one column below), the HomeOpening, the For you line, Your work (WorkList and WorkCard, one list whose cards open in place with their answers, Snooze and the thumbs-down pair), the one highlighted CheckInCard with its Speak or type row, TodayList and ReportsList, and For you today's cards.
- **`icon-glyph`** — A generic identity glyph with no entity, access or avatar semantics.
- **`identity-mark`** — A space's, project's or team's mark: an icon from the identity set on a tonal tile in its hue, at the avatar sizes; stored emoji map to their nearest icon.
- **`inline-chip`** — The one inline reference in running text — a person, an agent, a file or any record kind the host names (its icon and noun) — on the text's baseline at its size, every kind on one neutral chip told apart by its glyph and the reader themselves in blue, with restricted, deleted, trashed, former and loading states; a person previews avatar, name and email on hover, the rest open on click with ⌘-click for a new tab.
- **`item`** — A composable row for list and feed content — media, title, description, actions — with a highlighted flash for a just-changed row.
- **`kbd`** — A keyboard-key chip, and a group that lays several of them out inline.
- **`markdown-view`** — Render a markdown string to safe, token-styled HTML — headings (with optional ids and copy links), lists, code, blockquotes, links, GFM tables that fade at a scrolling edge, mention and file chips, callouts and toggles — XSS-safe; at the document type scale, a page's read view with comment highlights, an outline, per-reader toggles and find.
- **`meeting-icon`** — A meeting's icon by its speakers — one person, a group — or the loading spinner while it records or is processed; plus the recording controls' words and glyphs.
- **`milestone-list`** — The ordered milestones of a piece of work: state diamond, name, weight chip when not 1, tasks done, a warning and the date; editors reorder by drag, long-press and keyboard, toggle done, open a row menu and add.
- **`place-icon`** — A space's, project's or team's mark: an icon from the identity set on a tonal tile in its hue, at the avatar sizes; stored emoji map to their nearest icon.
- **`priority-icon`** — A flag marking priority — urgent, high, medium, low, none — each in a semantic color with filled, outline or dashed fill.
- **`recording-icon`** — A meeting's icon by its speakers — one person, a group — or the loading spinner while it records or is processed; plus the recording controls' words and glyphs.
- **`relative-time`** — One Intl-based dates & times module — formatRelative, formatDuration, formatDate, formatDateTime, formatDateRange, formatTimeOfDay, formatDueLabel, groupByDay, time-zone cookie + provider — and the RelativeTime, DateTime, Duration and DueLabel components with absolute-time tooltips.
- **`request-status-chip`** — Where a request stands, as one chip: the tone follows the lifecycle state, the words are the state's, the table's renamed label or a stage name.
- **`stage-dot`** — An 8px dot in a stage's hue, beside the stage's name in a list, on a board card or in an outline badge.
- **`status-icon`** — A status's glyph by its group, refined by a semantic key, in the status's workspace hue.
- **`strength-bars`** — Relationship strength as four ascending signal bars, filled in the ink by level 0–4, the rest a faint track, named for a screen reader and the hover; strengthLevelFromBand maps the app's bands.
- **`table`** — A responsive table component — caption, header, body, footer, row, head and cell parts over semantic table markup.
- **`timeline`** — Dated work against the calendar: a sticky label column, status-coloured bars from start to end, milestone diamonds, a today line, Month and Quarter zoom, rows without dates under No dates, and a vertical list grouped by month under 40rem.
- **`truncated-text`** — Truncate text to one line or N lines with an ellipsis, revealing the full text in a tooltip only when it overflows — with per-region control over the tab stop.
- **`workflow-icon`** — A status's glyph by its group, refined by a semantic key, in the status's workspace hue.

## Data

- **`activity-filters`** — The filters of a record's Activity tab on a FilterRow: type chips (All, the workspace's types in its order, Tasks, Changes), Teammate, the date and the roll-up switch.
- **`add-filter-menu`** — + Filter: one input (“Filter by…”) that narrows the field list and, when the page passes an AI filter and the text reads as a phrase, offers “Filter with AI” first; fields drill into their value pickers in the same popover.
- **`agent-face`** — An agent's face: one of 18 preset characters in one of 9 palettes, the Pebble from 40px and the Dot below, showing nine states with CSS-only motion and a still pose under reduced motion.
- **`agent-name-lazy`** — An agent's name as plain text that loads AgentName, and with it the agent's card, on the first hover or focus — FileCard's "Made by" name, so a page of file cards pays nothing up front for a card that is rarely opened.
- **`board-card`** — A task or a deal as a board card — where it belongs, a two-line title with its agent, a quiet line, one ask (Needs you), then the figure or priority, the date (red when overdue, amber when due today) and the face; the ⋯ takes the date's place.
- **`cover`** — One picture for a space, a project, a collection or a product: an image, a drawing on a ground of its hue, or the ground alone; a 4:3 tile or a band across a card's top, at one crop and one corner, never moving.
- **`cursor-pager`** — Previous and Next for keyset (cursor) paging — a range label and two buttons, with no page numbers and no total.
- **`data-grid`** — The full-parity grid — client or host-sorted multi-key sort, frozen, resizable and windowed columns, header reorder, client or host grouping flattened into the row virtualiser, a summary row, cursor paging, and an APG grid keyboard layer with inline cell editing.
- **`data-list`** — A generic, typed data table — configurable columns, row selection, sortable columns (indicator, custom compare and first direction, client or manual), a standard rowActions ⋯ column always last, untinted-link rows (no underline), loading, and Empty-based emptyState and noResults states.
- **`data-list-pager`** — A controlled paging footer for DataList — a tabular-numeral range summary, a rows-per-page Select, and a windowed Pagination that hides on a single page.
- **`data-table-parts`** — The chrome DataList and DataGrid share — sort header, selection cells, skeleton rows, the empty row, column class rules, and the selection/sort/controlled-state hooks.
- **`display-menu`** — The toolbar's Display tool: Layout and Sort once folded in, row height, group by, a Columns drill-in, the Show switches (archived, closed, subtasks) and Reset — one surface, no fills.
- **`filter-bar-managed`** — The controlled nested and/or filter builder — host-injected field grammar (vocabulary + per-type value editors), depth and condition caps, focus-managed removal, and a removable FilterChip summary.
- **`filter-builder`** — The controlled nested and/or filter builder — host-injected field grammar (vocabulary + per-type value editors), depth and condition caps, focus-managed removal, and a removable FilterChip summary.
- **`filter-row`** — The chips under a ListToolbar: pinned facets (ListFacet, PeopleFacet, DateRangeFilter — dashed while unset), the other chips, then + Filter and Clear, in one sideways-scrolling line that brings an opened chip into view; useAiFilterApplied toasts what an AI filter run added, with Undo.
- **`floating-cell-editor`** — A grid cell's editor that opens over the cell instead of inside it — anchored at the cell's rect with a lock layer behind it.
- **`list-toolbar`** — The one header row of every list and table: the search left, the icon tools (Filter · Sort · Layout · Display · ⋯) right; scope tabs in their own row above and the filter row under it. Measures its own width and collapses in a fixed order.
- **`load-more`** — The shared infinite-loading tail for keyset lists — a sentinel that fetches the next cursor page as the list nears its scroll edge, skeleton rows while it loads, an error line with Try again, and an optional end caption.
- **`media-card`** — A record as a card — an image, the title with its badge beside it, a meta line and a ⋯ menu, the whole card one link — or, as a thumbnail, a cover with its title and one quiet line whose time gives way to the ⋯.
- **`members-stack`** — Who has access, drawn one way everywhere: 24px faces overlapped 6px, at most three and a "+N" pill of the same height, active people first; only you, everyone in a space and a team as their own forms; names on hover and one members popover. mode="viewers" (RecordViewers) shows who has looked: the same 24px faces, a hue ring for who is viewing now, a popover grouped Viewing now / Viewed.
- **`people-row`** — A task's Assignee and Contributors on one line under its title, faces first: each group is a chip that opens the host's picker, agents wear their state ring, and it wraps instead of clipping.
- **`permission-table`** — Targets in folding groups, each answered with one of the caller's options through a permission menu: inherited, mixed, locked and overridden states, a lock column, warnings, rules under their rows, search past 50 targets and rewordable labels.
- **`person-avatar`** — A person's avatar — the photo, else initials on their hue, else initials on the muted fallback — the one way every people surface draws a person; teams and workspaces are rounded squares, agents their faces (AgentFace). PersonName is the one way a person is named: it opens their card, reads Inactive for someone who left and draws an agent through AgentName.
- **`person-hover-card`** — A person behind an avatar or a name: hover, focus or tap opens their card — a 40px avatar, the full name, the email (a click copies it), their groups and, while away, who to go to instead. NameCard is the trigger PersonName and AgentName sit in; NoNameCards keeps names plain.
- **`place-card`** — A space as a card: a wash of its hue, its mark and name, two lines about it, its active projects, its people and when it last moved, with ⋯ or Join in the time's place.
- **`property-list`** — Record-facts rows: an icon+label column beside a value column, as an accessible definition list.
- **`recent-strip`** — One row of the records a person opened last — compact cards in a sideways strip with edge fades and roving arrow keys, a single line of chips on a phone, collapsible, with a same-shape skeleton.
- **`record-aside`** — The cards of a record's details — titled sections of inline properties, people, linked records and full-width action rows.
- **`record-details`** — The cards of a record's details — titled sections of inline properties, people, linked records and full-width action rows.
- **`record-list`** — A numbered list of the records a change affects — a muted record-type icon, the name with a new-tab link after it, a badge and a description line — plus a footer that loads the next rows on scroll and keeps the numbering. For confirmation dialogs.
- **`repeat-chip`** — A task's repeat in words and the trigger that changes it: doesn't repeat, the rule in a sentence, stopped (amber, it needs someone), or ended.
- **`sort-menu`** — The one-key sort: the fields, then the two directions worded by field type (Oldest first, A → Z, Low → high), with Reset while not at the page default.
- **`sortable-list`** — Reorderable rows or tiles on ItemGroup/Item via use-drag-reorder — pointer drag with drop indicators, touch long-press, keyboard move mode, a remove button or a row menu, locked rows, a grid layout with bare tiles for attachments, and server-refusable moves. Controlled; the host owns the order.
- **`suggested`** — What an agent proposes on the Tasks board: a dashed card with who proposed it, why, its place, Start and Dismiss; the quiet lane they sit in, which folds to a rail saying how many wait; and the Needs you chip that quietens the rest of the board.
- **`thumbnail`** — A small rounded, cover-fit image, 32 or 48px, with a fallback for records that have no image.
- **`update-stream`** — A project's or a space's posted updates, newest first: who, when and how it is going, with replies under each and agent work in place; older ones fold. Built from the comment parts.
- **`view-tabs`** — A table's saved views as a tab row: shared views, a divider, then the reader's own; a lock on locked views; a + menu for a grid or board view, shared or personal; the open view's actions; one Select below a narrow container.

## Overlay

- **`alert-dialog`** — A modal that interrupts for a decision — an optional media slot, two sizes and an action/cancel footer.
- **`answer-menu`** — Answering a request: RespondMenu, the one filled Respond button that opens the answers with a line each, an answer that needs more continuing in place (RespondStep: a note, a day, a person, a reason or fields) until the button that names the result; AnswerPair for one or two answers. A bottom sheet at phone width.
- **`command-search`** — The search palette's frame, results first — one row of scope chips with a More menu (and Include archived), results up to min(60dvh, 520px), an in-flight state that dims stale results under an input progress bar, Recent · Create · Places start sections, and a preview pane from 1280px.
- **`confirm-dialog`** — The one confirmation: {Verb} {name}?, the consequence, Cancel and a confirm that repeats the verb; async with the error in place; a bottom sheet on phones; useConfirm for handlers.
- **`context-menu`** — The same menu vocabulary opened by right-click, positioned at the pointer.
- **`create-sheet`** — Create anywhere: every kind with its icon and one line plus Ask an agent — a bottom sheet on phones, a dialog with type-to-filter and arrow keys from 768px.
- **`dialog`** — A modal overlay — backdrop, centred popup, a plain right-aligned footer and an optional close button; opens onto the first field or the popup, never the close ×.
- **`drawer`** — The one overlay for forms and record editing: from the side on desktop, from the bottom on phones, with a sticky header and footer, its own scroll, sm/md/lg/xl widths and a guard for unsaved changes. Also four directions, snap points, nesting and a non-modal mode.
- **`dropdown-menu`** — An anchored action menu — items, submenus, checkboxes, radio groups, shortcuts and a destructive variant.
- **`dropdown-menu-form`** — The parts a DropdownMenu needs to hold a small form — a text input that keeps its keys, a switch row with a hint, and a menu that opens at a point.
- **`hover-card`** — A preview surface that opens on hover or focus, with configurable delays and sides.
- **`identity-mark-picker`** — Choose a space's, project's or team's mark: an icon from the identity set, searched by name and keywords, a tag hue, and a live preview of the mark.
- **`info-hint`** — A small muted info button that opens one sentence of explanation and an optional new-tab link in a popover; keyboard and touch accessible, named by its label.
- **`option-merge-dialog`** — Merges one option into another of the same list: pick the target, see what moves per kind of record, confirm.
- **`panel-search`** — The sticky, box-free search row a filtering popup puts at the top of its panel (decision OVL-11) — shared by EmojiPicker and ShortcutOverlay — plus the scrolling PanelList under it and the PanelActions footer for a searchable menu's static actions.
- **`peek`** — A record over the right of the page area without leaving its list; a bottom sheet with snap points on a phone.
- **`permission-menu`** — An access level on a sharing row — a ghost trigger reading the level, a menu of levels with one-line descriptions and a check on the current one, an optional quiet Use the default, an optional destructive Remove access, and a read-only text mode for built-in rows.
- **`picker-panel`** — A searchable, selectable item in an internal picker panel.
- **`picker-row`** — A searchable, selectable item in an internal picker panel.
- **`place-icon-picker`** — Choose a space's, project's or team's mark: an icon from the identity set, searched by name and keywords, a tag hue, and a live preview of the mark.
- **`popover`** — An anchored, dismissible surface for secondary content, with a header, title and description.
- **`record-menu`** — A row's or record's ⋯ from a list of actions: nothing with none, an icon button with one, a menu with two or more; destructive actions confirm; hover-revealed on fine pointers.
- **`respond`** — Answering a request: RespondMenu, the one filled Respond button that opens the answers with a line each, an answer that needs more continuing in place (RespondStep: a note, a day, a person, a reason or fields) until the button that names the result; AnswerPair for one or two answers. A bottom sheet at phone width.
- **`responsive-dialog`** — One overlay API that is a centred Dialog from 768px up and a bottom Sheet with a drag handle and a safe-area footer below it — the same header, body and footer in both.
- **`share-dialog`** — Share one item — invite people and teams with one access level, people with access and why, the item's space access, and a view-only public link behind a Publish switch; a Dialog on wide screens, a bottom Sheet on phones.
- **`sheet`** — Deprecated: the old name of Drawer, kept while apps move. The same exports, drawn by Drawer.
- **`shortcut-keys`** — ShortcutKeys, the one Kbd hint for a shortcut, with the binding parser and the shortcut-list source — the half of shortcuts a menu needs.
- **`shortcut-overlay`** — The ?-triggered dialog listing keyboard shortcuts, rendered from a declaration registry (keys, label, category, when) — grouped, filterable, platform-aware via use-platform + Kbd.
- **`shortcuts`** — The keyboard-shortcut registry — ShortcutProvider, ShortcutLayer, useShortcut, useShortcutList — top-layer scoping, typing-safe, and ShortcutKeys, the one Kbd hint for tooltips, menus and ⌘K.
- **`snooze-menu`** — The one Snooze menu: the server's choices with the time each returns at the row's end, then Pick a time, a calendar and a time field up to a limit with a button naming the time. A bottom sheet at phone width.
- **`suggestion-menu`** — The caret-anchored list an editor opens while you type a trigger (@, /, {{) — shared by TextEdit's slash and mention menus and TemplateEditor's placeholder picker — with rows that read exactly like ComboboxItem's, optional group headings, a status for empty, loading and error, a viewport flip, and one active index the editor's arrow keys and the pointer move.
- **`tooltip`** — A floating label on hover or focus, portaled inside the theme scope (OVL-13).

## Navigation

- **`breadcrumb`** — A hierarchical navigation trail — links, separators, the current page, and ellipsis collapse for long paths.
- **`breadcrumb-cascade`** — Two additions to a breadcrumb trail for a file browser: BreadcrumbDropTarget, a crumb that takes rows dragged from a DataList, and BreadcrumbSiblings, a menu of a segment's siblings.
- **`command`** — A searchable command palette — filtered, grouped items with keyboard navigation, optionally inside a ⌘K dialog.
- **`folder-tree`** — A Notion-style navigation tree for a file library — sections of folders, pages and files; folders that load their children on first open with loading, error, empty and Show all rows; one tab stop with tree arrow keys and typeahead; a ⋯ menu per row; pointer drag into a folder or section; and a folders-only picker mode for Move dialogs.
- **`help-menu`** — The Help menu behind the shell rail's Help item — What's new (an unread dot), Docs, Keyboard shortcuts and Contact support, and the build version. Links render through your router's link.
- **`link-provider`** — One rule for every link, set once at the app root: an in-app link opens in place through the host router, a modified click stays the browser's, another origin opens a new tab.
- **`list-page-header`** — A list page's head in its one order: the title, an optional one-line description, the scope tabs, then the toolbar with the page's one primary.
- **`menubar`** — A persistent horizontal bar of menus — application-style File / Edit / View navigation.
- **`multi-step-form`** — A guarded, branching flow around a Stepper — conditional steps, sync and async advance guards, locking, reachability-derived deep links and resume, and a phone layout chosen from the same predicate. Owns no fields and no validator.
- **`nav-tree`** — A column's navigation: titled sections of items left-aligned with their title, children indented one 12px step under their parent, counts, an inset rounded active state, a fold control at a parent's end, arrow-key navigation and a 44px touch size.
- **`navigation-menu`** — A collection of links for navigating websites — triggers that open one shared panel, and plain links styled to match.
- **`page-header`** — The standardized header at the top of a page — back button, breadcrumb trail, title, description, actions and secondary menu — plus SectionHeading for in-page section titles (sm and md sizes, a muted eyebrow variant, trailing actions).
- **`pagination`** — Page navigation — previous/next, numbered page links, an ellipsis for long ranges, and the active page.
- **`rail`** — The module rail down the app's start edge: about seven modules, each an icon over a short label with a compact count badge or a dot, and a bottom group.
- **`route-tabs`** — Tabs whose panels are pages — a named nav of links drawn as the segmented tabs, one URL per tab, with counts, an optimistic current tab while the next page loads, a panel that dims meanwhile, and a sideways-scrolling strip that keeps the current tab in view.
- **`scope-tabs`** — The one segmented control for a list page's scope tabs and a record's tabs: links or in-place state, a sliding indicator, tabular counts, folding into a menu when it does not fit.
- **`settings-account-card`** — Who is signed in, at the top of the settings column: avatar, name and email (or the workspace), one row that opens the profile and shows when it is the open page.
- **`stepper`** — A bounded linear process as an ordered list — seven step states on a numbered rail that fills in behind you, aria-current=step, orientation chosen from the step count, and a compact summary below a container width.
- **`table-of-contents`** — The “On this page” outline of a long document — links to its headings with the one the reader has reached marked by a scroll spy; an always-labelled list, a rail of ticks that opens on hover or focus, or a left Sheet from a trigger on narrow screens. Exports useActiveHeading for custom outlines.
- **`tabs`** — Layered content sections — default (segmented) or line variants, compact size, optional leading icons and counts, horizontal or vertical, full keyboard navigation. Toolbar switches use default Tabs for scope (My tasks | Team tasks); a list's List/Board/Grid switch is ListToolbar's Layout tool. The one component that keeps a focus ring.

## Feedback

- **`action-bar`** — Floating contextual bar — status region + action children, CSS-only enter/exit, raised band. Bulk selection, unsaved changes, and batch progress are recipes over it.
- **`alert`** — A notice in one anatomy — icon on the first line, title, description, ghost actions toned by the variant, dismiss — in six variants (neutral default, four status families, agent) and two layouts (inline, banner); no border, a low-alpha tint with the family ink (COL-12, BRD-14, COL-32).
- **`change-review`** — What a change to many records will do, in tabs with counts, with the decisions it needs: an answer, a value, or a value per version, for each row. Drawn from data; the host keeps the answers and owns the buttons, beside ChangeReviewStatus.
- **`connect-notice`** — The one page of every connect flow: two marks joined by a dotted line (or a drawing), a serif title that reads as the question or the outcome, one line, what it covers, and full-width actions.
- **`empty-hero`** — The immersive tier-1 empty state: a grain canvas, a dot-matrix mark of the thing, a sans headline, one sentence, one primary action and optional starters, arriving once in a quiet stagger.
- **`feature-intro`** — A module's first visit, shown once: the title, the product on a toned stage, three points with identity marks, one primary pill and a quiet line.
- **`list-error`** — The one failed-load state for a list: an alert with what did not load, an optional line, and Retry, which shows its progress in place.
- **`progress`** — Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.
- **`provider`** — The single app-root wrapper — theme (next-themes), Base UI toasts, tooltip delays, and text direction in one mount-once component.
- **`selection-bar`** — The floating bar of a list selection: the count, Select all matching, the host’s actions and × to clear; a recipe over ActionBar.
- **`skeleton`** — A pulsing placeholder that reserves layout space while content loads.
- **`spinner`** — An indeterminate loading indicator that inherits its host's ink.
- **`status-line`** — A slim inline status: info, progress (spinner) or error (destructive ink, role=alert), with an optional inline action.
- **`toast`** — Brief, non-blocking notifications — a stacking Base UI Toast surface with typed icons, actions, promise toasts and the ten-second UndoToast.

## Layout

- **`aspect-ratio`** — Constrains its children to a given width-to-height ratio.
- **`board`** — Kanban lanes — full-height lanes that scroll their cards inside, sticky headers with a collapse button left of the ⋯ menu, plain lanes with an optional total, + Add after the last card (the empty lane's action when it has none), Nothing here / Drop here empty zones, per-lane skeletons and load-on-scroll paging; live pointer and touch drag (lift, make room, settle, edge auto-scroll), a keyboard pick-up/move/drop model, a per-card ⋯ menu of the card's own actions, optimistic moves with rollback and a toast, and one lane at a time on a phone.
- **`direction`** — Base UI's DirectionProvider and useDirection — the text-direction context components read.
- **`document-layout`** — A page read as a document — the title area and its meta lines, a 680px text column, what follows it, a contents rail before it and a comment margin after it — on one grid with five tiers by its own width, plus its skeleton and a tier hook.
- **`global-bar`** — The app's 44px bar across the top of every page: leading (column toggle, back and forward, workspace switcher), a centred search trigger with ⌘K, and trailing (Ask with ⌘J, Help, account); the desktop app's draggable title row; hidden on phones.
- **`hero-band`** — How a module's home opens: a soft moving ground, one line, one field that finds or makes, and the kinds of thing it holds peeking over the bottom edge. Its height never changes while someone searches.
- **`hero-surface`** — A screen's one ground with colour, for its hero or its page header: aurora (drifting, the default) and conic (a slow ring of light) move; grain-soft, mesh, daylight and dots are still. In the accent, lilac, warm or a tag hue; no edge, pauses off screen and under reduced motion.
- **`record-layout`** — A record page: the main column, and the right-edge strip that opens one reference panel at a time.
- **`resizable`** — Accessible resizable panel groups and layouts with keyboard support — horizontal or vertical, nestable, with an optional visible grip.
- **`scroll-area`** — Augments native scroll functionality for custom, cross-browser styling — a viewport, an auto-hiding scrollbar, and a corner.
- **`separator`** — A thin rule dividing content — horizontal or vertical, built on Base UI.
- **`settings-capsule`** — A settings group of one row, with round ends: Sign out, Delete account, a status line. A SettingsCard with the overlay corner.
- **`settings-row`** — Settings as titled sections of cards: label-plus-control rows on one right edge with inset dividers, inline label rows, whole rows that open a page or act (destructive in red), a footnote under a section, a loading card, and a settings × channels switch matrix.
- **`shell`** — The frame every screen sits in — a 44px global bar across the top, then a 64px module rail, the module's resizable column, the page under its 48px top bar with fixed slots, and a phone bottom bar — laid out in CSS before hydration.
- **`signed-out-frame`** — The one frame of the pages outside the app: the product's wordmark, a panel with a title and a form, and one drawing with its line; plus the panel and its skeleton.
- **`top-bar`** — The app's 44px bar across the top of every page: leading (column toggle, back and forward, workspace switcher), a centred search trigger with ⌘K, and trailing (Ask with ⌘J, Help, account); the desktop app's draggable title row; hidden on phones.

## Media

- **`audio-player`** — A compact custom audio transport with play/pause, skip, seek, a tappable speed control, and keyboard shortcuts — a single line on a wide player, two lines with an optional transcript control on a narrow, mobile-width player; a floating pill variant and a global AudioPlayerProvider + useGlobalPlayer that keep one recording playing across routes.
- **`deck-preview`** — A deck an agent made, from slides the host read (words or rendered pages): a chat card with the header line (glyph · name · slide count · Download), the cover, the other slides as thumbnails, then Present first and Open. DeckSlideFace draws one 16:9 slide that steps its type with its width; DeckPresenter shows the deck full screen, a slide at a time (API-63).
- **`file-card`** — One file as a card row: thumbnail or type icon, name, description lines and a ⋯ actions menu — opening the file viewer, or the whole card a link (download, navigate); with UploadCard for a file uploading into the same list.
- **`file-viewer`** — A full-screen dark overlay for stored files — images with a blur-up, zoom and pan; PDFs rendered page by page with a lazily loaded pdf.js over range requests; video and audio in the system players; the first megabyte of text, CSV (a table) and Markdown; Excel workbooks (sheet tabs, the first 500 rows) and Word documents, read by lazily loaded SheetJS and mammoth; app-parsed previews through loadPreview, a deck's slides one after another with Present (DeckPresenter); a file card with a thumbnail and Download for everything else — paged with arrows, side buttons or a swipe — as a full-screen overlay or in place as a file's page, with Share/Watch/menu header slots and an In this chat · Details · Comments · Activity rail at either side (a bottom sheet on a phone); on a phone the overlay can be a bottom drawer with detents; className and ref reach the popup for a host's View Transition (OVL-34).
- **`frame-strip`** — The stills an agent looked at in a recording, as a chat card: the header line (glyph · Frames · the recording · how many), then a strip of 16:9 stills (Thumbnail video) with their moments, 6 across a 720px column and 3 with a swipe on a phone. A still plays the recording from its moment; its expand button opens it in the viewer; an expired still is a muted tile that still plays (API-62).
- **`image`** — A presentational framed image with aspect-ratio, rounding, a loading skeleton, and an error fallback.
- **`inbox`** — The notification Inbox: frame with header actions, For you · Updates · Done tabs, sticky day groups, the calm InboxRow (a 28px tile, the served kind line with the due text, the app logo and the unread dot, the title and one why line, no button at rest; Snoozed and Done rows), the Updates tab's InboxUpdateGroup and InboxUpdateLine with Undo, J / K triage driving a peek, and empty and loading states.
- **`media-dock`** — The one player: an inline bar at the foot of a column (chapters, comment and reaction pins, skipped stretches, a stretch to comment on, a video frame at 16:9 above it, or the bar alone for a video playing in its own frame), the floating capsule of the global recording on AudioPlayerProvider, and MediaDockTimeline, the clip editor's timeline in its own file (range, trim, splits, speeds, words, filmstrip, zoom); skips 10 seconds, J/K/L and Space.
- **`media-player-controls`** — The shared media transport — play/pause, skip, a chapter-segmented scrubber with comment and reaction pins and storyboard thumbnails, elapsed/duration, mute + volume, a speed menu, and one keyboard shortcut map (useMediaShortcuts) — composed by Audio Player and Video Player.
- **`notification-dot`** — The one unread dot: an 8px solid circle, decorative, for unread rows, inbox items and nav items.
- **`record-files`** — One files section for any record: list or grid, upload by drop, paste or button with progress, Remove with Undo, open in the file viewer, and the quiet No files yet line.
- **`video-player`** — A framed video player with the same grouped custom transport controls as Audio Player — a file or an HLS playlist (hls.js loaded lazily where the browser has no native HLS) with signed-URL renewal at the same position, skip ranges shown as edited time, chapters, captions, picture in picture and fullscreen, a poster, no autoplay, and a "can't play" card with Download.

## Rich text

- **`template-editor`** — A plain-paragraph editor for text with placeholders: typing @ or {{ opens a searchable list of tokens, the one picked becomes an atomic inline chip, and the value is plain text with {{id}} tokens; optional single-line mode and as-you-type replacements for formulas.
- **`text-edit`** — A Tiptap-based, markdown-first rich-text editor with no toolbar and no fill — caret-only as a document, or boxed with a subtle focus border: a slash menu for blocks, a bubble menu for marks and block types, GFM tables with a menu and drag grips, block drag handles, callouts and toggles, @ mentions, image and file uploads, a heading outline, comment highlights, portaled menus, and one onCommit path.

## Chat

- **`agent-activity`** — What an agent is doing, said one way everywhere (R15): Pulse while it thinks, Strike and the real step while it works, a still clock while queued, a still ✋ and Needs you, one settle when done, a still mark when it failed; a dot, an inline line, its small face in a state ring, or the face itself, breathing with a presence dot at its corner.
- **`agent-card`** — One agent from its digest: a character card with its face on a band of its hue and the card pattern, the role line, the week in a sentence and the one thing it needs from you; a list row, or a template tile.
- **`agent-directory-card`** — One agent in the directory: its name the card's one link, status and verified mark, where it lives, its job, example asks, apps, maintainers and Chat; a grid card or a list row.
- **`agent-edit-banner`** — The strip under a document's header after an agent changed it: the agent's face, "Edited by Claude, for Manoj · 3 changes · 2m ago", View changes, Approve, Undo and a dismiss — with the approving, undoing, refused, created and read-only states and the other agents behind +N.
- **`agent-panel`** — An agent on a record: identity, acting for, state with its actions, instructions, latest, reply and runs with Undo; plus slot, chip, badge and ring, on four states: Queued, Working, Needs you, Done. An agent's name and card are AgentName.
- **`agent-question-form`** — An agent asks one to five questions at once: options with their descriptions in view, the first recommended unless turned off, own words and a note per question, previews, steps and a review; and the read-only answers.
- **`answer-bar`** — The answers on a record opened from the Inbox: why it is here ("Needs you · reason") and the server's answers as small pills, the first primary. At the record's top on web (a hairline box); floating glass at a page's foot with two answers and the rest under ⋯.
- **`ask-card`** — The one card an agent uses to ask a person's OK: the server's choices in its order (never a filled primary), the preview of what it would send first, bundles answered item by item, and one muted line once settled.
- **`assistant-panel`** — The assistant's chat docked beside the page as a second card (the split view), opened from the global bar's Ask or ⌘J.
- **`chat-card`** — The chat's one card surface (ChatCard), one line of work (ChatRow) and a fold of work that opens and closes smoothly (ChatGroup).
- **`chat-chip`** — A compact pill for background work and counts on the chat card surface, with an attention tone that never fills.
- **`chat-composer`** — The box a person talks to an agent in, as a compound: an optional context strip, files above an auto-growing text, and an actions row with round + and @, the model, and a round Send that morphs into Stop.
- **`chat-menu`** — A menu with the chat's density: tight rows, a blue ✓ and a number shortcut in one right slot, submenus that open on hover or →.
- **`chat-message-parts`** — One agent turn from its AI SDK parts: live line or summary, work log, Subagents, answer, cards.
- **`chat-plan-card`** — A plan an agent wants approved, as a document inside the turn — steps, Will change, Won't, Needs your OK and what changed since the last version (ChatPlanCard) — and the line it settles into (PlanLine).
- **`chat-question-card`** — The agent's questions drawn whole — a pager, a close, the question as the title, full-width options with muted descriptions and no radios, Other, and a Next → / Submit button — with number keys (QuestionCard), and the line it settles into (QuestionLine).
- **`chat-request-card`** — An agent asking a person's OK, drawn from the server's stored offer: ChatRequestCard (Allow once, Always allow ▾ with its scopes, Decline with a note), RequestBundleCard for several asks at once, and RequestLine for a settled ask.
- **`chat-skeleton`** — A loading chat thread in its own shapes, and the round button back to the latest message.
- **`chat-subagents`** — A turn's Subagents as one block of rows that open beside the chat; BackgroundWork.
- **`chat-task-list`** — An agent's task list as the turn's progress, with reasons inside skipped rows.
- **`chat-user-bubble`** — The person's chat message: Markdown, images, a long message fading into Show more.
- **`chat-work-log`** — A turn's work as sentences: LiveLine, WorkSummary, WorkLog, ErrorRow, StuckRow.
- **`check-in-mic`** — The large mic of a check-in: 64px, primary at rest with Tap to speak and a keyboard switch; while it listens a stop square with two rings that follow the voice, the words above it as they come and the time under it.
- **`cited-list`** — An answer as numbered points, each a sentence followed by its sources as small muted chips — links by default, or any element through render.
- **`composer`** — The box a person talks to an agent in, as a compound: an optional context strip, files above an auto-growing text, and an actions row with round + and @, the model, and a round Send that morphs into Stop.
- **`composer-chip`** — A round toolbar chip for the chat composer: a toggle (Plan), a menu trigger with a chevron (the model), or read-only words, with an optional tooltip.
- **`context-panel`** — What fills a chat's context window, adding up to it: share, a segmented bar, a legend, what's left, Continue in a new chat.
- **`context-ring`** — How full a chat's context window is: a still 10px ring and its share, opening its ContextPanel on hover, focus or click.
- **`context-usage`** — How full a chat's context window is: a still 10px ring and its share, opening its ContextPanel on hover, focus or click.
- **`contributor-row`** — One Contributor on a task, a person or an agent: picture or face, name, an agent's state with After another agent and Start now while queued and its status line, and remove; plus the task's one-line summary of its agents.
- **`day-line`** — The one line a thread draws per day, and New since you left, which replaces the day line it lands on (New · Today); both carry data-turn for the thread rhythm.
- **`digest-group`** — One group in a digest: title and count, an urgent mark, a header extra, one group action, the caller's rows and a controlled Show N more footer.
- **`draft-block`** — An agent's draft to send — an email, Slack message or event, transparent with inline label and value rows, every field editable in place as the host allows, placeholders Send waits on — or a text, WhatsApp or Teams message to send from your own app.
- **`effect-pill`** — A small pill naming one plan step's effect (read, draft, change, send, remove, spend) with an icon, hued by reach; icon-only for narrow columns.
- **`file-preview`** — A file in a chat answer previewed on the chat card — Markdown formatted, a CSV's first rows, a PDF's first page, an image — with Download, Open and a reasoned error with Retry.
- **`helpers`** — A turn's Subagents as one block of rows that open beside the chat; BackgroundWork.
- **`made-card`** — A page, table, deck or file the agent made, shown in the thread as a compact transparent card: a neutral kind tile, the title, a quiet line, Open, and the first lines, rows or slide fading at the foot. Replaces FilePreview for what an agent generates.
- **`media-group`** — The pictures and videos one step made, laid out by count — one whole, two side by side, three in a row, four as a 2 × 2 grid, five or more as a carousel with a counter — each tile (MediaTile: block corner, hairline inside the picture) opening the nearest AttachmentPreview's one viewer, with one action row under the set: Save to Library · Use in… ▾ · Make variations.
- **`memory-group`** — What an agent remembered in one turn, as one quiet fold — Remembered 3 things · Personal memory — with Undo and Edit per note.
- **`message-media`** — An agent message's media in place: an image grid (one to four, then +N) opening a lightbox, a frame strip of a clip's stills with m:ss that plays from the moment, an inline video player, file previews, and a skeleton while a file part streams.
- **`message-parts`** — What an agent's answer is made of beyond its text: steps, a plan checklist, status and notice lines, changes with Undo, an Ask divider, sources, the disclaimer, actions, a version switch and a fold.
- **`model-effort-menu`** — A chat's model and effort as quiet text opening one compact menu: models with numbers, an Effort submenu, More models.
- **`placeholder`** — A gap in a draft you're about to send: muted words on a faint wash with a solid underline until it is filled, then the value in ink; pressing it opens its picker, whose open state it wears.
- **`plan-card`** — An agent's plan put to the person: goal, steps with effect pills and touches, assumptions, won't do, will ask, risk, a version diff, per-step comments, four answers and settled lines.
- **`question-card`** — An agent asks one question at a time: dots and "2 of 3", grouped option rows with inset dividers, Recommended and a fallback date only when sent, Something else in place, Skip and Next, then Send or Send all. Thread mode settles into a line; form mode takes several answers, own words and a note; QuestionAnswers reads a form back.
- **`question-option-row`** — One answer to a question as a full-width row: 48px, a hairline round it, an unread-blue tint and accent hairline on hover and when picked, and its number key on the web.
- **`record-card`** — A record a chat points at or an agent made — kind icon, title, one meta line and status — the whole card opening it, in default and compact sizes, with a quiet unavailable state for a deleted or unknown record.
- **`record-changes`** — The records an agent created or changed in a reply, one line each: the record's mark, its name, what happened, and Undo — Redo once undone, a chevron that opens it once it can't be undone. Transparent with a hairline and inset dividers.
- **`request-card`** — Something an agent asks in a thread or a task (a permission, a reminder, a blocked step, an agent ask): the server answers as small pills, a permission grouped into Allow and Deny, Waiting for someone else, and one settled line.
- **`resource-pill`** — The person's own thing in an answer — its type icon and real title as an inline chip — never a numbered source.
- **`review-block`** — Changes an agent proposes, before → after per field, with Apply, Edit and Discard, a pickable list and per-row results.
- **`routine-row`** — One routine in a list: name and schedule, the next runs, owner and destination, the last run, Run now and a ⋯ with Skip next and Pause or Resume.
- **`run-timeline`** — An agent run's steps in the chat work log's anatomy: per-step cost, the permission decision with Why?, Undo, delivery unknown, nested subagent steps, one live bolt for the run and folding of long tool runs.
- **`run-usage`** — What one agent run used: a chip under the answer (steps, context, cache, optional money), a panel by model with cache per step and Subagents, and a table with one row per model call.
- **`scan-review`** — One scanned business card reviewed before it becomes a contact: the photo, the fields read from it with "Check this" on anything unsure, the duplicate line (Update {name} with what changes, or Add as new), Save and Discard; reading, saving, error and unreadable states.
- **`shell-assistant`** — The assistant's chat docked beside the page as a second card (the split view), opened from the global bar's Ask or ⌘J.
- **`side-chat`** — A side thread over a thread with Add to thread, its closed line, the composer button and the agent's prompt line.
- **`source-list`** — The web pages an answer cites: a quiet Sources fold of one-line numbered rows, the citation card and the MarkdownView wiring.
- **`status-glyph`** — One glyph per state in agent UI: ✓ done in the blue accent, ◌ not started, ◐ running (still), ⊘ skipped, ✗ failed, ✋ needs you in the body ink.
- **`svg-block`** — An svg fence drawn as an image from a blob URL, so nothing in it runs; the svgBlockView entry.
- **`svg-image`** — An svg fence drawn as an image from a blob URL, so nothing in it runs; the svgBlockView entry.
- **`task-list`** — An agent's live checklist for a longer job: the live item and up to eleven to do in view, finished items (and groups, members nested) folded into one N done row and the rest into +N more, each fold opening in place, a waiting badge, Subagent progress, and a sticky progress bar.
- **`text-spinner`** — The one inline text loader: a dot-matrix bolt as tall as capital letters, Strike while working and Pulse while waiting, CSS only, a still bolt under reduced motion.
- **`thread-actions-menu`** — A thread page's one ⋯ in a fixed order: Rename · Add to favourites · Notify me when done · Share · Export thread · Save to… · Thread details · Mark as unread · Stop · Resolve · Delete (Leave when shared); a temporary thread hides what it can't do and an item without its callback is not shown.
- **`thread-block`** — The reply-block family's one frame (ThreadBlock) with its settled line, one line of work (ChatRow), a fold of work (ChatGroup), and a conversation thread's line (ThreadLine, ThreadStateLine, ThreadMark) with its fixed words in labels (ThreadLabels).
- **`thread-message`** — A person's message in a thread on its side (yours in the agent's tint), the agent scope, an agent reply's actions, the quoted-reply chip, the sticky day divider and Jump to latest with its count.
- **`thread-request-card`** — An agent's permission request in a thread: Allow once, Always allow and Block in two widths, Decline with a note, and its settled line.
- **`thread-row`** — One thread in a list: two lines, one status, an origin mark, an automation row and ⋯ actions in a fixed order; with a conversation state, the thread's mark, a third state line, Stop/Resolve/Reopen on hover and labels for every fixed word.
- **`thread-skeleton`** — A loading chat thread in its own shapes, and the round button back to the latest message.
- **`thread-task-list`** — An agent's task list as the turn's progress, with reasons inside skipped rows.
- **`tool-call-chip`** — An agent-activity chip — tool action label + muted result meta, optionally rendered as a button.
- **`tool-permission-list`** — What an agent may do with one source's tools: Always allow, Needs approval or Blocked for All tools, per class and per tool, followed answers muted, Use the default, locks, an admin's lock toggle, an Applies to switch and the rules at this layer.
- **`typing-placeholder`** — A prompt's hint that types the person's own example asks one after another (each types in, holds, then clears), starting on the first whole; under reduced motion the first example stays, still. useTypingPlaceholder gives the same text for a field's own placeholder (ComposerInput, InputGroupInput typePlaceholder).
- **`work-chip`** — A compact pill for background work and counts on the chat card surface, with an attention tone that never fills.
- **`work-log`** — A turn's work as sentences: LiveLine, WorkSummary, WorkLog, ErrorRow, StuckRow.

## Communication

- **`attachment`** — A file chip / thumbnail card for chat, record-file and upload-queue surfaces — media slot, name + meta, idle/uploading/processing/error/done states, determinate progress, a muted tile, an actions row, a full-bleed trigger, and a scrolling or grid group.
- **`bubble`** — A chat speech bubble - 5 token-driven variants (filled for a person, ghost for an agent's plain reply), start/end alignment, interactive content, and a floating reactions chip.
- **`marker`** — An inline conversation marker - status lines, system notes, and labelled dividers. 3 variants, Base UI render-polymorphic.
- **`message`** — Layout primitives for a conversation row - avatar anchoring, content column, header/footer slots, start/end alignment. Server-safe.
- **`message-scroller`** — An auto-scrolling conversation viewport (not virtualised) - pins to the latest message, preserves position on prepend, tracks the anchor, and a floating scroll-to-end button.
- **`questionnaire`** — A guided one-question-at-a-time form — choices, freeform answers, skip, shortcuts, validation, resume and conditional items, built on the @shadcn/react questionnaire state machine.
- **`transcript`** — A timestamped, speaker-labelled transcript on MessageScroller's primitive - turns with a coloured speaker dot, the line playing at currentTime followed with a Back to current line button, seek from each timestamp, highlighted announced search, renaming a speaker from any turn, and progressive mounting of long transcripts.

## Marketing

- **`marquee`** — A row that drifts slowly and never ends, for the apps you can connect. It stops under the pointer, the focus and off screen; under reduced motion it is one wrapped, still row.
- **`terminal`** — A dark mono command block with a phosphor prompt glyph and a composed copy button.

## forms

- **`activity-type-chips`** — The type chips at the top of Log activity: the workspace's activity types in its order, an icon and a name each, one chosen and filled. Wraps; scrolls sideways on a phone width. ACTIVITY_TYPE_ICONS maps the seed keys to their icons.
- **`address-input`** — One address in parts — two lines, city, state, the postal code (PIN code, ZIP code) and the country with its flag — a new address in the default country.
- **`avatar-picker`** — A person's avatar that opens a dialog to upload, change or remove their photo — the file is staged in a 128px drop circle and saved only on Update.
- **`destination-picker`** — Choose where something goes — spaces, their folders, recents, search, refusals with a reason.
- **`domain-input`** — One domain: a pasted URL becomes its bare host, a company's domain refuses free mail (normaliseDomain), its refusal's words under it.
- **`email-input`** — One email address, checked with normaliseEmail on blur and Enter (the HTML rule with a dot in the domain), its refusal's words under it.
- **`multi-value-field`** — Several values of one kind, primary first: the host's input per row, a label per value, Primary on the primary row, Make primary and Remove in each row's ⋯, and Add — one empty row when there are none.
- **`phone-input`** — One phone number: a country picker with flag and dial code (search by name, code or dial code; the default and recent countries first), then the number — a typed + code picks the country; checked with parsePhone and formatted on blur and Enter, its refusal's words under it.
- **`range-picker`** — The analytics range control: the presets and always Custom range (within the last 365 days), Compare to previous period, and the note that days are counted in the workspace's time zone. Its value is AnalyticsRange, the object agents' tools take.
- **`record-picker`** — Pick records of the kinds the app passes in — search, kind filter, recents, folder browsing, refused rows — in a popover or a dialog.
- **`suggestion-chip`** — A value the app proposes: a dashed SplitChip reading "Suggested: {label}" with a sparkle, a click or Enter to accept, × or Backspace to dismiss, an optional muted reason; pending is busy, disabled takes no action.
- **`upload-panel`** — The uploads card pinned bottom-end: a header naming the batch with time left, file and folder rows with progress rings, failures with Retry, interrupted rows with Choose file and destination links, a done card that dismisses itself, a confirm before cancelling, and a bottom sheet on phones. Controlled; the host engine uploads.

## action

- **`new-button`** — The page's one create button, reading New {thing}: a split button or one New menu only when the page creates more than one kind, a compact pill on phones.
- **`round-action`** — One of the few things a person does most with a record: an icon on a round ground with its word under it, a button or a link.

## ai

- **`record-brief`** — A record's AI brief: two sentences in Geist Sans body text on where things stand and what is next, streamed on first generation, with Updated and regenerate, sources on hover, up to two suggested actions and an agent's change with Undo, led by a 2px rule with no box.
