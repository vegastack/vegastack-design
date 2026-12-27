// @vegastack field-trigger@0.213.0 sha256-WnbWnimNkUnTS6osATTWcvVrefLE0tqKUh2TMlzQKtY=

/**
 * field-trigger — the look of a field that opens a list or a calendar instead of taking typing: the
 * same edge, ground and hover as `Input`, so a form's fields read as one kind (FOC-17). It is a
 * button underneath, whose grey hover and open fills would set it apart. An open list is the cue for
 * "open"; the keyboard's focus tint stays (FOC-15).
 *
 * Every class is a literal so a consumer's Tailwind scanner sees it.
 */
export const fieldTriggerClasses =
  "[--state-hover:transparent] [--state-pressed:transparent] [--state-selected:transparent] bg-transparent transition-[color,background-color,border-color] duration-quick ease-standard not-aria-invalid:hover:not-disabled:border-input-hover dark:not-aria-invalid:border-border dark:not-aria-invalid:hover:not-disabled:border-input-hover";
