"use client";

import { useState, type ReactNode } from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/alert` (dogfoods the registry) → auto-scanned.
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertDismiss,
  AlertTitle,
} from "@/components/ui/alert";
import { AgentFace } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import {
  Toast,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
} from "@/components/ui/toast";

export function alert(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-md items-start gap-3">
        <Alert variant="success">
          <CircleCheckIcon />
          <AlertTitle>Import finished</AlertTitle>
          <AlertDescription>
            1,284 contacts were added to Sales.
          </AlertDescription>
        </Alert>
        <Alert>
          <InfoIcon />
          <AlertTitle>Sales is shared with 4 people</AlertTitle>
          <AlertDescription>
            Everyone in the space can see its deals and contacts.
          </AlertDescription>
        </Alert>
      </div>
    </Wrapper>
  );
}

/** Every part at once — the tree the Anatomy section lists, rendered. */
export function alertComposition(): ReactNode {
  return (
    <Wrapper>
      <Alert variant="info" className="max-w-lg">
        <InfoIcon />
        <AlertTitle>Maintenance on Sunday</AlertTitle>
        <AlertDescription>
          Sync pauses between 02:00 and 04:00 UTC.
        </AlertDescription>
        <AlertAction>
          <Button variant="ghost">View details</Button>
        </AlertAction>
        <AlertDismiss />
      </Alert>
    </Wrapper>
  );
}

export function alertBasic(): ReactNode {
  return (
    <Wrapper>
      <Alert className="max-w-md">
        <InfoIcon />
        <AlertTitle>Your profile was updated</AlertTitle>
        <AlertDescription>
          The new name shows everywhere you appear in the app.
        </AlertDescription>
      </Alert>
    </Wrapper>
  );
}

export function alertDestructive(): ReactNode {
  return (
    <Wrapper>
      <Alert variant="destructive" className="max-w-md">
        <OctagonXIcon />
        <AlertTitle>The payment didn&apos;t go through</AlertTitle>
        <AlertDescription>
          The card was declined. Check its details or use another card.
        </AlertDescription>
      </Alert>
    </Wrapper>
  );
}

/** Ours: the other three chromatic families (COL-12), each with its own icon (A11Y-8). */
export function alertStatus(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-md items-start gap-3">
        <Alert variant="success">
          <CircleCheckIcon />
          <AlertTitle>Deployment finished</AlertTitle>
          <AlertDescription>Build 4127 is live.</AlertDescription>
        </Alert>
        <Alert variant="warning">
          <TriangleAlertIcon />
          <AlertTitle>Your plan renews in 3 days</AlertTitle>
          <AlertDescription>
            Update the card on file to avoid a pause.
          </AlertDescription>
        </Alert>
        <Alert variant="info">
          <InfoIcon />
          <AlertTitle>Maintenance on Sunday</AlertTitle>
          <AlertDescription>
            The API is read-only between 02:00 and 04:00 UTC.
          </AlertDescription>
        </Alert>
      </div>
    </Wrapper>
  );
}

/** Ours (COL-32): an agent speaking — the neutral ground, its face in the icon column. */
export function alertAgent(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-lg items-start gap-3">
        <Alert variant="agent">
          <AgentFace name="Scout" size={16} aria-hidden="true" />
          <AlertTitle>Scout drafted 3 follow-ups</AlertTitle>
          <AlertDescription>
            From this morning&apos;s call with Acme. Review them before they go.
          </AlertDescription>
          <AlertAction>
            <Button variant="ghost">Review drafts</Button>
          </AlertAction>
          <AlertDismiss />
        </Alert>
        <Alert variant="agent">
          <AgentFace name="Atlas" size={16} aria-hidden="true" />
          <AlertDescription>
            Atlas is waiting for your approval.
          </AlertDescription>
          <AlertAction>
            <Button variant="ghost">Review</Button>
          </AlertAction>
        </Alert>
      </div>
    </Wrapper>
  );
}

export function alertAction(): ReactNode {
  return (
    <Wrapper>
      <Alert className="max-w-lg">
        <InfoIcon />
        <AlertTitle>Dark appearance is available</AlertTitle>
        <AlertDescription>
          Turn it on in your profile settings.
        </AlertDescription>
        <AlertAction>
          <Button variant="ghost">Turn on</Button>
        </AlertAction>
      </Alert>
    </Wrapper>
  );
}

/**
 * Ours: upstream customises with the raw Tailwind palette, which COL-20 forbids anywhere in this
 * repository. The same override written on the variant's own custom property retints per theme.
 */
export function alertCustomColors(): ReactNode {
  return (
    <Wrapper>
      <Alert
        variant="warning"
        className="max-w-md [--alert-tint:color-mix(in_oklab,var(--warning)_14%,transparent)]"
      >
        <TriangleAlertIcon />
        <AlertTitle>Your plan renews in 3 days</AlertTitle>
        <AlertDescription>
          Update the card on file to avoid a pause in service.
        </AlertDescription>
      </Alert>
    </Wrapper>
  );
}

export function alertRtl(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <div className="grid w-full max-w-md items-start gap-4" dir="ltr">
        <Alert variant="success">
          <CircleCheckIcon />
          <AlertTitle>Payment received</AlertTitle>
          <AlertDescription>$29.99 was charged to your card.</AlertDescription>
          <AlertAction>
            <Button variant="ghost">View</Button>
          </AlertAction>
          <AlertDismiss />
        </Alert>
      </div>
      <div className="grid w-full max-w-md items-start gap-4" dir="rtl">
        <Alert variant="success">
          <CircleCheckIcon />
          <AlertTitle>تم استلام الدفعة</AlertTitle>
          <AlertDescription>تم خصم 29.99 دولارًا من بطاقتك.</AlertDescription>
          <AlertAction>
            <Button variant="ghost">عرض</Button>
          </AlertAction>
          <AlertDismiss aria-label="إغلاق" />
        </Alert>
      </div>
    </Wrapper>
  );
}

export function alertLive(): ReactNode {
  return <AlertLiveExample />;
}

function AlertLiveExample(): ReactNode {
  const [failed, setFailed] = useState(false);
  return (
    <Wrapper>
      <div className="grid w-full max-w-xl gap-3">
        <Button variant="outline" onClick={() => setFailed(true)}>
          Save changes
        </Button>
        {failed ? (
          <Alert variant="destructive" live>
            <OctagonXIcon />
            <AlertTitle>Your changes weren&apos;t saved</AlertTitle>
            <AlertDescription>
              The server didn&apos;t respond. Check your connection and try
              again.
            </AlertDescription>
          </Alert>
        ) : null}
        <Alert variant="info">
          <InfoIcon />
          <AlertTitle>Maintenance on Sunday</AlertTitle>
          <AlertDescription>
            Present at load, so it is a polite status and is read in page order.
          </AlertDescription>
        </Alert>
      </div>
    </Wrapper>
  );
}

export function alertActionWidth(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-lg gap-3">
        <Alert variant="warning">
          <TriangleAlertIcon />
          <AlertTitle>Your trial ends in 3 days</AlertTitle>
          <AlertDescription>
            Pick a plan to keep your workspace and its history.
          </AlertDescription>
          <AlertAction>
            <Button variant="ghost">Choose a plan</Button>
          </AlertAction>
          <AlertDismiss />
        </Alert>
        <Alert variant="warning" className="max-w-xs">
          <TriangleAlertIcon />
          <AlertTitle>Your trial ends in 3 days</AlertTitle>
          <AlertDescription>
            In a narrow alert the action drops below.
          </AlertDescription>
          <AlertAction>
            <Button variant="ghost">Choose a plan</Button>
          </AlertAction>
          <AlertDismiss />
        </Alert>
        <Alert variant="agent">
          <InfoIcon />
          <AlertTitle>Three buttons need more room than one</AlertTitle>
          <AlertAction>
            <Button variant="ghost">View changes</Button>
            <Button variant="ghost">Approve</Button>
            <Button variant="ghost">Undo this agent&apos;s changes</Button>
          </AlertAction>
          <AlertDismiss />
        </Alert>
      </div>
    </Wrapper>
  );
}

export function alertActions(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-lg gap-3">
        <Alert variant="info">
          <InfoIcon />
          <AlertTitle>Invitation pending</AlertTitle>
          <AlertDescription>
            Sent to ada@example.com. The link expires in 7 days.
          </AlertDescription>
          <AlertAction>
            <Button variant="ghost">Resend</Button>
            <Button variant="ghost">Revoke</Button>
          </AlertAction>
        </Alert>
        <Alert variant="info" className="max-w-xs">
          <InfoIcon />
          <AlertTitle>Invitation pending</AlertTitle>
          <AlertDescription>The link expires in 7 days.</AlertDescription>
          <AlertAction>
            <Button variant="ghost">Resend</Button>
            <Button variant="ghost">Revoke</Button>
          </AlertAction>
        </Alert>
      </div>
    </Wrapper>
  );
}

/** The six variants, each with the copy it would carry in the product. */
const ALERT_MATRIX = [
  {
    variant: "default",
    toastType: undefined,
    icon: InfoIcon,
    title: "Sales is shared with 4 people",
    description: "They can see its deals and contacts.",
    action: "Manage access",
  },
  {
    variant: "info",
    toastType: "info",
    icon: InfoIcon,
    title: "Maintenance on Sunday",
    description: "Sync pauses from 02:00 to 04:00 UTC.",
    action: "View details",
  },
  {
    variant: "success",
    toastType: "success",
    icon: CircleCheckIcon,
    title: "Import finished",
    description: "1,284 contacts were added.",
    action: "Open Sales",
  },
  {
    variant: "warning",
    toastType: "warning",
    icon: TriangleAlertIcon,
    title: "Your trial ends in 3 days",
    description: "Pick a plan to keep your history.",
    action: "Choose a plan",
  },
  {
    variant: "destructive",
    toastType: "error",
    icon: OctagonXIcon,
    title: "Your changes weren't saved",
    description: "Check your connection.",
    action: "Try again",
  },
  {
    variant: "agent",
    toastType: "agent",
    icon: InfoIcon,
    title: "Scout drafted 3 follow-ups",
    description: "Review them before they go.",
    action: "Review drafts",
  },
] as const;

type MatrixRow = (typeof ALERT_MATRIX)[number];

function MatrixAlert({
  row,
  layout,
}: {
  row: MatrixRow;
  layout: "inline" | "banner";
}): ReactNode {
  const Icon = row.icon;
  return (
    <Alert variant={row.variant} layout={layout}>
      {row.variant === "agent" ? (
        <AgentFace name="Scout" size={16} aria-hidden="true" />
      ) : (
        <Icon />
      )}
      <AlertTitle>{row.title}</AlertTitle>
      <AlertDescription>{row.description}</AlertDescription>
      <AlertAction>
        <Button variant="ghost">{row.action}</Button>
      </AlertAction>
      <AlertDismiss />
    </Alert>
  );
}

/** The glyph `Toaster` draws for each type; an agent toast passes its face as `data.icon`. */
function ToastGlyph({ type }: { type: MatrixRow["toastType"] }): ReactNode {
  const icon =
    type === "success" ? (
      <CircleCheckIcon className="text-check" aria-hidden="true" />
    ) : type === "info" ? (
      <InfoIcon className="text-info-text" aria-hidden="true" />
    ) : type === "warning" ? (
      <TriangleAlertIcon className="text-warning-text" aria-hidden="true" />
    ) : type === "error" ? (
      <OctagonXIcon className="text-destructive-text" aria-hidden="true" />
    ) : type === "agent" ? (
      <span className="size-2 rounded-full bg-presence" aria-hidden="true" />
    ) : (
      <InfoIcon className="text-muted-foreground" aria-hidden="true" />
    );
  return (
    <span
      data-slot="toast-icon"
      className="flex h-5 shrink-0 items-center [&_svg]:size-4"
    >
      {icon}
    </span>
  );
}

const matrixToasts = createToastManager();

/**
 * A toast held still for the matrix: the parts in the order `Toaster` composes them, outside the
 * corner stack (`anchor="none"` in an in-flow viewport), so every type shows at once.
 */
function MatrixToast({ row }: { row: MatrixRow }): ReactNode {
  return (
    <Toast
      anchor="none"
      toast={{
        id: `matrix-${row.variant}`,
        type: row.toastType,
        title: row.title,
        description: row.description,
      }}
    >
      <ToastContent>
        <ToastGlyph type={row.toastType} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastTitle />
          <ToastDescription />
        </div>
        <div
          data-slot="toast-actions"
          className="order-last -mt-1 -mb-1.5 flex basis-full items-center gap-1 -ms-2.5 empty:hidden [[data-slot=toast-icon]~&]:ms-4"
        >
          <Button variant="ghost" className="shrink-0">
            {row.action}
          </Button>
        </div>
        <ToastClose />
      </ToastContent>
    </Toast>
  );
}

function MatrixSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): ReactNode {
  return (
    <section className="grid gap-3">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

/**
 * Ours (L28): every variant in every form — inline, banner and toast — in one anatomy: the icon on
 * the first line, a title and one line, ghost actions in the variant's tone, dismiss on the first
 * line.
 */
export function alertMatrix(): ReactNode {
  return (
    <Wrapper className="items-stretch p-0">
      <div
        data-testid="alert-matrix"
        className="grid w-full gap-8 p-6 max-sm:p-4"
      >
        <MatrixSection title="Inline">
          <div className="grid gap-3">
            {ALERT_MATRIX.map((row) => (
              <MatrixAlert key={row.variant} row={row} layout="inline" />
            ))}
          </div>
        </MatrixSection>
        <MatrixSection title="Banner">
          <div className="grid overflow-hidden rounded-block bg-background">
            {ALERT_MATRIX.map((row) => (
              <MatrixAlert key={row.variant} row={row} layout="banner" />
            ))}
          </div>
        </MatrixSection>
        <MatrixSection title="Toast">
          <ToastProvider toastManager={matrixToasts}>
            <ToastViewport className="pointer-events-auto static inset-auto z-auto mx-0 flex w-full max-w-sm flex-col gap-3">
              {ALERT_MATRIX.map((row) => (
                <MatrixToast key={row.variant} row={row} />
              ))}
            </ToastViewport>
          </ToastProvider>
        </MatrixSection>
      </div>
    </Wrapper>
  );
}

/** `placement="end"`: a short action stays beside the text at every width. */
export function alertActionEnd(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-xs items-start gap-3">
        <Alert variant="warning">
          <TriangleAlertIcon />
          <AlertTitle>No sound yet</AlertTitle>
          <AlertDescription>Your microphone may be muted.</AlertDescription>
          <AlertAction placement="end">
            <Button size="xs" variant="outline">
              Check
            </Button>
          </AlertAction>
        </Alert>
        <Alert variant="destructive">
          <OctagonXIcon />
          <AlertTitle>The recording stopped</AlertTitle>
          <AlertDescription>
            The disk is full. What you recorded is saved.
          </AlertDescription>
          <AlertAction>
            <Button size="xs" variant="outline">
              Free up space
            </Button>
          </AlertAction>
        </Alert>
      </div>
    </Wrapper>
  );
}
