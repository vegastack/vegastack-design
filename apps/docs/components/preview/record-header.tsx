"use client";

import { useState, type ReactNode } from "react";
import {
  Circle,
  CircleCheck,
  Mail,
  MessageCircle,
  NotebookPen,
  Pencil,
  Phone,
  Plus,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  RecordHeader,
  RecordHeaderSkeleton,
  RecordKey,
} from "@/components/ui/record-header";
import { Button } from "@/components/ui/button";
import { ContactMenu } from "@/components/ui/contact-menu";
import { Logo } from "@/components/ui/logo";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { RoundAction } from "@/components/ui/round-action";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusPicker, type StatusOption } from "@/components/ui/status-chip";
import { stageColor, type StageInput } from "@/lib/stage-color";

/** A deal pipeline; every stage in its one colour (R17). */
const PIPELINE = [
  { id: "lead", name: "Lead" },
  { id: "qualified", name: "Qualified" },
  { id: "quote", name: "Quote", hue: "pink" },
  { id: "negotiation", name: "Negotiation" },
  { id: "won", name: "Won", outcome: "won" },
  { id: "lost", name: "Lost", outcome: "lost" },
] satisfies StageInput[];

const DEAL_STAGES: StatusOption[] = PIPELINE.map((stage) => ({
  id: stage.id,
  label: stage.name,
  group: ("outcome" in stage && stage.outcome) || "open",
  hue: stageColor(stage, { stages: PIPELINE }).hue,
}));

/** A stand-in for the record's `ScopeTabs`. */
function Views() {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="tasks">Tasks</TabsTrigger>
        <TabsTrigger value="files">Files</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

/** A record's title block: id chip, the title renamed in place, one description line, the tabs. */
export function recordHeader(): ReactNode {
  const [title, setTitle] = useState("Q4 range launch");
  return (
    <Wrapper className="block">
      <RecordHeader
        keyBadge="J-4"
        title={title}
        onRename={setTitle}
        description="Launch the Strada and Linea ranges with pricing, samples and the dealer kit."
        tabs={<Views />}
      />
    </Wrapper>
  );
}

/** A lead's one primary on the title row: right-aligned, centred on the title's first line. */
export function recordHeaderPrimary(): ReactNode {
  return (
    <Wrapper className="block">
      <RecordHeader
        keyBadge="LEAD-31"
        title="Maple & Hearth Furniture — showroom lighting"
        primary={<Button>Convert</Button>}
        tabs={<Views />}
      />
    </Wrapper>
  );
}

/**
 * A company's everyday actions one click away (R5): Contact ▾ and Log activity on the title row,
 * wrapping under the title on a phone.
 */
export function recordHeaderActions(): ReactNode {
  return (
    <Wrapper className="block">
      <RecordHeader
        title="ABC Contractors"
        actions={
          <ContactMenu
            phones={[
              { e164: "+912026123456", label: "Office", homeCountry: "IN" },
              { e164: "+919822041234", label: "Mobile", homeCountry: "IN" },
            ]}
            emails={[{ address: "purchase@abc.in" }]}
          />
        }
        primary={
          <Button>
            <Plus />
            Log activity
          </Button>
        }
        tabs={<Views />}
      />
    </Wrapper>
  );
}

/** A deal's header: the stage picker on the title row, its glyph in the stage's one colour (R17). */
export function recordHeaderDeal(): ReactNode {
  const [stage, setStage] = useState<string | null>("negotiation");
  return (
    <Wrapper className="block">
      <RecordHeader
        keyBadge="DEAL-MHF"
        title="ABC – Metro Depot"
        description="₹8,40,000 · closes 30 Dec"
        actions={
          <StatusPicker
            options={DEAL_STAGES}
            value={stage}
            onValueChange={setStage}
            recordLabel="ABC – Metro Depot"
            variant="outline"
          />
        }
        primary={
          <Button>
            <Plus />
            Log activity
          </Button>
        }
        tabs={<Views />}
      />
    </Wrapper>
  );
}

/** The one id chip, wherever an id shows: a header, a peek's path, a row. */
export function recordHeaderKey(): ReactNode {
  return (
    <Wrapper className="gap-3">
      <RecordKey>DEAL-MHF</RecordKey>
      <RecordKey>J-3</RecordKey>
      <RecordKey render={<a href="#task-42" />}>TASK-42</RecordKey>
    </Wrapper>
  );
}

/** A Library page in its reading view: the title in Geist Serif. */
export function recordHeaderReading(): ReactNode {
  const [title, setTitle] = useState("Pricing note for the Q4 range");
  return (
    <Wrapper className="block">
      <RecordHeader variant="reading" title={title} onRename={setTitle} />
    </Wrapper>
  );
}

/** The level-2 head a peek uses, with only a key and a title. */
export function recordHeaderPeek(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-md">
        <RecordHeader
          level={2}
          keyBadge="TASK-12"
          title="Draft the Q4 pricing note"
        />
      </div>
    </Wrapper>
  );
}

