"use client";

import * as React from "react";
import { useState, type ReactNode } from "react";
import {
  Building2,
  Clock,
  Component,
  Globe,
  Hash,
  Tags,
  Timer,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/property-list` (dogfoods the registry) → auto-scanned.
import {
  PropertySection,
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "@/components/ui/property-list";
import { EditableCell } from "@/components/ui/editable-cell";
import { RecordChip } from "@/components/ui/record-chip";
import { DateTime } from "@/components/ui/relative-time";
import { Tag, TagGroup } from "@/components/ui/tag-group";
import { Badge } from "@/components/ui/badge";

/** A fixed instant, so the preview renders the same on the server and the client. */
const CREATED = Date.UTC(2026, 8, 22, 9, 30);

/** An editable value with nothing in it yet: its editor's muted prompt, never a "—". */
function GroupValue() {
  const [group, setGroup] = useState("");
  return (
    <EditableCell
      label="Group"
      value={group}
      emptyText="Add a group"
      onSave={setGroup}
    />
  );
}

export function propertyList(): ReactNode {
  // The record-facts pane: label track + value column, values are compositions.
  return (
    <Wrapper>
      <PropertyList aria-label="Record details" className="w-full max-w-sm">
        <PropertyRow>
          <PropertyLabel icon={<Globe />}>Domains</PropertyLabel>
          <PropertyValue>
            <a
              className="text-info-text hover:text-info-text/88"
              href="#property-list"
            >
              attio.com
            </a>
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<Building2 />}>Name</PropertyLabel>
          <PropertyValue>Attio</PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<UsersRound />}>Group</PropertyLabel>
          <PropertyValue>
            <GroupValue />
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<Tags />}>Categories</PropertyLabel>
          <PropertyValue className="overflow-visible whitespace-normal">
            <TagGroup max={2} aria-label="Categories">
              <Tag hue="yellow">Information Technology</Tag>
              <Tag hue="blue">B2B</Tag>
              <Tag hue="green">SaaS</Tag>
            </TagGroup>
          </PropertyValue>
        </PropertyRow>
      </PropertyList>
    </Wrapper>
  );
}

export function propertyListNarrow(): ReactNode {
  // The pane at its narrowest: a long value wraps inside its own column instead of widening the
  // list. A property with no value is not drawn at all (L21).
  return (
    <Wrapper>
      <PropertyList aria-label="Record details" className="w-full max-w-64">
        <PropertyRow>
          <PropertyLabel icon={<Globe />}>Domains</PropertyLabel>
          <PropertyValue>
            marketing.internal.example-corporation.com
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<Building2 />}>Name</PropertyLabel>
          <PropertyValue>Example Corporation Holdings</PropertyValue>
        </PropertyRow>
      </PropertyList>
    </Wrapper>
  );
}

/** An editable text value: its text lines up with the read-only values above and below it. */
function CodeValue() {
  const [code, setCode] = useState("RL-26-104");
  return <EditableCell label="Code" value={code} onSave={setCode} />;
}

export function propertyListInline(): ReactNode {
  return (
    <Wrapper>
      <div className="flex w-72 flex-col gap-5">
        <PropertyList variant="inline" aria-label="Meeting details">
          <PropertyRow>
            <PropertyLabel icon={<Component />}>Type</PropertyLabel>
            <PropertyValue>Client call</PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel icon={<Timer />}>Duration</PropertyLabel>
            <PropertyValue>42 min</PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel icon={<Hash />}>Code</PropertyLabel>
            <PropertyValue>
              <CodeValue />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel icon={<UserRound />}>Owner</PropertyLabel>
            <PropertyValue>
              <RecordChip
                variant="ghost"
                person={{ name: "Asha Rao" }}
                aria-label="Owner: Asha Rao"
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel icon={<Clock />}>Follow-up</PropertyLabel>
            <PropertyValue>
              <RecordChip
                variant="ghost"
                placeholder="Set follow-up date"
                aria-label="Set follow-up date"
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel icon={<Clock />}>Created at</PropertyLabel>
            <PropertyValue>
              <DateTime date={CREATED} variant="datetime" />
            </PropertyValue>
          </PropertyRow>
        </PropertyList>
        <PropertySection title="Linked to">
          <RecordChip
            icon={<Building2 />}
            value="Northwind"
            href="#customer"
            linkLabel="Open Northwind"
          />
        </PropertySection>
      </div>
    </Wrapper>
  );
}

/** `columns={2}`: rows flow into two columns once the pane is @2xl wide, one column below. */
export function propertyListColumns(): ReactNode {
  const rows: [ReactNode, string, ReactNode][] = [
    [<Component key="i" />, "Type", "Pendant"],
    [<Building2 key="i" />, "Brand", "Northwind"],
    [<Hash key="i" />, "SKU", "RL-26-104"],
    [<Timer key="i" />, "Lead time", "6 weeks"],
    [<Tags key="i" />, "Finish", "Matt black"],
    [<Globe key="i" />, "Origin", "Switzerland"],
    [<UserRound key="i" />, "Owner", "Asha Rao"],
    [<Clock key="i" />, "Updated", "2 days ago"],
  ];
  const list = (variant: "stacked" | "inline") => (
    <PropertyList
      variant={variant}
      columns={2}
      aria-label={`Product facts (${variant})`}
    >
      {rows.map(([icon, label, value]) => (
        <PropertyRow key={label}>
          <PropertyLabel icon={icon}>{label}</PropertyLabel>
          <PropertyValue>{value}</PropertyValue>
        </PropertyRow>
      ))}
    </PropertyList>
  );
  return (
    <Wrapper className="block">
      <div className="flex w-full flex-col gap-8">
        {list("stacked")}
        {list("inline")}
        <div className="w-72">{list("inline")}</div>
      </div>
    </Wrapper>
  );
}

/** A value edited in place, empty until set — any editor type. */
function PanelText({
  label,
  emptyText,
  required,
  editor,
}: {
  label: string;
  emptyText: string;
  required?: boolean;
  editor?: React.ComponentProps<typeof EditableCell>["editor"];
}) {
  const [value, setValue] = useState("");
  return (
    <EditableCell
      label={label}
      value={value}
      onSave={setValue}
      emptyText={emptyText}
      required={required}
      editor={editor}
    />
  );
}

/**
 * `variant="panel"` in a 320px side panel: keys as wide as the longest (wrapping past 128px),
 * values that wrap — never truncate — with a copy affordance on identifiers, a 6px Type chip,
 * and one ghost affordance for every empty value.
 */
export function propertyListPanel(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-80">
        <PropertyList variant="panel" aria-label="Contact details">
          <PropertyRow>
            <PropertyLabel>Email address</PropertyLabel>
            <PropertyValue copyValue="manoj.kumar@vegastack.com">
              manoj.kumar@vegastack.com
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Phone number</PropertyLabel>
            <PropertyValue copyValue="+91 77372 84190">
              +91 77372 84190{" "}
              <span className="text-muted-foreground">· Mobile</span>
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Types</PropertyLabel>
            <PropertyValue>
              <Badge variant="outline">Customer</Badge>
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Contact owner</PropertyLabel>
            <PropertyValue>
              <RecordChip
                variant="ghost"
                person={{ name: "Manoj Kumar" }}
                aria-label="Contact owner: Manoj Kumar"
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Value</PropertyLabel>
            <PropertyValue>
              <PanelText
                label="Value"
                emptyText="Add value"
                editor={{ type: "number", min: 0, unit: "INR" }}
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Expected close date</PropertyLabel>
            <PropertyValue>
              <PanelText
                label="Expected close date"
                emptyText="Add date"
                editor={{ type: "date", clearable: true }}
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Lost reason</PropertyLabel>
            <PropertyValue>
              <PanelText
                label="Lost reason"
                emptyText="Add reason"
                editor={{
                  type: "select",
                  options: [
                    { value: "budget", label: "No budget" },
                    { value: "timing", label: "Timing" },
                  ],
                }}
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Reviewer</PropertyLabel>
            <PropertyValue>
              <RecordChip
                variant="ghost"
                person={null}
                placeholder="Add reviewer"
                aria-label="Add reviewer"
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Contacts</PropertyLabel>
            <PropertyValue>
              {/* A bordered chip in a caller's own wrapper: still the one quiet prompt here. */}
              <div className="flex flex-wrap items-center gap-1.5">
                <RecordChip
                  icon={<UserRound />}
                  placeholder="Add contact"
                  aria-label="Add contact"
                />
              </div>
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Specifier</PropertyLabel>
            <PropertyValue>
              <PanelText label="Specifier" emptyText="Required" required />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Project</PropertyLabel>
            <PropertyValue>
              <RecordChip
                variant="ghost"
                placeholder="Add to project"
                aria-label="Add to project"
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Code</PropertyLabel>
            <PropertyValue kind="code" copyValue="DEAL-MHF-2026-00418">
              DEAL-MHF-2026-00418
            </PropertyValue>
          </PropertyRow>
        </PropertyList>
      </div>
    </Wrapper>
  );
}
