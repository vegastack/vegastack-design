"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DomainInput } from "@/components/ui/domain-input";
import { EmailInput } from "@/components/ui/email-input";
import {
  MultiValueField,
  type MultiValueItem,
} from "@/components/ui/multi-value-field";
import { PhoneInput, type PhoneInputValue } from "@/components/ui/phone-input";
import { PHONE_LABEL_WORDS, PHONE_LABELS } from "@/lib/contact-values";

type Row<T> = MultiValueItem & { value: T };

function useRows<T>(initial: Row<T>[], blank: T) {
  const [rows, setRows] = React.useState(initial);
  const next = React.useRef(initial.length);
  return {
    rows,
    edit: (id: string, value: T) =>
      setRows((all) => all.map((r) => (r.id === id ? { ...r, value } : r))),
    props: {
      items: rows,
      onAdd: () =>
        setRows((all) => [
          ...all,
          {
            id: `new-${next.current++}`,
            primary: all.length === 0,
            label: "mobile",
            value: blank,
          },
        ]),
      onRemove: (id: string) =>
        setRows((all) => {
          const left = all.filter((r) => r.id !== id);
          return left.some((r) => r.primary) || left.length === 0
            ? left
            : left.map((r, i) => (i === 0 ? { ...r, primary: true } : r));
        }),
      onMakePrimary: (id: string) =>
        setRows((all) => all.map((r) => ({ ...r, primary: r.id === id }))),
      onLabelChange: (id: string, label: string) =>
        setRows((all) => all.map((r) => (r.id === id ? { ...r, label } : r))),
    },
  };
}

const LABEL_OPTIONS = PHONE_LABELS.map((value) => ({
  value,
  label: PHONE_LABEL_WORDS[value],
}));

export function multiValueField(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Phones />
    </Wrapper>
  );
}

function Phones({ disabled = false }: { disabled?: boolean }) {
  const phones = useRows<PhoneInputValue>(
    [
      {
        id: "p1",
        primary: true,
        label: "mobile",
        value: { text: "98220 41234", country: "IN" },
      },
      {
        id: "p2",
        primary: false,
        label: "work",
        value: { text: "020 6745 2200 ext. 14", country: "IN" },
      },
    ],
    { text: "" },
  );
  return (
    <MultiValueField
      {...phones.props}
      disabled={disabled}
      labelOptions={LABEL_OPTIONS}
      itemLabel={(item) => item.value.text || "new phone"}
      addLabel="Add phone"
      className="w-full max-w-lg"
      renderValue={(item, end) => (
        <PhoneInput
          end={end}
          value={item.value}
          onChange={(value) => phones.edit(item.id, value)}
          defaultCountry="IN"
          disabled={disabled}
        />
      )}
    />
  );
}

export function multiValueFieldEmails(): ReactNode {
  const emails = useRows<string>(
    [
      { id: "e1", primary: true, value: "rao.vikram@studiox.in" },
      { id: "e2", primary: false, value: "vikram@gmail.com" },
    ],
    "",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <MultiValueField
        {...emails.props}
        itemLabel={(item) => item.value || "new email"}
        addLabel="Add email"
        className="w-full max-w-lg"
        renderValue={(item, end) => (
          <EmailInput
            end={end}
            aria-label="Email"
            value={item.value}
            onChange={(value) => emails.edit(item.id, value)}
          />
        )}
      />
    </Wrapper>
  );
}

export function multiValueFieldDomains(): ReactNode {
  const domains = useRows<string>(
    [{ id: "d1", primary: true, value: "abc.in" }],
    "",
  );
  return (
    <Wrapper className="flex-col items-stretch">
      <MultiValueField
        {...domains.props}
        itemLabel={(item) => item.value || "new domain"}
        addLabel="Add domain"
        className="w-full max-w-lg"
        renderValue={(item, end) => (
          <DomainInput
            end={end}
            aria-label="Domain"
            value={item.value}
            onChange={(value) => domains.edit(item.id, value)}
          />
        )}
      />
    </Wrapper>
  );
}

export function multiValueFieldStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Phones disabled />
    </Wrapper>
  );
}
