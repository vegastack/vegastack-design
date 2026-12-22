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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import type { PeoplePickerOption } from "@/components/ui/people-picker";
import {
  ShareDialog,
  type ShareEntry,
  type ShareGeneralAccess,
} from "@/components/ui/share-dialog";
import type { MemberListRow } from "@/components/ui/member-list";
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

/**
 * A project's own Share: `scope: "workspace"` — "Workspace access", Everyone in Acme or Only
 * members — agents beside people and groups (`agents`), an agent held to Can view or Can edit
 * (`levelsFor`), a "Lead" tag, and Leave project on your own row (`onLeave`). No Publish tab.
 */
export function shareDialogWorkspace(): ReactNode {
  const [mode, setMode] = React.useState<"space" | "invited">("space");
  const [people, setPeople] = React.useState<ShareEntry[]>([
    { ...PEOPLE[0]!, readOnly: false, reason: undefined, tag: "Lead" },
    {
      id: "a1",
      person: { id: "a1", name: "Scout", kind: "agent" },
      reason: "Agent",
      level: "edit",
    },
    {
      id: "g1",
      person: { name: "Design", kind: "team", hue: "pink" },
      reason: "Group · 6 people",
      level: "view",
    },
  ]);
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">Share (a project)</Button>}
        levels={LEVELS}
        people={people}
        agents
        levelsFor={(person) =>
          person.kind === "agent" ? LEVELS.slice(1) : undefined
        }
        search={() => Promise.resolve({ items: [] })}
        generalAccess={{
          scope: "workspace",
          space: { name: "Acme", hue: "purple", access: "open" },
          mode,
        }}
        onGeneralAccessChange={(next) => setMode(next.mode)}
        publicLinkAvailable={false}
        linkUrl="https://app.acme.com/projects/J-4"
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
        onLeave={() => setPeople((current) => current.slice(1))}
        labels={{ leave: "Leave project" }}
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
 * on, `publishWarning` shows what the item may reveal (a warning only), and `audience` adds "Who
 * can see this" at the end of the Share tab.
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
        publishWarning={
          <Alert variant="warning">
            <TriangleAlert aria-hidden />
            <AlertTitle>A page inside may show bank or card details</AlertTitle>
            <AlertDescription>
              Anyone with the link could see it. Check the pages before you
              publish.
            </AlertDescription>
          </Alert>
        }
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

/**
 * Controlled invite fields: the host holds the message, invitees and level, and `inviteAssist`
 * shows its suggestion line under the message.
 */
const DIRECTORY: PeoplePickerOption[] = [
  { id: "u7", name: "Priya Shah", email: "priya@acme.com", hue: "orange" },
  { id: "u8", name: "Ravi Menon", email: "ravi@acme.com", hue: "green" },
];

export function shareDialogAssist(): ReactNode {
  const [message, setMessage] = React.useState("");
  const [invitees, setInvitees] = React.useState<PeoplePickerOption[]>([
    DIRECTORY[0]!,
  ]);
  const [level, setLevel] = React.useState("edit");
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">Share with a suggestion</Button>}
        levels={LEVELS}
        people={PEOPLE}
        generalAccess={GENERAL}
        linkUrl="https://app.acme.com/library/pricing-v2"
        search={(query) => {
          const q = query.trim().toLowerCase();
          return Promise.resolve({
            items: DIRECTORY.filter((o) => o.name.toLowerCase().includes(q)),
          });
        }}
        message={message}
        onMessageChange={setMessage}
        invitees={invitees}
        onInviteesChange={setInvitees}
        inviteLevel={level}
        onInviteLevelChange={setLevel}
        inviteAssist={
          <p className="text-xs text-muted-foreground">
            Suggested: Can view, since Priya is outside Sales.{" "}
            <Button variant="link" size="sm" onClick={() => setLevel("view")}>
              Use it
            </Button>
          </p>
        }
        onInvite={() => true}
      />
    </Wrapper>
  );
}

const SALES = [
  { id: "u1", name: "Manoj Kumar", hue: "blue" },
  { id: "u4", name: "Anand Iyer", hue: "purple" },
  { id: "u7", name: "Priya Shah", hue: "orange" },
  { id: "u8", name: "Ravi Menon", hue: "green" },
] as const;

const ADDED: MemberListRow = {
  type: "person",
  group: "also",
  id: "u9",
  person: { name: "Meera Nair", hue: "pink" },
  meta: "Design",
};

/** An open project: its space is one row with its people's faces, then who was added by name. */
export function shareDialogSpaceRow(): ReactNode {
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">People on an open project</Button>}
        levels={LEVELS}
        people={[]}
        peopleRows={[
          {
            type: "space",
            space: { name: "Sales", hue: "green", access: "open" },
            memberCount: SALES.length,
            faces: SALES,
          },
          ADDED,
        ]}
        onRemove={() => {}}
        search={() => Promise.resolve({ items: [] })}
        publicLinkAvailable={false}
        labels={{ title: "People on Halo Pune rollout" }}
      />
    </Wrapper>
  );
}

/** A private project: the space's people start ticked; untick anyone or add someone. */
export function shareDialogTicks(): ReactNode {
  const [selected, setSelected] = React.useState(["u1", "u4", "u7", "u9"]);
  return (
    <Wrapper>
      <ShareDialog
        trigger={<Button variant="outline">People on a private project</Button>}
        levels={LEVELS}
        people={[]}
        peopleRows={[
          ...SALES.map((person, i): MemberListRow => ({
            type: "person",
            group: "members",
            id: person.id,
            person,
            ...(i === 0 && { description: "Owner", locked: true, you: true }),
          })),
          ADDED,
        ]}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        search={() => Promise.resolve({ items: [] })}
        publicLinkAvailable={false}
        labels={{
          title: "People on Price list v7",
          peopleGroups: { membersGroup: "Everyone in Sales" },
        }}
      />
    </Wrapper>
  );
}
