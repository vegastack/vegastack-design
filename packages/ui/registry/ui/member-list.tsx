// @vegastack member-list@0.205.10 sha256-DqvE2z3QeRfk73RIVrz3HtPucgH84UVkThnqB4wV7jU=

"use client";

import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@vegastack/design";
import type { IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PermissionMenu,
  type PermissionMenuOption,
} from "@/components/ui/permission-menu";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { agentOf, PersonName } from "@/components/ui/person-hover-card";
import { PlaceIcon } from "@/components/ui/place-icon";
import { plainAgentName, plainName } from "@/lib/person-name";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

/* ------------------------------------------------------------------------------------------------
 * MemberList — the ONE "people in X" list: a group's members, a space's or project's members, who
 * an item is shared with, an invite list. Rows are people, groups (`kind: "team"`) and agents
 * alike; each row's role is a chip menu of the list's `roles` (or its own, e.g. an agent's narrower
 * set), and the viewer's own row offers Leave (`onLeave`). An optional add row on top (a picker · an optional role · Add),
 * then 40px rows — avatar · name over a muted sub line ("2 people", "Creator") · the role as a
 * chip menu or plain text · a ⋯ menu with Remove — that scroll inside the list after `maxRows`.
 *
 * Data-agnostic: rows, roles and labels come in through props and every change goes out through
 * a callback. A client module: every row hands its menus a handler of its own.
 * ----------------------------------------------------------------------------------------------*/

/** One row of a `MemberList`. */
export interface MemberListMember {
  /** A stable id — the person's or the group's. */
  id: string;
  /** The person, group (`kind: "team"`), project (`kind: "project"`) or agent. */
  person: Person;
  /** The muted sub line under the name — "2 people" for a group, "Creator", "via Sales group". @default undefined */
  description?: React.ReactNode;
  /** Their role — one of the list's `roles`, or plain text when the list has none. @default undefined */
  role?: string;
  /**
   * This row's own role choices, in place of the list's `roles` — an agent may hold Can view or
   * Can edit, never Full access. @default the list's `roles`
   */
  roles?: readonly PermissionMenuOption[];
  /** A short muted tag after the name — a project's "Lead". @default undefined */
  tag?: React.ReactNode;
  /** Show this row's role as text, with no menu, even for a manager. @default false */
  roleReadOnly?: boolean;
  /**
   * A built-in row (the creator, an owner): the role shows with a lock and `lockedReason` in a
   * tooltip, and the row has no ⋯ menu. @default false
   */
  locked?: boolean;
  /** Why a `locked` row cannot change, in its tooltip — "Set by role: Creator". @default undefined */
  lockedReason?: React.ReactNode;
  /** This row is the viewer: "(you)" follows the name. @default false */
  you?: boolean;
  /** Offer Remove on this row (when the list has `onRemove`). @default true */
  removable?: boolean;
}

/** A whole space on the list: everyone in it, as one row. */
export interface MemberListSpaceRow {
  type: "space";
  /** The space: its name and mark. */
  space: {
    /** A stable key. @default its name */
    id?: string;
    name: string;
    icon?: IconValue | null;
    hue?: AvatarHue | null;
    access?: "open" | "private" | "personal";
  };
  /** How many people that is. */
  memberCount: number;
  /** Their faces; the first five show. @default [] */
  faces?: readonly Person[];
}

/**
 * A person (a group, an agent) on the list by name. It takes everything a `MemberListMember` does,
 * so roles, locks, Owner, Remove and Leave work the same.
 */
export interface MemberListPersonRow extends MemberListMember {
  type: "person";
  /** A muted fact at the row's end: where someone is from ("Purchase"), "Design". @default undefined */
  meta?: React.ReactNode;
  /** `members` — one of the space's own people; `also` — someone added by name. */
  group: "members" | "also";
}

/** One entry of `MemberList`'s `rows`. */
export type MemberListRow = MemberListSpaceRow | MemberListPersonRow;

/** Every string a `MemberList` renders. */
export interface MemberListLabels {
  /** The list's accessible name. */
  list: string;
  /** After the viewer's own name. */
  you: string;
  /** A role menu's accessible name, with the visible role in it. */
  roleFor: (name: string, role: string) => string;
  /** A row's ⋯ button. */
  more: (name: string) => string;
  /** The ⋯ menu's remove item. */
  remove: string;
  /** The viewer's own row's way out ("Leave project", "Leave space"). */
  leave: string;
  /** Shown when there are no rows (and no `empty` node). */
  empty: string;
  /** With `rows`: a space's row. */
  everyoneIn: (space: string) => string;
  /** With `rows`: over the people of the space ("Everyone in Sales"), when it is set or they can be ticked. */
  membersGroup: string;
  /** With `rows`: over the people added by name. */
  alsoGroup: string;
  /** With `selectable`: over the people added by name. */
  addedGroup: string;
  /** With `selectable`: how many of a group are ticked, after its label. */
  ticked: (selected: number, total: number) => string;
  /** A row's checkbox. */
  select: (name: string) => string;
}

