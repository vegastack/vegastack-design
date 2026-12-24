# Layout parts

<!-- GENERATED from the design system's component contract. Do not hand-edit. -->

- `aspect-ratio`: Reserve a fixed ratio for media — a video embed, a cover image, a map tile — so the layout does not shift as it loads. Not for: Content whose height must follow its text; use ordinary flow instead.
- `board`: Cross-column card movement — pipelines, kanban, staged workflows — where the host owns ordering and the move can be refused by a server gate; lanes may be partially loaded (count shows the total) and cards may be links to their records. Not for: Single-list reordering (sortable-list), tabular data (data-list/data-grid), or static column layouts with no movement (plain Cards in a flex row).
- `direction`: Rendering a right-to-left subtree, or reading the active direction inside a component. Not for: Setting the document direction — that is the `dir` attribute on <html>.
- `document-layout`: A page people read and write as a document (a wiki page, a spec, a public page, a version's full view): the text at a calm measure with a contents list and a comment margin when there is room, and its loading skeleton on the same grid. Not for: A record page (RecordLayout), a form or settings page (ShellPage size="form"), or a list.
- `hero-band`: The top of a module's home that starts with one question and one field (Library). Not for: A page's title (PageHeader); a module with nothing in it (Empty); its first visit (FeatureIntro).
- `hero-surface`: The one ground with colour of a screen: Home's check-in card, a first-run or creation hero, the download page. A main page's header takes it through PageHeader ground. Not for: More than one per screen, a record or list card (Card pattern), a dense surface, or an empty state (Empty).
- `record-layout`: A record page (a task, a meeting, a page, a company): the work in one main column, and its reference material (Details, Transcript, Files, Versions, Activity, Ask) in one side panel opened from the strip. Not for: A list page — a row opens in Peek; a page with no record (a dashboard) — use ShellPage alone.
- `resizable`: User-adjustable split layouts — code editor panes, sidebar + content, inspector panels. Not for: Fixed layouts, or layouts that only need to collapse/expand (Collapsible) without a drag/resize affordance.
- `scroll-area`: Bounded panels whose content overflows — sidebars, log viewers, modal bodies, chat histories. Not for: Whole-page scrolling, or content that already fits.
- `separator`: Divide distinct sections of content, menus, or toolbars. Not for: Pure spacing between elements — use margin/gap.
- `settings-capsule`: One settings row that stands alone at the end of a page. Not for: Two rows or more (SettingsCard).
- `settings-row`: Settings/preferences screens — titled sections, bordered cards, label/description + control rows, and a rows × channels matrix (Push / Email) of switches. Not for: Free-form content surfaces (Card), data tables, or complex multi-field forms.
- `shell`: The app's frame: the global bar, the rail of modules, a module's column, the page's top bar and the page, on every width from a 320px phone to a wide desktop window, in the browser and the desktop app. Not for: Sign-in, public and marketing pages (no shell), or a region inside a page (use a grid or ResizablePanelGroup).
- `signed-out-frame`: Signing in, a new password, two-factor setup, connecting an app, a link that stopped, an unsubscribe. Not for: Any page inside the app (Shell), a page that is missing or closed there (Empty with its sketch).
- `top-bar`: The shell's top row (Shell's globalBar), in the browser and as the desktop app's title row. Not for: A page's own header and actions (ShellTopBar), or a phone's top row.
