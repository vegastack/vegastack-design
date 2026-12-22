---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🔧 `Logo` and `ConnectionIcon` show Google Workspace, Gmail, Google Drive, Google Calendar, Google Contacts, Microsoft 365, Outlook and OneDrive as their own logo only: while it loads or if it fails there is no letter and no blank plate, and the space keeps its size and accessible name (`data-state="empty"` on `Logo` for a site icon). `ConnectionIcon` takes `google`, `google_workspace`, `microsoft_365`, `outlook`, `outlook_contacts`, `microsoft_calendar` and `microsoft_contacts`; the suites draw Google's and Microsoft's official marks. Those two marks are now transparent PNGs, artwork unchanged, so they sit on any background; the phone gets `assets/brands/google.png` and `assets/brands/microsoft.png` with `kBrandPngMarks` to name them, and keeps their SVGs. Every other provider, company and custom connection keeps its fallback.
