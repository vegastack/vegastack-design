"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { PlaceChip } from "@/components/ui/place-chip";
import type { PlaceRef } from "@/components/ui/place-tree";
import {
  Handshake,
  House,
  Palette,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import { IconTile } from "@/components/ui/icon-tile";
import type { PlaceNode } from "@/components/ui/place-tree";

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

/** One chip for a space or a project inside it, filled as smart input filled it. */
function PlaceChipExample() {
  const [a, setA] = useState<PlaceRef | null>({
    space: "sales",
    project: "halo",
  });
  const [b, setB] = useState<PlaceRef | null>({ space: "me" });
  const [c, setC] = useState<PlaceRef | null>(null);
  return (
    <Wrapper>
      <PlaceChip
        spaces={PLACE_SPACES}
        value={a}
        onValueChange={setA}
        fill="sure"
      />
      <PlaceChip
        spaces={PLACE_SPACES}
        value={b}
        onValueChange={setB}
        fill="check"
      />
      <PlaceChip spaces={PLACE_SPACES} value={c} onValueChange={setC} />
    </Wrapper>
  );
}

export function placeChip(): ReactNode {
  return <PlaceChipExample />;
}
