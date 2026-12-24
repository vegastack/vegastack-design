---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
---

⚠️ One composer, in your app:

- `Composer`'s `variant` and `rest` are gone: it always rests when empty, unless `holdOpen`. `composerSurfaceVariants` takes no focus fill.
- `ComposerMeta`, `ComposerMetaButton` and `ComposerMentionButton` are gone: put `ModelEffortMenu` in `ComposerActionsStart` and `ComposerMentionItem` in `ComposerAddButton`'s `menu`.
- A steer is `{ id, text }`; `onCancelSteer` is `onTakeBack`.
- `ComposerInput`'s `typePlaceholder` takes `{ examples }` only.
- `ModelOption` is `{ id, name, line, provider, isDefault }`; `readOnly` is a boolean. `recommended`, `available` and the number keys are gone: leave out a model someone can't use.
- `FileTile` and `FileGlyph` have no `mono`.
- The `glow-presence` utility is gone, and `composer-glass` is `composer-narrow`.
- `CommentComposer`'s `compact`, `viewer`, `replyingTo`, `onCancelReply` and `hasFiles` are gone (it always rests); `files` is data (`ComposerAttachment[]`), not elements. `UpdateComposer` follows.
