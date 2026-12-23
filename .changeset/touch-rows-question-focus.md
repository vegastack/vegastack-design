---
"@vegastack/ui": patch
---

🐛 **A question opens on Cancel, not on the first name in it.** `AlertDialog` and `ConfirmDialog` focused the first control inside, so a list of people opened the first person's card over itself. A question that asks for text still opens on its field; an `<input type="submit">` is a button, not a field.
