"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Plus, Users } from "lucide-react";
import { ContextRow, Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DomainInput } from "@/components/ui/domain-input";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  MultiValueField,
  type MultiValueItem,
} from "@/components/ui/multi-value-field";
import { PhoneInput, type PhoneInputValue } from "@/components/ui/phone-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FormDialog,
  FormDialogFields,
  FormDialogOptional,
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "@/components/ui/responsive-dialog";

/** A members dialog: a Dialog on wide screens, a bottom sheet on a phone — no layout code. */
export function responsiveDialog(): ReactNode {
  return (
    <Wrapper>
      <ContextRow icon={<Users />} title="Product" meta="Space · 8 members">
        <ResponsiveDialog>
          <ResponsiveDialogTrigger
            render={<Button variant="ghost" size="sm" />}
          >
            Members
          </ResponsiveDialogTrigger>
          <ResponsiveDialogContent size="md">
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>Members · Product</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>
                Below 768px this opens as a bottom sheet, from 768px up as a
                dialog; the form holds while it is open.
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <ResponsiveDialogBody>
              <Input aria-label="Find a member" placeholder="Find a member…" />
            </ResponsiveDialogBody>
            <ResponsiveDialogFooter>
              <ResponsiveDialogClose render={<Button variant="secondary" />}>
                Cancel
              </ResponsiveDialogClose>
              <Button>Add</Button>
            </ResponsiveDialogFooter>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </ContextRow>
    </Wrapper>
  );
}

/** Every Dialog size step applies from 768px up; the phone sheet is always full width. */
export function responsiveDialogSizes(): ReactNode {
  return (
    <Wrapper>
      {(["default", "md", "lg"] as const).map((size) => (
        <ResponsiveDialog key={size}>
          <ResponsiveDialogTrigger render={<Button variant="outline" />}>
            {size}
          </ResponsiveDialogTrigger>
          <ResponsiveDialogContent size={size}>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>
                size=&quot;{size}&quot;
              </ResponsiveDialogTitle>
            </ResponsiveDialogHeader>
            <ResponsiveDialogFooter>
              <ResponsiveDialogClose render={<Button variant="secondary" />}>
                Close
              </ResponsiveDialogClose>
            </ResponsiveDialogFooter>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      ))}
    </Wrapper>
  );
}

type Row<T> = MultiValueItem & { value: T };

/** A list of repeating values with one primary, as `MultiValueField` hosts keep it. */
function useRepeating<T>(initial: Row<T>[], blank: T) {
  const [items, setItems] = React.useState(initial);
  const next = React.useRef(initial.length);
  return {
    items,
    edit: (id: string, value: T) =>
      setItems((all) => all.map((r) => (r.id === id ? { ...r, value } : r))),
    onAdd: () =>
      setItems((all) => [
        ...all,
        {
          id: `n${next.current++}`,
          primary: all.length === 0,
          label: "work",
          value: blank,
        },
      ]),
    onRemove: (id: string) =>
      setItems((all) => {
        const left = all.filter((r) => r.id !== id);
        return left.some((r) => r.primary) || left.length === 0
          ? left
          : left.map((r, i) => (i === 0 ? { ...r, primary: true } : r));
      }),
    onMakePrimary: (id: string) =>
      setItems((all) => all.map((r) => ({ ...r, primary: r.id === id }))),
    onLabelChange: (id: string, label: string) =>
      setItems((all) => all.map((r) => (r.id === id ? { ...r, label } : r))),
  };
}

const COMPANY_TYPES = [
  { value: "customer", label: "Customer" },
  { value: "supplier", label: "Supplier" },
  { value: "partner", label: "Partner" },
];
const PHONE_KINDS = [
  { value: "work", label: "Work" },
  { value: "mobile", label: "Mobile" },
  { value: "other", label: "Other" },
];
const COUNTRIES = [
  { value: "IN", label: "India" },
  { value: "AE", label: "United Arab Emirates" },
  { value: "SG", label: "Singapore" },
];

/** A labelled select for the form. */
function FormSelect({
  label,
  items,
  defaultValue,
  className,
}: {
  label: string;
  items: { value: string; label: string }[];
  defaultValue: string;
  className?: string;
}) {
  const id = React.useId();
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select items={items} defaultValue={defaultValue}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** A labelled text field for the form. */
function FormInput({
  label,
  className,
  ...props
}: React.ComponentProps<typeof Input> & { label: string }) {
  const id = React.useId();
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} {...props} />
    </Field>
  );
}

/**
 * "New company" as a `FormDialog`: `lg` wide, two columns from 640px, one row per domain and phone
 * (value · kind · Primary · ⋯), the address folded behind "Add address", a sticky footer.
 */
