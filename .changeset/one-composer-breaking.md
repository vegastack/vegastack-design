---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
---

⚠️ One composer, in your app:

- `Composer`'s `variant` and `rest` are gone: it always rests when empty, unless `holdOpen`. `composerSurfaceVariants` takes no focus fill.
- `ComposerMeta`, `ComposerMetaButton` and `ComposerMentionButton` are gone: put `ModelEffortMenu` in `ComposerActionsStart` and `ComposerMentionItem` in `ComposerAddButton`'s `menu`.
- A steer is `{ id, text }`; `onCancelSteer` is `onTakeBack`.
- `ComposerLabels` loses `mention`, `steers`, `steerQueued`, `steerRead` and `cancelSteer`: the strip's words are `next` and `takeBack`.
- `ComposerInput`'s `typePlaceholder` takes `{ examples }` only, and it ignores `mentions.submenus`: the list is one level.
- `ModelOption` is `{ id, name, line, provider, isDefault }`; `readOnly` is a boolean. `available`, `offReason` and the number keys are gone: leave out a model someone can't use.
- `ModelEffortMenu`'s `maxWarning` is `maxNote`. `recommended` is gone, and with it the effort it fell back to: pass `effort`, or none shows. `labels` loses `effortNote`, `recommended` and `off`.
- `FileTile` and `FileGlyph` have no `mono`.
- The `glow-presence` utility is gone, and `composer-glass` is `composer-narrow`.
- `CommentComposer`'s `compact`, `viewer`, `replyingTo`, `onCancelReply` and `hasFiles` are gone (it always rests); `files` is data (`ComposerAttachment[]`), not elements. Cancel shows only with `onCancel`. `UpdateComposer` follows, its Cancel too.
