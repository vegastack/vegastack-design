"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarPlus,
  CircleCheck,
  FileText,
  FolderKanban,
  Handshake,
  Plus,
  Users,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/create-sheet` (dogfoods the registry) → auto-scanned.
import {
  CreateSheet,
  type CreateSheetKind,
} from "@/components/ui/create-sheet";
import { Button } from "@/components/ui/button";

const KINDS: CreateSheetKind[] = [
  {
    id: "task",
    label: "Task",
    description: "Something to do, with an owner and a date",
    icon: <CircleCheck />,
    keywords: ["todo"],
  },
  {
    id: "meeting",
    label: "Meeting",
    description: "A call or a visit, recorded and summarised",
    icon: <CalendarPlus />,
  },
  {
    id: "page",
    label: "Page",
    description: "A document in the Library",
    icon: <FileText />,
    keywords: ["doc", "note"],
  },
  {
    id: "project",
    label: "Project",
    description: "Work with milestones and a team",
    icon: <FolderKanban />,
  },
  {
    id: "deal",
    label: "Deal",
    description: "An opportunity in the sales pipeline",
    icon: <Handshake />,
  },
  {
    id: "space",
    label: "Space",
    description: "A place for a team, a site or a client",
    icon: <Users />,
  },
];

export function createSheet(): ReactNode {
  const [picked, setPicked] = useState<string | null>(null);
  const kinds = KINDS.map((kind) => ({
    ...kind,
    onSelect: () => setPicked(`New ${kind.label.toLowerCase()}`),
  }));
  return (
    <Wrapper className="flex-col">
      <CreateSheet
        kinds={kinds}
        onAsk={(text) => setPicked(text ? `Asked: ${text}` : "Asked an agent")}
        trigger={
          <Button>
            <Plus data-icon="inline-start" />
            Create
          </Button>
        }
      />
      <p
        className="text-center text-sm text-balance text-muted-foreground"
        aria-live="polite"
      >
        {picked ?? "Type to filter, then ↑/↓ and Enter."}
      </p>
    </Wrapper>
  );
}
