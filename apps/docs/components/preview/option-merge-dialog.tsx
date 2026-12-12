"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { OptionMergeDialog } from "@/components/ui/option-merge-dialog";

const TARGETS = [
  { id: "qualified", label: "Qualified", hue: "blue" as const },
  { id: "proposal", label: "Proposal", hue: "purple" as const },
  { id: "dormant", label: "Dormant", hue: "gray" as const },
];

function Demo({ error, empty }: { error?: string; empty?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  return (
    <Wrapper>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Merge Enquiry
      </Button>
      <OptionMergeDialog
        open={open}
        onOpenChange={setOpen}
        option={{ label: "Enquiry", hue: "gray" }}
        targets={TARGETS}
        moves={
          empty
            ? []
            : [
                { label: "Deals", count: 12 },
                { label: "Leads", count: 4 },
              ]
        }
        pending={pending}
        error={error}
        onMerge={() => {
          setPending(true);
          window.setTimeout(() => {
            setPending(false);
            setOpen(false);
          }, 800);
        }}
      />
    </Wrapper>
  );
}

/** Pick the target; what moves shows per kind; the button counts the records. */
export function optionMergeDialog(): ReactNode {
  return <Demo />;
}

/** Nothing uses the option: the button just says Merge. */
export function optionMergeDialogEmpty(): ReactNode {
  return <Demo empty />;
}

/** The host's error, above the footer. */
export function optionMergeDialogError(): ReactNode {
  return <Demo error="Couldn't merge. Try again." />;
}
