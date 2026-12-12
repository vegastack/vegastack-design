# Composition patterns

How forms, overlays and the other recurring shapes are put together.

- **Forms are composed, not configured** — `Field` is layout and copy: `FieldLabel`, the control,
  then `FieldDescription` and `FieldError` as CHILDREN. There is no `label`, `description` or `error`
  prop. `Field` wires the control through Base UI Field — the label's `for`, the description and
  error ids in `aria-describedby`, and `aria-invalid` from the Field's `data-invalid` — so pass ids
  only to override; an explicit `aria-*` prop on the control merges with the Field's, it does not
  replace it. Write `data-invalid` / `data-disabled` on the `Field`, not by hand on the control. `FieldError` is `role="alert"`, carries a leading icon so an
  error is never colour alone, and takes either children or an `errors` array it de-duplicates.
  react-hook-form's `register` wires straight to the control; there is no `Controller` indirection.
- **A set of related checkboxes is a `FieldSet` + `FieldLegend` + one `Field` per option** — that is
  the composition upstream documents, and it is what `Checkbox`'s own docs page shows. Compute
  `checked` / `indeterminate` for a select-all parent in your own state, as the Table example does.
- **Click-to-edit is `useInlineEdit`** — draft, commit, cancel, focus restoration and the
  double-commit guard, with no opinion about the editor or the display. `EditableCell` is built
  on it.
- **Overlays** — enter/exit is driven by `data-starting-style`/`data-ending-style` on the popup root,
  inside a portal + positioner. Theme, toast, tooltip, and direction providers all come from
  `<VegaStackProvider>`; your app root needs `isolation: isolate` or portaled popups can render under
  page chrome.
- **Compound parts are flat exports** — `import { DialogTrigger, DialogContent }`. There is no
  `Dialog.Trigger`: the parts are separate named exports, never sub-properties of the root.
- **Polymorphism** uses Base UI's `render` prop, never Radix's `asChild`.
- **A link that looks like a button is a link** — one recipe:
  `<Link href="…" className={buttonVariants({ variant, size })}>`. Never
  `Button render={<Link/>} nativeButton={false}`: Base UI sets `role="button"` on a non-native
  element, so navigation announces as an action. `buttonVariants` comes from a module with no
  `'use client'`, so a Server Component uses it directly.

- **Dates & times come from one module** — `@/lib/date-time` (plain functions, server + client)
  and the `RelativeTime` / `DateTime` / `Duration` / `DueLabel` components in
  `@/components/ui/relative-time`. Never `toLocaleString`, a hand-rolled "minutes ago", or a date
  library. Pick by surface: updated/last-activity columns → `formatRelative` ("2m"); created/due
  dates → `formatDate` ("Today", "Mon", "Sep 25"); detail/audit rows → `formatDateTime`
  ("Sep 25 · 2:30 PM", `separator: "comma"` inside sentences); hover tooltips → the components'
  built-in `formatTooltip` ("Sep 25, 2026 · 2:30 PM IST"); due chips → `formatDueLabel` /
  `<DueLabel>` (tone overdue/soon/normal); lengths → `formatDuration` ("1h 15m", `clock` for
  players); schedules → `formatDateRange` / `formatTimeOfDay`; feed/inbox headers → `groupByDay`.
  Pass the viewer's `timeZone` (the `tz` cookie via `getTimeZone(cookie, orgZone)` on the server,
  `useTimeZone()` on the client; render `TimeZoneScript` + `TimeZoneProvider` once at the root).
  Pass a serialized request timestamp as `TimeZoneProvider.referenceNow`; groups, due badges and
  picker presets read the same live epoch clock via `useDateTimeNow()` from `relative-time`.
  `DateTime` and `DueLabel` share it too; explicit `DateTime.options.now` stays controlled.
  It is `undefined` during SSR without that reference; render affected date content pending rather
  than reading a separate render-time clock. API/JSON output stays ISO.
