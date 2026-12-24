# Rich text parts

<!-- GENERATED from the design system's component contract. Do not hand-edit. -->

- `template-editor`: Marketing or description text built from spec placeholders ("Recessed @Power downlight with @Efficacy…"), stored as {{id}} tokens a renderer fills in. Not for: Formatted rich text (TextEdit), plain text with no placeholders (Textarea), or a single-line value (Input).
- `text-edit`: Comments, notes, summaries and documents stored as Markdown (format="markdown") or HTML — with @ mentions, uploads, callouts, toggles, an outline and comment highlights for page editors; in-place editing of a MarkdownView (the read view is the editor until first edited). Not for: Plain single-line input (Input) or collaborative real-time docs (deferred text-edit-collab).
