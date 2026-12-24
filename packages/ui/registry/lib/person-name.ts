// @vegastack person-name@0.198.0 sha256-cTRWbV4t/f1WbxIAe0DmthtSYqeGwbyqUjHcqy/qRyQ=

/**
 * Names as plain text — for the places that can't draw `PersonName` or `AgentName`: a notice's
 * title and body, an email, a toast, an accessible label. The one rule for telling two people
 * with the same name apart lives here, so a reader is never sent to the wrong person.
 *
 * The types are structural (a `Person` from `person-avatar` and an `Agent` from `person-hover-card` both
 * fit), so a server or an email template imports this file alone.
 */

/** A group a person belongs to, as a name in their card and picker row. */
export interface PlainNameGroup {
  id: string;
  name: string;
}

/** What `plainName` reads of a person. */
export interface PlainNamePerson {
  /** Their stable id; two entries with the same id are the same person. */
  id?: string | null;
  /** The full name. */
  name: string;
  /** The last resort for telling two people with the same name and groups apart. */
  email?: string | null;
  /** Their groups, in the order the host shows them. */
  groups?: readonly PlainNameGroup[] | null;
  /** `inactive` — they left the workspace. @default "active" */
  status?: "active" | "inactive" | null;
  /** Only people are told apart; a group, a workspace or an agent is never a namesake. */
  kind?: string | null;
}

/** What `plainAgentName` reads of an agent. */
export interface PlainNameAgent {
  /** The agent's name. */
  name: string;
  /** `removed` — the agent was removed; `archived` — retired by its maintainers. @default "active" */
  status?: "active" | "removed" | "archived" | null;
}

const same = (a: string, b: string) =>
  a.trim().localeCompare(b.trim(), undefined, { sensitivity: "accent" }) === 0;

const isPerson = (p: PlainNamePerson) => (p.kind ?? "person") === "person";

/**
 * `plainName` — a person's full name as plain text. When another active person in `everyone` has
 * the same full name, the first of this person's groups that none of them is in follows in
 * brackets ("Asha Rao (Sales)"); when they share every group, the email does ("Asha Rao
 * (asha@acme.com)"). Someone who left reads "Asha Rao (Inactive)".
 *
 * @example
 * plainName(asha, members); // "Asha Rao (Sales)" when another Asha Rao is in Design
 */
export function plainName(
  person: PlainNamePerson,
  everyone: readonly PlainNamePerson[] = [],
): string {
  const name = person.name.trim();
  let text = name;
  if (isPerson(person)) {
    const namesakes = everyone.filter(
      (other) =>
        other !== person &&
        !(person.id != null && other.id === person.id) &&
        isPerson(other) &&
        (other.status ?? "active") === "active" &&
        same(other.name, name),
    );
    if (namesakes.length > 0) {
      const theirs = new Set(
        namesakes.flatMap((other) => (other.groups ?? []).map((g) => g.id)),
      );
      const own = (person.groups ?? []).find((g) => !theirs.has(g.id));
      const tell = own?.name ?? person.email ?? null;
      if (tell) text = `${name} (${tell})`;
    }
  }
  return person.status === "inactive" ? `${text} (Inactive)` : text;
}

/**
 * `plainAgentName` — an agent's name as plain text, with the person it acted for: "Scout" or
 * "Scout, for Manoj" (the person through `plainName`). A removed agent reads "Scout (Removed)", a
 * retired one (`archived`) "Scout (Retired)".
 *
 * @example
 * plainAgentName({ name: "Scout" }, manoj); // "Scout, for Manoj"
 */
export function plainAgentName(
  agent: PlainNameAgent,
  forPerson?: PlainNamePerson | null,
  everyone: readonly PlainNamePerson[] = [],
): string {
  const name =
    agent.status === "removed"
      ? `${agent.name.trim()} (Removed)`
      : agent.status === "archived"
        ? `${agent.name.trim()} (Retired)`
        : agent.name.trim();
  return forPerson ? `${name}, for ${plainName(forPerson, everyone)}` : name;
}