/** A status circle before the title: a live control, first in focus order. */
export function recordHeaderLeading(): ReactNode {
  const [done, setDone] = useState(false);
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-md">
        <RecordHeader
          level={2}
          keyBadge="TASK-12"
          leading={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={done ? "Status: Done" : "Status: Todo"}
              onClick={() => setDone((d) => !d)}
            >
              {done ? <CircleCheck /> : <Circle />}
            </Button>
          }
          title="Draft the Q4 pricing note"
        />
      </div>
    </Wrapper>
  );
}

/** The loading shape at the same heights. */
export function recordHeaderSkeleton(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-md">
        <RecordHeaderSkeleton
          tabs
          actions={["Contact", "Log activity"]}
          titleWidth="11rem"
        />
      </div>
    </Wrapper>
  );
}

/** A company's logo beside its title and lines; over them on a narrow header. */
export function recordHeaderMark(): ReactNode {
  return (
    <Wrapper className="block">
      <RecordHeader
        mark={<Logo name="Halo Hotels" size={56} aria-hidden />}
        title="Halo Hotels"
        actions={
          <ContactMenu
            phones={[{ e164: "+919822004410", label: "Reception" }]}
            emails={[{ address: "projects@halohotels.in" }]}
          />
        }
        primary={
          <Button>
            <NotebookPen aria-hidden />
            Log activity
          </Button>
        }
        tabs={<Views />}
      >
        <p className="text-sm text-muted-foreground">
          Customer · Pune · halohotels.in
        </p>
      </RecordHeader>
    </Wrapper>
  );
}

/** A contact's card: the header on a surface, a face for its mark and round actions under it. */
export function recordHeaderCard(): ReactNode {
  return (
    <Wrapper className="block">
      <RecordHeader
        className="surface-grain rounded-card bg-surface p-5 sm:p-6"
        mark={
          <PersonAvatar
            person={{ name: "Rohit Jain", hue: "orange" }}
            size="xl"
            aria-hidden
          />
        }
        title="Rohit Jain"
        actions={
          <Button variant="ghost" size="sm">
            <Pencil aria-hidden />
            Edit
          </Button>
        }
      >
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          Head of Projects at
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Logo name="Halo Hotels" size={18} aria-hidden />
            Halo Hotels
          </span>
        </p>
        <div className="mt-3 -ms-3.5 flex gap-1">
          <RoundAction
            icon={<Phone aria-hidden />}
            label="Call"
            href="tel:+919822004410"
          />
          <RoundAction
            icon={<MessageCircle aria-hidden />}
            label="Message"
            href="https://wa.me/919822004410"
          />
          <RoundAction
            icon={<Mail aria-hidden />}
            label="Email"
            href="mailto:rohit@halohotels.in"
          />
          <RoundAction icon={<NotebookPen aria-hidden />} label="Log" />
        </div>
      </RecordHeader>
    </Wrapper>
  );
}
