// @vegastack chat-composer@0.175.1 sha256-K7wPw+GYo+CpPOquvbd0nQzCoxB2t3BQ2WyomVFLmyw=

import { cva } from "class-variance-authority";

/* ---
The composer card's surface, on its own so a part that only borrows the look (`CommentComposer`)
does not ship `ChatComposer`. `chat-composer.tsx` re-exports it.
--- */

/**
 * The composer card's surface (BRD-14, COL-31, COL-32): `bg-surface` at rest inside the standard
 * `border` edge (FOC-17 amended: its fill, placeholder and controls identify it at rest), which
 * steps up on hover and again while the text has focus; while anything in it has focus it
 * rises to `bg-raised` with the grain and the agent presence glow. Shared by every composer, `CommentComposer` included, so they read as one part.
 *
 * @example
 * <div className={composerSurfaceVariants()}>…</div>
 */
export const composerSurfaceVariants = cva(
  "border border-border bg-surface hover:border-input-hover transition-[border-color,background-color,box-shadow] duration-quick ease-standard focus-within:surface-grain focus-within:bg-raised focus-within:glow-presence has-[[contenteditable=true]:focus]:border-input-focus",
);
