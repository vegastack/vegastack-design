---
"@vegastack/ui": patch
---

🔧 Smaller pages. **Tooltip** names its Base UI parts once, at module scope, so React Compiler no longer copies the whole tooltip namespace into the component and every bundle stops carrying Base UI's tooltip Arrow and Viewport (about 3.5 KB gz). [`person-hover-card`](/docs/components/person-hover-card) exports **LazyPersonCard** and **LazyAgentCard**, the card bodies loaded the first time they render; **MembersStack** and **BoardCard** draw their cards with them, so a page with a members stack or a board no longer downloads `person-card` up front.
