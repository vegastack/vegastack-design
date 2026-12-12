"use client";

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
  PropertyEmpty,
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

/** A fixed instant, so the preview renders the same on the server and the client. */
const CREATED = Date.UTC(2026, 8, 22, 9, 30);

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
            <span className="text-sm text-muted-foreground">Set a value…</span>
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
  // The pane at its narrowest: a long value truncates inside its own column instead of
  // widening the list, and an unset property reads as an honest empty value rather than a
  // blank row.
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
        <PropertyRow>
          <PropertyLabel icon={<UsersRound />}>Group</PropertyLabel>
          <PropertyValue>
            <span className="text-sm text-muted-foreground">Set a value…</span>
          </PropertyValue>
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
          <PropertyRow>
            <PropertyLabel icon={<Globe />}>Region</PropertyLabel>
            <PropertyValue>
              <PropertyEmpty />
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
