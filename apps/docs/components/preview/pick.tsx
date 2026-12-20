"use client";

import { useState, type ReactNode } from "react";
import { Handshake, Mail, Phone } from "lucide-react";
import { Wrapper } from "./wrapper";
import { FillValue } from "@/components/ui/fill-value";
import {
  Pick,
  PickAmount,
  PickChoice,
  PickColour,
  PickDate,
  PickRows,
  PickScale,
  PickTone,
} from "@/components/ui/pick";
import { PersonAvatar } from "@/components/ui/person-avatar";

const trigger = (value: ReactNode, fill: "sure" | "check" = "sure") => (
  <button type="button" className="text-sm">
    <FillValue fill={fill}>{value}</FillValue>
  </button>
);

const PEOPLE = [
  {
    id: "priya",
    label: "Priya Nair",
    meta: "Owns Halo Hotels",
    section: "Likely",
  },
  { id: "me", label: "Me", meta: "You, if it's yours", section: "Likely" },
  {
    id: "rohit",
    label: "Rohit Shah",
    meta: "Sales · Pune",
    section: "Everyone",
  },
  { id: "meera", label: "Meera Iyer", meta: "Purchase", section: "Everyone" },
].map((p) => ({
  ...p,
  lead: <PersonAvatar person={{ name: p.label }} size="xs" />,
}));

const day = (offset: number) => {
  const d = new Date(2026, 11, 9);
  d.setDate(d.getDate() + offset);
  return d;
};

/** People and records: why each is ranked here, a check on the current one. */
function PickExample() {
  const [who, setWho] = useState("priya");
  return (
    <Wrapper>
      <Pick
        trigger={trigger(PEOPLE.find((p) => p.id === who)?.label)}
        question="Who's it for?"
        current={PEOPLE.find((p) => p.id === who)?.label}
        allowEmpty
        onSomethingElse={() => {}}
      >
        <PickRows
          options={PEOPLE}
          value={who}
          onValueChange={(v) => setWho(v as string)}
        />
      </Pick>
    </Wrapper>
  );
}

export function pick(): ReactNode {
  return <PickExample />;
}

/** Every body: choice, date, amount, scale, tone and colour. */
function PickBodiesExample() {
  const [channel, setChannel] = useState("email");
  const [due, setDue] = useState<Date | { from: Date; to: Date }>(day(2));
  const [amount, setAmount] = useState<number | null>(250000);
  const [discount, setDiscount] = useState<number | null>(12);
  const [length, setLength] = useState(2);
  const [tone, setTone] = useState({ x: 0.7, y: 0.3 });
  const [colour, setColour] = useState("brand");
  return (
    <Wrapper className="gap-6">
      <Pick trigger={trigger(channel)} question="How should it reach them?">
        <PickChoice
          options={[
            { id: "email", label: "Email", icon: <Mail /> },
            { id: "call", label: "Call", icon: <Phone /> },
            { id: "visit", label: "Visit", icon: <Handshake /> },
          ]}
          value={channel}
          onValueChange={(v) => setChannel(v as string)}
        />
      </Pick>
      <Pick
        trigger={trigger("Fri 11 Dec", "check")}
        question="When is it due?"
        current="Fri 11 Dec"
        size="md"
      >
        <PickDate
          presets={[
            { label: "Today", value: day(0) },
            { label: "Tomorrow", value: day(1) },
            { label: "Fri", value: day(2) },
            { label: "Next week", value: day(5) },
          ]}
          value={due}
          onValueChange={setDue}
        />
      </Pick>
      <Pick trigger={trigger("₹2,50,000")} question="What's it worth?">
        <PickAmount
          presets={[150000, 250000, 400000]}
          value={amount}
          onValueChange={setAmount}
        />
      </Pick>
      <Pick
        trigger={trigger("12%", "check")}
        question="Which discount?"
        current="12%"
        onSomethingElse={() => {}}
      >
        <PickAmount
          unit="percent"
          presets={[10, 12, 15]}
          value={discount}
          onValueChange={setDiscount}
          note="12% on Halo's last two quotes (Q-205, Q-212), 10% on Q-198."
        />
      </Pick>
      <Pick trigger={trigger("Medium")} question="How long?">
        <PickScale
          stops={[
            { value: 1, label: "Short" },
            { value: 2, label: "Medium" },
            { value: 3, label: "Long" },
          ]}
          value={length}
          onValueChange={setLength}
        />
      </Pick>
      <Pick trigger={trigger("Warm, short")} question="What tone?">
        <PickTone
          axes={[
            { label: "Tone", low: "Formal", high: "Warm" },
            { label: "Length", low: "Short", high: "Detailed" },
          ]}
          value={tone}
          onValueChange={setTone}
          preview={(v) =>
            v.x > 0.5
              ? "Hi Priya, lovely to catch up on Tuesday!"
              : "Dear Ms Nair, thank you for your time."
          }
        />
      </Pick>
      <Pick trigger={trigger("Halo orange")} question="Which colour?">
        <PickColour
          options={[
            { id: "brand", colour: "oklch(0.7 0.17 55)", label: "Halo orange" },
            { id: "ink", colour: "oklch(0.25 0.02 260)", label: "Ink" },
            { id: "sky", colour: "oklch(0.7 0.12 230)", label: "Sky" },
          ]}
          value={colour}
          onValueChange={setColour}
        />
      </Pick>
    </Wrapper>
  );
}

export function pickBodies(): ReactNode {
  return <PickBodiesExample />;
}
