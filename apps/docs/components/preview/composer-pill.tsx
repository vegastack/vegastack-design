"use client";

import { WandSparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/composer-pill` (dogfoods the registry) → auto-scanned.
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerInput,
  ComposerSubmit,
} from "@/components/ui/composer";
import { ComposerPill } from "@/components/ui/composer-pill";

const NOTES = [
  "The lobby keeps its warm white, 2700 K, with the wall washers on their own circuit.",
  "Level 2 moves to the 14 W strip. Two fittings per bay, set back 300 mm from the glass.",
  "Samples for the boardroom arrive on Tuesday. Priya checks the finish against the door handles.",
  "The restaurant asked for a scene that stays on after closing, for the cleaners.",
  "Spares: four drivers and two track heads per floor, in the plant room.",
];

/** Over a page: scroll down and it steps aside, scroll up and it is back; press it to write. */
export function composerPill(): ReactNode {
  return (
    <Wrapper className="p-0">
      <div className="h-80 w-full max-w-xl overflow-y-auto">
        <main className="flex min-h-full flex-col">
          <div className="flex flex-col gap-4 p-6 text-sm">
            {[...NOTES, ...NOTES].map((note, index) => (
              <p key={index}>{note}</p>
            ))}
          </div>
          <div className="pointer-events-none sticky bottom-0 mt-auto px-6 pb-4">
            <ComposerPill
              label="Ask Donna"
              icon={<WandSparkles aria-hidden />}
              className="*:pointer-events-auto"
            >
              <Composer onSubmit={() => {}}>
                <ComposerInput placeholder="Ask about this page…" />
                <ComposerActions>
                  <ComposerActionsEnd>
                    <ComposerSubmit />
                  </ComposerActionsEnd>
                </ComposerActions>
              </Composer>
            </ComposerPill>
          </div>
        </main>
      </div>
    </Wrapper>
  );
}
