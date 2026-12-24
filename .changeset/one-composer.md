---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🧩 One composer. `Composer` is a plain white box that rests at one line and opens to the text over one row: +, the model and effort, the mic and Send. It is one box that changes size: it grows from its foot, the row stays put and the text glides to its place; under reduced motion it fades in place. No purple, grain or glow, and nothing under it.

- **+** opens your rows with `ComposerMentionItem`, which opens the mention list beside the menu, from the same `mentions` that typing `@` reads. Both stand over the box and never cover it.
- **Model and effort:** `ModelEffortMenu` stands after + (`ComposerActionsStart`) while the box is open: the provider's logo, a line, the Default tag, More models by provider, and the effort in one row. Max is purple, with `maxNote`.
- **Files:** a picture is a thumbnail; any other file is a card with its coloured type icon, name, type and size, "Uploading 62%", or "Didn't upload" with Try again. Sent messages use the same card (`FileLine`), with the `size` of a `ThreadMessageFile`.
- **What goes next:** `steers` stand in a strip behind the top of the box, with `onTakeBack`; `ComposerHandle.prepend` puts the words back ahead of what is half typed.
- **Speaking:** words not settled yet are grey, never italic, here and in `CheckInMic`.
- **A box that posts:** `lead`, `hint`, `maxLength`, `size="sm"`, `ComposerCancel` and words in `ComposerSubmit`.
- `ComposerAttachments rest="hide"` and `ComposerAddButton rest="hide"` show only once the box is open. `composerRestClasses` is the resting line's size, for a plain field in its place.
