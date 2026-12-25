// @vegastack composer-surface@0.205.11 sha256-8MEOyZoBiLckLlx7q0EnkfD8YYOU6Sth1tO5eFKdMzI=

import { cva } from "class-variance-authority";

/* ---
The composer card's surface and its resting line, on their own so a part can match the box without
shipping `Composer`.
--- */

/**
 * The composer card's surface: the page's white, a thin `border` edge that steps up on hover and
 * again while the text has focus (FOC-14's text-entry cue), and one soft drop. Focus adds nothing
 * else: no tone, tint or glow. Every composer wears it; a comment's, which stands in the page, goes
 * without the drop (`CommentComposer`).
 *
 * @example
 * <div className={composerSurfaceVariants()}>…</div>
 */
export const composerSurfaceVariants = cva(
  "border border-border bg-background shadow-composer transition-[border-color] duration-quick ease-standard hover:border-input-hover has-[[contenteditable=true]:focus]:border-input-focus dark:shadow-none",
);

/**
 * The composer's resting line, for a plain field that stands in its place before the composer's
 * code is in: 50px tall, 6px in from the edge to its 36px round buttons, the card's own corner.
 * Wear it with `composerSurfaceVariants()`, so nothing moves as the real one arrives.
 *
 * @example
 * <div className={cn(composerSurfaceVariants(), composerRestClasses)}>
 *   <span className="size-9" />
 *   <Input variant="ghost" placeholder="Ask the Assistant" />
 * </div>
 */
export const composerRestClasses =
  "flex h-12.5 min-w-0 items-center gap-1.5 rounded-overlay p-1.5";
