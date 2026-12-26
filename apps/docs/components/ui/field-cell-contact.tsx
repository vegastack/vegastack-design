// @vegastack field-cell@0.205.16 sha256-23WPATPYkRampIBJ2DxvZyQ+vDgjVvFmYMHvpGBHQHA=

"use client";

import * as React from "react";
import {
  AddressInput,
  type AddressInputProps,
} from "@/components/ui/address-input";
import { ContactValue } from "@/components/ui/contact-value";
import { EmailInput, type EmailInputProps } from "@/components/ui/email-input";
import { PhoneInput, type PhoneInputValue } from "@/components/ui/phone-input";
import { TruncatedText } from "@/components/ui/truncated-text";
import {
  countries,
  formatAddress,
  formatPhone,
  normaliseEmail,
  parsePhone,
  phoneCountry,
  type AddressValue,
  type CountryCode,
} from "@/lib/contact-values";

/* ---
`field-cell-contact` is the part of `field-cell` that shows and edits phones, emails, URLs and
addresses. `field-cell` loads it with `React.lazy` the first time such a value is drawn, so a page
whose fields hold none of them never loads `libphonenumber-js`, the contact inputs or
`ContactValue`. Everything here reads `contact-values`, the checks the server runs too.
--- */

/**
 * A stored phone's parts: `+919822041234` or `+919822041234;ext=14` (the RFC 3966 extension), or a
 * typed number that reads in `defaultCountry`. `null` when it doesn't parse (it needs repair).
 */
function storedPhone(
  value: string,
  defaultCountry?: CountryCode,
): { e164: string; ext?: string } | null {
  const [number = "", ext, ...rest] = value.split(";ext=");
  if (rest.length > 0 || (ext !== undefined && !/^\d+$/.test(ext))) return null;
  const parsed = parsePhone(number, defaultCountry);
  if (!parsed.ok) return null;
  const extension = ext ?? parsed.ext;
  return extension
    ? { e164: parsed.e164, ext: extension }
    : { e164: parsed.e164 };
}

/**
 * A number that didn't parse, with the chosen country's dial code in front, so the field's own
 * check reads it in that country and not the field's default.
 */
function withDialCode(text: string, country?: CountryCode): string {
  if (!country || text.trim().startsWith("+")) return text;
  const dial = countries().find((c) => c.code === country)?.dial;
  return dial ? `+${dial} ${text.trim()}` : text;
}

/** A phone as the field stores it: E.164, with `;ext=` when it has an extension. */
function phoneValue(p: { e164: string; ext?: string }): string {
  return p.ext ? `${p.e164};ext=${p.ext}` : p.e164;
}

/**
 * `isValidContactText` — whether an email or a phone text passes the shared checks
 * (`contact-values`, the server's own). An empty text is valid: the field is just empty.
 *
 * @example isValidContactText("phone", "98765 43210", { defaultCountry: "IN" }); // true
 */
export function isValidContactText(
  type: "email" | "phone",
  value: string,
  opts: { defaultCountry?: CountryCode } = {},
): boolean {
  if (value === "") return true;
  if (type === "email") return normaliseEmail(value).ok;
  return storedPhone(value, opts.defaultCountry) != null;
}

/** Props accepted by `FieldContactDisplay`. */
export interface FieldContactDisplayProps {
  /** The field's type. */
  type: "url" | "email" | "phone" | "address";
  /** The stored value: a text, or an `AddressValue` for an address. */
  value: string | AddressValue;
  /** The country a national phone number reads in. @default undefined */
  defaultCountry?: CountryCode;
  /** The link's tab stop (`-1` inside a grid, where the cell is the stop). @default undefined */
  tabIndex?: number;
  /** In a grid's cell: one line, and only Copy beside it. @default false */
  cell?: boolean;
}

/**
 * `FieldContactDisplay` — a contact value as `field-cell` shows it: a valid URL, email or phone is a
 * `ContactValue` link with its actions, a phone that doesn't parse reads Needs repair, an email
 * that doesn't pass is its plain text, and an address is its lines in the country's order.
 *
 * @example <FieldContactDisplay type="phone" value="+919822041234" defaultCountry="IN" />
 */
export function FieldContactDisplay({
  type,
  value,
  defaultCountry,
  tabIndex,
  cell,
}: FieldContactDisplayProps) {
  const place = { tabIndex, cell };
  if (typeof value !== "string")
    return <ContactValue kind="address" value={value} {...place} />;
  if (type === "url")
    return <ContactValue kind="url" value={value} {...place} />;
  if (type === "email")
    return normaliseEmail(value).ok ? (
      <ContactValue kind="email" value={value.trim()} {...place} />
    ) : (
      <TruncatedText>{value}</TruncatedText>
    );
  const phone = storedPhone(value, defaultCountry);
  return (
    <ContactValue
      kind="phone"
      value={phone ?? { e164: value }}
      homeCountry={defaultCountry}
      needsRepair={phone ? undefined : { text: value }}
      {...place}
    />
  );
}

