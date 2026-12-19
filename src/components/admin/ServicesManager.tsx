"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  EyeOff,
  Hourglass,
  MoreVertical,
  Pencil,
  Plus,
  Star,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteServiceAction,
  reorderServicesAction,
  saveServiceAction,
  toggleServicePublishAction,
  updateServiceStatusAction,
} from "@/app/admin/actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TABLE_HEAD_ROW_CLASS,
  ADMIN_TABLE_TD_CLASS,
  ADMIN_TABLE_TH_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminBanner,
  ConfirmDialog,
  EmptyState,
  FilterDropdown,
  FormField,
  PrimaryButton,
  SearchInput,
  SecondaryButton,
  StatCard,
} from "@/components/admin/ui";
import { ServiceImage } from "@/components/services/ServiceImage";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/dialog";
import {
  SERVICE_CATEGORY_OPTIONS,
  SERVICE_STATUS_OPTIONS,
} from "@/config/clinic";
import { cn, slugify } from "@/lib/utils";
import type { ImageCropMetadata, Service, ServiceStatus } from "@/types/database";

const MIGRATION_004_SQL = `-- Saruk Dental Care — Corrected, Idempotent, Non-Destructive Schema Migration
-- Safe to run multiple times. Preserves all existing rows, images, ordering,
-- appointments, clinic settings, and RLS policies.
-- Does NOT mark any service as 'available' or 'is_featured' automatically.

BEGIN;

-- ============================================================================
-- 1. EXTEND public.services
-- ============================================================================
ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'General Dentistry',
  ADD COLUMN IF NOT EXISTS image_alt TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;

-- Safely normalize any unexpected status values BEFORE adding CHECK constraint
-- (no-op on newly created column where all rows default to 'pending')
UPDATE public.services
SET status = CASE
  WHEN lower(trim(COALESCE(status, ''))) IN ('pending', 'available', 'unavailable')
    THEN lower(trim(status))
  ELSE 'pending'
END
WHERE status IS NULL
   OR status NOT IN ('pending', 'available', 'unavailable');

-- Add CHECK constraint only if not already present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'services_status_check'
      AND conrelid = 'public.services'::regclass
  ) THEN
    ALTER TABLE public.services
      ADD CONSTRAINT services_status_check
      CHECK (status IN ('pending', 'available', 'unavailable'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_services_status_featured
  ON public.services (status, is_featured, is_published, display_order);

-- Backfill image_alt only where empty; preserves existing images, titles,
-- descriptions, is_published, status ('pending'), is_featured (false), and display_order
UPDATE public.services
SET image_alt = title || ' dental care illustration'
WHERE COALESCE(trim(image_alt), '') = '';

-- ============================================================================
-- 2. EXTEND public.gallery
-- ============================================================================
ALTER TABLE public.gallery
  ADD COLUMN IF NOT EXISTS alt_text TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Attach updated_at trigger only if prerequisite public.set_updated_at() exists
-- and the trigger is not already attached
DO $$
BEGIN
  IF to_regprocedure('public.set_updated_at()') IS NULL THEN
    RAISE NOTICE 'Prerequisite missing: public.set_updated_at() was not found. Skipping set_gallery_updated_at trigger creation.';
  ELSIF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = 'set_gallery_updated_at'
      AND tgrelid = 'public.gallery'::regclass
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER set_gallery_updated_at
      BEFORE UPDATE ON public.gallery
      FOR EACH ROW
      EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- Backfill alt_text only where empty (handles row with empty caption safely)
UPDATE public.gallery
SET alt_text = COALESCE(
  NULLIF(trim(caption), ''),
  'Saruk Dental Care ' || lower(category) || ' photograph'
)
WHERE COALESCE(trim(alt_text), '') = '';

-- ============================================================================
-- 3. EXTEND public.clinic_settings (preserves all existing values)
-- ============================================================================
ALTER TABLE public.clinic_settings
  ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS logo_original_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS logo_crop JSONB,
  ADD COLUMN IF NOT EXISTS google_review_url TEXT DEFAULT '';

COMMIT;

-- Reload PostgREST schema cache so new columns are visible immediately
NOTIFY pgrst, 'reload schema';`;

