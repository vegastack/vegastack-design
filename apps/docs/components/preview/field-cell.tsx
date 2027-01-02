"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PropertyList } from "@/components/ui/property-list";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import { Toggle } from "@/components/ui/toggle";
import {
  FieldCellDisplay,
  FieldCellEditor,
  FieldInput,
  FieldProperty,
  type FieldCellMark,
  type FieldConfig,
  type FieldType,
  type FieldValue,
  FieldTypeIcon,
} from "@/components/ui/field-cell";

const OPTIONS: FieldConfig["options"] = [
  { id: "requested", label: "Requested", hue: "blue" },
  { id: "sent", label: "Sent", hue: "green" },
  { id: "received", label: "Received", hue: "orange" },
  { id: "closed", label: "Closed" },
];

const ROWS: {
  type: FieldType;
  label: string;
  value: FieldValue;
  config?: FieldConfig;
}[] = [
  {
    type: "text",
    label: "Name",
    value: "ARC-120 sample for the Leeds showroom refit",
  },
  {
    type: "long_text",
    label: "Notes",
    value: "Ship with the **matte** finish.\nCall before delivery.",
  },
  { type: "number", label: "Qty", value: 2 },
  {
    type: "currency",
    label: "Price",
    value: 1240.5,
    config: { currency: "EUR" },
  },
  { type: "percent", label: "Discount", value: 0.125 },
  { type: "date", label: "Due", value: "2026-10-28" },
  { type: "datetime", label: "Visit", value: "2026-10-28T09:30:00.000Z" },
  {
    type: "single_choice",
    label: "Status",
    value: "sent",
    config: { options: OPTIONS },
  },
  {
    type: "multi_choice",
    label: "Tags",
    value: ["requested", "sent", "received", "closed"],
    config: { options: OPTIONS },
  },
  { type: "checkbox", label: "Sample sent", value: true },
  { type: "person", label: "Owner", value: { id: "u1", name: "Asha Rao" } },
  {
    type: "link",
    label: "Company",
    value: [
      { id: "c1", label: "Acme Lighting", kind: "company", href: "#" },
      { id: "c2", label: "Hidden", kind: "company", state: "restricted" },
      { id: "c3", label: "Northwind", kind: "company", state: "deleted" },
    ],
  },
  {
    type: "file",
    label: "Spec",
    value: [{ id: "f1", name: "arc-120.pdf", contentType: "application/pdf" }],
  },
  { type: "url", label: "Site", value: "example.com/arc-120" },
  { type: "email", label: "Contact", value: "asha@example.com" },
  {
    type: "phone",
    label: "Phone",
    value: "+919822041234",
    config: { defaultCountry: "IN" },
  },
  {
    type: "address",
    label: "Address",
    value: {
      lines: ["12 MG Road"],
      city: "Pune",
      state: "Maharashtra",
      postalCode: "411001",
      country: "IN",
    },
    config: { defaultCountry: "IN" },
  },
  {
    type: "calculated",
    label: "Total",
    value: null,
    config: { missingInputs: ["Qty", "Price"] },
  },
  { type: "autonumber", label: "Ref", value: 12, config: { prefix: "SR-" } },
  {
    type: "created_by",
    label: "Created by",
    value: { id: "u2", name: "Ben Kim" },
  },
];

export function fieldCell(): ReactNode {
  return (
    <Wrapper className="block">
      <dl className="grid w-full max-w-xl grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        {ROWS.map((row) => (
          <div key={row.type} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0">
              <FieldCellDisplay
                type={row.type}
                value={row.value}
                config={row.config}
              />
            </dd>
          </div>
        ))}
      </dl>
    </Wrapper>
  );
}

