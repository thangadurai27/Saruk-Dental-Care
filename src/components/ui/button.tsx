import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[14px] sm:text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008F8F] disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#008F8F] text-white hover:bg-[#07566A]",
        secondary: "bg-[#07566A] text-white hover:bg-[#054454]",
        outline:
          "border border-[#008F8F] bg-white text-[#07566A] hover:bg-[#F3FAF9]",
        ghost: "text-[#123247] hover:bg-[#F3FAF9] hover:text-[#008F8F]",
        mint: "border border-[#DCEAE8] bg-[#F3FAF9] text-[#07566A] hover:bg-[#E7F4F2]",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        default: "min-h-11 px-5 py-2.5",
        sm: "min-h-9 px-3.5 py-1.5 text-[13px]",
        lg: "min-h-12 px-6 py-3",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
