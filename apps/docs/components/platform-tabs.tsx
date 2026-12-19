import type { ReactNode } from "react";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";

export interface PhoneTwin {
  widget: string;
  capture?: string;
}

/**
 * Web · Phone tabs on a component page whose frontmatter names its phone twin (`phone:`). Web holds
 * the page's hero; Phone shows the twin's headless capture, light and dark. Without `phone`, the
 * hero renders alone and no tabs appear.
 */
export function PlatformTabs({
  phone,
  children,
}: {
  phone?: PhoneTwin;
  children?: ReactNode;
}) {
  if (!phone) return children ?? null;
  return (
    <Tabs items={["Web", "Phone"]} label="Platform">
      <Tab value="Web">
        {children ?? <p>The examples below are the web part.</p>}
      </Tab>
      <Tab value="Phone">
        {phone.capture ? (
          <picture>
            <source
              srcSet={`/phone/${phone.capture}-dark.png`}
              media="(prefers-color-scheme: dark)"
            />
            <img
              src={`/phone/${phone.capture}-light.png`}
              alt={`${phone.widget} on the phone`}
              className="mx-auto max-h-[560px] w-auto"
            />
          </picture>
        ) : null}
        <p>
          On the phone this is <code>{phone.widget}</code>, in the phone app&apos;s{" "}
          <code>lib/ds</code>.
        </p>
      </Tab>
    </Tabs>
  );
}