export function fieldCellInputs(): ReactNode {
  const editable = ROWS.filter((row) =>
    [
      "text",
      "number",
      "currency",
      "date",
      "datetime",
      "single_choice",
      "multi_choice",
      "checkbox",
      "url",
    ].includes(row.type),
  );
  const [values, setValues] = useState<Record<string, FieldValue>>(
    Object.fromEntries(editable.map((row) => [row.type, row.value])),
  );
  return (
    <Wrapper className="block">
      <div className="grid w-full max-w-xl grid-cols-[8rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm">
        {editable.map((row) => (
          <div key={row.type} className="contents">
            <span className="text-muted-foreground">{row.label}</span>
            <FieldInput
              type={row.type}
              aria-label={row.label}
              value={values[row.type]}
              config={row.config}
              onChange={(next) =>
                setValues((current) => ({ ...current, [row.type]: next }))
              }
            />
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

export function fieldCellEditor(): ReactNode {
  const [value, setValue] = useState<FieldValue>("sent");
  const [editing, setEditing] = useState(false);
  return (
    <Wrapper className="block">
      <div className="flex h-10 w-64 items-center rounded-item border px-2">
        {editing ? (
          <FieldCellEditor
            type="single_choice"
            label="Status"
            value={value}
            config={{ options: OPTIONS }}
            onCommit={(next) => {
              setValue(next);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <button
            type="button"
            className="w-full text-start"
            onClick={() => setEditing(true)}
          >
            <FieldCellDisplay
              type="single_choice"
              value={value}
              config={{ options: OPTIONS }}
            />
          </button>
        )}
      </div>
    </Wrapper>
  );
}

/** One property row whose save takes a moment (the spinner shows after 300ms). */
function SavedProperty(props: {
  label: string;
  type: FieldType;
  initial: FieldValue;
  config?: FieldConfig;
  conflict?: boolean;
}) {
  const [value, setValue] = useState<FieldValue>(props.initial);
  return (
    <FieldProperty
      label={props.label}
      type={props.type}
      value={value}
      config={props.config}
      conflict={props.conflict}
      onSave={(next) =>
        new Promise<void>((resolve) =>
          setTimeout(() => {
            setValue(next);
            resolve();
          }, 600),
        )
      }
    />
  );
}

/** A record's fields as property rows: the grid's values, edited in place. */
export function fieldCellProperties(): ReactNode {
  return (
    <Wrapper>
      <PropertyList
        aria-label="Sample request fields"
        className="w-full max-w-md"
      >
        <SavedProperty label="Name" type="text" initial="ARC-120 sample" />
        <SavedProperty
          label="Notes"
          type="long_text"
          initial={
            "\\# 2 for [@Asha Rao](mention://user/u1)\nCall before delivery."
          }
        />
        <SavedProperty
          label="Stage"
          type="single_choice"
          initial="sent"
          config={{ options: OPTIONS }}
        />
        <SavedProperty
          label="Tags"
          type="multi_choice"
          initial={["requested", "sent"]}
          config={{ options: OPTIONS }}
        />
        <SavedProperty label="Qty" type="number" initial={2} />
        <SavedProperty
          label="Price"
          type="currency"
          initial={1240}
          config={{ currency: "EUR" }}
        />
        <SavedProperty label="Discount" type="percent" initial={0.125} />
        <SavedProperty label="Due" type="date" initial="2026-11-12" />
        <SavedProperty
          label="Visit"
          type="datetime"
          initial="2026-11-12T09:30:00.000Z"
        />
        <SavedProperty label="Paid" type="checkbox" initial={false} />
        <SavedProperty
          label="Owner"
          type="person"
          initial={{ id: "u1", name: "Asha Rao" }}
        />
        <SavedProperty
          label="Contact"
          type="email"
          initial="asha@example.com"
        />
        <SavedProperty label="Phone" type="phone" initial={null} />
        <SavedProperty
          label="Address"
          type="address"
          initial={{ lines: ["14 Canal Road"], country: "IN" }}
          config={{ defaultCountry: "IN" }}
        />
        {/* A longer country's name: on a phone State and Country each take the sheet's width. */}
        <SavedProperty
          label="Ship to"
          type="address"
          initial={{
            lines: ["1 Example Street"],
            city: "Springfield",
            state: "IL",
            postalCode: "62701",
            country: "US",
          }}
          config={{ defaultCountry: "US" }}
        />
        <SavedProperty
          label="Website"
          type="url"
          initial="https://example.com"
          conflict
        />
        <FieldProperty
          label="Total"
          type="calculated"
          value={2480}
          config={{ currency: "EUR" }}
        />
        <FieldProperty
          label="Budget"
          type="currency"
          value={5000}
          config={{ currency: "EUR" }}
          readOnly
        />
        <FieldProperty
          label="Ref"
          type="autonumber"
          value={12}
          config={{ prefix: "SR-" }}
        />
        <FieldProperty
          label="Created"
          type="created_at"
          value="2026-10-01T10:00:00Z"
        />
      </PropertyList>
    </Wrapper>
  );
}

const FILLED_BY: FieldCellMark = {
  label: "Filled by Asha Rao",
  content: (
    <PersonAvatar person={{ name: "Asha Rao", hue: "blue" }} size="2xs" />
  ),
};

/** `mark`: a 12px adornment at either end of the value, with its own accessible name. */
export function fieldCellMark(): ReactNode {
  return (
    <Wrapper className="block">
      <dl className="grid w-full max-w-sm grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Trailing</dt>
        <dd className="min-w-0">
          <FieldCellDisplay
            type="currency"
            value={1842300}
            config={{ currency: "EUR" }}
            align="start"
            mark={FILLED_BY}
          />
        </dd>
        <dt className="text-muted-foreground">Leading</dt>
        <dd className="min-w-0">
          <FieldCellDisplay
            type="single_choice"
            value="sent"
            config={{ options: OPTIONS }}
            mark={{ ...FILLED_BY, side: "start" }}
          />
        </dd>
        <dt className="text-muted-foreground">Long value</dt>
        <dd className="min-w-0">
          <FieldCellDisplay
            type="text"
            value="ARC-120 sample for the Leeds showroom refit, second fix"
            mark={FILLED_BY}
          />
        </dd>
      </dl>
    </Wrapper>
  );
}

/** `readOnlyHint`: reads as read-only, opens on a double-click or Enter. */
export function fieldCellReadOnlyHint(): ReactNode {
  const [lines, setLines] = useState<FieldValue>(184);
  const [note, setNote] = useState<FieldValue>("Matched to the price list");
  return (
    <Wrapper className="block">
      <PropertyList
        variant="inline"
        aria-label="Fields"
        className="w-full max-w-sm"
      >
        <FieldProperty
          label="Lines"
          type="number"
          value={lines}
          onSave={setLines}
          readOnlyHint
          mark={FILLED_BY}
        />
        <FieldProperty
          label="Note"
          type="text"
          value={note}
          onSave={setNote}
          readOnlyHint
          mark={FILLED_BY}
        />
      </PropertyList>
    </Wrapper>
  );
}

/**
 * Link targets in each state, and a long text's mentions, in grid cells (`variant="cell"`): every
 * target is its chip's state (a lock and "Restricted customer", "Deleted customer", "In Trash"),
 * never a bare word; a long text's mentions are one chip each, and the cell clips the line and
 * shows the rest on hover.
 */
export function fieldCellMentionStates(): ReactNode {
  return (
    <Wrapper className="block">
      <dl className="grid w-full max-w-md grid-cols-[6rem_minmax(0,16rem)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Customers</dt>
        <dd className="min-w-0">
          <FieldCellDisplay
            type="link"
            variant="cell"
            value={[
              { id: "c1", label: "Acme Lighting", kind: "customer", href: "#" },
              { id: "c2", label: "", kind: "customer", state: "restricted" },
              { id: "c3", label: "", kind: "customer", state: "deleted" },
            ]}
          />
        </dd>
        <dt className="text-muted-foreground">Briefs</dt>
        <dd className="min-w-0">
          <FieldCellDisplay
            type="link"
            variant="cell"
            value={[
              {
                id: "p7",
                label: "Lobby lighting brief",
                kind: "page",
                state: "trashed",
              },
              { id: "p8", label: "", kind: "page", state: "unavailable" },
            ]}
          />
        </dd>
        <dt className="text-muted-foreground">Notes</dt>
        <dd className="min-w-0">
          <FieldCellDisplay
            type="long_text"
            variant="cell"
            value={
              "Ask [@Asha Rao](mention://user/u1) to close [@Measure lobby ceiling](mention://task/t889) before [@Site walk](mention://meeting/m12).\nMore notes."
            }
          />
        </dd>
      </dl>
    </Wrapper>
  );
}

/** Every amount hidden with one press: the sign struck through, dots in lists and in a field at rest. */
export function fieldCellHiddenAmounts(): ReactNode {
  const [hidden, setHidden] = useState(true);
  const [value, setValue] = useState<FieldValue>(125000);
  const label = hidden ? "Show amounts" : "Hide amounts";
  return (
    <Wrapper className="block">
      <TimeZoneProvider
        timeZone="Asia/Kolkata"
        numberFormat={{ style: null, language: "en", hideAmounts: hidden }}
      >
        <div className="flex w-full max-w-sm flex-col gap-4">
          <Toggle
            variant="outline"
            size="sm"
            pressed={hidden}
            onPressedChange={setHidden}
            aria-label={label}
            className="self-end"
          >
            <FieldTypeIcon type="currency" currency="INR" slashed={hidden} />
          </Toggle>
          <PropertyList variant="inline" aria-label="Deal">
            <FieldProperty
              label="Value"
              type="currency"
              config={{ currency: "INR" }}
              value={value}
              onSave={setValue}
            />
            <FieldProperty
              label="Doors"
              type="number"
              value={184}
              onSave={() => {}}
            />
          </PropertyList>
          <FieldInput
            type="currency"
            aria-label="Value"
            config={{ currency: "INR" }}
            value={value}
            onChange={setValue}
          />
        </div>
      </TimeZoneProvider>
    </Wrapper>
  );
}
