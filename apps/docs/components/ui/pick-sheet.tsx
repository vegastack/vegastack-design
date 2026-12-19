// @vegastack pick-sheet@0.183.0 sha256-v7Or4xtRZePMRGV4X/xtF1JfDXydYZg8rNwGz0GolTs=

"use client";

import * as React from "react";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  PickSheetBody,
  PickSheetContext,
  type PickProps,
} from "@/components/ui/pick";

/* ---
`PickSheet` is `Pick` on a phone (the mobile web app): the same question, body, "None fits" and
"Something else", in a bottom sheet with larger rows and chips. A single pick closes it (Done only
where several can be picked, which the body's own `multiple` keeps open).
--- */

/** Props accepted by `PickSheet`: the same as `Pick`'s. */
export type PickSheetProps = Omit<PickProps, "size">;

/**
 * `PickSheet` — smart input's picker as a phone sheet.
 *
 * @example
 * <PickSheet trigger={<button>Priya</button>} question="Who's it for?">
 *   <PickRows options={people} value={assignee} onValueChange={setAssignee} />
 * </PickSheet>
 */
export function PickSheet({
  trigger,
  open,
  onOpenChange,
  question,
  ...body
}: PickSheetProps) {
  const [inner, setInner] = React.useState(false);
  const shown = open ?? inner;
  const setShown = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  const close = React.useCallback(() => setShown(false), [setShown]);
  return (
    <Drawer open={shown} onOpenChange={setShown}>
      <DrawerTrigger render={trigger} />
      <DrawerContent size="sm">
        <DrawerTitle className="sr-only">{question}</DrawerTitle>
        <DrawerBody>
          <PickSheetContext close={close}>
            <PickSheetBody question={question} {...body} />
          </PickSheetContext>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
