// @vegastack email-kit@0.205.10 sha256-6gIW93h+7BcD4IytlBY2TcJEWkqu2jCQAGrGu+KO7Yk=

import { Section } from "react-email";

import type { EmailBrand, EmailFooter } from "./email-layout";
import { EmailLayout } from "./email-layout";
import type { EmailItemGroup } from "./email-parts";
import {
  EmailArt,
  EmailButton,
  EmailHeading,
  EmailItems,
  EmailText,
} from "./email-parts";
import type { EmailAction } from "./notification-email";

/** Props for `DigestEmail`. */
export interface DigestEmailProps {
  /** The wordmark at the top — the workspace or product name. */
  brand: EmailBrand;
  /** The inbox preview line: what is in the digest ("3 comments and 2 tasks due today"). */
  preview: string;
  /**
   * The document `<title>`.
   * @default heading
   */
  title?: string;
  /**
   * Language of the email.
   * @default "en"
   */
  lang?: string;
  /**
   * Text direction.
   * @default "ltr"
   */
  dir?: "ltr" | "rtl";
  /** The digest's heading: "Your day in Acme". */
  heading: string;
  /**
   * A small still drawing above the heading (`EmailArt`), for an arrival: an invite, the morning
   * email. An absolute PNG URL.
   * @default undefined
   */
  art?: string;
  /**
   * An optional line under the heading: "5 updates since yesterday".
   * @default undefined
   */
  body?: string;
  /** The grouped rows — by record or by section ("Due today"). */
  groups: EmailItemGroup[];
  /**
   * A line under the list when it was cut short: "And 4 more in your inbox."
   * @default undefined
   */
  more?: string;
  /** The one call to action, usually "Open inbox". */
  action: EmailAction;
  /**
   * Why they got it, the preference links, and the closing note.
   * @default undefined
   */
  footer?: EmailFooter;
  /**
   * The workspace's accent theme (COL-27), on the button. An unknown id is `black`.
   * @default "black"
   */
  accent?: string | null;
}

/**
 * Many events in one email — the daily digest, or due-date reminders. Groups of linked rows, an
 * optional "more" line, and one button.
 *
 * @example
 * <DigestEmail
 *   brand={{ name: "Acme" }}
 *   preview="2 comments and 1 task due today"
 *   heading="Your day in Acme"
 *   groups={[{ title: "Fix login", items: [{ actor: "Priya", text: "commented", time: "10:00 IST" }] }]}
 *   action={{ label: "Open inbox", href: "https://acme.example/inbox" }}
 * />
 */
export function DigestEmail({
  brand,
  preview,
  title,
  lang,
  dir,
  heading,
  art,
  body,
  groups,
  more,
  action,
  footer,
  accent,
}: DigestEmailProps) {
  return (
    <EmailLayout
      accent={accent}
      brand={brand}
      preview={preview}
      title={title ?? heading}
      lang={lang}
      dir={dir}
      footer={footer}
    >
      {art ? <EmailArt src={art} /> : null}
      <EmailHeading>{heading}</EmailHeading>
      {body ? <EmailText>{body}</EmailText> : null}
      <EmailItems groups={groups} />
      {more ? (
        <Section style={{ paddingTop: "8px" }}>
          <EmailText tone="muted">{more}</EmailText>
        </Section>
      ) : null}
      <EmailButton href={action.href} accent={accent}>
        {action.label}
      </EmailButton>
    </EmailLayout>
  );
}
