// @vegastack server-label@0.185.0 sha256-pdJC38o6ulkQACv/U2kUd7R270Ka2Q8P2TLgHY6ZZ1k=

"use client";

import * as React from "react";

/* ---
A control's name before hydration. Base UI names a control from its label in an effect: it reads the
DOM (a `<label for>` beside a checkbox's hidden input) or the Field's registered label. The server's
HTML carries neither, so a checkbox is a `role="checkbox"` with no name, and an input in a Field sits
beside a `<label for>` that points at an id the server didn't write, until the page's code runs.

The two ids it needs are known at render, so the server can write them:
- `Label` with an `htmlFor` has the id `labelIdFor(htmlFor)`: `<htmlFor>-label`, the id Base UI itself
  gives such a label, with any space in it replaced.
- `FieldLabel` with none has the Field's own id, from `FieldScopeContext`.

`useServerLabel` points the control at both; a reference to an id that isn't there is ignored. Once
hydrated it returns nothing and Base UI's own naming stands, so the finished page is unchanged.
--- */

/** The `Field` a part sits in: one object per Field, and its label's id. */
export interface FieldScope {
  labelId: string;
}

export const FieldScopeContext = React.createContext<FieldScope | false>(false);

const never = () => () => {};

/** False on the server and in the first client render, true after: for what only a browser knows. */
export function useHydrated(): boolean {
  return React.useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

/**
 * The id of the label for a control. `aria-labelledby` is a space-separated list, so an id with a
 * space in it ("notify-Due dates") would name nothing: spaces become hyphens. `Label` writes the same
 * rule inline, since it renders on the server and can't call into this client module.
 */
export const labelIdFor = (controlId: string) =>
  `${controlId.replace(/\s+/g, "-")}-label`;

/**
 * The `aria-labelledby` a control needs until Base UI has read its label. Spread it before the
 * control's own props.
 */
export function useServerLabel({
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}): { "aria-labelledby"?: string } {
  const field = React.useContext(FieldScopeContext);
  const hydrated = useHydrated();
  if (hydrated || ariaLabel || ariaLabelledBy) return {};
  const ids = [id && labelIdFor(id), field && field.labelId].filter(Boolean);
  return ids.length ? { "aria-labelledby": ids.join(" ") } : {};
}