const defaultLabels: MemberListLabels = {
  list: "Members",
  you: "(you)",
  roleFor: (name, role) => `${name}'s role: ${role}`,
  more: (name) => `More for ${name}`,
  remove: "Remove",
  leave: "Leave",
  empty: "No members yet",
  everyoneIn: (space) => `Everyone in ${space}`,
  membersGroup: "",
  alsoGroup: "Also on this project",
  addedGroup: "Added",
  ticked: (selected, total) => `${selected} of ${total} ticked`,
  select: (name) => name,
};

/** Props accepted by `MemberList`. */
export interface MemberListProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The rows, in order. @default [] */
  members?: readonly MemberListMember[];
  /**
   * The people who can see something that belongs to a space, in place of `members`: the space
   * itself as one row ("Everyone in Sales · 5"), then who was added by name under "Also on this
   * project · 2". With `selectable`, a private list: the space's people ticked or not, then who was
   * added. @default undefined
   */
  rows?: readonly MemberListRow[];
  /** Each person of `rows` has a checkbox; the ticked ones are on it. @default false */
  selectable?: boolean;
  /** The ticked people's ids. @default [] */
  selected?: readonly string[];
  /** Called with the ticked ids after a change. @default undefined */
  onSelectedChange?: (selected: string[]) => void;
  /**
   * The roles a row can have, most access first. With them each row's role is a chip menu;
   * without them a row's `role` is plain text. @default undefined
   */
  roles?: readonly PermissionMenuOption[];
  /** Changes one row's role; without it every role reads as text. @default undefined */
  onRoleChange?: (id: string, role: string) => void;
  /** Removes one row; adds Remove to its ⋯ menu. @default undefined */
  onRemove?: (id: string) => void;
  /**
   * The viewer leaves: the `you` row's ⋯ offers `labels.leave` in place of Remove, even for a
   * viewer who cannot manage the list. @default undefined
   */
  onLeave?: () => void;
  /**
   * More items for a row's ⋯ menu, above Remove — `DropdownMenuItem`s ("Resend invite").
   * @default undefined
   */
  menuItems?: (member: MemberListMember) => React.ReactNode;
  /**
   * The viewer may change the list: role menus and ⋯ menus show. Without it, roles are text and
   * there are no menus. @default true
   */
  canManage?: boolean;
  /** The add row above the list — a `MemberListAdd`. @default undefined */
  add?: React.ReactNode;
  /** Rows are loading: skeleton rows show. @default false */
  loading?: boolean;
  /** What shows with no rows; `null` shows nothing. @default labels.empty, muted */
  empty?: React.ReactNode;
  /** Rows shown before the list scrolls inside itself. @default 8 */
  maxRows?: number;
  /** Override any rendered string. @default {} */
  labels?: Partial<MemberListLabels>;
}

/** A row is 40px (`h-10`); the scroll cap is a whole number of rows. */
const ROW_HEIGHT_SPACING = 10;

/**
 * `MemberList` — who is in a group, a space or an item's share list, with a role and Remove per
 * row. 40px rows (avatar · name over a muted sub line · role chip menu or text · ⋯
 * menu); a long list scrolls inside itself after `maxRows`. Built-in rows are `locked`: the role
 * shows with a lock and a reason, and there is no ⋯. The ⋯ column keeps its width on every row,
 * so the role chips line up. `rows` is the list of a project inside a space: the space as one row
 * and the people added by name, or, `selectable`, a private list picked from the space's people.
 *
 * @example
 * <MemberList
 *   rows={[
 *     { type: "space", space: { name: "Sales", hue: "orange" }, memberCount: 5, faces },
 *     { type: "person", id: "u9", person: { name: "Anu Joseph" }, meta: "Purchase", group: "also" },
 *   ]}
 *   onRemove={remove}
 * />
 *
 * @example
 * <MemberList
 *   add={<MemberListAdd picker={<PeoplePicker … />} roles={ROLES} role={role} onRoleChange={setRole} onAdd={add} />}
 *   members={[
 *     { id: "u1", person: { name: "Manoj Kumar" }, role: "full", you: true },
 *     { id: "t1", person: { name: "Product group", kind: "team" }, description: "2 people", role: "edit" },
 *   ]}
 *   roles={ROLES}
 *   onRoleChange={setRole}
 *   onRemove={remove}
 * />
 */
