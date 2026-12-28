// @vegastack field-trigger@0.213.0 sha256-mK6m8hudzRdxL5HxWTeUS5IMdFrYSiBeM3m0UvUS6vw=

/**
 * field-trigger — the look of a field that opens a list or a calendar instead of taking typing: the
 * same edge, ground and hover as `Input`, so a form's fields read as one kind (FOC-17). It is a
 * button underneath, whose grey hover and open fills would set it apart. An open list is the cue for
 * "open"; the keyboard's focus tint stays (FOC-15).
 *
 * In dark the edge is a translucent white, so the ground stops at the edge (`bg-clip-padding`): a
 * fill under it would brighten the edge past every other field's. On a touch screen the default
 * tier's words are 16px, as `Input`'s are there (INT-13); the `sm` tier (filters, toolbars, rows)
 * keeps its 14px, so it needs `data-size="sm"` on the trigger.
 *
 * Every class is a literal so a consumer's Tailwind scanner sees it.
 */
export const fieldTriggerClasses =
  "[--state-hover:transparent] [--state-pressed:transparent] [--state-selected:transparent] bg-transparent bg-clip-padding pointer-coarse:not-data-[size=sm]:text-base transition-[color,background-color,border-color] duration-quick ease-standard not-aria-invalid:hover:not-disabled:border-input-hover dark:not-aria-invalid:border-border dark:not-aria-invalid:hover:not-disabled:border-input-hover";
