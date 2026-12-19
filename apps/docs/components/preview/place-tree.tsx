"use client";

import { useState, type ReactNode } from "react";
import {
  Handshake,
  House,
  Palette,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { IconTile } from "@/components/ui/icon-tile";
import {
  PlaceTree,
  type PlaceNode,
  type PlaceRef,
} from "@/components/ui/place-tree";

const PLACE_SPACES: PlaceNode[] = [
  {
    id: "me",
    name: "My space",
    mark: <IconTile icon={<UserRound />} tone="blue" size={20} />,
    sub: "Your default space · only you",
    projects: [
      { id: "q1", name: "Q1 territory plan", hue: "yellow", done: 2, total: 5 },
    ],
  },
  {
    id: "sales",
    name: "Sales",
    favourite: true,
    mark: <IconTile icon={<Handshake />} tone="blue" size={20} />,
    projects: [
      {
        id: "halo",
        name: "Halo Pune rollout",
        hue: "orange",
        done: 7,
        total: 10,
      },
      {
        id: "orchid",
        name: "Orchid Pune fit-out",
        hue: "purple",
        done: 4,
        total: 12,
      },
      {
        id: "pricelist",
        name: "Price list v7",
        hue: "cyan",
        done: 3,
        total: 6,
      },
    ],
  },
  {
    id: "design",
    name: "Design",
    mark: <IconTile icon={<Palette />} tone="purple" size={20} />,
  },
  {
    id: "purchase",
    name: "Purchase",
    mark: <IconTile icon={<ShoppingCart />} tone="orange" size={20} />,
  },
  {
    id: "office",
    name: "Office management",
    mark: <IconTile icon={<House />} tone="green" size={20} />,
    projects: [
      {
        id: "baner",
        name: "Office move to Baner",
        hue: "blue",
        done: 11,
        total: 12,
      },
    ],
  },
];

/** A picker: search, a suggested place with its reason, the tree; picking a project picks its space. */
function PlaceTreeExample() {
  const [place, setPlace] = useState<PlaceRef>({
    space: "sales",
    project: "halo",
  });
  return (
    <Wrapper className="block">
      <div className="mx-auto w-80 rounded-card bg-popover p-1.5">
        <PlaceTree
          spaces={PLACE_SPACES}
          value={place}
          onValueChange={setPlace}
          suggested={{
            place: { space: "sales", project: "halo" },
            reason: "Halo Hotels is the client",
          }}
        />
      </div>
    </Wrapper>
  );
}

export function placeTree(): ReactNode {
  return <PlaceTreeExample />;
}

/** Navigation: All spaces and All projects lead; each space opens to its active projects. */
export function placeTreeNav(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-64">
        <PlaceTree
          spaces={PLACE_SPACES.map((s) => ({
            ...s,
            href: "#",
            projects: s.projects?.map((p) => ({ ...p, href: "#" })),
          }))}
          allSpacesHref="#"
          allProjectsHref="#"
        />
      </div>
    </Wrapper>
  );
}
