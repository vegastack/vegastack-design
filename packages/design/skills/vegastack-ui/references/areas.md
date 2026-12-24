# Which parts make up an area

Page anatomy (what goes where) is in the vegastack-pages skill; this is the parts and the props that
matter.

- **A page:** `Shell` › `ShellMain` › `ShellPage` (`size` from the app's one `definePageWidths` map) ›
  `PageHeader` › `ListToolbar` › `DataList` › the `Empty` tier that fits.
- **A record:** `RecordLayout` with one side panel, `RecordPanel`; facts in `PropertyList`; the body is
  `ScopeTabs` and panels with no card around them. From a list it opens in `Peek`. A value edited in
  place is `EditableCell` (`variant` `cell` or `heading`, `onSave` returns a promise), not a styled
  `Input`.
- **Settings:** `SettingsSection` › `SettingsCard` › `SettingsRow`. A row that opens something takes
  `href`, not a button inside it. One row alone is a `SettingsCapsule`, a limit a `MeterRow`, the
  account a `SettingsAccountCard`.
- **Signed out** (sign in, password, second step, unsubscribe): `SignedOutFrame` with one
  `SignedOutMoment` and a `SignedOutPanel`. A code someone was sent is `OneTimeCodeInput`. A connect or
  expired-link page is `ConnectNotice`.
- **A thread:** `ThreadMessage` (`typeScale="chat"`; your bubble takes the agent's colour, COL-35),
  `ReplyRow` under a reply, `WorkLog` for working and steps (one plain live step, the timer after 5 s),
  `DraftBlock` (Send stays disabled while a `Placeholder` is left), `RequestCard`, `QuestionCard`,
  `PlanCard`, `MadeCard`, `RecordChanges`, `MediaGroup`. An agent's brief, result or question may open
  with `Illustration` (`thread-brief`, `thread-result`, `thread-question`).
- **The composer:** `Composer` with `target={agent}`, preselected in the @ picker, and
  `ModelEffortMenu` after + in its open row, in a `ComposerDock` with `ThreadJumpToLatest`. It rests at
  one line; nothing about the agent sits above or under it. A comment is the same box without a model
  (`CommentComposer`). A hero input cycles examples with
  `typePlaceholder` (MOT-18).
- **Spaces and projects:** `PlaceCard` in a grid, `PlaceTree` in the Spaces column, `PlaceChip` for
  where an item lives. Updates are `UpdateStream` with `UpdateComposer` and `HealthPicker`; comments
  and changes `CommentStream`; who can see it `MemberList`; a form's milestones
  `MilestoneList editable`; an empty space's start card `FeatureIntro compact`.
- **Library:** the home opens with `HeroBand` and `HeroBandInput`; `TemplateCard` starts a page. A page
  is `DocumentLayout` with its text at `typeScale="document"`, `VersionList` for history and comments
  anchored in `RecordPanel`. A table that is the page is `DataGrid embedded bare`; a file that is the
  page is `FileViewer mode="page" fill`.
- **Form choices:** two to four options that need a sentence are `ChoiceCard`, a few of a word or two
  `ChoiceChip`; picked images are `ImageTile`.
- **Smart input:** `FillValue`, `Underline`, `DecisionLine`, `Pick` (`PickSheet` at phone width).
- **Pictures:** a space, project, collection or product is `Cover`: one crop, no words on it, no hover
  movement.
