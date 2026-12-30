"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  Building2,
  CalendarDays,
  CircleDot,
  FileText,
  FolderKanban,
  ListTodo,
  MessageSquare,
  Package,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/inline-chip` (dogfoods the registry) → auto-scanned.
import {
  InlineChip,
  InlineChipPreview,
  InlineChipProvider,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import { MarkdownView } from "@/components/ui/markdown-view";
import { LinkChip } from "@/components/ui/link-chip";
import { ResourcePill } from "@/components/ui/resource-pill";
import { StageDot } from "@/components/ui/stage-dot";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

const PEOPLE: Record<
  string,
  { name: string; email: string; image?: string; hue?: "purple" }
> = {
  u1: { name: "Asha Rao", email: "asha@acme.com", hue: "purple" },
  u2: { name: "Ben Okafor", email: "ben@acme.com" },
};

/** The app's record kinds: each one's glyph and noun (the design system knows only people, agents and files). */
const HOST_KINDS: InlineChipResolver["kinds"] = {
  page: { icon: <FileText />, noun: "Page" },
  task: { icon: <ListTodo />, noun: "Task" },
  meeting: { icon: <CalendarDays />, noun: "Meeting" },
  company: { icon: <Building2 />, noun: "Company" },
  project: { icon: <FolderKanban />, noun: "Project" },
  product: { icon: <Package />, noun: "Product" },
};

const resolver: InlineChipResolver = {
  kinds: HOST_KINDS,
  href: (kind, id) => `#${kind}-${id}`,
  person: (id) => PEOPLE[id],
  preview: (kind, id) =>
    kind === "task" ? (
      <InlineChipPreview
        title="Ship the onboarding checklist"
        meta={
          <>
            <CircleDot className="text-tag-yellow-text" /> In progress · {id}
          </>
        }
      />
    ) : null,
  onOpen: (target) => {
    if (target.kind !== "file") return false;
    window.alert(`Open ${target.label} in the file viewer`);
  },
};

/** Every kind, in a sentence. */
export function inlineChip(): ReactNode {
  return (
    <Wrapper className="block text-sm leading-7">
      <InlineChipProvider value={resolver}>
        <p>
          <InlineChip kind="user" targetId="u1" label="Asha Rao" /> moved{" "}
          <InlineChip
            kind="task"
            targetId="T-42"
            label="Ship the onboarding checklist"
          />{" "}
          to review, linked{" "}
          <InlineChip kind="page" targetId="p1" label="Q3 plan" /> and{" "}
          <InlineChip
            kind="file"
            label="spec.pdf"
            contentType="application/pdf"
            href="#spec.pdf"
          />
          , and booked{" "}
          <InlineChip kind="meeting" targetId="m1" label="Kick-off with Acme" />{" "}
          for <InlineChip kind="company" targetId="c1" label="Acme Corp" />{" "}
          under{" "}
          <InlineChip kind="project" targetId="pr1" label="Website relaunch" />.
        </p>
      </InlineChipProvider>
    </Wrapper>
  );
}

/** In headings, lists and a wrapping line: the chip takes the text's size and baseline. */
export function inlineChipContexts(): ReactNode {
  return (
    <Wrapper className="block space-y-3">
      <InlineChipProvider value={resolver}>
        <h3 className="text-xl font-medium">
          Notes on{" "}
          <InlineChip kind="project" targetId="pr1" label="Website relaunch" />
        </h3>
        <ul className="list-disc ps-5 text-sm leading-7">
          <li>
            Owner <InlineChip kind="user" targetId="u2" label="Ben Okafor" />
          </li>
          <li>
            Blocked by{" "}
            <InlineChip kind="task" targetId="T-7" label="Pick the CMS" />
          </li>
        </ul>
        <p className="max-w-56 text-sm leading-7">
          A long chip wraps with its line:{" "}
          <InlineChip
            kind="page"
            targetId="p2"
            label="Company onboarding handbook, second edition"
          />{" "}
          and the text carries on.
        </p>
      </InlineChipProvider>
    </Wrapper>
  );
}

/** A person with a photo; a restricted target. */
export function inlineChipStates(): ReactNode {
  return (
    <Wrapper className="block text-sm leading-7">
      <InlineChipProvider value={{ kinds: HOST_KINDS }}>
        <p>
          <InlineChip
            kind="user"
            label="Asha Rao"
            person={{
              name: "Asha Rao",
              email: "asha@acme.com",
              image: "/preview/avatar-1.svg",
            }}
          />{" "}
          shared{" "}
          <InlineChip
            kind="page"
            targetId="restricted:p9"
            label="Private page"
          />{" "}
          — a page you cannot open.
        </p>
      </InlineChipProvider>
    </Wrapper>
  );
}

