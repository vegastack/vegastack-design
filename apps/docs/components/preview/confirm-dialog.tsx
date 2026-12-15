"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, useConfirm } from "@/components/ui/confirm-dialog";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A destructive confirmation: the verb in the title and on the button; it runs, then closes. */
export function confirmDialog(): ReactNode {
  return (
    <Wrapper>
      <ConfirmDialog
        trigger={<Button variant="outline">Delete page</Button>}
        verb="Delete"
        name="Q3 plan"
        description="It moves to Trash for 30 days, then it's gone for good."
        destructive
        onConfirm={() => wait(1200)}
      />
    </Wrapper>
  );
}

/** Not destructive: the confirm is the primary fill. */
export function confirmDialogDefault(): ReactNode {
  return (
    <Wrapper>
      <ConfirmDialog
        trigger={<Button variant="outline">Publish</Button>}
        verb="Publish"
        name="Onboarding guide"
        description="Everyone in the workspace can read it."
        onConfirm={() => wait(800)}
      />
    </Wrapper>
  );
}

/** When the action fails: the dialog stays open and says so in place. */
export function confirmDialogError(): ReactNode {
  return (
    <Wrapper>
      <ConfirmDialog
        trigger={<Button variant="outline">Remove member</Button>}
        verb="Remove"
        name="Asha Rao"
        description="She loses access to this space and its pages."
        destructive
        onConfirm={async () => {
          await wait(800);
          throw new Error("offline");
        }}
      />
    </Wrapper>
  );
}

/** `useConfirm`: a handler waits for a yes. */
export function confirmDialogHook(): ReactNode {
  const { confirm, dialog } = useConfirm();
  return (
    <Wrapper>
      {dialog}
      <Button
        variant="outline"
        onClick={async () => {
          await confirm({
            verb: "Leave",
            name: "Sales",
            description:
              "You stop seeing its pages until someone adds you again.",
          });
        }}
      >
        Leave space
      </Button>
    </Wrapper>
  );
}
