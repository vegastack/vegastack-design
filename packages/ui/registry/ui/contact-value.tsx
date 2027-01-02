// @vegastack contact-value@0.249.0 sha256-nDQCwyasooOADPZwMN9dU6Wvn7GOTbP8YujCgqEq8sU=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Copy, ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { CountryFlag } from "@/components/ui/country-flag";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  formatAddress,
  formatPhone,
  phoneCountry,
  phoneDigits,
  type AddressValue,
  type CountryCode,
} from "@/lib/contact-values";

/* ---
`ContactValue` shows one stored phone, email, domain, URL or address as a link, with its actions —
Call, WhatsApp, Email, Open website, Copy — on a small raised chip over the value's end on hover and
keyboard focus (so a value reads whole at rest in a narrow column), and on a long press on
touch (the same items in a menu); never as standing buttons. Do not contact takes Call, WhatsApp
and Email away; Copy stays. A stored phone that didn't parse shows its text with "Needs repair".
--- */

/** What a value's actions do instead of their links (an app logging the call, say). */
export interface ContactValueActions {
  call?: () => void;
  whatsapp?: () => void;
  email?: () => void;
  open?: () => void;
  copy?: () => void;
}

type ContactValueKind =
  | { kind: "phone"; value: { e164: string; ext?: string } }
  | { kind: "email"; value: string }
  | { kind: "domain"; value: string }
  | { kind: "url"; value: string }
  | { kind: "address"; value: AddressValue };

/** Props accepted by `ContactValue`. */
export type ContactValueProps = ContactValueKind & {
  /** The value's label (Mobile, Work…), shown beside it. @default undefined */
  label?: string;
  /** Marks the primary value of several. @default false */
  primary?: boolean;
  /** The workspace's country: its numbers show nationally. @default undefined */
  homeCountry?: CountryCode;
  /**
   * A stored phone that didn't parse: its text, with "Needs repair" and, given `onRepair`, Repair.
   * @default undefined
   */
  needsRepair?: { text: string; onRepair?: () => void };
  /** The person asked not to be contacted: no Call, WhatsApp or Email. @default false */
  doNotContact?: boolean;
  /** Handlers in place of the native links. @default undefined — the links */
  actions?: ContactValueActions;
  /** The language country names are in. @default "en" */
  locale?: string;
  /** The tab index of the link and the actions (a grid's cell takes -1). @default undefined */
  tabIndex?: number;
  /**
   * In a grid's cell: an address on one line, and Copy the only action, since the value itself calls,
   * emails or opens. More would cover it.
   * @default false
   */
  cell?: boolean;
  /** Extra classes for the root. @default undefined */
  className?: string;
};

/** A URL as it reads: no scheme, no trailing slash. */
function readableUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

/** An address for a `mailto:` link: its local part percent-encoded. */
function mailtoAddress(email: string): string {
  const at = email.lastIndexOf("@");
  return `${encodeURIComponent(email.slice(0, at))}@${email.slice(at + 1)}`;
}

