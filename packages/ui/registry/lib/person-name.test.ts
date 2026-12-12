import { describe, expect, it } from "vitest";
import { plainAgentName, plainName, type PlainNamePerson } from "./person-name";

const sales = { id: "g1", name: "Sales" };
const design = { id: "g2", name: "Design" };
const ops = { id: "g3", name: "Ops" };

const asha: PlainNamePerson = {
  id: "u1",
  name: "Asha Rao",
  email: "asha@acme.com",
  groups: [design, sales],
};

// The one place two people are told apart in notices and email: a wrong name sends a reader to
// the wrong person.
describe("plainName tells namesakes apart", () => {
  it.each<[string, readonly PlainNamePerson[], string]>([
    ["unique", [asha, { id: "u2", name: "Mira Shah" }], "Asha Rao"],
    [
      "same name, a group the other isn't in",
      [asha, { id: "u2", name: "asha rao", groups: [design, ops] }],
      "Asha Rao (Sales)",
    ],
    [
      "same name, every group shared",
      [
        asha,
        {
          id: "u2",
          name: "Asha Rao",
          email: "asha.r@acme.com",
          groups: [sales, design],
        },
      ],
      "Asha Rao (asha@acme.com)",
    ],
    [
      "same name, the other left",
      [asha, { id: "u2", name: "Asha Rao", status: "inactive" }],
      "Asha Rao",
    ],
    ["the same person listed twice", [asha, { ...asha }], "Asha Rao"],
    [
      "an agent or a group with the name is no namesake",
      [
        asha,
        { id: "a1", name: "Asha Rao", kind: "agent" },
        { id: "g9", name: "Asha Rao", kind: "group" },
      ],
      "Asha Rao",
    ],
  ])("%s", (_case, everyone, expected) => {
    expect(plainName(asha, everyone)).toBe(expected);
  });

  it("an inactive person reads Inactive, after any tell", () => {
    const left = { ...asha, status: "inactive" as const };
    expect(plainName(left)).toBe("Asha Rao (Inactive)");
    expect(
      plainName(left, [left, { id: "u2", name: "Asha Rao", groups: [design] }]),
    ).toBe("Asha Rao (Sales) (Inactive)");
  });
});

describe("plainAgentName", () => {
  it("names the agent, then the person it acted for", () => {
    expect(plainAgentName({ name: "Scout" })).toBe("Scout");
    expect(plainAgentName({ name: "Scout" }, { name: "Manoj" })).toBe(
      "Scout, for Manoj",
    );
    expect(
      plainAgentName({ name: "Scout", status: "removed" }, asha, [
        asha,
        { id: "u2", name: "Asha Rao", groups: [design] },
      ]),
    ).toBe("Scout (Removed), for Asha Rao (Sales)");
  });
});
