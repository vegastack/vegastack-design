"use client";

/** `preview/download-01.tsx` — the docs live preview for the `download-01` block's real source. */

import { useState, type ReactNode } from "react";
import { Globe } from "lucide-react";
import { BrandIcon } from "@vegastack/design/icons";
import apple from "thesvg/apple";
import android from "thesvg/android";
import windows from "thesvg/windows";
import { Button } from "@/components/ui/button";
import { AppPicture } from "../../../../packages/ui/registry/blocks/download-01/components/app-picture";
import {
  DownloadPage,
  type PlatformRowProps,
} from "../../../../packages/ui/registry/blocks/download-01/components/download-page";
import {
  EmailLink,
  type EmailLinkProps,
} from "../../../../packages/ui/registry/blocks/download-01/components/email-link";
import { Wrapper } from "./wrapper";

const pill = (label: ReactNode) => (
  <Button size="sm" shape="pill" variant="outline">
    {label}
  </Button>
);

const PLATFORMS: PlatformRowProps[] = [
  {
    icon: <BrandIcon icon={apple} variant="mono" size="sm" />,
    name: "Mac",
    here: true,
    meta: "macOS 14.2 or later · 148 MB",
    action: pill("Download"),
  },
  {
    icon: <BrandIcon icon={windows} variant="mono" size="sm" />,
    name: "Windows",
    meta: "Windows 10 or later · 156 MB",
    action: pill("Download"),
  },
  {
    icon: <Globe />,
    name: "On the web",
    meta: "Nothing to install · Chrome, Safari, Edge or Firefox",
    action: pill("Continue on the web"),
  },
];

function Demo({ signedIn }: { signedIn: boolean }): ReactNode {
  const [state, setState] = useState<EmailLinkProps["state"]>("idle");
  return (
    <Wrapper className="block bg-background">
      <DownloadPage
        description="VegaStack for Mac puts your Assistant one shortcut away: ask from any app, record calls without a bot joining, and answer what needs you."
        download={
          <Button size="lg" shape="pill">
            Download for Mac
          </Button>
        }
        meta="Version 2.14 · macOS 14.2 or later · Apple silicon and Intel · 148 MB"
        hero={<AppPicture os="mac" />}
        platforms={PLATFORMS}
        qr={{
          url: "https://vegastack.com/download/phone",
          shortLink: "vegastack.com/download/phone",
        }}
        stores={
          <>
            {pill(
              <>
                <BrandIcon icon={apple} variant="mono" size="sm" />
                App Store
              </>,
            )}
            {pill(
              <>
                <BrandIcon icon={android} variant="mono" size="sm" />
                Google Play
              </>,
            )}
          </>
        }
        signedIn={signedIn}
        emailLink={
          <EmailLink
            email="mk@aster.in"
            state={state}
            onSend={() => setState("sent")}
          />
        }
      >
        <a href="#release-notes">Release notes</a> ·{" "}
        <a href="#checksums">Checksums</a>
      </DownloadPage>
    </Wrapper>
  );
}

/** Signed in on a Mac: the link by email shows. */
export function download01Demo(): ReactNode {
  return <Demo signedIn />;
}

/** Signed out: the short link in place of the email. */
export function download01SignedOut(): ReactNode {
  return <Demo signedIn={false} />;
}