/** An http(s) URL, or `null`. */
function webHref(url: string): string | null {
  try {
    const parsed = new URL(url.includes("://") ? url : `https://${url}`);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

interface Action {
  key: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  external?: boolean;
  handler?: () => void;
}

const LONG_PRESS_MS = 500;

/**
 * In a `PropertyValue` a value wraps and never truncates (a record's Details): an address, an
 * email or a link breaks at its natural points first, and mid-word only where a single part
 * still can't fit, instead of losing its end to an ellipsis. A phone number
 * keeps its one line: its groups split over two lines read as two numbers.
 */
const WRAP_IN_PROPERTY =
  "in-data-[slot=property-value]:wrap-break-word in-data-[slot=property-value]:whitespace-normal";

/**
 * An email with its natural break points marked: after the `@` and before each `.`, so a long
 * address wraps as `asha.fernandes@` / `regent-lighting` / `.co.in`, never mid-word. A single part
 * that still can't fit breaks where it must (`wrap-break-word`, the last resort).
 */
function breakableEmail(email: string): React.ReactNode {
  const parts = email.split(/(?<=@)|(?=\.)/u);
  return parts.map((part, index) => (
    <React.Fragment key={index}>
      {/* Only where the value wraps: in a truncating cell a break point would cut it short. */}
      {index > 0 ? (
        <wbr className="hidden in-data-[slot=property-value]:inline" />
      ) : null}
      {part}
    </React.Fragment>
  ));
}

/**
 * `ContactValue` — a stored contact value as a link, with its actions on hover, focus or long press.
 *
 * @example
 * <ContactValue kind="phone" value={{ e164: "+919822041234" }} label="Mobile" homeCountry="IN" />
 */
export function ContactValue(props: ContactValueProps) {
  const {
    label,
    primary = false,
    homeCountry,
    needsRepair,
    doNotContact = false,
    actions: handlers,
    locale = "en",
    tabIndex,
    cell = false,
    className,
  } = props;
  const [menuOpen, setMenuOpen] = React.useState(false);
  const press = React.useRef<number | null>(null);
  const endPress = () => {
    if (press.current != null) window.clearTimeout(press.current);
    press.current = null;
  };
  React.useEffect(() => endPress, []);

  const meta = [label, primary ? "Primary" : null].filter(Boolean).join(" · ");

  if (needsRepair)
    return (
      <span
        data-slot="contact-value"
        data-kind={props.kind}
        data-needs-repair=""
        className={cn("flex min-w-0 items-center gap-2", className)}
      >
        <span className="min-w-0 truncate text-muted-foreground">
          {needsRepair.text}
        </span>
        <Badge variant="outline" className="shrink-0">
          Needs repair
        </Badge>
        {needsRepair.onRepair ? (
          <Button
            variant="ghost"
            size="xs"
            tabIndex={tabIndex}
            className="shrink-0"
            onClick={needsRepair.onRepair}
          >
            Repair
          </Button>
        ) : null}
      </span>
    );

  let text: React.ReactNode;
  let href: string | null = null;
  let copy = "";
  let flag: string | undefined;
  const list: Action[] = [];
  switch (props.kind) {
    case "phone": {
      const { e164, ext } = props.value;
      href = ext ? `tel:${e164};ext=${ext}` : `tel:${e164}`;
      text = formatPhone(e164, { homeCountry, ext });
      copy = formatPhone(e164, { ext });
      flag = phoneCountry(e164);
      if (!doNotContact)
        list.push(
          {
            key: "call",
            label: "Call",
            icon: <Phone aria-hidden />,
            href,
            handler: handlers?.call,
          },
          {
            key: "whatsapp",
            label: "WhatsApp",
            icon: <MessageCircle aria-hidden />,
            href: `https://wa.me/${phoneDigits(e164)}`,
            external: true,
            handler: handlers?.whatsapp,
          },
        );
      break;
    }
    case "email":
      // The local part may hold `?`, `&` or `%`: encoded, so it can't add headers to the link.
      href = `mailto:${mailtoAddress(props.value)}`;
      text = breakableEmail(props.value);
      copy = props.value;
      if (!doNotContact)
        list.push({
          key: "email",
          label: "Email",
          icon: <Mail aria-hidden />,
          href,
          handler: handlers?.email,
        });
      break;
    case "domain":
    case "url": {
      href =
        props.kind === "domain"
          ? `https://${props.value}`
          : webHref(props.value);
      text = props.kind === "domain" ? props.value : readableUrl(props.value);
      copy = props.kind === "domain" ? props.value : (href ?? props.value);
      if (href)
        list.push({
          key: "open",
          label: "Open website",
          icon: <ExternalLink aria-hidden />,
          href,
          external: true,
          handler: handlers?.open,
        });
      break;
    }
    case "address": {
      const lines = formatAddress(props.value, locale);
      copy = lines.join("\n");
      flag = cell ? props.value.country : undefined;
      text = cell ? (
        lines.join(", ")
      ) : (
        <span className="flex min-w-0 flex-col">
          {lines.map((line, index) => (
            <span key={index} className="flex min-w-0 items-center gap-1.5">
              {index === lines.length - 1 ? (
                <CountryFlag country={props.value.country} />
              ) : null}
              <span className={cn("min-w-0 truncate", WRAP_IN_PROPERTY)}>
                {line}
              </span>
            </span>
          ))}
        </span>
      );
      break;
    }
  }

  // Do not contact: the value itself is no call or email link either.
  if (doNotContact && (props.kind === "phone" || props.kind === "email"))
    href = null;
  const external = props.kind === "domain" || props.kind === "url";
  return (
    <span
      data-slot="contact-value"
      data-kind={props.kind}
      className={cn(
        // The flag sits on the value's first line, not between it and its meta (C1).
        "group/contact-value relative flex min-w-0 items-start gap-1.5",
        // As wide as its cell, so Copy stands at the cell's end.
        cell && "w-full",
        className,
      )}
      onContextMenu={(event) => {
        // A long press opens the actions; the browser's own menu would cover them.
        if (menuOpen) event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") return;
        endPress();
        press.current = window.setTimeout(() => {
          press.current = null;
          setMenuOpen(true);
        }, LONG_PRESS_MS);
      }}
      onPointerUp={endPress}
      onPointerCancel={endPress}
      onPointerMove={(event) => {
        if (event.pointerType === "touch" && press.current != null) endPress();
      }}
      onClickCapture={(event) => {
        if (menuOpen) event.preventDefault();
      }}
    >
      {flag ? (
        <span className="flex h-6 shrink-0 items-center">
          <CountryFlag country={flag} />
        </span>
      ) : null}
      <span
        data-slot="contact-value-text"
        className={cn(
          "flex min-w-0 flex-col gap-0.5",
          // In a cell the value makes room for Copy: shortened with "…", never cut under it. A grid
          // shows Copy on hover only beside a value that leaves it the room (`data-copy`).
          cell &&
            (flag
              ? "group-focus-within/contact-value:max-w-[calc(100%-3rem)] group-hover/contact-value:not-in-data-[slot=data-grid-cell]:max-w-[calc(100%-3rem)]"
              : "group-focus-within/contact-value:max-w-[calc(100%-1.5rem)] group-hover/contact-value:not-in-data-[slot=data-grid-cell]:max-w-[calc(100%-1.5rem)]"),
        )}
      >
        {href ? (
          <a
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            tabIndex={tabIndex}
            data-slot="contact-value-link"
            className={cn(
              "min-h-6 min-w-0 truncate leading-6 text-ink tabular-nums underline-offset-2 hover:underline",
              props.kind !== "phone" && WRAP_IN_PROPERTY,
            )}
          >
            {text}
          </a>
        ) : (
          <span
            className={cn(
              "min-w-0 truncate",
              flag && "leading-6",
              props.kind !== "phone" && WRAP_IN_PROPERTY,
            )}
          >
            {text}
          </span>
        )}
        {meta ? (
          <span className="truncate text-xs text-muted-foreground">{meta}</span>
        ) : null}
      </span>
      {/* The actions float over the value's end on a raised chip, so a value in a narrow column
          (a side panel's 176px) reads whole at rest; they keep their box (opacity, not display),
          and take no pointer until shown, so a press on the value's end never hits one unseen. */}
      <span
        data-slot="contact-value-actions"
        className={cn(
          "pointer-events-none absolute end-0 flex items-center gap-0.5 opacity-0 transition-opacity duration-state ease-standard group-focus-within/contact-value:pointer-events-auto group-focus-within/contact-value:opacity-100",
          // A cell cuts what is taller than its text's line: Copy is 20px there, like the ×.
          cell
            ? "inset-y-0 my-auto h-5 in-data-copy:pointer-events-auto in-data-copy:opacity-100 group-hover/contact-value:not-in-data-[slot=data-grid-cell]:pointer-events-auto group-hover/contact-value:not-in-data-[slot=data-grid-cell]:opacity-100"
            : "top-0 h-6 rounded-item bg-raised px-0.5 shadow-sm group-hover/contact-value:pointer-events-auto group-hover/contact-value:opacity-100",
        )}
      >
        {(cell ? [] : list).map((action) =>
          action.handler ? (
            <Button
              key={action.key}
              variant="ghost"
              size="icon-xs"
              aria-label={action.label}
              title={action.label}
              tabIndex={tabIndex}
              onClick={action.handler}
            >
              {action.icon}
            </Button>
          ) : (
            <a
              key={action.key}
              href={action.href}
              target={action.external ? "_blank" : undefined}
              rel={action.external ? "noopener noreferrer" : undefined}
              aria-label={action.label}
              title={action.label}
              tabIndex={tabIndex}
              data-slot="contact-value-action"
              className={buttonVariants({ variant: "ghost", size: "icon-xs" })}
            >
              {action.icon}
            </a>
          ),
        )}
        <CopyButton
          value={copy}
          size="icon-xs"
          tabIndex={tabIndex}
          onCopied={handlers?.copy}
          className={
            cell
              ? "size-5 rounded-segment bg-state-hover text-muted-foreground hover:text-foreground dark:bg-state-selected [&_svg]:size-3.25"
              : undefined
          }
        />
      </span>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          nativeButton={false}
          tabIndex={-1}
          aria-hidden
          render={<span className="pointer-events-none absolute inset-0" />}
        />
        <DropdownMenuContent align="start">
          {list.map((action) => (
            <DropdownMenuItem
              key={action.key}
              onClick={() => {
                if (action.handler) action.handler();
                else if (action.external)
                  window.open(action.href, "_blank", "noopener,noreferrer");
                else window.location.assign(action.href);
              }}
            >
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem
            onClick={() => {
              void navigator.clipboard?.writeText(copy);
              handlers?.copy?.();
            }}
          >
            <Copy aria-hidden />
            Copy
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  );
}
