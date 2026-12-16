import type { ReactElement } from "react";
import { expect, test } from "vitest";

import { ActionEmail } from "./action-email";
import { DigestEmail } from "./digest-email";
import { NotificationEmail } from "./notification-email";
import { EmailMarkdown } from "./email-markdown";
import { renderEmail } from "./render";

const brand = { name: "Acme", url: "https://acme.example" };
const footer = {
  reason: "You're getting this because you follow this task.",
  links: [
    {
      label: "Manage notifications",
      href: "https://acme.example/settings/notifications",
    },
    {
      label: "Unsubscribe from comment emails",
      href: "https://acme.example/u/token",
    },
  ],
};

const TEMPLATES: Record<string, { element: ReactElement; href: string }> = {
  notification: {
    href: "https://acme.example/tasks/42#comment-7",
    element: (
      <NotificationEmail
        brand={brand}
        preview="Priya: Can we ship this by Friday?"
        heading="Priya commented on Fix login"
        quotes={[
          {
            author: "Priya",
            time: "Fri 9 Oct, 10:00 IST",
            markdown: "Can we ship this by Friday?",
            appUrl: "https://acme.example",
          },
        ]}
        card={{
          title: "Fix login",
          href: "https://acme.example/tasks/42",
          meta: [{ label: "Due", value: "Fri 9 Oct, 18:00 IST" }],
        }}
        action={{
          label: "View comment",
          href: "https://acme.example/tasks/42#comment-7",
        }}
        footer={footer}
      />
    ),
  },
  digest: {
    href: "https://acme.example/inbox",
    element: (
      <DigestEmail
        brand={brand}
        preview="2 comments and 1 task due today"
        heading="Your day in Acme"
        body="3 updates since yesterday"
        groups={[
          {
            title: "Due today",
            items: [
              {
                text: "Fix login is due at 18:00 IST",
                href: "https://acme.example/tasks/42",
              },
            ],
          },
          {
            title: "Fix login",
            items: [
              {
                actor: "Priya",
                text: "commented: Can we ship this by Friday?",
                href: "https://acme.example/tasks/42#comment-7",
                time: "10:00 IST",
              },
            ],
          },
        ]}
        more="And 4 more in your inbox."
        action={{ label: "Open inbox", href: "https://acme.example/inbox" }}
        footer={footer}
      />
    ),
  },
  action: {
    href: "https://acme.example/invite/3f9c2a",
    element: (
      <ActionEmail
        brand={brand}
        preview="Priya invited you to Acme"
        heading="Priya invited you to Acme"
        body="Join the Design space to see its tasks, pages and meetings."
        action={{
          label: "Accept invite",
          href: "https://acme.example/invite/3f9c2a",
        }}
        linkFallback="Or paste this link into your browser:"
        note="This invite expires in 7 days."
      />
    ),
  },
};

// Gmail clips a message over 102KB; stay well under it.
const GMAIL_CLIP_BYTES = 102_000;
const DARK_MEDIA = "@media (prefers-color-scheme:dark)";

for (const [name, { element, href }] of Object.entries(TEMPLATES)) {
  test(`${name}: a self-contained HTML email under Gmail's clip size, with a plain-text part`, async () => {
    const { html, text } = await renderEmail(element);
    expect(new TextEncoder().encode(html).length).toBeLessThan(
      GMAIL_CLIP_BYTES,
    );
    expect(html).toMatch(/<html[^>]* lang="en"/);
    expect(html).toContain('<meta name="color-scheme" content="light dark"/>');
    expect(html).toContain(
      '<meta name="supported-color-schemes" content="light dark"/>',
    );
    expect(html).toContain(DARK_MEDIA);
    expect(html).toContain("[data-ogsc] .vs-text");
    expect(html).toContain("[data-ogsb] .vs-surface");
    // Nothing external, nothing a client strips or blocks.
    expect(html).not.toMatch(/<link\b|<script\b|@import|@font-face|var\(--/i);
    expect(html).not.toMatch(/<!--\/?\$-->/);
    // No pure white or black for Gmail's inversion to special-case.
    expect(html.toLowerCase()).not.toMatch(/#(?:fff|ffffff|000|000000)\b/);
    expect(text.length).toBeGreaterThan(0);
    expect(text).toContain(href);
    expect(text).not.toContain("PRIYA");
    expect(text).toContain("Sent with VegaStack");
  });
}

test("EmailMarkdown renders notes Markdown as safe email blocks", async () => {
  const { html } = await renderEmail(
    <EmailMarkdown
      appUrl="https://acme.example"
      markdown={[
        "## Decisions",
        "- [x] Ship **v2** & tell [@Priya](mention://user/u1)",
        "- See [the task](/tasks/42) or [bad](javascript:alert(1))",
        "",
        "<script>alert(1)</script>",
        "",
        "> Quoted `code`",
      ].join("\n")}
    />,
  );
  expect(html).toContain("<h3");
  expect(html).toContain("Decisions");
  expect(html).toContain("☑ ");
  expect(html).toContain("&amp; tell");
  expect(html).toContain('href="https://acme.example/tasks/42"');
  expect(html).not.toContain("javascript:");
  expect(html).not.toContain("<script");
  expect(html).not.toContain("mention://");
  expect(html).toContain("vs-quote-bar");
});

test("EmailMarkdown keeps list starts, loose paragraphs, entities and query links", async () => {
  const { html } = await renderEmail(
    <EmailMarkdown
      appUrl="https://acme.example"
      markdown={[
        "3. third",
        "4. fourth",
        "",
        "- first para",
        "",
        "  second para",
        "",
        "&copy; &#65; [q](https://x.example/?a=1&amp;b=2)",
      ].join("\n")}
    />,
  );
  expect(html).toContain('start="3"');
  expect(html).toMatch(/first para<br\/?><br\/?>second para/);
  expect(html).toContain("© A");
  expect(html).toContain('href="https://x.example/?a=1&amp;b=2"');
});
