import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-11 w-full rounded-lg border border-[#DCEAE8] bg-white px-3.5 py-2 text-[15px] text-[#123247] placeholder:text-[#526575]/60 transition-colors focus:border-[#008F8F] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008F8F] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60 aria-[invalid=true]:border-red-500",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-24 w-full rounded-lg border border-[#DCEAE8] bg-white px-3.5 py-2.5 text-[15px] text-[#123247] placeholder:text-[#526575]/60 transition-colors focus:border-[#008F8F] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008F8F] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60 aria-[invalid=true]:border-red-500",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-lg border border-[#DCEAE8] bg-white px-3.5 py-2 text-[15px] text-[#123247] transition-colors focus:border-[#008F8F] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008F8F] disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60 aria-[invalid=true]:border-red-500",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";
