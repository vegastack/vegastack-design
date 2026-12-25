// @vegastack phone-input@0.205.10 sha256-U8k+0Q7siW6xWywYLhljh2QI87wIwTQt+Ois/QrHw0A=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { CountryFlag } from "@/components/ui/country-flag";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  CONTACT_VALUE_MESSAGES,
  contactValueMessage,
  countries,
  countryName,
  formatPhone,
  parsePhone,
  phoneExample,
  typedCountry,
  type Country,
  type CountryCode,
  type PhoneResult,
} from "@/lib/contact-values";

/* ---
`PhoneInput` enters one phone number: the country (flag and dial code, searchable by name, code
or dial code) and the number. A `+` and a dial code typed into the number pick the country. On
blur and Enter the number is checked with `parsePhone` — the server's own check — and, when it
reads, shown formatted (national in `defaultCountry`, international elsewhere); when it doesn't,
the reason's words show under it. Storage is the host's: `onCommit` hands it the E.164 result.
--- */

/** What a `PhoneInput` holds: the text as typed or formatted, and the chosen country. */
export interface PhoneInputValue {
  text: string;
  country?: CountryCode;
}

/** The words a `PhoneInput` shows. */
export interface PhoneInputLabels {
  /** The number field's name. @default "Phone number" */
  number: string;
  /** The country button's name. @default "Country" */
  country: string;
  /** The country search's placeholder. @default "Search country or code" */
  search: string;
  /** The heading of the default and recent countries. @default "Recent" */
  recent: string;
  /** The heading of every country. @default "All countries" */
  all: string;
  /** No country matches the search. @default "No countries found" */
  empty: string;
}

const LABELS: PhoneInputLabels = {
  number: "Phone number",
  country: "Country",
  search: "Search country or code",
  recent: "Recent",
  all: "All countries",
  empty: "No countries found",
};

/** Props accepted by `PhoneInput`. */
export interface PhoneInputProps {
  /** The text and the chosen country. */
  value: PhoneInputValue;
  /** Called on every change of the text or the country. */
  onChange: (value: PhoneInputValue) => void;
  /**
   * Called on blur and Enter with the check's result: `{ ok: true, e164, ext?, country? }` or the
   * refusal's reason (`empty` included, so a host can clear the value).
   * @default undefined
   */
  onCommit?: (result: PhoneResult) => void;
  /** The workspace's country: a national number is read in it, and shown nationally. @default undefined */
  defaultCountry?: CountryCode;
  /** Countries listed under Recent after `defaultCountry`. @default [] */
  recentCountries?: readonly CountryCode[];
  /** The language country names are in. @default "en" */
  locale?: string;
  /** @default false */
  disabled?: boolean;
  /**
   * The host's message, which wins over the check's own words. `null` shows no message line (the
   * host shows it elsewhere, as a grid cell does); the field is still marked invalid.
   * @default undefined
   */
  error?: string | null;
  /** The words it shows. @default the English words */
  labels?: Partial<PhoneInputLabels>;
  /** The number field's id. @default undefined */
  id?: string;
  /** The number field's name for assistive technology. @default labels.number */
  "aria-label"?: string;
  /** @default undefined */
  "aria-describedby"?: string;
  /** Marks the field invalid whatever the check says. @default false */
  "aria-invalid"?: boolean;
  /** @default false */
  autoFocus?: boolean;
  /**
   * The number's placeholder.
   * @default the selected country's example number, as typed after its code ("98765 43210" for IN)
   */
  placeholder?: string;
  /**
   * Content inside the field at its end, as an `InputGroupAddon align="inline-end"` (a
   * `MultiValueField` row's kind and primary state). @default undefined
   */
  end?: React.ReactNode;
  /** Extra classes for the root. @default undefined */
  className?: string;
}

/**
 * `PhoneInput` — a country picker with flag and dial code, then the number; checked and formatted
 * on blur and Enter.
 *
 * @example
 * const [phone, setPhone] = React.useState({ text: "" });
 * <PhoneInput value={phone} onChange={setPhone} defaultCountry="IN" onCommit={(r) => r.ok && save(r.e164)} />
 */
