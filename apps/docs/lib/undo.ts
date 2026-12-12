// @vegastack undo@0.158.6 sha256-XN4oceF5GKqBKU8Vfx2qzDLu30eqlpAHDRQqtkTmO84=

/**
 * undo — how long an action that can be undone stays undoable: ten seconds, everywhere (OVL-28).
 *
 * One constant, read by `UndoToast` and by any server code that holds an action open for its
 * Undo, so the toast and the window behind it never disagree. No React and no client mark: a
 * route handler imports it as readily as a component.
 *
 * ```ts
 * import { UNDO_MS } from "@/lib/undo";
 * ```
 */

/** The Undo window, in milliseconds: an Undo toast's timeout and the server's grace period. */
export const UNDO_MS = 10_000;
