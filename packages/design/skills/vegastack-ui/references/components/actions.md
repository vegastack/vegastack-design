# Actions parts

<!-- GENERATED from the design system's component contract. Do not hand-edit. -->

- `button`: Any clickable action — submit, confirm, destructive, etc. Not for: Navigation to a URL — style the link with buttonVariants(): <Link href className={buttonVariants({ variant, size })}>.
- `button-group`: Join related controls into one unit — a split action, a segmented action bar, an input with a leading or trailing control. Not for: A single selection among peers (ToggleGroup) or unrelated actions that only happen to sit together.
- `copy-button`: Copy a short opaque value — API key, invite link, ID, snippet — with clear confirmation. Not for: Long-form content to read/edit, or when there is no discrete value to copy.
- `quick-actions`: Home's row of the actions each person picked, and the sheet where they pick and order them. Not for: A page's own actions (the page bar), a list of records to return to (RecentStrip), or a menu of commands (DropdownMenu).
- `reference-chip`: A record's long system reference in its header, details or a table. Not for: A value with its own copy icon (CopyButton), a link to a record (RecordChip).
- `round-action`: Two to four everyday actions under a record's name: Call, Message, Email and Log on a contact. Not for: A page's one primary action or a toolbar (Button), or a menu of ways to reach someone (ContactMenu).
- `toggle`: A binary on/off control that persists — bold/italic, mute, pin. Not for: One-shot action (Button) or mutually-exclusive options (ToggleGroup/RadioGroup).
- `toggle-group`: An immediate view or scope switch over the same content (Mine | Team, Grid | List) — pass deselectable={false} so one item always stays pressed — or related toggle buttons such as formatting; wrap lets a long option set fall onto rows on a narrow screen. Not for: A form value (RadioGroup), swapping page regions (Tabs), moving between URLs (links), or a single on/off control (Toggle/Switch).
