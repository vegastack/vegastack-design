---
"@vegastack/ui": minor
---

🧩 `ShareDialog` takes `publishWarning`, a node shown under the Publish row (a warning only: it never disables or confirms anything), and `onPublishShown`, called each time the Publish tab shows while the dialog is open, so a host loads Publish-only reads such as that warning only then.

🧩 `ShareDialog` invite fields can be controlled: `message`/`onMessageChange`, `invitees`/`onInviteesChange` and `inviteLevel`/`onInviteLevelChange` (each the dialog's own state when its value is omitted), and `inviteAssist` renders the host's line under the message in invite mode.
