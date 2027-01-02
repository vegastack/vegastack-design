---
"@vegastack/ui": minor
---

🔧 Logo and ConnectionIcon: an email's Gmail, Outlook or Mail mark at one size beside text

- `Logo` and `ConnectionIcon` take `plate={false}` for a logo beside text on one line: no tile, and the logo at the icon's size. A Google or Microsoft product's artwork fills the box, since its file carries its own margin, so Gmail and Outlook read as large as a lucide icon of the same size (16px in a row, 20px in a card's header) instead of about two thirds of it.
- `ConnectionIcon` takes `fallback`, the icon for a connection with no logo of its own (`connectionKey={null}`, or a key that names no app, such as `vegastack`), drawn in the same box: an email from no mailbox shows `Mail` at the logo's size, not a plug.
- `DraftBlock`'s header and its settled line ("Discarded at 8:33 PM") and `InboxItem`'s `via` draw the app's logo alone at the icon's size. An email sent from VegaStack shows `Mail` there, not a plug.
- Outlook's artwork, which fills less of its canvas than Gmail's, draws 12% larger in `Logo`, so the two read at one size on a plate and alone.
- The unplated fallback icon is muted, as an icon beside text is; the Inbox row draws its app logo at 14 px, as its other meta icons.
