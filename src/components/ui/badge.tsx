import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-none",
  {
    variants: {
      variant: {
        default: "border border-[#DCEAE8] bg-[#F3FAF9] text-[#07566A]",
        secondary: "bg-[#07566A] text-white",
        outline: "border border-[#DCEAE8] bg-white text-[#123247]",
        warning: "border border-amber-200 bg-amber-50 text-amber-800",
        success: "border border-emerald-200 bg-emerald-50 text-emerald-800",
        danger: "border border-red-200 bg-red-50 text-red-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
