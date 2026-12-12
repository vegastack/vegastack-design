"use client";

import { useState, type ReactNode } from "react";
import { Phone, Mail } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  ConfirmRow,
  ConfirmStrip,
  type ConfirmRowState,
  type ConfirmStripRow,
} from "@/components/ui/confirm-row";
import { StageDot } from "@/components/ui/stage-dot";
import { StatusIcon } from "@/components/ui/status-icon";

const noop = () => {};

/** A proposed change: Dismiss and Confirm, the source after the title and its quote under it. */
export function confirmRow(): ReactNode {
  const [state, setState] = useState<ConfirmRowState>("pending");
  const [pending, setPending] = useState<"confirm" | "dismiss">();
  const act = (kind: "confirm" | "dismiss") => {
    setPending(kind);
    setTimeout(() => {
      setPending(undefined);
      setState(kind === "confirm" ? "confirmed" : "dismissed");
    }, 700);
  };
  return (
    <Wrapper className="block">
      <ConfirmRow
        className="w-full max-w-xl"
        icon={<StageDot hue="green" />}
        title="ABC Lighting"
        change={{ field: "Stage", before: "Proposal", after: "Won" }}
        source={{
          label: "Call with Vikram",
          quote: "We're going ahead with the order.",
        }}
        state={state}
        pending={pending}
        onConfirm={() => act("confirm")}
        onDismiss={() => act("dismiss")}
        onUndo={() => setState("pending")}
        onOpen={noop}
      />
    </Wrapper>
  );
}

/** Every state of a row. */
export function confirmRowStates(): ReactNode {
  const base = {
    icon: <Phone />,
    title: "Vikram Rao",
    change: { field: "Phone", after: "098765 43210" },
    source: { label: "Business card" },
    onConfirm: noop,
    onDismiss: noop,
    onUndo: noop,
    onOpen: noop,
  };
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col">
        <ConfirmRow {...base} state="pending" />
        <ConfirmRow {...base} state="confirmed" />
        <ConfirmRow {...base} state="dismissed" />
        <ConfirmRow
          {...base}
          state="changed"
          note="The number was edited since: 098765 43211."
        />
        <ConfirmRow {...base} state="gone" note="Vikram Rao was deleted." />
        <ConfirmRow {...base} state="superseded" />
        <ConfirmRow {...base} state="already" />
        <ConfirmRow {...base} state="pending" pending="confirm" />
      </div>
    </Wrapper>
  );
}

const ROWS: ConfirmStripRow[] = [
  {
    id: "stage",
    icon: <StageDot hue="green" />,
    title: "ABC Lighting",
    change: { field: "Stage", before: "Proposal", after: "Won" },
    source: {
      label: "Call with Vikram",
      quote: "We're going ahead with the order.",
    },
    onConfirm: noop,
    onDismiss: noop,
    onOpen: noop,
  },
  {
    id: "task",
    icon: <StatusIcon group="unstarted" size="sm" label="" />,
    title: "Send samples of the 24 W downlight",
    source: { label: "Call with Vikram" },
    onConfirm: noop,
    onDismiss: noop,
    onOpen: noop,
  },
  {
    id: "email",
    icon: <Mail />,
    title: "Vikram Rao",
    change: { field: "Email", after: "vikram@abclighting.in" },
    source: { label: "Email of 3 Dec" },
    onConfirm: noop,
    onDismiss: noop,
    onOpen: noop,
  },
];

/** The strip: "3 to confirm" over the rows. */
export function confirmRowStrip(): ReactNode {
  return (
    <Wrapper className="block">
      <ConfirmStrip className="w-full max-w-xl" rows={ROWS} />
    </Wrapper>
  );
}

/** Read-only for someone who may not confirm: "2 waiting", no buttons. */
export function confirmRowStripReadOnly(): ReactNode {
  return (
    <Wrapper className="block">
      <ConfirmStrip
        className="w-full max-w-xl"
        rows={ROWS.slice(0, 2)}
        readOnly
      />
    </Wrapper>
  );
}

/** Loading and failed. */
export function confirmRowStripStates(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col gap-3">
        <ConfirmStrip loading />
        <ConfirmStrip error onRetry={noop} />
      </div>
    </Wrapper>
  );
}
