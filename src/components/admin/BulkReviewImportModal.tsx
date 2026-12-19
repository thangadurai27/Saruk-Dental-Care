"use client";

import * as React from "react";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import { bulkImportPatientReviewsAction } from "@/app/admin/actions";
import { AdminBanner, PrimaryButton, SecondaryButton } from "@/components/admin/ui";
import { ModalDialog } from "@/components/ui/dialog";
import { bulkPatientReviewImportSchema } from "@/lib/validations/schemas";
import type { PatientReview, PatientReviewSource } from "@/types/database";

interface BulkReviewDraft {
  id: string;
  display_name: string;
  rating: number;
  review_text: string;
  review_date: string;
  consent_to_publish: boolean;
  source: PatientReviewSource;
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyDraft(idNum: number): BulkReviewDraft {
  return {
    id: `draft-${idNum}`,
    display_name: "",
    rating: 5,
    review_text: "",
    review_date: getTodayDateString(),
    consent_to_publish: false,
    source: "clinic_provided",
  };
}

export function BulkReviewImportModal({
  open,
  onClose,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  onImported: (inserted: PatientReview[], warning?: string) => void;
}) {
  const nextIdRef = React.useRef(2);
  const [drafts, setDrafts] = React.useState<BulkReviewDraft[]>(() => [
    createEmptyDraft(1),
  ]);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function updateDraft<K extends keyof BulkReviewDraft>(
    id: string,
    field: K,
    value: BulkReviewDraft[K]
  ) {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  }

  function addRow() {
    if (drafts.length >= 50) return;
    const idNum = nextIdRef.current;
    nextIdRef.current += 1;
    setDrafts((prev) => [...prev, createEmptyDraft(idNum)]);
  }

  function removeRow(id: string) {
    if (drafts.length <= 1) return;
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  }

  function handleClose() {
    if (submitting) return;
    setError(null);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const payload = {
      reviews: drafts.map((d) => ({
        display_name: d.display_name,
        rating: d.rating,
        review_text: d.review_text,
        review_date: d.review_date,
        consent_to_publish: d.consent_to_publish,
        source: d.source,
      })),
    };

    const parsed = bulkPatientReviewImportSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const pathIdx =
        typeof first?.path?.[1] === "number" ? first.path[1] + 1 : null;
      setError(
        pathIdx
          ? `Review #${pathIdx}: ${first.message}`
          : first?.message || "Please check all review fields."
      );
      return;
    }

    setSubmitting(true);
    const res = await bulkImportPatientReviewsAction(parsed.data);
    setSubmitting(false);

    if (!res.success || !res.data) {
      setError(res.error || "Unable to import reviews.");
      return;
    }

    setDrafts([createEmptyDraft(1)]);
    onImported(res.data, res.warning);
  }

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      title="Bulk Add Genuine Patient Reviews (Up to 50)"
      className="w-[min(95vw,52rem)] max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-start gap-2.5 rounded-xl border border-[#0D9488]/30 bg-[#E8F7F5] px-4 py-3 text-[12.5px] text-[#075B6B]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            Enter only genuine reviews provided by actual patients with their consent
            to publish. Newly imported reviews are stored as <strong>Pending</strong>{" "}
            until you approve and feature them.
          </p>
        </div>

        {error && (
          <AdminBanner
            type="error"
            message={error}
            onDismiss={() => setError(null)}
          />
        )}

        <div className="space-y-4">
          {drafts.map((draft, idx) => (
            <div
              key={draft.id}
              className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[13px] font-bold uppercase tracking-wider text-[#075B6B]">
                  Review #{idx + 1}
                </h4>
                {drafts.length > 1 && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => removeRow(draft.id)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${draft.id}-name`}
                    className="mb-1 block text-[12px] font-semibold text-[#193442]"
                  >
                    Patient Display Name *
                  </label>
                  <input
                    id={`${draft.id}-name`}
                    type="text"
                    required
                    maxLength={80}
                    disabled={submitting}
                    value={draft.display_name}
                    onChange={(e) =>
                      updateDraft(draft.id, "display_name", e.target.value)
                    }
                    placeholder="e.g., Priya K."
                    className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#193442] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${draft.id}-rating`}
                    className="mb-1 block text-[12px] font-semibold text-[#193442]"
                  >
                    Star Rating *
                  </label>
                  <select
                    id={`${draft.id}-rating`}
                    disabled={submitting}
                    value={draft.rating}
                    onChange={(e) =>
                      updateDraft(draft.id, "rating", Number(e.target.value))
                    }
                    className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[13px] text-[#193442] focus:border-[#0D9488] focus:outline-none"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`${draft.id}-date`}
                    className="mb-1 block text-[12px] font-semibold text-[#193442]"
                  >
                    Review Date *
                  </label>
                  <input
                    id={`${draft.id}-date`}
                    type="date"
                    required
                    max={getTodayDateString()}
                    disabled={submitting}
                    value={draft.review_date}
                    onChange={(e) =>
                      updateDraft(draft.id, "review_date", e.target.value)
                    }
                    className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[13px] text-[#193442] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${draft.id}-text`}
                    className="mb-1 block text-[12px] font-semibold text-[#193442]"
                  >
                    Actual Review Message *
                  </label>
                  <textarea
                    id={`${draft.id}-text`}
                    required
                    rows={2}
                    maxLength={1000}
                    disabled={submitting}
                    value={draft.review_text}
                    onChange={(e) =>
                      updateDraft(draft.id, "review_text", e.target.value)
                    }
                    placeholder="Enter the exact genuine feedback shared by the patient..."
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] text-[#193442] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${draft.id}-source`}
                    className="mb-1 block text-[12px] font-semibold text-[#193442]"
                  >
                    Source *
                  </label>
                  <select
                    id={`${draft.id}-source`}
                    disabled={submitting}
                    value={draft.source}
                    onChange={(e) =>
                      updateDraft(
                        draft.id,
                        "source",
                        e.target.value as PatientReviewSource
                      )
                    }
                    className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[13px] text-[#193442] focus:border-[#0D9488] focus:outline-none"
                  >
                    <option value="clinic_provided">Clinic-Provided</option>
                    <option value="patient_submitted">Patient-Submitted</option>
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-2 text-[12.5px] text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.consent_to_publish}
                  disabled={submitting}
                  onChange={(e) =>
                    updateDraft(
                      draft.id,
                      "consent_to_publish",
                      e.target.checked
                    )
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#075B6B] focus:ring-[#0D9488]"
                />
                <span>
                  I confirm the patient gave explicit consent to publish this
                  review on the clinic website.
                </span>
              </label>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
          <SecondaryButton
            type="button"
            size="sm"
            disabled={submitting || drafts.length >= 50}
            onClick={addRow}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Add Another Review ({drafts.length} / 50)
            </span>
          </SecondaryButton>

          <div className="flex items-center gap-2">
            <SecondaryButton
              type="button"
              size="sm"
              disabled={submitting}
              onClick={handleClose}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" size="sm" disabled={submitting}>
              {submitting
                ? "Importing..."
                : `Import ${drafts.length} ${
                    drafts.length === 1 ? "Review" : "Reviews"
                  } as Pending`}
            </PrimaryButton>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
