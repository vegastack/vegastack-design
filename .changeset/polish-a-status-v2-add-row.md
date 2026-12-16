---
"@vegastack/ui": patch
---

🐛 **Add-row actions, form gaps and the phone placeholder.** New `add-row` lib: `addRowButtonProps` (ghost, `sm`, ink, with a leading `Plus`) and `addRowHangClasses` (`-ms-2.5 -my-1.5 self-start`: the + sits on the fields' edge and the 28px target takes 16px of layout). `MultiValueField`, `FormDialogOptional` ("Add address" is ink now, not muted), `OptionListEditor`'s footer (was outline), `MilestoneList` and `DataGrid`'s new row (were muted) and `StatusGroupEditor`'s "Add status" all use it, so a FormDialog's one 20px section gap is no longer doubled after an "Add …". `PhoneInput`'s number shows the selected country's example as it is typed after the code ("98765 43210" for IN; new `phoneExample` in `contact-values`) unless a `placeholder` is passed.
