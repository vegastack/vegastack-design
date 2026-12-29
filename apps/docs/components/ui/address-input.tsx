// @vegastack address-input@0.223.1 sha256-0GYe+pCS7CWBBIuEVupq2AlxqW0TMqs/eQt4DRqTP1c=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { CountryFlag } from "@/components/ui/country-flag";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroupAddon } from "@/components/ui/input-group";
import {
  countries,
  type AddressValue,
  type Country,
  type CountryCode,
} from "@/lib/contact-values";

/* ---
`AddressInput` enters one address in parts: two address lines, city, state, the postal code
(named as the country names it: PIN code in India, ZIP code in the US) and the country, searched
by name with its flag. A new address starts in `defaultCountry`. `formatAddress` shows it in the
country's own order; storage is the host's.
--- */

/** The words an `AddressInput` shows. */
export interface AddressInputLabels {
  /** @default "Address line 1" */
  line1: string;
  /** @default "Address line 2" */
  line2: string;
  /** @default "City" */
  city: string;
  /** @default "State" */
  state: string;
  /** The postal code's name per country. @default PIN code (IN), ZIP code (US), Postal code */
  postalCode: (country: CountryCode | undefined) => string;
  /** @default "Country" */
  country: string;
  /** No country matches the search. @default "No countries found" */
  empty: string;
}

const LABELS: AddressInputLabels = {
  line1: "Address line 1",
  line2: "Address line 2",
  city: "City",
  state: "State",
  postalCode: (country) =>
    country === "IN"
      ? "PIN code"
      : country === "US"
        ? "ZIP code"
        : "Postal code",
  country: "Country",
  empty: "No countries found",
};

/** Props accepted by `AddressInput`. */
export interface AddressInputProps {
  /** The address; `undefined` is a new one, in `defaultCountry`. */
  value: AddressValue | undefined;
  /** Called on every change of a part. */
  onChange: (value: AddressValue) => void;
  /**
   * Called when focus leaves the address and when the country is chosen, with the address.
   * @default undefined
   */
  onCommit?: (value: AddressValue) => void;
  /** The workspace's country, a new address's country. @default "IN" */
  defaultCountry?: CountryCode;
  /** The language country names are in. @default "en" */
  locale?: string;
  /** @default false */
  disabled?: boolean;
  /** The host's message, under the address. @default undefined */
  error?: string;
  /** The words it shows. @default the English words */
  labels?: Partial<AddressInputLabels>;
  /** Extra classes for the root. @default undefined */
  className?: string;
}

/**
 * `AddressInput` — address lines, city, state, postal code and country.
 *
 * @example
 * <AddressInput value={address} onChange={setAddress} defaultCountry="IN" onCommit={save} />
 */
export function AddressInput({
  value,
  onChange,
  onCommit,
  defaultCountry = "IN",
  locale = "en",
  disabled = false,
  error,
  labels: labelsProp,
  className,
}: AddressInputProps) {
  const labels = { ...LABELS, ...labelsProp };
  const messageId = React.useId();
  const address: AddressValue = value ?? { lines: [], country: defaultCountry };
  const all = countries(locale);
  const country = all.find((c) => c.code === address.country) ?? null;
  const set = (patch: Partial<AddressValue>) =>
    onChange({ ...address, ...patch });
  const line = (index: number, text: string) => {
    const lines = [address.lines[0] ?? "", address.lines[1] ?? ""];
    lines[index] = text;
    set({ lines: lines[1] ? lines : lines[0] ? [lines[0]] : [] });
  };
  const invalid = Boolean(error) || undefined;
  const describedBy = error ? messageId : undefined;
  const text = (
    key: "line1" | "line2" | "city" | "state" | "postalCode",
    current: string | undefined,
    change: (text: string) => void,
    autoComplete: string,
    wide = false,
    fieldClassName?: string,
  ) => (
    <Field className={cn("min-w-0", wide && "col-span-2", fieldClassName)}>
      <FieldLabel>
        {key === "postalCode"
          ? labels.postalCode(address.country)
          : labels[key]}
      </FieldLabel>
      <Input
        value={current ?? ""}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => change(event.target.value)}
      />
    </Field>
  );
  return (
    <div
      data-slot="address-input"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (next && event.currentTarget.contains(next)) return;
        if (next instanceof Element && next.closest('[data-slot^="combobox-"]'))
          return;
        onCommit?.(address);
      }}
    >
      <div className="grid min-w-0 grid-cols-2 gap-3">
        {text(
          "line1",
          address.lines[0],
          (t) => line(0, t),
          "address-line1",
          true,
        )}
        {text(
          "line2",
          address.lines[1],
          (t) => line(1, t),
          "address-line2",
          true,
        )}
        {text("city", address.city, (t) => set({ city: t }), "address-level2")}
        {text(
          "postalCode",
          address.postalCode,
          (t) => set({ postalCode: t }),
          "postal-code",
        )}
        {/* State and Country share a row, half each as City and the postal code above, until the
            country's name would not show whole at half (United States in a phone's sheet): then
            each takes the whole row. Its least width is its name in `ch` and the flag, arrow and
            padding around it. */}
        <div className="col-span-2 flex min-w-0 flex-wrap gap-3">
          {text(
            "state",
            address.state,
            (t) => set({ state: t }),
            "address-level1",
            false,
            "flex-[1_1_calc(50%-var(--spacing)*1.5)]",
          )}
          <Field
            className="min-w-[min(100%,calc(var(--name-ch,0)*1ch+4.5rem))] flex-[1_1_calc(50%-var(--spacing)*1.5)]"
            style={
              country
                ? ({ "--name-ch": country.name.length } as React.CSSProperties)
                : undefined
            }
          >
            <FieldLabel>{labels.country}</FieldLabel>
            <Combobox
              items={all}
              value={country}
              disabled={disabled}
              // The input shows the country's name; the form value is its code.
              itemToStringLabel={(item: Country) => item.name}
              itemToStringValue={(item: Country) => item.code}
              onValueChange={(next: Country | null) => {
                if (!next) return;
                const updated = { ...address, country: next.code };
                onChange(updated);
                onCommit?.(updated);
              }}
            >
              <ComboboxInput
                disabled={disabled}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                className="w-full"
              >
                {country ? (
                  <InputGroupAddon align="inline-start">
                    <CountryFlag country={country.code} />
                  </InputGroupAddon>
                ) : null}
              </ComboboxInput>
              <ComboboxContent>
                <ComboboxEmpty>{labels.empty}</ComboboxEmpty>
                <ComboboxList>
                  {(item: Country) => (
                    <ComboboxItem key={item.code} value={item}>
                      <CountryFlag country={item.code} />
                      <span className="min-w-0 flex-1 wrap-break-word">
                        {item.name}
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
        </div>
      </div>
      {error ? (
        <p id={messageId} className="text-xs text-destructive-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
