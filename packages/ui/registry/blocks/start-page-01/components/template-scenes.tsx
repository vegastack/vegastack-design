// @vegastack start-page-01@0.205.10 sha256-QGCxdeDtW47L1Dl2K0rhxnpN4s4e4t/yCXVKnS1Hg40=

import { Check } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { MiniStages } from "@/components/ui/mini-stages";
import { TemplateSheet } from "@/components/ui/template-card";
import { FileTypeIcon } from "@/lib/file-kind";
import { SAMPLE_PIPELINE } from "./make-artifacts";

/**
 * A drafted reply, with the quote attached, in front of two inbox sheets.
 *
 * @example
 * <TemplateCard title="Emails to answer" scene={<EmailScene />} />
 */
export function EmailScene() {
  return (
    <>
      <TemplateSheet className="absolute inset-x-10 top-5 h-24 opacity-70" />
      <TemplateSheet className="absolute inset-x-7 top-8 h-24 opacity-90" />
      <TemplateSheet className="absolute inset-x-4 top-11 flex flex-col gap-2 p-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">To</span>
          <Avatar className="size-4">
            <AvatarFallback hue="purple" className="text-xs">
              P
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">Priya Shah</span>
          <Badge variant="outline" className="ms-auto">
            Draft
          </Badge>
        </div>
        <span className="truncate text-sm font-medium">Re: Bay 3 quote</span>
        <span className="truncate text-xs text-muted-foreground">
          Signed and attached — see you on site Thursday.
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <FileTypeIcon kind="pdf" tinted className="size-3.5" />
          Quote Q-2041.pdf
        </span>
      </TemplateSheet>
    </>
  );
}

const PEOPLE = [
  { initial: "P", hue: "purple" },
  { initial: "D", hue: "blue" },
  { initial: "T", hue: "green" },
] as const;

/**
 * A tilted meeting note with a decision, under a sticky note.
 *
 * @example
 * <TemplateCard title="Meeting notes" scene={<MeetingScene />} />
 */
export function MeetingScene() {
  return (
    <>
      <TemplateSheet className="absolute start-4 top-5 w-[64%] -rotate-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold">Design review</span>
          <div className="flex -space-x-1">
            {PEOPLE.map((person) => (
              <Avatar
                key={person.initial}
                className="size-5 ring-2 ring-raised"
              >
                <AvatarFallback hue={person.hue} className="text-xs">
                  {person.initial}
                </AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>
        <Chip hue="blue" size="sm" className="mt-2 min-h-5 px-1.5">
          Going with layout B
        </Chip>
        <div className="mt-2.5 flex flex-col gap-1.5">
          <span className="h-1.5 w-full rounded-capsule bg-state-tile" />
          <span className="h-1.5 w-4/5 rounded-capsule bg-state-tile" />
          <span className="h-1.5 w-3/5 rounded-capsule bg-state-tile" />
        </div>
      </TemplateSheet>
      <div className="absolute end-4 bottom-5 w-[42%] rotate-3 rounded-tile bg-tag-yellow-subtle p-2.5 text-start text-tag-yellow-text shadow-md">
        <span className="block text-xs font-semibold">Follow up</span>
        <span className="block text-xs leading-snug">
          Send Dana the mocks by Friday
        </span>
      </div>
    </>
  );
}

const DAYS = [
  { day: "Mon", busy: ["Planning", "Focus"], free: "11:00" },
  { day: "Tue", busy: ["Standup"], free: "2:30" },
  { day: "Wed", busy: ["Demo", "Review"], free: "9:00" },
];

/**
 * Three days: booked time quiet, the free slots to offer in green.
 *
 * @example
 * <TemplateCard title="Calendar scheduler" scene={<SchedulerScene />} />
 */
export function SchedulerScene() {
  return (
    <TemplateSheet className="absolute inset-x-4 top-5 bottom-0 rounded-b-none p-3">
      <div className="grid grid-cols-3 gap-2">
        {DAYS.map((day) => (
          <div key={day.day} className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">{day.day}</span>
            {day.busy.map((block) => (
              <span
                key={block}
                className="truncate rounded-mark bg-state-tile px-1.5 py-1 text-xs text-muted-foreground"
              >
                {block}
              </span>
            ))}
            <span className="flex items-center gap-1 rounded-mark bg-tag-green-subtle px-1.5 py-1 text-xs font-medium text-tag-green-text tabular-nums">
              <Check aria-hidden className="size-3" />
              {day.free}
            </span>
          </div>
        ))}
      </div>
    </TemplateSheet>
  );
}

const DEALS = [
  { name: "Arora Builders", at: 4 },
  { name: "Bay 3 fit-out", at: 2 },
  { name: "Lobby retrofit", at: 1 },
];

/**
 * Three deals, each on its stage track in the stage's colour (R17).
 *
 * @example
 * <TemplateCard title="Deal tracker" scene={<TrackerScene />} />
 */
export function TrackerScene() {
  return (
    <TemplateSheet className="absolute inset-x-4 top-5 bottom-0 flex flex-col gap-2.5 rounded-b-none p-3">
      {DEALS.map((deal) => (
        <div key={deal.name} className="flex flex-col gap-1">
          <span className="truncate text-xs font-medium">{deal.name}</span>
          <MiniStages
            stages={SAMPLE_PIPELINE}
            current={deal.at}
            className="size-auto gap-1 px-0"
          />
        </div>
      ))}
    </TemplateSheet>
  );
}
