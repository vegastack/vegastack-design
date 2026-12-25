// @vegastack feature-intro-01@0.205.10 sha256-qcv6bS4WR0kL+NWY0JFNa/6AKB9beZu5zHEIRPTwIR8=

import { Library, Quote, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureIntro } from "@/components/ui/feature-intro";
import { LibraryPreview } from "./components/library-preview";

/**
 * `feature-intro-01` — the first visit to a newly shipped module (here, Library): one centred block
 * with the title, a real Library page on a toned stage, a band of three features with identity
 * marks, one primary pill and a quiet privacy line. Shown once, then the module itself.
 *
 * Presentation only: the page always shows the intro. In the app, pass `FeatureIntro` a `once`
 * with the person's store and the module itself as its children, so it shows once and then the
 * module. The page is a server component; `FeatureIntro` is its one client part.
 *
 * @example
 * // app/feature-intro-01/page.tsx, straight after `shadcn add @vegastack/feature-intro-01`
 * export { default } from "./page";
 */
export default function Page() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <FeatureIntro
        title="Introducing Library"
        subtitle="Everything your company knows, in one place your agents can read."
        stage={<LibraryPreview />}
        points={[
          {
            icon: <Library />,
            hue: "blue",
            title: "One home for what you know",
            description: "Docs, sheets and files, filed by space.",
          },
          {
            icon: <Quote />,
            hue: "green",
            title: "Answers with sources",
            description:
              "Agents read your Library and cite the page they used.",
          },
          {
            icon: <Users />,
            hue: "orange",
            title: "Shared when you're ready",
            description:
              "Keep a page private, or share it with people and groups.",
          },
        ]}
        action={
          <Button
            size="lg"
            shape="pill"
            className="px-6"
            nativeButton={false}
            render={<a href="/library" />}
          >
            Open Library
          </Button>
        }
        note="Pages stay private until you share them."
      />
    </main>
  );
}