/** Props accepted by `PhoneFieldInput`. */
export interface PhoneFieldInputProps {
  /** The stored value (`+919822041234`, `;ext=14` with an extension) or the text as typed. */
  value: string;
  /** The stored form as soon as the text reads as a number, else the text; `null` when empty. */
  onChange: (value: string | null) => void;
  /** The country a national number reads in. @default undefined */
  defaultCountry?: CountryCode;
  /** Marked invalid by the host, on top of the field's own check. */
  invalid: boolean;
  /** In a grid cell: no message line, the text turns red. */
  cell: boolean;
  /** Classes for the input. @default undefined */
  className?: string;
  /** The input's id. @default undefined */
  id?: string;
  /** The input's accessible name. @default undefined */
  "aria-label"?: string;
  /** The ids of its description. @default undefined */
  "aria-describedby"?: string;
  /** Disables the input. */
  disabled: boolean;
  /** Focuses the input when it mounts. */
  autoFocus: boolean;
  /** Placeholder text. @default undefined */
  placeholder?: string;
}

/**
 * `PhoneFieldInput` — a phone field's input: `PhoneInput` over the stored value. It reports the
 * stored form (`+919822041234`, `;ext=14` with an extension) as soon as the typed text reads as a
 * number in the chosen country, else the text as typed, which the field's check marks invalid.
 *
 * @example <PhoneFieldInput value={phone} onChange={setPhone} defaultCountry="IN" invalid={false} cell={false} disabled={false} autoFocus={false} />
 */
export function PhoneFieldInput({
  value: stored,
  onChange,
  defaultCountry,
  invalid,
  cell,
  className,
  ...props
}: PhoneFieldInputProps) {
  const shown = (text: string): PhoneInputValue => {
    const phone = storedPhone(text, defaultCountry);
    return phone
      ? {
          text: formatPhone(phone.e164, {
            homeCountry: defaultCountry,
            ext: phone.ext,
          }),
          country: phoneCountry(phone.e164),
        }
      : { text };
  };
  const [draft, setDraft] = React.useState<PhoneInputValue>(() =>
    shown(stored),
  );
  const [reported, setReported] = React.useState(stored);
  // A value from outside — not the one this field reported — replaces the text.
  if (stored !== reported) {
    setReported(stored);
    setDraft(shown(stored));
  }
  return (
    <PhoneInput
      {...props}
      value={draft}
      defaultCountry={defaultCountry}
      aria-invalid={
        invalid || !isValidContactText("phone", stored, { defaultCountry })
      }
      // A grid cell has no room for a message line: its text turns red.
      error={cell ? null : undefined}
      className={className}
      onChange={(next) => {
        setDraft(next);
        const parsed = parsePhone(next.text, next.country ?? defaultCountry);
        const out =
          next.text.trim() === ""
            ? ""
            : parsed.ok
              ? phoneValue(parsed)
              : withDialCode(next.text, next.country);
        setReported(out);
        onChange(out || null);
      }}
    />
  );
}

/** Props accepted by `EmailFieldInput`. */
export interface EmailFieldInputProps extends EmailInputProps {
  /** Marked invalid by the host, on top of the shared check. */
  invalid: boolean;
}

/**
 * `EmailFieldInput` — an email field's input: `EmailInput`, marked invalid while its text doesn't
 * pass the shared check.
 *
 * @example <EmailFieldInput value={email} onChange={setEmail} invalid={false} />
 */
export function EmailFieldInput({ invalid, ...props }: EmailFieldInputProps) {
  const text = typeof props.value === "string" ? props.value : "";
  return (
    <EmailInput
      {...props}
      aria-invalid={invalid || !isValidContactText("email", text) || undefined}
    />
  );
}

/**
 * `AddressText` — an address on one line, its parts in the country's order, for the cell an
 * address is being edited from.
 *
 * @example <AddressText value={address} />
 */
export function AddressText({ value }: { value: AddressValue }) {
  return <>{formatAddress(value).join(", ")}</>;
}

/**
 * `AddressFieldInput` — an address field's input: `AddressInput`, loaded with the rest of the
 * contact part.
 *
 * @example <AddressFieldInput value={address} defaultCountry="IN" onChange={setAddress} />
 */
export function AddressFieldInput(props: AddressInputProps) {
  return <AddressInput {...props} />;
}
