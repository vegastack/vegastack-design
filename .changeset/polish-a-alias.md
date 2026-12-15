---
"@vegastack/ui": minor
---

⚠️ **One spelling per prop: compatibility aliases removed.** Rename on pull:

- `MembersStack`: `variant` and the `MembersStackVariant` type are removed. `variant="members"` → `mode="access"` (the default); `variant="viewers"` → `mode="viewers"`, or `RecordViewers`. The trigger's `data-variant` is now `data-mode`.
- `DataGrid`: `columnDividers` is removed; use `columnLines`.
- `RecordPanelTrigger` and `RecordPanelTriggerProps` are removed (in `record-layout`). A phone's Details is `RecordPanelToggle` (▥) in `PageActions`' `panelToggle`, which opens the Details sheet.
- The `use-list-nav` registry item (`useListNav` and its `UseListNav*` types) is removed. Call `useRovingFocus({ orientation: "both", … })` from `use-roving-focus` with the same options (`count`, `columns`, `rowLengths`, `homeEndScope`, `defaultActiveIndex`, `disabled`, `shouldHandle`); the return value is the same shape (`UseRovingFocusReturn`). Delete `components/ui/use-list-nav.ts` from the app.
