---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

⚠ **Deal stages keep their colour everywhere; the Check-in card drops its violet gradient (R17, R14).** `DataGrid` columns take `groupLabel`, so a client-grouped stage header leads with its `StageDot`. `Board`'s phone lane strip and a collapsed lane carry the lane's `icon`, so a stage keeps its dot when the header gives way. `CheckInCard` is a tile on the normal surface tone (`bg-state-tile`) with ink and muted text. **Removed, no alias:** the `bg-check-in` utility, the six `check-in-*` tokens (`check-in-from`, `check-in-via`, `check-in-to`, `check-in-foreground`, `check-in-muted-foreground`, `check-in-border`) in light and dark, and the Flutter `dist/checkin_gradient.dart` (`DesignCheckinGradient`). COL-32 is amended and COL-28 superseded.