function PublishToggle({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      title={checked ? "Published — click to unpublish" : "Draft — click to publish"}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 cursor-pointer",
        checked ? "bg-[#0D9488]" : "bg-slate-300"
      )}
    >
      <span
        className={cn(
          "inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform",
          checked ? "translate-x-[22px]" : "translate-x-[3px]"
        )}
      />
    </button>
  );
}

function ServiceRowActionsMenu({
  service,
  busy,
  schemaReady,
  canMoveUp,
  canMoveDown,
  onEdit,
  onStatusChange,
  onMove,
  onRequestDelete,
}: {
  service: Service;
  busy: boolean;
  schemaReady: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onEdit: () => void;
  onStatusChange: (status: ServiceStatus) => void;
  onMove: (direction: -1 | 1) => void;
  onRequestDelete: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div className="relative inline-flex items-center justify-end gap-1.5" ref={menuRef}>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] cursor-pointer"
      >
        <Pencil className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
        <span>Edit</span>
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
        aria-label={`More actions for ${service.title}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-50 cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-20 w-52 rounded-xl border border-[#E2E8F0] bg-white p-1 text-left shadow-lg"
        >
          <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Availability Status
          </p>
          {SERVICE_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              role="menuitem"
              type="button"
              disabled={busy || !schemaReady || service.status === opt.value}
              onClick={() => {
                setOpen(false);
                onStatusChange(opt.value);
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#193442] hover:bg-[#F7F9FA] disabled:opacity-50 cursor-pointer"
            >
              <span>Set {opt.label}</span>
              {service.status === opt.value && (
                <Check className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              )}
            </button>
          ))}

          <div className="my-1 border-t border-[#E2E8F0]" />

          <button
            role="menuitem"
            type="button"
            disabled={busy || !canMoveUp}
            onClick={() => {
              setOpen(false);
              onMove(-1);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#193442] hover:bg-[#F7F9FA] disabled:opacity-40 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            <span>Move Up</span>
          </button>
          <button
            role="menuitem"
            type="button"
            disabled={busy || !canMoveDown}
            onClick={() => {
              setOpen(false);
              onMove(1);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#193442] hover:bg-[#F7F9FA] disabled:opacity-40 cursor-pointer"
          >
            <ArrowDown className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            <span>Move Down</span>
          </button>

          <div className="my-1 border-t border-[#E2E8F0]" />

          <button
            role="menuitem"
            type="button"
            disabled={busy}
            onClick={() => {
              setOpen(false);
              onRequestDelete();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete Service</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function ServicesManager({
  initialServices,
  schemaReady = true,
  sqlEditorUrl,
}: {
  initialServices: Service[];
  schemaReady?: boolean;
  sqlEditorUrl?: string;
}) {
  const router = useRouter();
  const [copiedSql, setCopiedSql] = React.useState(false);

  // Filters & sorting
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | ServiceStatus | "draft">("all");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<"order" | "title" | "updated">("order");

  // Feedback & delete dialog
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "warning" | "error";
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Service | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Service | null>(null);
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [shortDesc, setShortDesc] = React.useState("");
  const [overview, setOverview] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState<string>(SERVICE_CATEGORY_OPTIONS[0]);
  const [benefitsText, setBenefitsText] = React.useState("");
  const [faqQ, setFaqQ] = React.useState("");
  const [faqA, setFaqA] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [imageAlt, setImageAlt] = React.useState("");
  const [originalImageUrl, setOriginalImageUrl] = React.useState("");
  const [imageCrop, setImageCrop] = React.useState<ImageCropMetadata | null>(null);
  const [status, setStatus] = React.useState<ServiceStatus>("pending");
  const [isPublished, setIsPublished] = React.useState(false);
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [displayOrder, setDisplayOrder] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Real counts from Supabase
  const totalCount = initialServices.length;
  const publishedCount = initialServices.filter((s) => s.is_published).length;
  const availableCount = initialServices.filter((s) => s.status === "available").length;
  const pendingCount = initialServices.filter((s) => s.status === "pending").length;
  const unavailableCount = initialServices.filter((s) => s.status === "unavailable").length;

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== "all" || categoryFilter !== "all";

  const availableCategories = React.useMemo(() => {
    const set = new Set<string>(SERVICE_CATEGORY_OPTIONS);
    initialServices.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [initialServices]);

  const filteredServices = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialServices.filter((s) => {
      if (q) {
        const hay = `${s.title} ${s.slug} ${s.category} ${s.short_description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter === "draft" && s.is_published) return false;
      if (statusFilter !== "all" && statusFilter !== "draft" && s.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && s.category !== categoryFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "updated") {
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
      return (a.display_order || 0) - (b.display_order || 0);
    });
  }, [initialServices, searchQuery, statusFilter, categoryFilter, sortBy]);

  function openNew() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setShortDesc("");
    setOverview("");
    setDescription("");
    setCategory(SERVICE_CATEGORY_OPTIONS[0]);
    setBenefitsText("");
    setFaqQ("");
    setFaqA("");
    setImageUrl("");
    setImageAlt("");
    setOriginalImageUrl("");
    setImageCrop(null);
    setStatus("pending");
    setIsPublished(false);
    setIsFeatured(false);
    setDisplayOrder(initialServices.length + 1);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(service: Service) {
    setEditing(service);
    setTitle(service.title);
    setSlug(service.slug);
    setShortDesc(service.short_description || "");
    setOverview(service.overview || "");
    setDescription(service.description || "");
    setCategory(service.category || SERVICE_CATEGORY_OPTIONS[0]);
    setBenefitsText(Array.isArray(service.benefits) ? service.benefits.join("\n") : "");
    setFaqQ(service.faqs?.[0]?.question || "");
    setFaqA(service.faqs?.[0]?.answer || "");
    setImageUrl(service.image_url || "");
    setImageAlt(service.image_alt || "");
    setOriginalImageUrl(service.original_image_url || "");
    setImageCrop(service.image_crop || null);
    setStatus(service.status || "pending");
    setIsPublished(service.is_published);
    setIsFeatured(Boolean(service.is_featured));
    setDisplayOrder(service.display_order || 0);
    setFormError(null);
    setModalOpen(true);
  }

  async function saveService(publishOverride?: boolean) {
    const normalizedSlug = slugify(slug || title);
    if (!title.trim() || title.trim().length < 2) {
      setFormError("Please enter a service name (at least 2 characters).");
      return;
    }
    if (!normalizedSlug || normalizedSlug.length < 2) {
      setFormError("Please enter a valid URL slug.");
      return;
    }
    const duplicate = initialServices.find(
      (s) => s.slug.toLowerCase() === normalizedSlug && s.id !== editing?.id
    );
    if (duplicate) {
      setFormError(`A service with slug "/${normalizedSlug}" already exists.`);
      return;
    }

    setBusy(true);
    setFormError(null);
    setFeedback(null);

    const benefits = benefitsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const faqs =
      faqQ.trim() && faqA.trim() ? [{ question: faqQ.trim(), answer: faqA.trim() }] : [];

    const nextPublished =
      typeof publishOverride === "boolean" ? publishOverride : isPublished;

    const res = await saveServiceAction(editing?.id || null, {
      title,
      slug: normalizedSlug,
      short_description: shortDesc,
      overview: overview || shortDesc,
      description,
      category,
      benefits,
      faqs,
      image_url: imageUrl,
      image_alt: imageAlt || `${title} dental care illustration`,
      original_image_url: originalImageUrl,
      image_crop: imageCrop,
      status,
      is_published: nextPublished,
      is_featured: isFeatured,
      display_order: displayOrder,
    });

    setBusy(false);
    if (!res.success) {
      setFormError(res.error || "Could not save service.");
      return;
    }

    setModalOpen(false);
    if (res.warning) {
      setFeedback({ type: "warning", message: res.warning });
    } else {
      setFeedback({
        type: "success",
        message: editing
          ? `Updated "${title}" — changes are live across the website.`
          : `Created "${title}"${nextPublished ? " and published it." : " as a draft."}`,
      });
    }
    router.refresh();
  }

  async function handleQuickStatus(service: Service, nextStatus: ServiceStatus) {
    if (service.status === nextStatus) return;
    setBusy(true);
    setFeedback(null);
    const res = await updateServiceStatusAction(service.id, nextStatus);
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not update status." });
      return;
    }
    const statusLabel =
      SERVICE_STATUS_OPTIONS.find((o) => o.value === nextStatus)?.label || nextStatus;
    setFeedback({
      type: "success",
      message: `"${service.title}" status updated to ${statusLabel}.`,
    });
    router.refresh();
  }

  async function handleTogglePublish(service: Service) {
    setBusy(true);
    setFeedback(null);
    const res = await toggleServicePublishAction(service.id, !service.is_published);
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not update visibility." });
      return;
    }
    setFeedback({
      type: "success",
      message: `"${service.title}" is now ${!service.is_published ? "Published" : "Unpublished (Draft)"}.`,
    });
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setFeedback(null);
    const res = await deleteServiceAction(deleteTarget.id);
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not delete service." });
      return;
    }
    setFeedback({ type: "success", message: `Deleted "${deleteTarget.title}".` });
    setDeleteTarget(null);
    router.refresh();
  }

  async function handleMove(serviceId: string, direction: -1 | 1) {
    const index = initialServices.findIndex((s) => s.id === serviceId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= initialServices.length) return;
    const next = [...initialServices];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBusy(true);
    setFeedback(null);
    const res = await reorderServicesAction(next.map((item) => item.id));
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not reorder services." });
      return;
    }
    router.refresh();
  }

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
  }

  return (
    <div className="space-y-5">
      {/* Compact Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64748B]">
          Showing <strong className="font-semibold text-[#193442]">{filteredServices.length}</strong>{" "}
          of <strong className="font-semibold text-[#193442]">{totalCount}</strong> dental services
        </p>
        <PrimaryButton onClick={openNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add New Service</span>
        </PrimaryButton>
      </div>

      {/* Schema migration notice (only shown if columns missing) */}
      {!schemaReady && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-900 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Database Migration Pending</p>
              <p>
                Core edits still save normally. Run{" "}
                <code>supabase/migrations/004_centralized_services.sql</code> in Supabase SQL Editor
                to unlock persistent <code>status</code>, <code>category</code>,{" "}
                <code>image_alt</code>, and <code>is_featured</code> fields.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 sm:pl-4">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(MIGRATION_004_SQL);
                  setCopiedSql(true);
                  window.setTimeout(() => setCopiedSql(false), 2500);
                } catch {
                  setFeedback({
                    type: "error",
                    message:
                      "Could not copy automatically. Please copy supabase/migrations/004_centralized_services.sql manually.",
                  });
                }
              }}
              className="border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
            >
              {copiedSql ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied SQL!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy SQL</span>
                </>
              )}
            </Button>

            {sqlEditorUrl && (
              <a
                href={sqlEditorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#D97706] px-3 text-[12px] font-medium text-white transition-colors hover:bg-amber-700"
              >
                <span>Open SQL Editor</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* 5 Unified Compact Summary Cards */}
      <section aria-label="Service Statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard label="Total Services" value={totalCount} icon={Stethoscope} tone="primary" />
          <StatCard label="Published" value={publishedCount} icon={CheckCircle2} tone="success" />
          <StatCard label="Available" value={availableCount} icon={Clock} tone="teal" />
          <StatCard label="Pending Confirmation" value={pendingCount} icon={Hourglass} tone="warning" />
          <StatCard label="Unavailable" value={unavailableCount} icon={EyeOff} tone="neutral" />
        </div>
      </section>

      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Clean Horizontal Search & Filter Bar */}
      <search className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            id="svc-search"
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search services by name or slug…"
            ariaLabel="Search services by name or slug"
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:shrink-0 lg:items-center">
            <FilterDropdown
              ariaLabel="Filter by status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as "all" | ServiceStatus | "draft")}
              className="lg:w-44"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="pending">Pending Confirmation</option>
              <option value="unavailable">Unavailable</option>
              <option value="draft">Draft / Hidden</option>
            </FilterDropdown>

            <FilterDropdown
              ariaLabel="Filter by category"
              value={categoryFilter}
              onChange={setCategoryFilter}
              className="lg:w-44"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </FilterDropdown>

            <FilterDropdown
              ariaLabel="Sort services"
              value={sortBy}
              onChange={(v) => setSortBy(v as "order" | "title" | "updated")}
              className="lg:w-44"
            >
              <option value="order">Sort: Display Order</option>
              <option value="title">Sort: Name (A–Z)</option>
              <option value="updated">Sort: Recently Updated</option>
            </FilterDropdown>
          </div>

          {hasActiveFilters && (
            <SecondaryButton onClick={clearFilters}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </SecondaryButton>
          )}
        </div>
      </search>

      {/* Unified Services Table */}
      <section
        aria-label="Dental Services Table"
        className="min-w-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
      >
        {filteredServices.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title={
              hasActiveFilters
                ? "No services match your search or filter"
                : "No dental services added yet"
            }
            description={
              hasActiveFilters
                ? "Try clearing your filters to view all services."
                : "Click Add New Service to create your first service record."
            }
            action={
              hasActiveFilters ? (
                <SecondaryButton size="sm" onClick={clearFilters}>
                  Clear Filters
                </SecondaryButton>
              ) : undefined
            }
          />
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className={ADMIN_TABLE_HEAD_ROW_CLASS}>
                  <th className={`${ADMIN_TABLE_TH_CLASS} w-[92px]`}>Image</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Service Name</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Category</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Status</th>
                  <th className={`${ADMIN_TABLE_TH_CLASS} text-center`}>Published</th>
                  <th className={`${ADMIN_TABLE_TH_CLASS} text-center`}>Order</th>
                  <th className={`${ADMIN_TABLE_TH_CLASS} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredServices.map((service) => {
                  const globalIdx = initialServices.findIndex((s) => s.id === service.id);
                  return (
                    <tr key={service.id} className="transition-colors hover:bg-[#F7F9FA]">
                      <td className="px-4 py-2.5">
                        <div className="w-[64px] overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#E8F7F5]">
                          <ServiceImage
                            src={service.image_url}
                            alt={service.image_alt || service.title}
                            sizes="64px"
                          />
                        </div>
                      </td>

                      <td className={`${ADMIN_TABLE_TD_CLASS} max-w-[260px]`}>
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-medium text-[#193442]">
                            {service.title}
                          </span>
                          {service.is_featured && (
                            <Star
                              className="h-3.5 w-3.5 shrink-0 fill-[#D97706] text-[#D97706]"
                              aria-label="Featured service"
                            />
                          )}
                        </div>
                        <p className="truncate text-[12px] text-[#64748B]">/{service.slug}</p>
                      </td>

                      <td className={`${ADMIN_TABLE_TD_CLASS} text-[#64748B] whitespace-nowrap`}>
                        {service.category}
                      </td>

                      <td className={`${ADMIN_TABLE_TD_CLASS} whitespace-nowrap`}>
                        <StatusBadge
                          status={service.status}
                          labelOverride={
                            service.status === "pending"
                              ? "Pending Confirmation"
                              : undefined
                          }
                        />
                      </td>

                      <td className={`${ADMIN_TABLE_TD_CLASS} text-center whitespace-nowrap`}>
                        <div className="inline-flex justify-center">
                          <PublishToggle
                            checked={service.is_published}
                            disabled={busy}
                            label={`Toggle publish status for ${service.title}`}
                            onToggle={() => void handleTogglePublish(service)}
                          />
                        </div>
                      </td>

                      <td className={`${ADMIN_TABLE_TD_CLASS} text-center font-medium tabular-nums text-[#64748B] whitespace-nowrap`}>
                        {service.display_order}
                      </td>

                      <td className={`${ADMIN_TABLE_TD_CLASS} text-right whitespace-nowrap`}>
                        <ServiceRowActionsMenu
                          service={service}
                          busy={busy}
                          schemaReady={schemaReady}
                          canMoveUp={globalIdx > 0}
                          canMoveDown={globalIdx < initialServices.length - 1}
                          onEdit={() => openEdit(service)}
                          onStatusChange={(next) => void handleQuickStatus(service, next)}
                          onMove={(dir) => void handleMove(service.id, dir)}
                          onRequestDelete={() => setDeleteTarget(service)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Service Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => (busy ? undefined : setModalOpen(false))}
        title={editing ? `Edit Service: ${editing.title}` : "Add New Service"}
        className="w-[min(96vw,50rem)]"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveService();
          }}
          className="space-y-5"
        >
          {formError && <AdminBanner type="error" message={formError} />}

          {/* Name & Slug */}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="svc-title" label="Service Name" required>
              <input
                id="svc-title"
                required
                value={title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setTitle(nextTitle);
                  if (!editing) {
                    setSlug(slugify(nextTitle));
                    setImageAlt(`${nextTitle} dental care illustration`);
                  }
                }}
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
            <FormField htmlFor="svc-slug" label="URL Slug" required>
              <input
                id="svc-slug"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
          </div>

          {/* Category & Status */}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="svc-category" label="Category">
              <select
                id="svc-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={ADMIN_SELECT_CLASS}
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField htmlFor="svc-status" label="Availability Status">
              <select
                id="svc-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceStatus)}
                className={ADMIN_SELECT_CLASS}
              >
                {SERVICE_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {/* Descriptions */}
          <FormField htmlFor="svc-short" label="Short Description">
            <textarea
              id="svc-short"
              rows={2}
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="Brief summary displayed on Home and Services cards…"
              className={ADMIN_TEXTAREA_CLASS}
            />
          </FormField>

          <FormField htmlFor="svc-desc" label="Full Description">
            <textarea
              id="svc-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed explanation displayed on the service detail page…"
              className={ADMIN_TEXTAREA_CLASS}
            />
          </FormField>

          {/* Image Upload, Crop & Alt Text */}
          <div className="space-y-3">
            <ImageUploadField
              label="Service Image"
              value={imageUrl}
              originalValue={originalImageUrl}
              cropMetadata={imageCrop}
              onImageChange={({
                imageUrl: nextUrl,
                originalImageUrl: nextOrig,
                cropMetadata: nextCrop,
              }) => {
                setImageUrl(nextUrl);
                setOriginalImageUrl(nextOrig);
                setImageCrop(nextCrop);
              }}
              folder="services"
              defaultPreset="service"
              allowPresetSwitch={false}
            />

            <FormField htmlFor="svc-alt" label="Image Alt Text">
              <input
                id="svc-alt"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Accessible description of the image…"
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
          </div>

          {/* Extra Optional Details */}
          <details className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4">
            <summary className="cursor-pointer text-[13px] font-medium text-[#075B6B]">
              Additional Detail Page Fields (Overview, Benefits &amp; FAQ)
            </summary>
            <div className="mt-4 space-y-4">
              <FormField htmlFor="svc-overview" label="Overview Note">
                <textarea
                  id="svc-overview"
                  rows={2}
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </FormField>

              <FormField htmlFor="svc-benefits" label="Benefits (one per line)">
                <textarea
                  id="svc-benefits"
                  rows={3}
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </FormField>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField htmlFor="svc-faq-q" label="Common Question">
                  <input
                    id="svc-faq-q"
                    value={faqQ}
                    onChange={(e) => setFaqQ(e.target.value)}
                    placeholder="e.g., Is a consultation required?"
                    className={ADMIN_INPUT_CLASS}
                  />
                </FormField>
                <FormField htmlFor="svc-faq-a" label="Answer">
                  <input
                    id="svc-faq-a"
                    value={faqA}
                    onChange={(e) => setFaqA(e.target.value)}
                    placeholder="Answer..."
                    className={ADMIN_INPUT_CLASS}
                  />
                </FormField>
              </div>
            </div>
          </details>

          {/* Visibility & Display Order */}
          <div className="grid gap-4 rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4 sm:grid-cols-3 sm:items-center">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#193442]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#0D9488]"
              />
              <span>Published</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#193442]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#0D9488]"
              />
              <span>Featured Service</span>
            </label>

            <div className="flex items-center gap-2 sm:justify-end">
              <label htmlFor="svc-order" className="text-[12px] font-medium text-[#64748B]">
                Order:
              </label>
              <input
                id="svc-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={`${ADMIN_INPUT_CLASS} h-9 w-20`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={busy}>
              Cancel
            </SecondaryButton>
            <SecondaryButton disabled={busy} onClick={() => void saveService(false)}>
              {busy ? "Saving…" : "Save as Draft"}
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save Service"}
            </PrimaryButton>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        description={
          deleteTarget ? (
            <>
              Are you sure you want to permanently delete{" "}
              <strong className="font-semibold text-[#193442]">{deleteTarget.title}</strong>{" "}
              (<span className="text-[#64748B]">/{deleteTarget.slug}</span>)? This removes it from
              the Home page, Services page, and Appointment form.
            </>
          ) : null
        }
        confirmLabel="Delete Permanently"
        variant="danger"
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
