"use client";

import * as React from "react";
import { AlertTriangle, Loader2, Search, X } from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const CLIENT_INPUT_CLASS =
  "flex h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[14px] text-[#193442] placeholder:text-[#94A3B8] transition-colors focus:border-[#0D9488] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F7F9FA] disabled:text-[#94A3B8] aria-[invalid=true]:border-[#DC2626]";

const CLIENT_SELECT_CLASS =
  "flex h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[14px] text-[#193442] transition-colors focus:border-[#0D9488] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F7F9FA] disabled:text-[#94A3B8] aria-[invalid=true]:border-[#DC2626]";

export function SearchInput({
  id,
  value,
  onChange,
  placeholder = "Search…",
  ariaLabel,
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      {ariaLabel && id && (
        <label htmlFor={id} className="sr-only">
          {ariaLabel}
        </label>
      )}
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
        aria-hidden="true"
      />
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={!id ? ariaLabel : undefined}
        className={cn(CLIENT_INPUT_CLASS, "pl-9", value && "pr-8")}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function FilterDropdown({
  id,
  value,
  onChange,
  ariaLabel,
  children,
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(CLIENT_SELECT_CLASS, "sm:w-44", className)}
    >
      {children}
    </select>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <ModalDialog
      open={open}
      onClose={busy ? () => {} : onCancel}
      title={title}
      className="w-[min(92vw,28rem)]"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              variant === "danger"
                ? "bg-[#DC2626]/10 text-[#DC2626]"
                : "bg-[#E8F7F5] text-[#075B6B]"
            )}
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="text-[14px] leading-relaxed text-[#64748B]">
            {description}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white px-4 text-[14px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:pointer-events-none disabled:opacity-55 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={cn(
              "inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-[14px] font-medium text-white transition-colors disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
              variant === "danger"
                ? "bg-[#DC2626] hover:bg-red-700"
                : "bg-[#075B6B] hover:bg-[#0D9488]"
            )}
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Working…</span>
              </>
            ) : (
              <span>{confirmLabel}</span>
            )}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
