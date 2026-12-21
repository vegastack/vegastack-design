"use client";

import type { ReactNode } from "react";
import { Ellipsis } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PlaceCard,
  PlaceCardSkeleton,
  type PlaceCardPlace,
} from "@/components/ui/place-card";

const PEOPLE = [
  { name: "Priya Nair", hue: "pink" as const },
  { name: "Ravi Iyer", hue: "blue" as const },
  { name: "Anu George", hue: "green" as const },
];

const SALES: PlaceCardPlace = {
  id: "sales",
  name: "Sales",
  href: "#sales",
  icon: { kind: "icon", name: "handshake" },
  hue: "orange",
  description: "Deals, quotes and the accounts we look after.",
  members: PEOPLE,
  memberCount: 9,
  projects: [
    { id: "p1", name: "Halo refit", done: 7, total: 10, hue: "orange" },
    { id: "p2", name: "Kestrel", done: 2, total: 9, hue: "blue" },
    { id: "p3", name: "Coatwell", done: 0, total: 4, hue: "green" },
  ],
  projectCount: 5,
};

function Menu({ name }: { name: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`More for ${name}`}
          />
        }
      >
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Favourite</DropdownMenuItem>
        <DropdownMenuItem>Space settings</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return (
    <Wrapper className="@container/places block bg-background p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-4 @lg/places:grid-cols-2 @4xl/places:grid-cols-3">
        {children}
      </div>
    </Wrapper>
  );
}

/** Your spaces: the ⋯ takes the time's place when you point at a card. */
export function placeCard(): ReactNode {
  return (
    <Grid>
      <PlaceCard
        place={SALES}
        needsYou={3}
        time="2h ago"
        action={<Menu name="Sales" />}
      />
      <PlaceCard
        place={{
          id: "leadership",
          name: "Leadership",
          href: "#leadership",
          icon: { kind: "icon", name: "compass" },
          hue: "purple",
          access: "private",
          description: "Plans for the year.",
          members: PEOPLE.slice(0, 2),
          projects: [{ id: "p4", name: "Office move", done: 3, total: 8 }],
        }}
        time="Yesterday"
        action={<Menu name="Leadership" />}
      />
      <PlaceCard
        place={{ name: "My space", href: "#mine", access: "personal" }}
        time="Mon"
      />
    </Grid>
  );
}

/** A space you can join: Join answers at once, with Undo. */
export function placeCardJoin(): ReactNode {
  return (
    <Grid>
      <PlaceCard
        place={{
          id: "purchase",
          name: "Purchase",
          icon: { kind: "icon", name: "package" },
          hue: "cyan",
          description: "Suppliers, orders and what is on its way.",
          members: PEOPLE,
          memberCount: 6,
        }}
        onJoin={() => new Promise((done) => setTimeout(done, 400))}
        onUndo={() => new Promise((done) => setTimeout(done, 400))}
      />
      <PlaceCard
        place={{
          id: "site-teams",
          name: "Site teams and installation partners across the south region",
          hue: "green",
          description:
            "Schedules, snag lists and hand-over notes for every site we are on, with the partners who work there.",
          members: PEOPLE,
          memberCount: 24,
        }}
        joined
        onJoin={() => {}}
      />
    </Grid>
  );
}

/** Loading. */
export function placeCardLoading(): ReactNode {
  return (
    <Grid>
      <PlaceCardSkeleton />
      <PlaceCardSkeleton />
      <PlaceCardSkeleton />
    </Grid>
  );
}
