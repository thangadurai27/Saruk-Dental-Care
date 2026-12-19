"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Crop,
  PauseCircle,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  deleteDoctorAction,
  reorderDoctorsAction,
  saveDoctorAction,
} from "@/app/admin/actions";
import type { CropSaveResult } from "@/components/admin/ImageCropEditorModal";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

const ImageCropEditorModal = dynamic(
  () =>
    import("@/components/admin/ImageCropEditorModal").then(
      (mod) => mod.ImageCropEditorModal
    ),
  { ssr: false }
);
import {
  ADMIN_INPUT_CLASS,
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
import { ModalDialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Doctor, ImageCropMetadata } from "@/types/database";

type SortMode = "order" | "newest" | "oldest" | "name";

export function DoctorsManager({ initialDoctors }: { initialDoctors: Doctor[] }) {
  const router = useRouter();

  // Filters & sorting
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">("all");
  const [sortBy, setSortBy] = React.useState<SortMode>("order");

  // UI feedback & dialogs
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Doctor | null>(null);
  const [quickCropDoctor, setQuickCropDoctor] = React.useState<Doctor | null>(null);

  // Add/Edit form modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Doctor | null>(null);
  const [name, setName] = React.useState("");
  const [qualification, setQualification] = React.useState("");
  const [specialization, setSpecialization] = React.useState("");
  const [experience, setExperience] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [originalImageUrl, setOriginalImageUrl] = React.useState("");
  const [imageCrop, setImageCrop] = React.useState<ImageCropMetadata | null>(null);
  const [isActive, setIsActive] = React.useState(true);
  const [displayOrder, setDisplayOrder] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Real summary counts from Supabase
  const totalCount = initialDoctors.length;
  const activeCount = initialDoctors.filter((d) => d.is_active).length;
  const inactiveCount = totalCount - activeCount;

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== "all";

  const filteredDoctors = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialDoctors.filter((doc) => {
      if (q && !doc.name.toLowerCase().includes(q)) return false;
      if (statusFilter === "active" && !doc.is_active) return false;
      if (statusFilter === "inactive" && doc.is_active) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return (a.display_order || 0) - (b.display_order || 0);
    });
  }, [initialDoctors, search, statusFilter, sortBy]);

  function openNew() {
    setEditing(null);
    setName("");
    setQualification("");
    setSpecialization("");
    setExperience("");
    setDescription("");
    setImageUrl("");
    setOriginalImageUrl("");
    setImageCrop(null);
    setIsActive(true);
    setDisplayOrder(initialDoctors.length + 1);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(doc: Doctor) {
    setEditing(doc);
    setName(doc.name);
    setQualification(doc.qualification || "");
    setSpecialization(doc.specialization || "");
    setExperience(doc.experience || "");
    setDescription(doc.description || "");
    setImageUrl(doc.image_url || "");
    setOriginalImageUrl(doc.original_image_url || "");
    setImageCrop(doc.image_crop || null);
    setIsActive(doc.is_active);
    setDisplayOrder(doc.display_order || 0);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError("Please enter the doctor's full name (at least 2 characters).");
      return;
    }

    setBusy(true);
    setFormError(null);
    setFeedback(null);

    const res = await saveDoctorAction(editing?.id || null, {
      name,
      qualification,
      specialization,
      experience,
      description,
      image_url: imageUrl,
      original_image_url: originalImageUrl,
      image_crop: imageCrop,
      is_active: isActive,
      display_order: displayOrder,
    });
    setBusy(false);

    if (!res.success) {
      setFormError(res.error || "Failed to save doctor profile.");
      return;
    }

    setModalOpen(false);
    setFeedback({
      type: "success",
      message: editing
        ? `Updated profile for ${name}.`
        : `Added ${name} to clinic doctors.`,
    });
    router.refresh();
  }

  async function toggleActive(doc: Doctor) {
    setBusy(true);
    setFeedback(null);
    const res = await saveDoctorAction(doc.id, {
      name: doc.name,
      qualification: doc.qualification || "",
      specialization: doc.specialization || "",
      experience: doc.experience || "",
      description: doc.description || "",
      image_url: doc.image_url || "",
      original_image_url: doc.original_image_url || "",
      image_crop: doc.image_crop ?? null,
      is_active: !doc.is_active,
      display_order: doc.display_order || 0,
    });
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not update status." });
      return;
    }
    setFeedback({
      type: "success",
      message: `${doc.name} is now ${!doc.is_active ? "Active" : "Inactive"}.`,
    });
    router.refresh();
  }

  async function handleQuickCropSave(result: CropSaveResult) {
    if (!quickCropDoctor) return;
    setBusy(true);
    setFeedback(null);
    try {
      const ext = result.mimeType === "image/webp" ? "webp" : "jpg";
      const file = new File([result.blob], `doctor-crop-${Date.now()}.${ext}`, {
        type: result.mimeType,
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "doctors");
      if (quickCropDoctor.image_url) {
        formData.append("replaceUrls", JSON.stringify([quickCropDoctor.image_url]));
      }

      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) {
        setFeedback({
          type: "error",
          message: uploadJson?.error || "Failed to upload cropped doctor photo.",
        });
        return;
      }

      const saveRes = await saveDoctorAction(quickCropDoctor.id, {
        name: quickCropDoctor.name,
        qualification: quickCropDoctor.qualification || "",
        specialization: quickCropDoctor.specialization || "",
        experience: quickCropDoctor.experience || "",
        description: quickCropDoctor.description || "",
        image_url: uploadJson.url,
        original_image_url:
          quickCropDoctor.original_image_url || quickCropDoctor.image_url || uploadJson.url,
        image_crop: result.metadata,
        is_active: quickCropDoctor.is_active,
        display_order: quickCropDoctor.display_order || 0,
      });

      if (!saveRes.success) {
        setFeedback({
          type: "error",
          message: saveRes.error || "Failed to save updated doctor crop.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: `Updated cropped portrait for ${quickCropDoctor.name}.`,
      });
      setQuickCropDoctor(null);
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while saving cropped portrait.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setFeedback(null);
    const res = await deleteDoctorAction(deleteTarget.id);
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Delete failed." });
      return;
    }
    setFeedback({ type: "success", message: `Deleted ${deleteTarget.name}.` });
    setDeleteTarget(null);
    router.refresh();
  }

  async function handleMove(doctorId: string, direction: -1 | 1) {
    const index = initialDoctors.findIndex((d) => d.id === doctorId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= initialDoctors.length) return;
    const next = [...initialDoctors];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBusy(true);
    setFeedback(null);
    const res = await reorderDoctorsAction(next.map((d) => d.id));
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not reorder doctors." });
      return;
    }
    router.refresh();
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
  }

  return (
    <div className="space-y-5">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#64748B]">
          Showing <strong className="font-semibold text-[#193442]">{filteredDoctors.length}</strong>{" "}
          of <strong className="font-semibold text-[#193442]">{totalCount}</strong> doctors
        </p>
        <PrimaryButton onClick={openNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Doctor</span>
        </PrimaryButton>
      </div>

      {/* 3 Unified Summary Cards */}
      <section aria-label="Doctor Summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Doctors" value={totalCount} icon={Users} tone="primary" />
          <StatCard label="Active Doctors" value={activeCount} icon={CheckCircle2} tone="success" />
          <StatCard label="Inactive Doctors" value={inactiveCount} icon={PauseCircle} tone="neutral" />
        </div>
      </section>

      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Search & Filter Bar */}
      <search className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            id="doc-search"
            value={search}
            onChange={setSearch}
            placeholder="Search doctor by name…"
            ariaLabel="Search doctor by name"
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:flex md:shrink-0 md:items-center">
            <FilterDropdown
              ariaLabel="Filter doctors by status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as "all" | "active" | "inactive")}
              className="md:w-40"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </FilterDropdown>

            <FilterDropdown
              ariaLabel="Sort doctors"
              value={sortBy}
              onChange={(v) => setSortBy(v as SortMode)}
              className="md:w-44"
            >
              <option value="order">Sort: Display Order</option>
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="name">Sort: Name A–Z</option>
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

      {/* Doctor Profile Cards (Responsive 2-Column Grid) */}
      {filteredDoctors.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <EmptyState
            icon={UserRound}
            title={
              hasActiveFilters
                ? "No doctors match your search or filter"
                : "No doctors added yet"
            }
            description={
              hasActiveFilters
                ? "Try clearing your filters to view all doctor profiles."
                : "Click Add Doctor to publish verified doctor details."
            }
            action={
              hasActiveFilters ? (
                <SecondaryButton size="sm" onClick={clearFilters}>
                  Clear Filters
                </SecondaryButton>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredDoctors.map((doc) => {
            const globalIdx = initialDoctors.findIndex((d) => d.id === doc.id);
            const experienceDisplay = doc.experience
              ? doc.experience.toLowerCase().includes("year")
                ? doc.experience
                : `${doc.experience} Years`
              : "Not specified";

            return (
              <article
                key={doc.id}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#0D9488]/50 sm:flex-row sm:items-stretch sm:gap-5"
              >
                {/* Left: Exact 4:5 Portrait */}
                <div className="w-full shrink-0 sm:w-[148px]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#E8F7F5]">
                    {doc.image_url ? (
                      <Image
                        src={doc.image_url}
                        alt={doc.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 148px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#0D9488]">
                        <UserRound className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Profile Details + Compact Aligned Actions */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1.5">
                        <h2 className="truncate text-[16px] font-semibold leading-tight text-[#193442]">
                          {doc.name}
                        </h2>
                        {doc.qualification && (
                          <span className="inline-flex items-center rounded-md border border-[#0D9488]/25 bg-[#E8F7F5] px-2 py-0.5 text-[11px] font-medium text-[#075B6B]">
                            {doc.qualification}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void toggleActive(doc)}
                        title={
                          doc.is_active
                            ? "Click to deactivate doctor"
                            : "Click to activate doctor"
                        }
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors disabled:opacity-50 cursor-pointer",
                          doc.is_active
                            ? "border border-[#16A34A]/25 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : "border border-[#E2E8F0] bg-slate-100 text-[#64748B] hover:bg-slate-200"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            doc.is_active ? "bg-[#16A34A]" : "bg-slate-400"
                          )}
                          aria-hidden="true"
                        />
                        <span>{doc.is_active ? "Active" : "Inactive"}</span>
                      </button>
                    </div>

                    <div className="space-y-1 text-[13px] text-[#64748B]">
                      <p>
                        <span>Specialization:</span>{" "}
                        <span className="font-medium text-[#193442]">
                          {doc.specialization || "Not specified"}
                        </span>
                      </p>
                      <p>
                        <span>Experience:</span>{" "}
                        <span className="font-medium text-[#193442]">
                          {experienceDisplay}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Aligned Action Bar */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openEdit(doc)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:opacity-50 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy || (!doc.original_image_url && !doc.image_url)}
                      onClick={() => setQuickCropDoctor(doc)}
                      title={
                        doc.original_image_url || doc.image_url
                          ? "Crop doctor portrait (4:5)"
                          : "Upload an image first via Edit"
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:opacity-40 cursor-pointer"
                    >
                      <Crop className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                      <span>Crop</span>
                    </button>

                    <div className="inline-flex h-8 items-center overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
                      <button
                        type="button"
                        disabled={busy || globalIdx <= 0}
                        onClick={() => void handleMove(doc.id, -1)}
                        aria-label={`Move ${doc.name} up`}
                        title="Move up"
                        className="inline-flex h-full w-7 items-center justify-center text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="h-4 w-px bg-[#E2E8F0]" aria-hidden="true" />
                      <button
                        type="button"
                        disabled={busy || globalIdx >= initialDoctors.length - 1}
                        onClick={() => void handleMove(doc.id, 1)}
                        aria-label={`Move ${doc.name} down`}
                        title="Move down"
                        className="inline-flex h-full w-7 items-center justify-center text-[#64748B] hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteTarget(doc)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DC2626]/25 bg-white px-2.5 text-[12px] font-medium text-[#DC2626] transition-colors hover:bg-red-50 disabled:opacity-50 sm:ml-auto cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Doctor Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => (busy ? undefined : setModalOpen(false))}
        title={editing ? `Edit Doctor: ${editing.name}` : "Add Doctor Profile"}
        className="w-[min(95vw,46rem)]"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <AdminBanner type="error" message={formError} />}

          <FormField htmlFor="doc-name" label="Doctor Name" required>
            <input
              id="doc-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. ..."
              className={ADMIN_INPUT_CLASS}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="doc-qual" label="Qualification">
              <input
                id="doc-qual"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g., BDS, MDS"
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
            <FormField htmlFor="doc-spec" label="Specialization">
              <input
                id="doc-spec"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g., General Dentistry"
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="doc-exp" label="Experience">
              <input
                id="doc-exp"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="e.g., 5+ years"
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
            <FormField htmlFor="doc-order" label="Display Order">
              <input
                id="doc-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              />
            </FormField>
          </div>

          <FormField htmlFor="doc-desc" label="Profile Description">
            <textarea
              id="doc-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief professional bio shown on the public Doctors page…"
              className={ADMIN_TEXTAREA_CLASS}
            />
          </FormField>

          <ImageUploadField
            label="Doctor Image"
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
            folder="doctors"
            defaultPreset="doctor"
            allowPresetSwitch={false}
          />

          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#193442]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#0D9488]"
            />
            <span>Active — Show on public Doctors page</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <SecondaryButton disabled={busy} onClick={() => setModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save Doctor"}
            </PrimaryButton>
          </div>
        </form>
      </ModalDialog>

      {/* Quick 4:5 Crop Editor Modal */}
      {quickCropDoctor && (
        <ImageCropEditorModal
          open={true}
          imageSrc={
            quickCropDoctor.original_image_url || quickCropDoctor.image_url || ""
          }
          initialPreset="doctor"
          initialMetadata={quickCropDoctor.image_crop || null}
          allowPresetSwitch={false}
          busy={busy}
          onCancel={() => setQuickCropDoctor(null)}
          onSaveCrop={handleQuickCropSave}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Doctor Profile?"
        description={
          deleteTarget ? (
            <>
              Are you sure you want to permanently delete{" "}
              <strong className="font-semibold text-[#193442]">{deleteTarget.name}</strong> and
              remove their uploaded photo? This removes them from the public Doctors page.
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
