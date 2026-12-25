// @vegastack review-split-01@0.205.10 sha256-Z5AZmh2Isyhg80UH8Le3B9mCIcWWe8PTjPXQeQ1c0Fc=

import { ShellPage } from "@/components/ui/shell";
import { PageHeader } from "@/components/ui/page-header";

import { ReviewSplit } from "./components/review-split";
import {
  ACTION_ITEMS,
  RECORDING_SRC,
  SEGMENTS,
  SPEAKERS,
  SUMMARY,
} from "./components/sample-recording";

/**
 * `review-split-01` — a record's review page: a `PageHeader` h1 over `ReviewSplit`, the two-pane
 * summary + transcript layout that turns into tabs when its own container is narrow. It fills the
 * content region (`ShellPage size="full"`).
 *
 * Replace the sample meeting with your record and `RECORDING_SRC` with its recording.
 *
 * @example
 * // app/meetings/[id]/page.tsx, straight after `shadcn add @vegastack/review-split-01`
 * export { default } from "./page";
 */
export default function Page() {
  return (
    <ShellPage size="full">
      <PageHeader
        title="Weekly sync with Skyline"
        description="Tuesday 3 September · 34 minutes · Ana Ruiz, Raj Patel, Mei Chen"
      />
      <ReviewSplit
        summary={SUMMARY}
        actionItems={ACTION_ITEMS}
        segments={SEGMENTS}
        speakers={SPEAKERS}
        recordingSrc={RECORDING_SRC}
      />
    </ShellPage>
  );
}
