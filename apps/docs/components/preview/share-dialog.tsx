"use client";

/**
 * `preview/share-dialog.tsx` — the docs live previews for the `share-dialog` component.
 *
 * The default preview is the `share-01` block's demo (a cross-package relative import of the real
 * block source), which wires the dialog to sample state; the rest compose `ShareDialog` directly.
 */

import * as React from "react";
import type { ReactNode } from "react";
import { ShareDemo } from "../../../../packages/ui/registry/blocks/share-01/components/share-demo";
import { Button } from "@/components/ui/button";
import { InfoHint } from "@/components/ui/info-hint";
import {
  ShareDialog,
  type ShareEntry,
  type ShareGeneralAccess,
} from "@/components/ui/share-dialog";
import { Wrapper } from "./wrapper";

const LEVELS = [
  {
    value: "full",
    label: "Full access",
    description: "Edit, share and delete",
  },
  { value: "edit", label: "Can edit", description: "Edit, comment and assign" },
  { value: "view", label: "Can view", description: "View and comment" },
];

const PEOPLE: ShareEntry[] = [
  {
    id: "u1",
    person: { name: "Manoj Kumar", email: "manoj@acme.com", hue: "blue" },
    reason: "Creator",
    level: "full",
    readOnly: true,
    you: true,
  },
  {
    id: "u4",
    person: { name: "Anand Iyer", email: "anand@acme.com", hue: "purple" },
    level: "view",
  },
];

const GENERAL: ShareGeneralAccess = {
  space: { name: "Sales", hue: "green", access: "private" },
  mode: "space",
  level: "edit",
};

/** The dialog wired to sample state: invite, change levels, space access and publish. */
export function shareDialog(): ReactNode {
  return (
    <Wrapper>
      <ShareDemo />
    </Wrapper>
  );
}

/** `canPublish={false}`: a manager who may change access but not publish sees the link to copy. */
export function shareDialogCanPublish(): ReactNode {
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">Share (cannot publish)</Button>}
        defaultTab="publish"
        levels={LEVELS}
        people={PEOPLE}
        canPublish={false}
        search={() => Promise.resolve({ items: [] })}
        generalAccess={GENERAL}
        publicLink={{ url: "https://app.acme.com/s/k3J9xQ2", expires: "7d" }}
        linkUrl="https://app.acme.com/tasks/REG-142"
      />
    </Wrapper>
  );
}

/**
 * A project's members as one row: the project tile, "12 members", "Can view" as text
 * (`levelReadOnly`), and Remove still in the row's ⋯ menu.
 */
export function shareDialogProject(): ReactNode {
  const [people, setPeople] = React.useState<ShareEntry[]>([
    ...PEOPLE,
    {
      id: "p1",
      person: { name: "Tower B", kind: "project", hue: "orange" },
      reason: "12 members",
      level: "view",
      levelReadOnly: true,
    },
  ]);
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">Share (with a project)</Button>}
        levels={LEVELS}
        people={people}
        search={() => Promise.resolve({ items: [] })}
        generalAccess={GENERAL}
        linkUrl="https://app.acme.com/tasks/REG-142"
        onLevelChange={(id, level) =>
          setPeople((current) =>
            current.map((entry) =>
              entry.id === id ? { ...entry, level } : entry,
            ),
          )
        }
        onRemove={(id) =>
          setPeople((current) => current.filter((entry) => entry.id !== id))
        }
      />
    </Wrapper>
  );
}

/** `hints`: an `InfoHint` beside the People, Space access and Publish labels. */
export function shareDialogHints(): ReactNode {
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">Share (with hints)</Button>}
        levels={LEVELS}
        people={PEOPLE}
        search={() => Promise.resolve({ items: [] })}
        generalAccess={GENERAL}
        linkUrl="https://app.acme.com/tasks/REG-142"
        hints={{
          people: (
            <InfoHint label="About access">
              People get access when they are invited, or by their role on the
              item.
            </InfoHint>
          ),
          general: (
            <InfoHint label="About space access">
              Members of the item&apos;s space can open it unless only invited
              people can.
            </InfoHint>
          ),
          publish: (
            <InfoHint label="About publishing">
              Anyone with the public link can view the item without signing in.
            </InfoHint>
          ),
        }}
      />
    </Wrapper>
  );
}

/**
 * `publishExposure` says what the public link exposes, `onPublishRequest` confirms before it turns
 * on, and `audience` adds "Who can see this" at the end of the Share tab.
 */
export function shareDialogExposure(): ReactNode {
  const [link, setLink] = React.useState<{
    url: string;
    expires: "never";
  } | null>(null);
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">Share a page with sub-pages</Button>}
        levels={LEVELS}
        people={PEOPLE}
        generalAccess={GENERAL}
        linkUrl="https://app.acme.com/library/pricing-v2"
        publicLink={link}
        publishExposure="Anyone with the link can view this page and 12 pages inside, without signing in."
        onPublishRequest={() =>
          window.confirm(
            "Publish 13 pages? Anyone with the link can view “Pricing v2” and the 12 pages inside it.",
          )
        }
        onCreatePublicLink={() =>
          setLink({ url: "https://app.acme.com/s/k3J9xQ2", expires: "never" })
        }
        onStopPublicLink={() => setLink(null)}
        audienceCount={31}
        audience={
          <ul className="flex flex-col gap-2 text-sm">
            <li>Everyone in Sales · 28</li>
            <li>Invited · 3 people</li>
            <li className="text-muted-foreground">
              Workspace admins can view private spaces they aren&apos;t in
            </li>
          </ul>
        }
      />
    </Wrapper>
  );
}
