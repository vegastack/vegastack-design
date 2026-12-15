// @vegastack badge@0.166.1 sha256-a6W2ftNY6B1BeHFZvWq2MnqrYhVLJxwdKHaY5sZ/OWQ=

"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-chip border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors duration-instant ease-standard has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3! [a,button]:relative [a,button]:cursor-pointer [a,button]:overflow-visible [a,button]:after:absolute [a,button]:after:-inset-y-1 [a,button]:after:inset-x-0 [a,button]:after:content-['']",
  {
    variants: {
      variant: {
        default:
          "rounded-capsule bg-primary text-primary-foreground [a]:hover:bg-primary-hover [a,button]:focus-visible:bg-primary-focus [a,button]:focus-visible:bg-none",
        secondary: "bg-secondary text-secondary-foreground [a]:state-layer",
        destructive:
          "bg-destructive/10 text-destructive-text dark:bg-destructive/20 [a]:hover:bg-destructive/20",
        success:
          "bg-success/10 text-success-text dark:bg-success/20 [a]:hover:bg-success/20",
        warning:
          "bg-warning/10 text-warning-text dark:bg-warning/20 [a]:hover:bg-warning/20",
        info: "bg-info/10 text-info-text dark:bg-info/20 [a]:hover:bg-info/20",
        outline:
          "border-border text-foreground [a]:state-layer [a]:hover:text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants, type BadgeVariant };
