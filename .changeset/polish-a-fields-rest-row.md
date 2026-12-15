---
"@vegastack/ui": patch
---

🐛 **DatePicker's trigger rests like every other field.** Its outline trigger drops the outline Button's light `bg-background` and dark `border-input`, so at rest it has the same `border` edge (both themes) and the same fill as Input, Select, Combobox, InputGroup and PhoneInput (FOC-17). The Field page gains an "All fields at rest" example showing them side by side.
