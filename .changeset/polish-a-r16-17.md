---
"@vegastack/design-tokens": minor
"@vegastack/ui": minor
---

⚠ Relationship strength is signal bars, and a deal stage keeps its one colour everywhere (polish
R16, R17; operator 15-12-2026).

- **StrengthBars** (new, `strength-bars`): four ascending bars, `level` 0–4 filled in the ink and
  the rest the new `strength-track` token (the foreground at 22%, gated at 1.5:1 on every surface), sizes `sm` and `default`, one `img` named by the `band` and
  `lastTouch` ("Very strong · last touch 1d ago"). `strengthLevelFromBand` is the one band mapping
  for web and phone: none 0, Very weak 1, Weak 2, Moderate 3, Strong 4, Very strong 4.
- **Removed, no alias:** `PeopleStripMeter` and `PeopleStripStrength` (the four-dot meter) and
  `PeopleStrip`'s `strengthLabels`; `StrengthMeter`, `StrengthMeterProps` and the 1–5
  `StrengthLevel` from `interaction-summary`, with the `strength` and `levels` labels. Migrate:
  `PeopleStripPerson.strength` and `Connection.strength` now take a `StrengthBand`
  (`"Strong"`, `"none"` …), drawn as `StrengthBars`; a standalone meter is
  `<StrengthBars level={strengthLevelFromBand(band)} band={band} />`.
- **stage-color** (new lib): `stageColor(stage, { stages, index })` — won is the `check` ink
  (COL-25), lost muted, a configured tag hue itself, anything else the stage hues
  `stage-1` … `stage-6` by the stage's place (see the stage-hues entry); it returns the `hue`, a `fill` class, a
  glyph `ink` class and a CSS `color`. A bare name resolves as the pipeline stores it.
- **MiniStages**: `stages` take `StageInput`s (name, `hue`, `outcome`, or a name); passed segments in
  their stage's colour, the current one strongest, the ones ahead a faint track. `accent` is
  removed.
- **StageDot**, **StatusIcon** and **StatusPicker**'s `StatusOption.hue` take a `StageHue` (tag
  hues, the palette hues, `won`, `lost`), so board lanes, list cells, chips, the stage picker and
  the deal header show the stage's colour. **FunnelChart** steps take an optional `color` for a
  stage's series. **EditableCell**'s `select` options take an optional leading `icon` (a stage's
  `StageDot`), shown in the list and the trigger.
