"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ScanReview,
  type ScanReviewField,
  type ScanReviewProps,
} from "@/components/ui/scan-review";

const IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300"><rect width="520" height="300" rx="16" fill="rgb(251 250 247)"/><text x="36" y="58" font-family="sans-serif" font-size="20" font-weight="700" fill="rgb(107 33 168)">ORCHID RESORTS</text><text x="36" y="200" font-family="serif" font-size="30" fill="rgb(31 41 55)">Sara D'Souza</text><text x="36" y="226" font-family="sans-serif" font-size="16" fill="rgb(107 114 128)">Procurement · Goa</text><text x="36" y="262" font-family="monospace" font-size="15" fill="rgb(55 65 81)">sara.dsouza@orchidresorts.com · +91 98220 41617</text></svg>`,
  );

const FIELDS: ScanReviewField[] = [
  { key: "name", label: "Name", value: "Sara D'Souza" },
  { key: "title", label: "Title", value: "Procurement" },
  { key: "company", label: "Company", value: "Orchid Resorts" },
  { key: "email", label: "Email", value: "sara.dsouza@orchidresorts.com" },
  { key: "phone", label: "Phone", value: "+91 98220 41617", uncertain: true },
];

function Review(
  props: Partial<ScanReviewProps> & { initial?: ScanReviewField[] },
): ReactNode {
  const [fields, setFields] = useState(props.initial ?? FIELDS);
  const [resolution, setResolution] = useState<"update" | "new">("update");
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="w-full max-w-180">
        <ScanReview
          image={IMAGE}
          fields={fields}
          onFieldChange={(key, value) =>
            setFields((all) =>
              all.map((f) => (f.key === key ? { ...f, value } : f)),
            )
          }
          resolution={resolution}
          onResolutionChange={setResolution}
          onSave={(_values, r, as) => setSaved(`${r} as ${as}`)}
          onDiscard={() => setSaved("discarded")}
          onRetry={() => {}}
          onEnterDetails={() => {}}
          {...props}
        />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {saved ? `Saved: ${saved}` : "Not saved."}
      </p>
    </Wrapper>
  );
}

/** Looks like someone already in Sales: Update Sara (with what changes) or Add as new. */
export function scanReview(): ReactNode {
  return (
    <Review
      duplicate={{
        name: "Sara D'Souza",
        company: "Orchid Resorts",
        changes: [{ label: "Phone", after: "+91 98220 41617" }],
      }}
      progress="Next: Vikram Desai, Coral Bay"
    />
  );
}

/** A new person: Save contact, with Check this on the field that was hard to read. */
export function scanReviewNew(): ReactNode {
  return (
    <Review
      initial={[
        { key: "name", label: "Name", value: "Vikram Desai" },
        {
          key: "title",
          label: "Title",
          value: "Facilities Manager",
          uncertain: true,
        },
        { key: "company", label: "Company", value: "Coral Bay" },
        { key: "email", label: "Email", value: "vikram.d@coralbay.in" },
        { key: "phone", label: "Phone", value: "+91 98470 22310" },
      ]}
      note="New contact at Coral Bay. Check the title first."
      progress="Last card. Saving it clears this item."
    />
  );
}

/** Reading: the photo shimmers and the fields wait as skeletons. */
export function scanReviewReading(): ReactNode {
  return <Review state="reading" />;
}

/** Nothing could be read: Try again, or Enter details. */
export function scanReviewUnreadable(): ReactNode {
  return <Review state="unreadable" />;
}

/** The save failed: why, under the fields, and the field the server refused. */
export function scanReviewError(): ReactNode {
  return (
    <Review
      state="error"
      error="Couldn’t save this card. Check its fields and try again."
      initial={FIELDS.map((f) =>
        f.key === "email" ? { ...f, error: "Enter a valid email." } : f,
      )}
    />
  );
}
