"use client";

import { useState, type ReactNode } from "react";
import { FileText, UserRound, Users } from "lucide-react";
import { ContextRow, Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, useConfirm } from "@/components/ui/confirm-dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A destructive confirmation: the verb in the title and on the button; it runs, then closes. */
export function confirmDialog(): ReactNode {
  return (
    <Wrapper>
      <ContextRow icon={<FileText />} title="Q3 plan" meta="Edited today">
        <ConfirmDialog
          trigger={
            <Button variant="ghost" size="sm">
              Delete…
            </Button>
          }
          verb="Delete"
          name="Q3 plan"
          description="It moves to Trash for 30 days, then it's gone for good."
          destructive
          onConfirm={() => wait(1200)}
        />
      </ContextRow>
    </Wrapper>
  );
}

/** Not destructive: the confirm is the primary fill. */
export function confirmDialogDefault(): ReactNode {
  return (
    <Wrapper>
      <ContextRow
        icon={<FileText />}
        title="Onboarding guide"
        meta="Draft · only you can see it"
      >
        <ConfirmDialog
          trigger={<Button size="sm">Publish…</Button>}
          verb="Publish"
          name="Onboarding guide"
          description="Everyone in the workspace can read it."
          onConfirm={() => wait(800)}
        />
      </ContextRow>
    </Wrapper>
  );
}

/** Held: the confirm waits for the answer it needs. */
export function confirmDialogDisabled(): ReactNode {
  return (
    <Wrapper>
      <ContextRow icon={<Users />} title="Sales" meta="Space · 14 open tasks">
        <DeleteSpace />
      </ContextRow>
    </Wrapper>
  );
}

function DeleteSpace(): ReactNode {
  const [tasks, setTasks] = useState<string | null>(null);
  return (
    <ConfirmDialog
      trigger={
        <Button variant="ghost" size="sm">
          Delete…
        </Button>
      }
      verb="Delete"
      name="Sales"
      description="Its 14 open tasks need a home first."
      destructive
      disabled={tasks === null}
      onOpenChange={(open) => {
        if (!open) setTasks(null);
      }}
      onConfirm={() => wait(800)}
    >
      <RadioGroup
        aria-label="What happens to its tasks"
        value={tasks}
        onValueChange={(next) => setTasks(next as string)}
      >
        <Field orientation="horizontal">
          <RadioGroupItem value="move" />
          <FieldLabel>Move them to Marketing</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <RadioGroupItem value="trash" />
          <FieldLabel>Move them to Trash with it</FieldLabel>
        </Field>
      </RadioGroup>
    </ConfirmDialog>
  );
}

/** When the action fails: the dialog stays open and says so in place. */
export function confirmDialogError(): ReactNode {
  return (
    <Wrapper>
      <ContextRow icon={<UserRound />} title="Asha Rao" meta="Member · Sales">
        <ConfirmDialog
          trigger={
            <Button variant="ghost" size="sm">
              Remove…
            </Button>
          }
          verb="Remove"
          name="Asha Rao"
          description="Asha loses access to this space and its pages."
          destructive
          onConfirm={async () => {
            await wait(800);
            throw new Error("offline");
          }}
        />
      </ContextRow>
    </Wrapper>
  );
}

/** `useConfirm`: a handler waits for a yes. */
export function confirmDialogHook(): ReactNode {
  const { confirm, dialog } = useConfirm();
  return (
    <Wrapper>
      {dialog}
      <ContextRow icon={<Users />} title="Sales" meta="Space · 12 members">
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            await confirm({
              verb: "Leave",
              name: "Sales",
              description:
                "You stop seeing its pages until someone adds you again.",
            });
          }}
        >
          Leave…
        </Button>
      </ContextRow>
    </Wrapper>
  );
}
