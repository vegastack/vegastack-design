# Feedback parts

<!-- GENERATED from the design system's component contract. Do not hand-edit. -->

- `action-bar`: A floating bar of contextual actions tied to transient state — N selected, unsaved changes, a batch operation in flight. The host owns the state; the bar shows status and actions. Not for: Transient outcome notifications (toast), page-level primary actions (PageHeader), or owning selection — the host's list keeps selectedIds.
- `alert`: Persistent, in-page status messages — info, success, warning, or error context tied to surrounding content. Not for: Transient feedback after a user action — use a toast instead.
- `change-review`: The review step before a change that touches many records: an edited family, a generate run, a bulk edit, a restore. Not for: An agent's proposed tasks in a thread (ReviewBlock), two versions of a text (DiffView), or a plain yes or no (ConfirmDialog).
- `connect-notice`: An app asking for access, a sign-in hand-off, connecting an account, an expired or cancelled link. Not for: A dialog inside the app (Dialog), an empty list (Empty).
- `feature-intro`: The first visit to a module or feature, shown once per person, then the module. Not for: Onboarding with steps (MultiStepForm) or an empty module (Empty).
- `job-panel`: Work that outlives the action that started it: an import, an export, a change to many rows, one or many uploads. Mounted once in the app shell, so it survives navigation. Not for: Something that is done at once (Toast), a file inside a composer (Attachment), choosing files (Dropzone), or an agent's own steps (WorkLog).
- `list-error`: A list, table or feed whose first page failed to load, in place of its rows. Not for: A later page that failed (LoadMore reads Retry), a form error (FieldError), or a page that failed as a whole (the app's error page).
- `progress`: Completion of a measurable task — uploads, multi-step forms, onboarding. Not for: Indefinite waits (Spinner) or radial percentage display (out of scope).
- `provider`: Once, around your app root (layout.tsx) — every VegaStack component below it gets dark mode, working toast() calls, shared tooltip delays, and direction context. Not for: Anywhere below the root, or a second time — the bundled Toaster is a mount-once portal; pass toaster={false} if you must render your own.
- `selection-bar`: A list with selection and bulk actions: the count, Select all matching, two primary actions, ⋯ and × to clear. Not for: Unsaved changes or batch progress (ActionBar), or owning the selection — the host keeps the ids and decides what all matching means.
- `skeleton`: Reserve layout space while content loads to avoid layout shift. Not for: Indeterminate progress with no known layout (Spinner) or determinate tasks (progress bar).
- `spinner`: Signal an indeterminate, in-progress load — inside a button or a loading region. Not for: Showing measurable progress (progress bar) or a skeleton-able layout (skeleton).
- `status-line`: One line of status inside a record header — processing, a failure with its reason and Retry, a quiet notice. Not for: A page-level message with a title (Alert) or a transient confirmation (Toast).
- `toast`: Brief confirmations of an action — 'Saved', 'Copied', 'Invitation sent' — and the loading → success/error arc of an async one. Not for: Errors the user must resolve, destructive confirmations, or essential info — use inline copy or a Dialog.
