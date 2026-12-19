---
"@vegastack/ui": minor
---

🔧 **Override roots** (DS-2.31): each part exports its skeleton (`PageHeaderSkeleton`, `ItemSkeleton`, `CardSkeleton`, `TableSkeleton`, `RecordPanelSkeleton`, `RowPageSkeleton`; `SkeletonText` takes `size` and defaults to one line, API-67). Body slots (`CardContent`, `SheetBody`, `ResponsiveDialogBody`, `CollapsibleContent`, `TabsContent`) are columns 16px apart with a `gap` prop; `ItemContent` is `min-w-0` and `ItemTitle` takes `lines`; `AlertAction` gap 2; `FieldCounter` self-end (LAY-34). `TableHead`/`TableCell numeric` (API-68), `CollapsibleTrigger variant="disclosure"` (API-69), `Button variant="inline"` (API-70), `AppLink variant="quiet"`, `DataList stagger` (once), `InputGroup` on the page ground (COL-36). `SettingsCard` is one tonal look on `bg-surface` without the edge (`variant` ignored until R2) and `SettingsCardContent` holds non-row content. `PageHeader` takes `toolbar` (`ListPageHeader` merged in; the old part stays until R2).
