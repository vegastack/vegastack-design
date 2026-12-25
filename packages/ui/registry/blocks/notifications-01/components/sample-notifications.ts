// @vegastack notifications-01@0.205.10 sha256-R4sYtX/lh+X5/8muz2TB4OYj3xpsmVzWDOuYghVIXlo=

/**
 * Sample data for `notifications-01`. Replace it with your notifications API; the shapes are what
 * `InboxSheet` reads: For you and Done items take the server's Inbox item fields under the same
 * names, and Updates is one entry per record with its newest line.
 */

import type { InboxLabel } from "@/components/ui/inbox";

/** One For you or Done item, as the server serves it. */
export interface InboxNotification {
  id: string;
  /** Done: shown under the Done tab only. */
  done?: boolean;
  label: InboxLabel;
  /** The 12px line, printed as served: "Approve · Raj". */
  kindLine: string;
  title: string;
  /** One muted line saying why it is here. */
  why?: string;
  /** When it arrived, as an ISO date. */
  at: string;
  /** When it is due, as an ISO date. */
  dueAt?: string;
  unread: boolean;
  /** The person who acted: their avatar is the row's tile. */
  actor?: string;
  /** Done: the result, then who settled it. */
  result?: string;
  settledBy?: string;
}

/** What a record on the Updates tab is: picks its icon. */
type UpdateRecordKind = "task" | "meeting" | "export";

/** One record on the Updates tab, with its newest line. */
export interface InboxUpdate {
  id: string;
  kind: UpdateRecordKind;
  recordName: string;
  /** The newest line, as served ("Mei moved it to In review"). */
  line: string;
  /** When it happened, as an ISO date. */
  at: string;
  /** How many more lines the record holds. */
  more: number;
  unread: boolean;
}

const HOUR = 60 * 60 * 1000;
const NOW = Date.UTC(2026, 8, 24, 15);
const at = (hoursAgo: number) => new Date(NOW - hoursAgo * HOUR).toISOString();

/** The first page of For you and Done, newest first. */
export const NOTIFICATIONS: InboxNotification[] = [
  {
    id: "n1",
    label: "approve",
    kindLine: "Approve · Raj",
    title: "Confirm the support hiring budget",
    why: "Above the quarter's plan by 8%",
    at: at(0.5),
    dueAt: new Date(NOW + 48 * HOUR).toISOString(),
    unread: true,
    actor: "Raj Patel",
  },
  {
    id: "n2",
    label: "mention",
    kindLine: "Mention · Mei",
    title: "“Can you check the regional numbers before Friday?”",
    why: "In Regional numbers review",
    at: at(5),
    unread: true,
    actor: "Mei Chen",
  },
  {
    id: "n3",
    label: "fix",
    kindLine: "Fix · Meetings",
    title: "Upload the Lumen Build kickoff recording again",
    why: "Processing failed",
    at: at(30),
    unread: false,
  },
  {
    id: "n4",
    done: true,
    label: "assigned",
    kindLine: "Assigned · Ana",
    title: "Juniper Retail onboarding",
    at: at(52),
    unread: false,
    actor: "Ana Ruiz",
    result: "Marked done",
  },
];

/** The next page, loaded as the list scrolls. */
export const OLDER_NOTIFICATIONS: InboxNotification[] = [
  {
    id: "n5",
    label: "reminder",
    kindLine: "Reminder · You",
    title: "Send the quarterly review agenda",
    at: at(150),
    unread: false,
  },
  {
    id: "n6",
    label: "fyi",
    kindLine: "FYI · Raj",
    title: "Quarterly review moved to Tuesday 3 September",
    at: at(400),
    unread: false,
    actor: "Raj Patel",
  },
];

/** The Updates tab: one entry per record, newest first. */
export const UPDATES: InboxUpdate[] = [
  {
    id: "u1",
    kind: "meeting",
    recordName: "Weekly sync with Skyline",
    line: "Notes are ready · 4 action items",
    at: at(2),
    more: 0,
    unread: true,
  },
  {
    id: "u2",
    kind: "task",
    recordName: "Regional numbers review",
    line: "Mei moved it to In review",
    at: at(5),
    more: 2,
    unread: true,
  },
  {
    id: "u3",
    kind: "export",
    recordName: "Price list",
    line: "Export finished · 1,284 products",
    at: at(52),
    more: 0,
    unread: false,
  },
];

/** The moment the sample treats as now, so the day groups are stable. */
export const SAMPLE_NOW = NOW;
