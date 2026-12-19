---
"@vegastack/ui": patch
---

🔧 **MadeCard**, **MediaTile** and **QuestionOptionRow** take the design's 14px corner as a concentric corner: `rounded-(--corner-inner)` in their own `corner-scope` (a 20px outer less a 6px inset), not the card or block corner (DS-2.42, DS-2.36).
