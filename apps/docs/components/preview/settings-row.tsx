"use client";

import { useState, type ReactNode } from "react";
import { AtSign, Bell, Mail, MonitorSmartphone, Palmtree } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/settings-row` (dogfoods the registry) → auto-scanned.
import {
  SettingsCard,
  SettingsCardContent,
  SettingsCardSkeleton,
  SettingsMatrix,
  SettingsRow,
  SettingsSection,
} from "@/components/ui/settings-row";
import { Logo } from "@/components/ui/logo";
import { Switch } from "@/components/ui/switch";
import { PreviewCard, PreviewCardGrid } from "@/components/ui/preview-card";
import { MiniChart } from "@/components/ui/mini-chart";
import { MiniList } from "@/components/ui/mini-list";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const THEMES = { system: "System", light: "Light", dark: "Dark" };

export function settingsRow(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCard className="mx-auto w-full max-w-md">
        <SettingsRow
          label="Email notifications"
          description="Product updates, tips, and offers."
        >
          <Switch defaultChecked aria-label="Email notifications" />
        </SettingsRow>
        <SettingsRow
          label="Theme"
          description="How the interface looks on this device."
        >
          <Select items={THEMES} defaultValue="system">
            <SelectTrigger size="sm" aria-label="Theme">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </SettingsRow>
        <SettingsRow
          label="Two-factor authentication"
          description="Require a code at sign-in."
        >
          <Switch aria-label="Two-factor authentication" />
        </SettingsRow>
      </SettingsCard>
    </Wrapper>
  );
}

export function settingsRowAction(): ReactNode {
  return (
    <Wrapper className="grid gap-6 bg-background">
      {["max-w-xl", "max-w-xs"].map((width) => (
        <SettingsCard key={width} className={`mx-auto w-full ${width}`}>
          <SettingsRow
            lead={
              <Logo provider="google" name="Google" size={28} aria-hidden />
            }
            label="Google Workspace"
            description="Gmail, Calendar, Drive and Contacts"
            action={
              <Button size="sm" variant="outline">
                Set up
              </Button>
            }
          >
            <Switch defaultChecked aria-label="Google Workspace" />
          </SettingsRow>
        </SettingsCard>
      ))}
    </Wrapper>
  );
}

export function settingsSection(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsSection
        title="Notifications"
        description="Choose what you want to hear about."
        className="mx-auto w-full max-w-md"
      >
        <SettingsCard>
          <SettingsRow label="Email" description="Product updates and tips.">
            <Switch defaultChecked aria-label="Email" />
          </SettingsRow>
          <SettingsRow label="SMS" description="Critical alerts only.">
            <Switch aria-label="SMS" />
          </SettingsRow>
          <SettingsRow
            label="Desktop push"
            description="Real-time alerts on this device."
          >
            <Switch defaultChecked aria-label="Desktop push" />
          </SettingsRow>
        </SettingsCard>
      </SettingsSection>
    </Wrapper>
  );
}

export function settingsSectionSplit(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="flex flex-col gap-8">
        <SettingsSection
          layout="split"
          titleAs="h2"
          title="Web access"
          description="Which sites your agents may open, and how they search. Applies to every agent in the workspace."
          actions={
            <Button variant="outline" size="sm">
              Reset
            </Button>
          }
        >
          <SettingsCard>
            <SettingsRow
              label="Search the web"
              description="Look things up when a task needs it."
            >
              <Switch defaultChecked aria-label="Search the web" />
            </SettingsRow>
            <SettingsRow
              label="Open links"
              description="Read pages people share in a task."
            >
              <Switch defaultChecked aria-label="Open links" />
            </SettingsRow>
          </SettingsCard>
        </SettingsSection>
        <SettingsSection
          layout="split"
          titleAs="h2"
          title="Spending"
          description="A monthly limit for the whole workspace."
        >
          <SettingsCard>
            <SettingsRow label="Monthly limit" controlId="split-limit">
              <Input id="split-limit" defaultValue="$200" />
            </SettingsRow>
          </SettingsCard>
        </SettingsSection>
      </div>
    </Wrapper>
  );
}

export function settingsRowControlId(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCard className="mx-auto w-full max-w-md">
        {/* `controlId` wires the row label to a native input via `<label htmlFor>`. */}
        <SettingsRow
          label="Workspace name"
          description="Shown across the product."
          controlId="settings-workspace-name"
        >
          <Input id="settings-workspace-name" defaultValue="Acme Inc." />
        </SettingsRow>
        {/* `labelProps` merges attributes onto the generated <label> element — here a
            non-visual `id` hook (for aria-labelledby / test targeting), so the label
            still reads like every other label. */}
        <SettingsRow
          label="Support email"
          description="Where company replies are sent."
          controlId="settings-support-email"
          labelProps={{ id: "settings-support-email-label" }}
        >
          <Input
            id="settings-support-email"
            type="email"
            defaultValue="help@acme.com"
          />
        </SettingsRow>
      </SettingsCard>
    </Wrapper>
  );
}

export function settingsRowControlTypes(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCard className="mx-auto w-full max-w-md">
        {/* Input control */}
        <SettingsRow label="Display name" controlId="settings-display-name">
          <Input id="settings-display-name" defaultValue="Ada" />
        </SettingsRow>
        {/* Switch control */}
        <SettingsRow
          label="Email notifications"
          description="Product updates and tips."
        >
          <Switch defaultChecked aria-label="Email notifications" />
        </SettingsRow>
        {/* Read-only value */}
        <SettingsRow label="Workspace ID" description="Used in API requests.">
          <span className="font-mono text-sm text-muted-foreground">
            ws_8f3a1c
          </span>
        </SettingsRow>
        {/* Badge as status */}
        <SettingsRow label="Plan" description="Your current subscription tier.">
          <Badge variant="info">Pro</Badge>
        </SettingsRow>
        {/* Button control */}
        <SettingsRow
          label="Active sessions"
          description="Sign out everywhere else."
        >
          <Button variant="outline" size="sm">
            Sign out all
          </Button>
        </SettingsRow>
        {/* Label-only row — no children, so no control slot renders. */}
        <SettingsRow
          label="Data region"
          description="India (Mumbai). Contact support to move your workspace."
        />
      </SettingsCard>
    </Wrapper>
  );
}

const ZONES = { utc: "UTC", ist: "India (IST)", pst: "Pacific (PT)" };

export function settingsRowControlSize(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      {/* Wide enough that lg's 320px clears the half-row cap, so the three measures read as steps. */}
      <SettingsCard className="mx-auto w-full max-w-3xl">
        {/* No controlSize: a field control takes md (256px). */}
        <SettingsRow label="Name" controlId="settings-size-name">
          <Input id="settings-size-name" defaultValue="Acme Inc." />
        </SettingsRow>
        <SettingsRow label="Time zone">
          <Select items={ZONES} defaultValue="ist">
            <SelectTrigger aria-label="Time zone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ZONES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsRow>
        <SettingsRow
          label="Short code"
          description="Prefixes every task key."
          controlSize="sm"
          controlId="settings-size-code"
        >
          <Input id="settings-size-code" defaultValue="ACME" />
        </SettingsRow>
        <SettingsRow
          label="Support email"
          controlSize="lg"
          controlId="settings-size-email"
        >
          <Input
            id="settings-size-email"
            type="email"
            defaultValue="help@acme.com"
          />
        </SettingsRow>
        {/* A switch keeps its own width and ends on the same right edge. */}
        <SettingsRow label="Daily digest">
          <Switch defaultChecked aria-label="Daily digest" />
        </SettingsRow>
      </SettingsCard>
    </Wrapper>
  );
}

const CATEGORIES = [
  { key: "assigned", label: "Assigned to me" },
  {
    key: "mentions",
    label: "Mentions",
    description: "When someone @mentions you.",
  },
  { key: "comments", label: "Comments and replies" },
  { key: "due", label: "Due soon", description: "A day before a due date." },
] as const;

export function settingsMatrix(): ReactNode {
  const [values, setValues] = useState<Record<string, boolean[]>>({
    assigned: [true, true],
    mentions: [true, true],
    comments: [true, false],
    due: [false, true],
  });
  return (
    <Wrapper className="block bg-background">
      <SettingsSection
        titleAs="h2"
        title="What you hear about"
        description="In-app: always. Push goes to the mobile app."
        className="mx-auto w-full max-w-xl"
      >
        <SettingsMatrix
          label="Category"
          columns={["Push", "Email"]}
          rows={CATEGORIES.map((category) => ({
            id: category.key,
            label: category.label,
            description:
              "description" in category ? category.description : undefined,
            values: values[category.key] ?? [],
            onChange: (column, checked) =>
              setValues((current) => {
                const next = [...(current[category.key] ?? [])];
                next[column] = checked;
                return { ...current, [category.key]: next };
              }),
          }))}
        />
      </SettingsSection>
    </Wrapper>
  );
}

/** A control beside a switch: how long an email waits, once email is on. */
export function settingsMatrixCells(): ReactNode {
  const [values, setValues] = useState([
    [true, true, true],
    [true, false, false],
  ]);
  const [delay, setDelay] = useState("10");
  return (
    <Wrapper className="block bg-background">
      <SettingsMatrix
        className="mx-auto w-full max-w-reading"
        columns={["Phone", "Email", "Slack"]}
        rows={[
          {
            label: "For you",
            description: "Requests, reminders and questions that need you",
          },
          { label: "Updates", description: "Changes to things you follow" },
        ].map((row, index) => ({
          ...row,
          values: values[index]!,
          onChange: (column, checked) =>
            setValues((current) =>
              current.map((cells, i) =>
                i === index
                  ? cells.map((on, c) => (c === column ? checked : on))
                  : cells,
              ),
            ),
          cells: [
            null,
            values[index]![1] ? (
              <Select
                key="delay"
                items={{ "10": "10 min", "30": "30 min", "60": "1 h" }}
                value={delay}
                onValueChange={(next) => setDelay(String(next))}
              >
                <SelectTrigger
                  size="sm"
                  variant="ghost"
                  aria-label={`${row.label}: send the email after`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">After 10 min</SelectItem>
                  <SelectItem value="30">After 30 min</SelectItem>
                  <SelectItem value="60">After 1 h</SelectItem>
                </SelectContent>
              </Select>
            ) : null,
            null,
          ],
        }))}
      />
    </Wrapper>
  );
}

export function settingsOverview(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <PreviewCardGrid columns={2} className="mx-auto w-full max-w-reading">
        <PreviewCard
          title="Members"
          description="12 people and 4 agents in Acme Lighting"
          href="#members"
          preview={
            <MiniList
              items={[
                {
                  title: "Asha Rao",
                  meta: "Lead",
                  from: { name: "Asha Rao", hue: "green" },
                },
                {
                  title: "Priya Shah",
                  from: { name: "Priya Shah", hue: "purple" },
                },
                {
                  title: "Scout",
                  meta: "Agent",
                  from: { name: "Scout", kind: "agent" },
                },
              ]}
            />
          }
        />
        <PreviewCard
          title="Notifications"
          description="What you hear about, and where"
          href="#notifications"
          preview={
            <MiniList
              items={[
                {
                  title: "Assigned to me",
                  meta: "Push · Email",
                  icon: <Bell />,
                },
                { title: "Mentions", meta: "Push", icon: <AtSign /> },
                { title: "Weekly summary", meta: "Email", icon: <Mail /> },
              ]}
            />
          }
        />
        <PreviewCard
          title="Agents"
          description="What agents may do on their own"
          href="#agents"
          preview={
            <MiniList
              items={[
                { title: "Send email", meta: "Asks first", icon: <Mail /> },
                { title: "Mention people", meta: "Allowed", icon: <AtSign /> },
              ]}
            />
          }
        />
        <PreviewCard
          title="Usage"
          description="This month's runs and spend"
          href="#usage"
          preview={
            <MiniChart
              type="bars"
              data={[18, 24, 21, 30, 27, 36]}
              headline="$212"
              caption="of $400"
            />
          }
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/** `meta`: the date the domain was added, and Remove swaps in over it on hover or focus. */
export function settingsRowMeta(): ReactNode {
  return (
    <Wrapper className="block">
      <SettingsCard className="mx-auto max-w-lg">
        {[
          ["halohotels.in", "Added 2 Dec"],
          ["orchidresorts.com", "Added 14 Nov"],
        ].map(([domain, when]) => (
          <SettingsRow key={domain} label={domain} meta={when}>
            <Button variant="ghost" size="sm">
              Remove
            </Button>
          </SettingsRow>
        ))}
      </SettingsCard>
    </Wrapper>
  );
}

export function settingsCardContent(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCard className="mx-auto w-full max-w-md">
        <SettingsCardContent>
          These alerts are always on for the Harbour Street site: a fixture that
          fails its monthly test notifies the facilities team.
        </SettingsCardContent>
        <SettingsRow
          label="Weekend digest"
          description="One summary email on Monday."
        >
          <Switch defaultChecked aria-label="Weekend digest" />
        </SettingsRow>
      </SettingsCard>
    </Wrapper>
  );
}

/** Rows that open a page, a pick-list or an action: the whole row is the target. */
export function settingsRowPress(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsSection
        titleAs="h2"
        title="Account"
        className="mx-auto w-full max-w-md"
        footnote={
          <>
            Security emails always send. <a href="#learn">Learn more</a>
          </>
        }
      >
        <SettingsCard>
          <SettingsRow
            lead={<MonitorSmartphone />}
            label="Devices"
            description="Where you're signed in."
            meta="3"
            href="#devices"
          />
          <SettingsRow
            lead={<Palmtree />}
            label="Time zone"
            meta="India (IST)"
            affordance="menu"
            render={<button type="button" />}
          />
          <SettingsRow label="Your words" meta="14" href="#words" />
          <SettingsRow
            tone="destructive"
            label="Delete account"
            render={<button type="button" />}
          />
        </SettingsCard>
      </SettingsSection>
    </Wrapper>
  );
}

/** A muted label in a fixed column, the value beside it. */
export function settingsRowInline(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCard className="mx-auto w-full max-w-md">
        <SettingsRow layout="inline" label="Name" controlId="inline-name">
          <Input id="inline-name" defaultValue="Manoj Kumar" />
        </SettingsRow>
        <SettingsRow layout="inline" label="Email">
          <span className="truncate">mk@aster.in</span>
        </SettingsRow>
        <SettingsRow layout="inline" label="Role">
          Admin
        </SettingsRow>
      </SettingsCard>
    </Wrapper>
  );
}

/** The card while its rows load. */
export function settingsCardSkeleton(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCardSkeleton rows={3} className="mx-auto w-full max-w-md" />
    </Wrapper>
  );
}
