// @vegastack contact-menu@0.205.10 sha256-v6snb5pPvtUVGMeKOH2C6i8XPyr+SkIW7inh7R9U0Jk=

"use client";

import * as React from "react";
import { ChevronDown, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CountryCode } from "@/lib/contact-values";

/* ---
`ContactMenu` is the Contact ▾ button of a record's header — the header's one menu: Call and
WhatsApp per number, Email per address, then Copy for each. Do not contact takes Call, WhatsApp
and Email away; Copy stays. With nothing to show there is no button. Each choice tells the host
first (`onAction`), so it can preselect Log activity's type; Call, WhatsApp and Email are links.

The phone formatting (libphonenumber's metadata) loads after the button mounts, never on the
page's first paint; until it lands, or if it fails to load, a number reads as stored.
--- */

type ContactValues = typeof import("@/lib/contact-values");
let contactValues: ContactValues | null = null;
let contactValuesLoad: Promise<ContactValues | null> | null = null;
/** Loads the formatting once; a failed load resolves `null` and is forgotten, so a later mount retries. */
function loadContactValues() {
  contactValuesLoad ??= import("@/lib/contact-values").then(
    (module) => (contactValues = module),
    () => {
      contactValuesLoad = null;
      return null;
    },
  );
  return contactValuesLoad;
}

/** A stored phone number. */
export interface ContactMenuPhone {
  /** The number in E.164 (`+919876543210`). */
  e164: string;
  /** Its extension's digits. @default undefined */
  ext?: string;
  /** Its label ("Mobile", "Office"); heads its group when there are several. @default undefined */
  label?: string;
  /** The reader's country: a number there reads in national format. @default undefined */
  homeCountry?: CountryCode;
}

/** What a choice in the menu does. */
export interface ContactMenuAction {
  /** The action. */
  kind: "call" | "whatsapp" | "email" | "copy";
  /** The number (E.164) or address it acts on; a copy carries the text copied. */
  value: string;
}

/** The words of `ContactMenu`. */
export interface ContactMenuLabels {
  /** The trigger. @default "Contact" */
  contact: string;
  /** @default "Call" */
  call: string;
  /** @default "WhatsApp" */
  whatsapp: string;
  /** @default "Email" */
  email: string;
  /** A copy item, given what it copies. @default (value) => `Copy ${value}` */
  copy: (value: string) => string;
}

const DEFAULT_LABELS: ContactMenuLabels = {
  contact: "Contact",
  call: "Call",
  whatsapp: "WhatsApp",
  email: "Email",
  copy: (value) => `Copy ${value}`,
};

/** Props accepted by `ContactMenu`. */
export interface ContactMenuProps {
  /** The record's phone numbers. @default [] */
  phones?: readonly ContactMenuPhone[];
  /** The record's email addresses. @default [] */
  emails?: readonly { address: string }[];
  /** Do not contact: only the Copy items remain. @default false */
  doNotContact?: boolean;
  /** Called with each choice before its link opens. @default undefined */
  onAction?: (action: ContactMenuAction) => void;
  /** The button is off. @default false */
  disabled?: boolean;
  /** The component's words. @default English */
  labels?: Partial<ContactMenuLabels>;
  /** Classes for the trigger. @default undefined */
  className?: string;
}

/** An address for a `mailto:` link: its local part percent-encoded. */
function mailtoAddress(email: string): string {
  const at = email.lastIndexOf("@");
  return `${encodeURIComponent(email.slice(0, at))}@${email.slice(at + 1)}`;
}

/** `tel:` with an extension as RFC 3966 §5.3 writes it. */
function telHref(e164: string, ext?: string): string {
  return ext ? `tel:${e164};ext=${ext}` : `tel:${e164}`;
}

/** WhatsApp's click-to-chat link; it takes no extension. */
function whatsappHref(e164: string): string {
  return `https://wa.me/${e164.replace(/\D/g, "")}`;
}

/**
 * `ContactMenu` — the header's "Contact ▾": one number gives Call and WhatsApp, several give a
 * group per number headed "Mobile · 98765 43210"; one address gives Email, several an Email per
 * address; then a Copy item per value. Do not contact leaves only Copy; nothing to show, no button.
 *
 * @example
 * <ContactMenu
 *   phones={[{ e164: "+919876543210", label: "Mobile", homeCountry: "IN" }]}
 *   emails={[{ address: "vikram@abc.in" }]}
 *   onAction={(action) => preselect(action.kind)}
 * />
 */
