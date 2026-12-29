---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🧩 Illustrations move now and then

- Every sketch has one small movement of one object: the plane over the inbox bobs, a flag lifts, steam rises, the last tick is made. It plays a moment after the drawing appears and twice more about ten seconds apart, then the drawing rests; reduced motion keeps it at rest. Check-in and thread drawings stand still.
- `Illustration` takes `still` to keep a sketch at rest where several share a view; `IllustrationPicker`'s tiles are still.
- The moving shapes are marked `data-move` in the sources and their keys stand in `registry/illustrations/motion.json`. The phone gets the same numbers as `IllustrationName.motion` in `illustrations.g.dart`, with `rest` and `move` assets per layer beside the whole drawing.
- The illustrations skill: drawings move now and then (the rule "still by default" is gone), and how to give a new sketch its movement.