export function PhoneInput({
  value,
  onChange,
  onCommit,
  defaultCountry,
  recentCountries = [],
  locale = "en",
  disabled = false,
  error,
  labels: labelsProp,
  id,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid = false,
  autoFocus,
  placeholder,
  end,
  className,
}: PhoneInputProps) {
  const labels = { ...LABELS, ...labelsProp };
  const [open, setOpen] = React.useState(false);
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const messageId = React.useId();
  const country = value.country ?? defaultCountry;
  const all = countries(locale);
  const dial = country ? all.find((c) => c.code === country)?.dial : undefined;
  const recent = [
    ...new Set([
      ...(defaultCountry ? [defaultCountry] : []),
      ...recentCountries,
    ]),
  ]
    .map((code) => all.find((c) => c.code === code))
    .filter((c): c is Country => c != null);

  const commit = () => {
    const result = parsePhone(value.text, country);
    if (result.ok) {
      setRefusal(null);
      const next = {
        text: formatPhone(result.e164, {
          homeCountry: defaultCountry,
          ext: result.ext,
        }),
        country: result.country ?? country,
      };
      if (next.text !== value.text || next.country !== value.country)
        onChange(next);
    } else
      setRefusal(
        result.reason === "empty"
          ? null
          : contactValueMessage(CONTACT_VALUE_MESSAGES.phone[result.reason], {
              country,
              locale,
            }),
      );
    onCommit?.(result);
  };

  const message = error === undefined ? refusal : error;
  const invalid = ariaInvalid || Boolean(error) || refusal != null;
  const pick = (code: CountryCode) => {
    setOpen(false);
    setRefusal(null);
    onChange({ text: value.text, country: code });
  };
  const row = (c: Country, group: string) => (
    <CommandItem
      key={`${group}-${c.code}`}
      value={`${group} ${c.name} ${c.code} +${c.dial}`}
      data-checked={c.code === country ? "true" : undefined}
      onSelect={() => pick(c.code)}
    >
      <CountryFlag country={c.code} />
      <span className="min-w-0 flex-1 truncate">{c.name}</span>
      <span className="shrink-0 text-muted-foreground tabular-nums">
        +{c.dial}
      </span>
    </CommandItem>
  );

  return (
    <div
      data-slot="phone-input"
      className={cn("flex min-w-0 flex-col gap-1", className)}
    >
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              disabled={disabled}
              render={
                <InputGroupButton
                  size="xs"
                  data-slot="phone-input-country"
                  aria-label={
                    country
                      ? `${labels.country}: ${countryName(country, locale)} +${dial}`
                      : labels.country
                  }
                  className="gap-1 text-foreground"
                />
              }
            >
              {country ? <CountryFlag country={country} /> : null}
              <span className="tabular-nums">
                {dial ? `+${dial}` : labels.country}
              </span>
              <ChevronsUpDown aria-hidden className="text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent
              align="start"
              data-slot="phone-input-countries"
              className="w-80 gap-0 p-0"
            >
              <Command>
                <CommandInput
                  placeholder={labels.search}
                  aria-label={labels.search}
                />
                <CommandList>
                  <CommandEmpty>{labels.empty}</CommandEmpty>
                  {recent.length > 0 ? (
                    <CommandGroup heading={labels.recent}>
                      {recent.map((c) => row(c, "recent"))}
                    </CommandGroup>
                  ) : null}
                  <CommandGroup heading={labels.all}>
                    {all.map((c) => row(c, "all"))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          aria-label={ariaLabel ?? labels.number}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [describedBy, message ? messageId : undefined]
              .filter(Boolean)
              .join(" ") || undefined
          }
          autoFocus={autoFocus}
          placeholder={placeholder ?? phoneExample(country)}
          disabled={disabled}
          value={value.text}
          onChange={(event) => {
            const text = event.target.value;
            setRefusal(null);
            onChange({ text, country: typedCountry(text) ?? value.country });
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing)
              commit();
          }}
        />
        {end}
      </InputGroup>
      {message ? (
        <p id={messageId} className="text-xs text-destructive-text">
          {message}
        </p>
      ) : null}
    </div>
  );
}
