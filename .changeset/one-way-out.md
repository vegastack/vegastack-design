---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🧩 **A form's sheet on a phone has one way out, its ✕.** A quiet `DrawerClose` or `ResponsiveDialogClose` in the footer that says "Cancel" or "Close" is hidden while another button stands beside it, `FormDialog`'s own included. It stays when it is the only button, when it is drawn as the footer's action, when its words say more than ✕ does ("Not now", "Skip", "Done"), in a sheet with no ✕ (confirmations and questions), and on every wider layout.

The ✕ does what that Cancel would: it asks about unsaved changes, is off while the Cancel is `disabled`, and runs its `onClick`. A Cancel written as a plain `Button` that closes the sheet itself can't be recognised, so it stays on screen: write it as `<ResponsiveDialogClose render={<Button variant="secondary" />} disabled={saving}>Cancel</ResponsiveDialogClose>`, or `DrawerClose` in a `Drawer`. A test that presses a phone sheet's Cancel presses "Close" instead.
