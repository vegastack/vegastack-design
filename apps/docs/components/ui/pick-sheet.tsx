// @vegastack pick-sheet@0.205.10 sha256-UV8nofRkfeKFBVmxokFFJUO4ROa1mXXhK1Uht315JHc=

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

/** Props accepted by `PickSheet`: `Pick`'s, plus a line under the question. */
export type PickSheetProps = Omit<PickProps, "size"> & {
  /** A line under the question: why the options are in this order ("Ranked by what each one can do here"). @default undefined */
  description?: React.ReactNode;
};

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
  description,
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
    <Drawer open={shown} onOpenChange={setShown} showSwipeHandle>
      <DrawerTrigger render={trigger} />
      {/* The phone grabber: 36px wide, as the sheet is drawn (iOS). */}
      <DrawerContent
        size="sm"
        className="[&_[data-slot=drawer-swipe-handle][aria-hidden]]:after:w-9"
      >
        <DrawerTitle className="sr-only">{question}</DrawerTitle>
        <DrawerBody>
          <PickSheetContext close={close}>
            <PickSheetBody
              question={question}
              description={description}
              {...body}
            />
          </PickSheetContext>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