export function MemberList({
  members: membersProp = [],
  rows: entries,
  selectable = false,
  selected = [],
  onSelectedChange,
  roles,
  onRoleChange,
  onRemove,
  onLeave,
  menuItems,
  canManage = true,
  add,
  loading = false,
  empty,
  maxRows = 8,
  labels: labelsProp,
  className,
  ref,
  ...props
}: MemberListProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const people = entries?.filter((row) => row.type === "person");
  const members: readonly (MemberListMember & {
    meta?: React.ReactNode;
    group?: "members" | "also";
  })[] = people ?? membersProp;
  const spaces = entries?.filter((row) => row.type === "space") ?? [];
  const count = members.length + spaces.length;
  const ticked = new Set(selected);
  const toggle = (id: string, on: boolean) =>
    onSelectedChange?.(
      on
        ? [...selected.filter((other) => other !== id), id]
        : selected.filter((other) => other !== id),
    );
  const groupId = React.useId();
  const hasMenu =
    (canManage && (onRemove !== undefined || menuItems !== undefined)) ||
    (onLeave !== undefined && members.some((m) => m.you));
  const scrolls = count > maxRows;
  const roleLabel = (value: string, options = roles) =>
    options?.find((option) => option.value === value)?.label ?? value;

  let body: React.ReactNode;
  if (loading) {
    body = (
      <ul
        aria-busy
        aria-label={labels.list}
        data-slot="member-list-rows"
        className="flex flex-col"
      >
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex h-10 items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className={i === 1 ? "h-3 w-24" : "h-3 w-32"} />
          </li>
        ))}
      </ul>
    );
  } else if (count === 0) {
    body =
      empty === null ? null : (
        <div
          data-slot="member-list-empty"
          className="py-2 text-sm text-muted-foreground"
        >
          {empty ?? labels.empty}
        </div>
      );
  } else {
    const row = (member: (typeof members)[number]) => {
      const name =
        member.person.kind === "agent"
          ? plainAgentName(agentOf(member.person), member.person.forPerson)
          : plainName(member.person);
      const locked = canManage && member.locked === true;
      const leaves = member.you === true && onLeave !== undefined;
      const removable =
        !leaves &&
        canManage &&
        onRemove !== undefined &&
        member.removable !== false &&
        !locked;
      const showMenu =
        hasMenu &&
        !locked &&
        (leaves || removable || (canManage && menuItems !== undefined));
      const extra = showMenu && canManage ? menuItems?.(member) : null;
      const options = member.roles ?? roles;
      const off = selectable && !ticked.has(member.id);
      return (
        <li
          key={member.id}
          data-slot="member-list-row"
          className="flex min-h-10 min-w-0 items-center gap-2"
        >
          {selectable ? (
            <Checkbox
              checked={!off}
              disabled={
                member.locked === true ||
                !canManage ||
                onSelectedChange === undefined
              }
              onCheckedChange={(on) => toggle(member.id, on === true)}
              aria-label={labels.select(name)}
              className="me-1"
            />
          ) : null}
          <PersonAvatar person={member.person} size="sm" />
          {/* Name over its sub line (20px + 16px) in a 40px row: one- and two-line rows share one
              rhythm. In a list under 384px the tag and `meta` join the sub line, so the name keeps
              the room beside the role. */}
          <span
            data-slot="member-list-name"
            className={cn(
              "flex min-w-0 flex-1 flex-col",
              member.meta != null &&
                "@sm/member-list:grid @sm/member-list:grid-cols-[minmax(0,1fr)_auto] @sm/member-list:items-center @sm/member-list:gap-x-2",
            )}
          >
            {/* The name gives way first: "(you)" and the tag stay whole. */}
            <span className="flex min-w-0 items-baseline gap-x-1 text-sm whitespace-nowrap @max-sm/member-list:flex-wrap">
              {/* The name's card trigger is a button, so the ellipsis is drawn on it. */}
              <span
                title={name}
                className={cn(
                  "flex min-w-0 [&_[data-slot=name-card-trigger]]:truncate [&>[data-slot=person-name]]:flex [&>[data-slot=person-name]]:truncate",
                  off && "text-muted-foreground",
                )}
              >
                <PersonName person={member.person} />
              </span>
              {member.you ? (
                <span className="shrink-0 text-muted-foreground">
                  {" "}
                  {labels.you}
                </span>
              ) : null}
              {member.tag != null ? (
                <span
                  data-slot="member-list-tag"
                  className="shrink-0 text-xs text-muted-foreground @max-sm/member-list:basis-full"
                >
                  <span className="@max-sm/member-list:hidden">{" · "}</span>
                  {member.tag}
                </span>
              ) : null}
            </span>
            {member.description != null ? (
              <span
                data-slot="member-list-description"
                className="truncate text-xs text-muted-foreground"
              >
                {member.description}
              </span>
            ) : null}
            {member.meta != null ? (
              <span
                data-slot="member-list-meta"
                className={cn(
                  "min-w-0 truncate text-xs text-muted-foreground @sm/member-list:col-start-2 @sm/member-list:row-start-1 @sm/member-list:max-w-40 @sm/member-list:text-small",
                  member.description != null && "@sm/member-list:row-span-2",
                )}
              >
                {member.meta}
              </span>
            ) : null}
          </span>
          {member.role !== undefined ? (
            options ? (
              <PermissionMenu
                variant="chip"
                value={member.role}
                options={options}
                // No handler, no menu: a role that cannot change reads as text.
                readOnly={
                  !canManage ||
                  member.roleReadOnly === true ||
                  onRoleChange === undefined
                }
                locked={locked}
                lockedReason={member.lockedReason}
                onValueChange={(role) => onRoleChange?.(member.id, role)}
                aria-label={labels.roleFor(
                  name,
                  roleLabel(member.role, options),
                )}
              />
            ) : (
              <span
                data-slot="member-list-role"
                className="shrink-0 px-2 text-sm text-muted-foreground"
              >
                {member.role}
              </span>
            )
          ) : null}
          {showMenu ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    data-slot="member-list-more"
                    aria-label={labels.more(name)}
                    className="text-muted-foreground"
                  />
                }
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {extra}
                {extra && (removable || leaves) ? (
                  <DropdownMenuSeparator />
                ) : null}
                {leaves ? (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onLeave?.()}
                  >
                    {labels.leave}
                  </DropdownMenuItem>
                ) : null}
                {removable ? (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onRemove?.(member.id)}
                  >
                    {labels.remove}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : hasMenu && !locked ? (
            // Keeps the ⋯ column on a row without a menu, so every role chip lines up. A locked
            // level is text with a lock, not a chip: it runs to the row's end instead, so a
            // phone's owner row keeps its name whole ("Manoj Kumar (you)", C16).
            <span
              aria-hidden
              data-slot="member-list-more-spacer"
              className="size-7 shrink-0"
            />
          ) : null}
        </li>
      );
    };
    const list = (
      shown: typeof members,
      label: { id?: string; text?: string } = { text: labels.list },
    ) => (
      <ul
        aria-label={label.id ? undefined : label.text}
        aria-labelledby={label.id}
        data-slot="member-list-rows"
        className={cn("flex flex-col", scrolls && "pe-3")}
      >
        {shown.map(row)}
      </ul>
    );
    // Without `rows` it is one list; with them, the space, its people and who was added by name.
    const group = (which: "members" | "also") => {
      const shown = members.filter((member) => member.group === which);
      if (shown.length === 0) return null;
      const text =
        which === "members"
          ? labels.membersGroup
          : selectable
            ? labels.addedGroup
            : labels.alsoGroup;
      if (!text && !selectable) return list(shown);
      const id = `${groupId}-${which}`;
      return (
        <div data-slot="member-list-group" data-group={which}>
          <p
            id={id}
            className="pt-3 pb-1 text-xs text-muted-foreground tabular-nums"
          >
            {[
              text,
              selectable && which === "members"
                ? labels.ticked(
                    shown.filter((member) => ticked.has(member.id)).length,
                    shown.length,
                  )
                : String(shown.length),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {list(shown, { id })}
        </div>
      );
    };
    const rows = entries ? (
      <div className="flex min-w-0 flex-col">
        {spaces.map(({ space, memberCount, faces = [] }) => (
          <div
            key={space.id ?? space.name}
            data-slot="member-list-space"
            className={cn(
              "flex h-10 min-w-0 items-center gap-2 text-sm",
              scrolls && "pe-3",
            )}
          >
            <PlaceIcon
              kind="space"
              icon={space.icon}
              hue={space.hue}
              access={space.access}
            />
            <span className="min-w-0 flex-1 truncate">
              {labels.everyoneIn(space.name)}
            </span>
            {faces.length > 0 ? (
              <span aria-hidden className="flex shrink-0 -space-x-1">
                {faces.slice(0, 5).map((face, i) => (
                  <PersonAvatar
                    key={face.id ?? i}
                    person={face}
                    size="xs"
                    className="border-2 border-background"
                  />
                ))}
              </span>
            ) : null}
            <span className="shrink-0 text-small text-muted-foreground tabular-nums">
              {memberCount}
              <span className="sr-only">
                {memberCount === 1 ? " person" : " people"}
              </span>
            </span>
          </div>
        ))}
        {group("members")}
        {group("also")}
      </div>
    ) : (
      list(members)
    );
    body = scrolls ? (
      <ScrollArea
        data-slot="member-list-scroll"
        className="flex flex-col"
        style={{
          maxHeight: `calc(var(--spacing) * ${ROW_HEIGHT_SPACING * maxRows})`,
        }}
      >
        {rows}
      </ScrollArea>
    ) : (
      rows
    );
  }

  return (
    <div
      ref={ref}
      data-slot="member-list"
      className={cn(
        "@container/member-list flex w-full min-w-0 flex-col gap-2",
        className,
      )}
      {...props}
    >
      {add}
      {body}
    </div>
  );
}