export function responsiveDialogForm(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const domains = useRepeating<string>(
    [
      { id: "d1", primary: true, value: "abcinfra.com" },
      { id: "d2", primary: false, value: "abcinfra.in" },
    ],
    "",
  );
  const phones = useRepeating<PhoneInputValue>(
    [
      {
        id: "p1",
        primary: true,
        label: "work",
        value: { text: "", country: "IN" },
      },
    ],
    { text: "" },
  );
  return (
    <Wrapper>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        dirty={
          name !== "" ||
          domains.items.some((item) => item.value !== "") ||
          phones.items.some((item) => item.value.text !== "")
        }
        title="New company"
        trigger={<Button />}
        triggerChildren={
          <>
            <Plus aria-hidden />
            New company
          </>
        }
        submitLabel="Create"
        onSubmit={() => setOpen(false)}
      >
        <FormDialogFields>
          <FormInput
            label="Name"
            placeholder="Acme Corp"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className="sm:col-span-2"
          />
          <FormSelect
            label="Type"
            items={COMPANY_TYPES}
            defaultValue="customer"
          />
          <FormInput label="Industry" placeholder="Lighting, hospitality…" />
        </FormDialogFields>
        <FieldSet className="gap-0">
          <FieldLegend variant="label">Domains</FieldLegend>
          <MultiValueField
            {...domains}
            itemLabel={(item) => item.value || "new domain"}
            addLabel="Add domain"
            renderValue={(item, end) => (
              <DomainInput
                end={end}
                aria-label="Domain"
                value={item.value}
                onChange={(value) => domains.edit(item.id, value)}
              />
            )}
          />
        </FieldSet>
        <FieldSet className="gap-0">
          <FieldLegend variant="label">Phone numbers</FieldLegend>
          <MultiValueField
            {...phones}
            labelOptions={PHONE_KINDS}
            itemLabel={(item) => item.value.text || "new phone"}
            addLabel="Add phone"
            renderValue={(item, end) => (
              <PhoneInput
                end={end}
                value={item.value}
                onChange={(value) => phones.edit(item.id, value)}
                defaultCountry="IN"
              />
            )}
          />
        </FieldSet>
        <FormDialogOptional label="Add address" title="Address">
          <FormDialogFields>
            <FormInput label="Address line 1" className="sm:col-span-2" />
            <FormInput label="Address line 2" className="sm:col-span-2" />
            <FormInput label="City" />
            <FormInput label="State" />
            <FormInput label="PIN code" inputMode="numeric" />
            <FormSelect label="Country" items={COUNTRIES} defaultValue="IN" />
          </FormDialogFields>
        </FormDialogOptional>
      </FormDialog>
    </Wrapper>
  );
}

/** One field and a decision, centred: `layout="dialog"`. */
export function responsiveDialogFormCentred(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("Q3 plan");
  return (
    <Wrapper>
      <FormDialog
        layout="dialog"
        size="sm"
        open={open}
        onOpenChange={setOpen}
        dirty={name !== "Q3 plan"}
        title="Rename page"
        trigger={<Button variant="outline" />}
        triggerChildren="Rename page"
        submitLabel="Rename"
        onSubmit={() => setOpen(false)}
      >
        <FormInput
          label="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </FormDialog>
    </Wrapper>
  );
}

/**
 * Opened without a trigger: a toolbar's "New contact" sets `open`, and `finalFocus` returns focus
 * to that button when the dialog closes.
 */
export function responsiveDialogFinalFocus(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const newButton = React.useRef<HTMLButtonElement>(null);
  return (
    <Wrapper>
      <Button ref={newButton} onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        New contact
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        finalFocus={newButton}
        dirty={name !== ""}
        title="New contact"
        size="sm"
        onSubmit={() => setOpen(false)}
      >
        <Field>
          <FieldLabel htmlFor="final-focus-name">Name</FieldLabel>
          <Input
            id="final-focus-name"
            placeholder="Asha Rao"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
      </FormDialog>
    </Wrapper>
  );
}

/**
 * A save that must finish: the ✕ and Cancel are held until it does, and `onOpenChange` keeps Escape,
 * a press outside and a swipe from closing it.
 */
export function responsiveDialogHeld(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => {
      setSaving(false);
      setOpen(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [saving]);
  return (
    <Wrapper>
      <ResponsiveDialog
        open={open}
        onOpenChange={(next) => {
          if (!saving) setOpen(next);
        }}
      >
        <ResponsiveDialogTrigger render={<Button variant="outline" />}>
          Make private
        </ResponsiveDialogTrigger>
        <ResponsiveDialogContent size="sm" closeDisabled={saving}>
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle>Make Design private</ResponsiveDialogTitle>
            <ResponsiveDialogDescription>
              Only its 6 members can find and open it.
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>
          <ResponsiveDialogFooter>
            <ResponsiveDialogClose
              render={<Button variant="secondary" />}
              disabled={saving}
            >
              Cancel
            </ResponsiveDialogClose>
            <Button loading={saving} onClick={() => setSaving(true)}>
              Make private
            </Button>
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </Wrapper>
  );
}
