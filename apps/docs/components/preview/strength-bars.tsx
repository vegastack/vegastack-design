"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { PersonAvatar } from "@/components/ui/person-avatar";
import {
  StrengthBars,
  strengthLevelFromBand,
  type StrengthBand,
} from "@/components/ui/strength-bars";

const BANDS: StrengthBand[] = [
  "none",
  "Very weak",
  "Weak",
  "Moderate",
  "Strong",
  "Very strong",
];

/** A contact row: the face, the name and role, and the bars at the row's end. */
export function strengthBars(): ReactNode {
  const rows: {
    name: string;
    role: string;
    band: StrengthBand;
    touch: string;
  }[] = [
    {
      name: "Priya Deshpande",
      role: "Purchase head",
      band: "Very strong",
      touch: "1d ago",
    },
    {
      name: "Ravi Joshi",
      role: "Site engineer",
      band: "Moderate",
      touch: "9d ago",
    },
    {
      name: "Kiran Patil",
      role: "Architect",
      band: "Very weak",
      touch: "2mo ago",
    },
  ];
  return (
    <Wrapper className="block">
      <ul className="mx-auto flex max-w-sm flex-col">
        {rows.map((row) => (
          <li
            key={row.name}
            className="flex min-h-11 min-w-0 items-center gap-3 py-1.5"
          >
            <PersonAvatar person={{ name: row.name }} aria-hidden />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{row.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {row.role}
              </span>
            </span>
            <StrengthBars
              level={strengthLevelFromBand(row.band)}
              band={row.band}
              lastTouch={row.touch}
            />
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

/** Every band through `strengthLevelFromBand`, at both sizes. */
export function strengthBarsBands(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-3 gap-x-8 gap-y-4 sm:grid-cols-6">
      {BANDS.map((band) => (
        <span
          key={band}
          className="flex flex-col items-center gap-2 text-xs text-muted-foreground"
        >
          <span className="flex items-end gap-3">
            <StrengthBars level={strengthLevelFromBand(band)} band={band} />
            <StrengthBars
              size="sm"
              level={strengthLevelFromBand(band)}
              band={band}
            />
          </span>
          {band === "none" ? "No touch" : band}
        </span>
      ))}
    </Wrapper>
  );
}