/** Props accepted by `MemberListAdd`. */
export interface MemberListAddProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The picker that chooses who to add — a `PeoplePicker`, say. It fills the row. */
  picker: React.ReactNode;
  /** The roles the new members can get. Omit for no role control. @default undefined */
  roles?: readonly PermissionMenuOption[];
  /** The role the new members get — one of `roles`. @default the last of `roles` */
  role?: string;
  /** Changes the role for the new members; without it the role reads as text. @default undefined */
  onRoleChange?: (role: string) => void;
  /** Adds the chosen people. @default undefined */
  onAdd?: () => void;
  /** An add is in flight: Add spins, and the role control waits. @default false */
  adding?: boolean;
  /** Nothing to add yet (no one chosen): Add is disabled. @default false */
  disabled?: boolean;
  /** The add button's text, a verb and a noun (C2). @default "Add members" */
  addLabel?: string;
  /** The role control's accessible name, with the visible role in it. @default (role) => `Role for new members: ${role}` */
  roleLabel?: (role: string) => string;
}

/**
 * `MemberListAdd` — the add row above a `MemberList`: the picker, an optional role for the new
 * members (a bordered menu that lines up with the picker), and Add. It follows its own width
 * (`@container/member-list-add`): narrower than 28rem it stacks, Add last at full width.
 *
 * @example
 * <MemberListAdd
 *   picker={<PeoplePicker multiple value={chosen} onValueChange={setChosen} search={search} />}
 *   roles={ROLES}
 *   role={role}
 *   onRoleChange={setRole}
 *   onAdd={add}
 *   disabled={chosen.length === 0}
 * />
 */
