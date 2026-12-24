# Communication parts

<!-- GENERATED from the design system's component contract. Do not hand-edit. -->

- `attachment`: File and media tiles on any surface: chat attachments, record files, upload queues — a chip or thumbnail with name, size, lifecycle state, determinate upload progress (AttachmentProgress), a muted tile for a file no longer in use, and remove or download actions; AttachmentGroup lays them out as a scrolling row or a grid. Not for: Acquiring files (drop, browse, paste) - that is Dropzone; Attachment renders the files after acquisition.
- `bubble`: The speech surface inside a Message - sent/received styling, reactions, interactive bubbles. Not for: Non-conversational callouts - use Alert or Card.
- `marker`: Annotate a thread inline - a merged/status line, a date divider, or a small action row. Not for: A standalone status chip outside a conversation (use Badge) or a full banner (use Alert).
- `message`: Lay out a chat/AI conversation row - compose Avatar, Bubble, and Marker as children. Not for: A non-conversational list row - use a plain layout or Data List / Settings Row.
- `message-scroller`: A live chat/AI thread that must auto-scroll, keep its place when older messages load, and offer a jump-to-latest control. Not for: A short, static list that fits without scrolling - use Message inside a plain container or Scroll Area.
- `questionnaire`: An onboarding, survey or intake flow that asks one question at a time, validates each answer, and can be resumed. Not for: A conventional form where every field is visible at once — compose Field with the form primitives instead.
- `transcript`: The text of a recording - a meeting, call or interview - read alongside its player: timestamped speaker lines that follow playback, seek on click, and can be searched. Not for: A live chat or AI thread that pins to the newest message (MessageScroller with Message), or a chronological record of events rather than speech (ActivityFeed).