export function ContactMenu({
  phones = [],
  emails = [],
  doNotContact = false,
  onAction,
  disabled = false,
  labels: labelsProp,
  className,
}: ContactMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [, setLoaded] = React.useState(contactValues != null);
  const hasPhones = phones.length > 0;
  React.useEffect(() => {
    if (!hasPhones || contactValues) return;
    let live = true;
    void loadContactValues().then((module) => {
      if (live && module) setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, [hasPhones]);

  if (!hasPhones && emails.length === 0) return null;

  const format = (phone: ContactMenuPhone) =>
    contactValues
      ? contactValues.formatPhone(phone.e164, {
          homeCountry: phone.homeCountry,
          ext: phone.ext,
        })
      : phone.ext
        ? `${phone.e164} ext. ${phone.ext}`
        : phone.e164;

  // A link item: the host hears the choice first, then the link opens as a link does.
  const link = (action: ContactMenuAction, href: string, external = false) => ({
    render: external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" />
    ) : (
      <a href={href} />
    ),
    onClick: () => onAction?.(action),
  });
  const copy = (text: string) => {
    onAction?.({ kind: "copy", value: text });
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  const phoneItems = (phone: ContactMenuPhone) => (
    <>
      <DropdownMenuItem
        data-slot="contact-menu-call"
        {...link(
          { kind: "call", value: phone.e164 },
          telHref(phone.e164, phone.ext),
        )}
      >
        <Phone aria-hidden />
        {labels.call}
      </DropdownMenuItem>
      <DropdownMenuItem
        data-slot="contact-menu-whatsapp"
        {...link(
          { kind: "whatsapp", value: phone.e164 },
          whatsappHref(phone.e164),
          true,
        )}
      >
        <MessageCircle aria-hidden />
        {labels.whatsapp}
      </DropdownMenuItem>
    </>
  );

  const reach = !doNotContact;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Button
            variant="outline"
            data-slot="contact-menu-trigger"
            className={className}
          />
        }
      >
        {labels.contact}
        <ChevronDown aria-hidden data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" data-slot="contact-menu">
        {reach && phones.length === 1 ? phoneItems(phones[0]!) : null}
        {reach && phones.length > 1
          ? phones.map((phone, index) => (
              // A hairline between numbers, so each number's Call and WhatsApp read as its own.
              <React.Fragment key={`${phone.e164}-${index}`}>
                {index > 0 ? <DropdownMenuSeparator /> : null}
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    {phone.label ? `${phone.label} · ` : null}
                    {format(phone)}
                  </DropdownMenuLabel>
                  {phoneItems(phone)}
                </DropdownMenuGroup>
              </React.Fragment>
            ))
          : null}
        {/* After labelled numbers, email starts its own group: it is no number's action. */}
        {reach && phones.length > 1 && emails.length > 0 ? (
          <DropdownMenuSeparator />
        ) : null}
        {reach
          ? emails.map((email) => (
              <DropdownMenuItem
                key={email.address}
                data-slot="contact-menu-email"
                {...link(
                  { kind: "email", value: email.address },
                  `mailto:${mailtoAddress(email.address)}`,
                )}
              >
                <Mail aria-hidden />
                {labels.email}
                {emails.length > 1 ? (
                  <span className="min-w-0 truncate text-muted-foreground">
                    {email.address}
                  </span>
                ) : null}
              </DropdownMenuItem>
            ))
          : null}
        {reach ? <DropdownMenuSeparator /> : null}
        {phones.map((phone, index) => {
          const text = format(phone);
          return (
            <DropdownMenuItem
              key={`copy-${phone.e164}-${index}`}
              data-slot="contact-menu-copy"
              onClick={() => copy(text)}
            >
              <Copy aria-hidden />
              <span className="min-w-0 truncate">{labels.copy(text)}</span>
            </DropdownMenuItem>
          );
        })}
        {emails.map((email) => (
          <DropdownMenuItem
            key={`copy-${email.address}`}
            data-slot="contact-menu-copy"
            onClick={() => copy(email.address)}
          >
            <Copy aria-hidden />
            <span className="min-w-0 truncate">
              {labels.copy(email.address)}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