export function MemberListAdd({
  picker,
  roles,
  role,
  onRoleChange,
  onAdd,
  adding = false,
  disabled = false,
  addLabel = "Add members",
  roleLabel = (label) => `Role for new members: ${label}`,
  className,
  ref,
  ...props
}: MemberListAddProps) {
  const value = role ?? roles?.at(-1)?.value ?? "";
  const label = roles?.find((option) => option.value === value)?.label ?? value;
  return (
    <div
      ref={ref}
      data-slot="member-list-add"
      className={cn("@container/member-list-add min-w-0", className)}
      {...props}
    >
      <div className="flex flex-col gap-2 @md/member-list-add:flex-row @md/member-list-add:items-start">
        <div data-slot="member-list-add-picker" className="min-w-0 flex-1">
          {picker}
        </div>
        <div className="flex shrink-0 flex-col gap-2 @md/member-list-add:flex-row @md/member-list-add:items-center">
          {roles ? (
            <PermissionMenu
              variant="outline"
              value={value}
              options={roles}
              readOnly={onRoleChange === undefined}
              onValueChange={onRoleChange}
              disabled={adding}
              aria-label={roleLabel(label)}
              className="w-full @md/member-list-add:w-auto"
            />
          ) : null}
          <Button
            data-slot="member-list-add-button"
            // Stacked, it is the row's main action: as wide as the picker, a finger high.
            className="h-11 w-full @md/member-list-add:h-8 @md/member-list-add:w-auto"
            onClick={onAdd}
            loading={adding}
            disabled={disabled}
          >
            {addLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
