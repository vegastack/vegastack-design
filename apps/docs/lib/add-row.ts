// @vegastack add-row@0.148.1 sha256-klM8ScQWph+O4+fS2Kjs4X0CesB8tcd+NKbc1ic/2hc=

/**
 * add-row — the ONE recipe for an add-row action: the quiet "+ Add {thing}" that ends a list or a
 * form's repeating group (MultiValueField's "Add domain", FormDialogOptional's "Add address",
 * OptionListEditor's and MilestoneList's footers, DataGrid's new row, StatusGroupEditor's "Add
 * status"). A ghost `Button` at `sm`, in ink (never muted, so every add reads alike), with a
 * leading `Plus` (`aria-hidden`), spread as `<Button {...addRowButtonProps}>`.
 *
 * Under a column of fields or rows it also takes `addRowHangClasses`: it hangs by its own start
 * padding, so its + lines up with the fields' edge, and by its block padding, so a form's one
 * section gap is the visible space around it; it keeps its own width. A trailing add (a
 * group header's action, a table footer) leaves the hang off. Every class is a literal so a
 * consumer's Tailwind scanner sees it.
 */

/** The add-row Button's props: ghost, small, ink. */
export const addRowButtonProps = {
  variant: "ghost",
  size: "sm",
  "data-add-row": "",
} as const;

/**
 * Under a column of fields or rows: hang by the start padding, so the + sits on the column edge,
 * and by its block padding (`-my-1.5`: the 28px box keeps its target, the line takes 16px of
 * layout), so the stack's one gap is the space above and below its words — no doubled gap after
 * an "Add …" in a form.
 */
export const addRowHangClasses = "-my-1.5 -ms-2.5 self-start";