/** Mentions and file links in Markdown render as the same chip. */
export function inlineChipMarkdown(): ReactNode {
  return (
    <Wrapper className="block">
      <InlineChipProvider value={resolver}>
        <MarkdownView
          content={
            "## Review with [@Asha Rao](mention://user/u1)\n\n- Close [@Ship the onboarding checklist](mention://task/T-42) before [@Kick-off with Acme](mention://meeting/m1)\n- Read [spec.pdf](/api/files/f1) and [@Q3 plan](mention://page/p1)"
          }
        />
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * A thread's words (`people="mention"`): every person and agent as "@Name" on the soft blue, with
 * no face; a task, a page and a file keep their chips.
 */
export function inlineChipThreadMentions(): ReactNode {
  return (
    <Wrapper className="block">
      <InlineChipProvider value={resolver}>
        <MarkdownView className="text-sm" people="mention">
          {
            "[@Asha Rao](mention://user/u1) can you get two pendant samples before the walkthrough? [@Ben Okafor](mention://user/u2) has the supplier's [@Q3 plan](mention://page/p1), and [@Scout](mention://agent/a1) can check [spec.pdf](/api/files/f1) against [@Ship the onboarding checklist](mention://task/T-42)."
          }
        </MarkdownView>
      </InlineChipProvider>
    </Wrapper>
  );
}

/** A product; a task closed without being done — struck through, with its status. */
export function inlineChipClosed(): ReactNode {
  return (
    <Wrapper className="block text-sm leading-7">
      <InlineChipProvider value={resolver}>
        <p>
          Quote{" "}
          <InlineChip kind="product" targetId="v1" label="Glazing kit 1200" />{" "}
          instead —{" "}
          <InlineChip
            kind="task"
            targetId="T-39"
            label="Order from the old supplier"
            struck
            status="Canceled"
          />{" "}
          is off;{" "}
          <InlineChip
            kind="task"
            targetId="T-41"
            label="Measure lux levels"
            done
          />{" "}
          is done.
        </p>
      </InlineChipProvider>
    </Wrapper>
  );
}

/** Every glyph a chip can lead with, by what it is: the one box, centred on the cap height. */
const ANATOMY: InlineChipResolver = {
  kinds: {
    ...HOST_KINDS,
    deal: { icon: <StageDot hue="green" />, noun: "Deal" },
    company: { icon: <Building2 />, noun: "Company" },
  },
  href: (kind, id) => `#${kind}-${id}`,
  person: (id) => PEOPLE[id],
  avatar: (kind) =>
    kind === "agent"
      ? {
          name: "Scout",
          kind: "agent",
          face: { v: 1, preset: "squish", palette: "violet" },
        }
      : kind === "company"
        ? { name: "Acme Corp", kind: "workspace", hue: "orange" }
        : kind === "project"
          ? { name: "Website relaunch", kind: "project", hue: "green" }
          : null,
  state: (kind) =>
    kind === "task"
      ? {
          icon: (
            <WorkflowIcon group="started" semanticKey="in_review" label="" />
          ),
        }
      : null,
};

/** One run of every kind, in a sentence. */
function AnatomyRun() {
  return (
    <>
      <InlineChip kind="user" targetId="u1" label="Asha Rao" /> and{" "}
      <InlineChip
        kind="user"
        label="Ben Okafor"
        person={{ name: "Ben Okafor", image: "/preview/avatar-2.svg" }}
      />{" "}
      asked <InlineChip kind="agent" targetId="a1" label="Scout" /> to finish{" "}
      <InlineChip
        kind="task"
        targetId="T-889"
        recordKey="T-889"
        label="Measure lobby ceiling"
      />{" "}
      for <InlineChip kind="deal" targetId="d1" label="Lobby retrofit" /> at{" "}
      <InlineChip kind="company" targetId="c1" label="Acme Corp" /> under{" "}
      <InlineChip kind="project" targetId="pr1" label="Website relaunch" />,
      from <InlineChip kind="page" targetId="p1" label="Q3 plan" />,{" "}
      <InlineChip
        kind="file"
        label="spec.pdf"
        contentType="application/pdf"
        href="#spec.pdf"
      />
      ,{" "}
      <LinkChip
        href="https://www.ies.org/standards/lm-79"
        title="IES LM-79-24"
        icon="/preview/favicon-blue.svg"
      />{" "}
      and{" "}
      <ResourcePill
        data={{
          kind: "doc",
          url: "https://docs.google.com/document/d/1x",
          title: "Lux survey",
        }}
      />
      .
    </>
  );
}

/**
 * Every kind side by side at each text size, in running text and in a table cell: one glyph box
 * (14px at 12px text, 16px at 14px, 18px at 16px), centred on the label's cap height, 4px to the
 * label. Avatars, faces, tiles and favicons fill 87.5% of it, outline icons and status rings all of
 * it, a stage dot 37.5%.
 */
export function inlineChipAnatomy(): ReactNode {
  return (
    <Wrapper className="block space-y-5">
      <InlineChipProvider value={ANATOMY}>
        {(
          [
            ["text-xs leading-5", "12px"],
            ["text-sm leading-6", "14px"],
            ["text-base leading-7", "16px"],
          ] as const
        ).map(([size, name]) => (
          <section key={name} className="space-y-1">
            <p className="text-xs text-muted-foreground">{name}</p>
            <p data-chip-context="inline" className={`max-w-xl ${size}`}>
              <AnatomyRun />
            </p>
          </section>
        ))}
        <table className="w-full max-w-xl text-sm" data-chip-context="table">
          <thead>
            <tr className="text-start text-xs text-muted-foreground">
              <th className="py-1 pe-3 text-start font-normal">Task</th>
              <th className="py-1 pe-3 text-start font-normal">Owner</th>
              <th className="py-1 text-start font-normal">Deal</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border">
              <td className="py-2 pe-3">
                <InlineChip
                  kind="task"
                  targetId="T-889"
                  recordKey="T-889"
                  label="Measure lobby ceiling"
                />
              </td>
              <td className="py-2 pe-3">
                <InlineChip kind="user" targetId="u1" label="Asha Rao" />
              </td>
              <td className="py-2">
                <InlineChip kind="deal" targetId="d1" label="Lobby retrofit" />
              </td>
            </tr>
            <tr className="border-t border-border">
              <td className="py-2 pe-3">
                <InlineChip kind="page" targetId="p1" label="Q3 plan" />
              </td>
              <td className="py-2 pe-3">
                <InlineChip kind="agent" targetId="a1" label="Scout" />
              </td>
              <td className="py-2">
                <InlineChip kind="company" targetId="c1" label="Acme Corp" />
              </td>
            </tr>
          </tbody>
        </table>
      </InlineChipProvider>
    </Wrapper>
  );
}

/** Record states, answered by the provider (`state`) as an app would: one answer, every surface. */
const STATES: InlineChipResolver = {
  kinds: HOST_KINDS,
  href: (kind, id) => `#${kind}-${id}`,
  person: (id) => PEOPLE[id],
  state: (_kind, id) =>
    id === "T-12"
      ? { restricted: true }
      : id === "ch1"
        ? { deleted: true }
        : id === "p7"
          ? {
              trashed: true,
              canRestore: true,
              onRestore: () => window.alert("Restored"),
            }
          : id === "u3"
            ? { former: true }
            : id === "p8"
              ? { loading: true }
              : id === "u1"
                ? { self: true }
                : id === "p1"
                  ? { label: "Q3 plan (final)" }
                  : null,
};

/** One run of every state, in a sentence. */
function StatesRun() {
  return (
    <>
      <InlineChip kind="user" targetId="u1" label="Asha Rao" /> (you) can't open{" "}
      <InlineChip kind="task" targetId="T-12" label="Hidden" />;{" "}
      <InlineChip kind="chat" targetId="ch1" label="Old chat" /> is gone;{" "}
      <InlineChip kind="page" targetId="p7" label="Lobby lighting brief" /> is
      in the Trash; <InlineChip kind="user" targetId="u3" label="Ravi Iyer" />{" "}
      left; <InlineChip kind="page" targetId="p8" label="Site survey" /> is
      loading, and <InlineChip kind="page" targetId="p1" label="Q3 plan" /> was
      renamed.
    </>
  );
}

/**
 * Every record state on the one chip anatomy, at each text size: restricted (a lock, "Restricted
 * task", no link), deleted ("Deleted chat"), in the Trash (the title and "In Trash", Restore on
 * hover or focus), a former member, loading, you (the soft blue tint) and a renamed record (its
 * current name wins over the one stored in the text). The provider answers each.
 */
export function inlineChipRecordStates(): ReactNode {
  return (
    <Wrapper className="block space-y-5">
      <InlineChipProvider
        value={{
          ...STATES,
          kinds: {
            ...HOST_KINDS,
            chat: { icon: <MessageSquare />, noun: "Chat" },
          },
        }}
      >
        {(
          [
            ["text-xs leading-5", "12px"],
            ["text-sm leading-6", "14px"],
            ["text-base leading-7", "16px"],
          ] as const
        ).map(([size, name]) => (
          <section key={name} className="space-y-1">
            <p className="text-xs text-muted-foreground">{name}</p>
            <p data-chip-context="inline" className={`max-w-xl ${size}`}>
              <StatesRun />
            </p>
          </section>
        ))}
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * Plain references (`#57`, `R-12`) and app links in rendered Markdown, drawn as their records'
 * chips by the provider's `ref` and `appLink`. Code and link words stay as written, and a
 * reference or link the app doesn't know stays text or a link.
 */
export function inlineChipReferences(): ReactNode {
  return (
    <Wrapper className="block">
      <InlineChipProvider
        value={{
          ...resolver,
          ref: (text) =>
            text === "#57"
              ? { kind: "task", id: "T-889", label: "Measure lobby ceiling" }
              : text === "R-12"
                ? { kind: "meeting", id: "m12", label: "Site walk with Acme" }
                : null,
          appLink: (href) =>
            href.endsWith("/tasks/T-42")
              ? {
                  kind: "task",
                  id: "T-42",
                  label: "Ship the onboarding checklist",
                }
              : null,
        }}
      >
        <MarkdownView
          content={
            "Same issue as #57, raised in R-12. Next up: [/tasks/T-42](/tasks/T-42).\n\nLeft as written: `#57` in code, [#57](https://example.org/57) in a link's words, and #12, which the app doesn't know."
          }
        />
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * You among others: the reader's own mention (`self`) on the soft tag blue, every other person and
 * an agent on the one neutral chip.
 */
export function inlineChipYou(): ReactNode {
  return (
    <Wrapper className="block text-sm leading-7">
      <InlineChipProvider
        value={{
          ...ANATOMY,
          state: (kind, id) =>
            kind === "user" && id === "u1" ? { self: true } : null,
        }}
      >
        <p data-chip-context="inline">
          <InlineChip kind="user" targetId="u2" label="Ben Okafor" /> asked{" "}
          <InlineChip kind="user" targetId="u1" label="Asha Rao" /> and{" "}
          <InlineChip kind="agent" targetId="a1" label="Scout" /> to review the
          lux survey.
        </p>
      </InlineChipProvider>
    </Wrapper>
  );
}

/**
 * Mentions in an answer at the chat size (15/24): people and agents by their face, a company by
 * its mark, records and files by a monochrome glyph; every label on the sentence's baseline, the
 * chip 1.34em tall inside the 24 px line. `plain` is the work log's step chip.
 */
export function inlineChipMentions(): ReactNode {
  const chat =
    "max-w-120 text-[length:var(--text-chat,0.9375rem)] leading-[var(--text-chat--line-height,1.5rem)] [&>p+p]:mt-3";
  return (
    <Wrapper className="flex-col items-start bg-background">
      <div className={chat}>
        <p>
          I asked{" "}
          <InlineChip
            kind="person"
            label="Priya Nair"
            person={{
              name: "Priya Nair",
              email: "priya@acme.com",
              hue: "pink",
            }}
          />{" "}
          to confirm line 2 on{" "}
          <InlineChip kind="record" label="Q-212" icon={<FileText />} /> for{" "}
          <InlineChip kind="company" label="Halo Hotels" icon={<Building2 />} />
          . Once she does,{" "}
          <InlineChip
            kind="agent"
            label="Sales agent"
            avatar={{
              name: "Sales agent",
              kind: "agent",
              face: { v: 1, preset: "orbit", palette: "blue" },
            }}
          />{" "}
          drafts the follow-up.
        </p>
        <p>
          The prices come from{" "}
          <InlineChip kind="file" label="Price list v7.xlsx" />, and the driver
          hum is logged as{" "}
          <InlineChip
            kind="record"
            label="Fix reception pendants"
            icon={<ListTodo />}
          />
          .
        </p>
      </div>
      <div className="text-sm text-muted-foreground">
        Plain (the work log): Updated{" "}
        <InlineChip plain kind="record" label="Q-212" icon={<FileText />} />
      </div>
    </Wrapper>
  );
}
