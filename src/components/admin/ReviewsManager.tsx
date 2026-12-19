"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Eye,
  MessageSquareQuote,
  Plus,
  Sparkles,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { BulkReviewImportModal } from "@/components/admin/BulkReviewImportModal";
import {
  moderatePatientReviewAction,
  deletePatientReviewAction,
  toggleFeaturePatientReviewAction,
} from "@/app/admin/actions";
import {
  ADMIN_TABLE_HEAD_ROW_CLASS,
  ADMIN_TABLE_TD_CLASS,
  ADMIN_TABLE_TH_CLASS,
  AdminBanner,
  ConfirmDialog,
  EmptyState,
  PrimaryButton,
  SearchInput,
  SecondaryButton,
  StatCard,
} from "@/components/admin/ui";
import { ModalDialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { PatientReview, PatientReviewStatus } from "@/types/database";

type FilterTab = "all" | PatientReviewStatus;

const STATUS_BADGE: Record<
  PatientReviewStatus,
  { label: string; tone: "warning" | "success" | "danger" }
> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
};

const PILL_TONES: Record<"warning" | "success" | "danger" | "teal", string> = {
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  danger: "border-red-200 bg-red-50 text-red-700",
  teal: "border-[#0D9488]/30 bg-[#E8F7F5] text-[#075B6B]",
};

function StatusBadge({
  tone,
  children,
}: {
  tone: "warning" | "success" | "danger" | "teal";
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        PILL_TONES[tone]
      )}
    >
      {children}
    </span>
  );
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function StarDisplay({ rating }: { rating: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <span
      className="inline-flex items-center gap-0.5 whitespace-nowrap"
      aria-label={`${clamped} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={
            i <= clamped
              ? "h-3.5 w-3.5 fill-amber-400 text-amber-400"
              : "h-3.5 w-3.5 fill-slate-100 text-slate-300"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ReviewsManager({
  initialReviews,
}: {
  initialReviews: PatientReview[];
}) {
  const router = useRouter();
  const [prevInitialReviews, setPrevInitialReviews] = React.useState(initialReviews);
  const [reviews, setReviews] = React.useState<PatientReview[]>(initialReviews);
  if (prevInitialReviews !== initialReviews) {
    setPrevInitialReviews(initialReviews);
    setReviews(initialReviews);
  }
  const [activeTab, setActiveTab] = React.useState<FilterTab>("all");
  const [search, setSearch] = React.useState("");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [viewing, setViewing] = React.useState<PatientReview | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PatientReview | null>(null);
  const [bulkOpen, setBulkOpen] = React.useState(false);

  const demoCount = reviews.filter((r) => r.is_demo).length;
  const genuineReviews = reviews.filter((r) => !r.is_demo);
  const totalCount = genuineReviews.length;
  const pendingCount = genuineReviews.filter((r) => r.status === "pending").length;
  const approvedCount = genuineReviews.filter((r) => r.status === "approved").length;
  const rejectedCount = genuineReviews.filter((r) => r.status === "rejected").length;
  const featuredCount = genuineReviews.filter((r) => r.is_featured).length;
  const avgSubmitted =
    genuineReviews.length > 0
      ? (
          genuineReviews.reduce((sum, r) => sum + Number(r.rating), 0) /
          genuineReviews.length
        ).toFixed(1)
      : "—";

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (activeTab !== "all" && r.status !== activeTab) return false;
      if (!q) return true;
      return (
        r.display_name.toLowerCase().includes(q) ||
        r.review_text.toLowerCase().includes(q)
      );
    });
  }, [reviews, activeTab, search]);

  async function handleModerate(review: PatientReview, status: PatientReviewStatus) {
    setFeedback(null);
    setBusyId(review.id);
    const res = await moderatePatientReviewAction(review.id, { status });
    setBusyId(null);

    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Unable to update review status." });
      return;
    }

    setReviews((prev) =>
      prev.map((r) =>
        r.id === review.id
          ? {
              ...r,
              status,
              is_featured: status === "approved" ? r.is_featured : false,
              updated_at: new Date().toISOString(),
            }
          : r
      )
    );
    if (viewing?.id === review.id) {
      setViewing((v) =>
        v
          ? {
              ...v,
              status,
              is_featured: status === "approved" ? v.is_featured : false,
            }
          : null
      );
    }
    setFeedback({
      type: "success",
      message:
        status === "approved"
          ? `Approved review from ${review.display_name}.`
          : status === "rejected"
          ? `Rejected review from ${review.display_name}. It remains stored privately.`
          : `Moved review from ${review.display_name} back to Pending.`,
    });
    router.refresh();
  }

  async function handleToggleFeature(review: PatientReview) {
    const nextFeatured = !review.is_featured;
    setFeedback(null);
    setBusyId(review.id);
    const res = await toggleFeaturePatientReviewAction(review.id, {
      is_featured: nextFeatured,
    });
    setBusyId(null);

    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error || "Unable to update featured status.",
      });
      return;
    }

    setReviews((prev) =>
      prev.map((r) =>
        r.id === review.id
          ? { ...r, is_featured: nextFeatured, updated_at: new Date().toISOString() }
          : r
      )
    );
    if (viewing?.id === review.id) {
      setViewing((v) => (v ? { ...v, is_featured: nextFeatured } : null));
    }
    setFeedback({
      type: "success",
      message: nextFeatured
        ? `Featured review from ${review.display_name} on the homepage.`
        : `Removed review from ${review.display_name} from featured homepage slots.`,
    });
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setFeedback(null);
    setBusyId(target.id);
    const res = await deletePatientReviewAction(target.id);
    setBusyId(null);

    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Unable to delete review." });
      return;
    }

    setReviews((prev) => prev.filter((r) => r.id !== target.id));
    if (viewing?.id === target.id) setViewing(null);
    setDeleteTarget(null);
    setFeedback({
      type: "success",
      message: `Permanently deleted review from ${target.display_name}.`,
    });
    router.refresh();
  }

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "All", count: totalCount },
    { key: "pending", label: "Pending", count: pendingCount },
    { key: "approved", label: "Approved", count: approvedCount },
    { key: "rejected", label: "Rejected", count: rejectedCount },
  ];

  return (
    <div className="space-y-6">
      {/* Compact Stats + Internal Submission Avg Rating */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Reviews"
          value={totalCount}
          icon={MessageSquareQuote}
          tone="primary"
          active={activeTab === "all"}
          onClick={() => setActiveTab("all")}
        />
        <StatCard
          label="Pending"
          value={pendingCount}
          icon={Clock}
          tone="warning"
          active={activeTab === "pending"}
          onClick={() => setActiveTab("pending")}
        />
        <StatCard
          label="Approved"
          value={approvedCount}
          icon={CheckCircle2}
          tone="success"
          active={activeTab === "approved"}
          onClick={() => setActiveTab("approved")}
        />
        <StatCard
          label="Rejected"
          value={rejectedCount}
          icon={XCircle}
          tone="danger"
          active={activeTab === "rejected"}
          onClick={() => setActiveTab("rejected")}
        />
        <div className="flex h-full items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[22px] font-semibold leading-none tracking-tight text-[#193442]">
              {avgSubmitted}
              {genuineReviews.length > 0 && (
                <span className="ml-1 text-[13px] font-normal text-[#64748B]">/ 5</span>
              )}
            </p>
            <p className="mt-1 text-[12px] font-medium text-[#64748B]">
              Internal Avg.{demoCount > 0 ? ` (excl. ${demoCount} demo)` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Demo Separation Notice */}
      {demoCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-[13px] text-purple-900">
          <p>
            <strong>{demoCount} Demo Sample Review{demoCount === 1 ? "" : "s"}</strong>{" "}
            {demoCount === 1 ? "is" : "are"} stored for homepage demonstration only and{" "}
            <strong>excluded from genuine patient review statistics</strong> above.
          </p>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Filter Tabs + Featured Slot Pill + Search */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter reviews by status">
            {tabs.map((tab) => {
              const selected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-[#075B6B] bg-[#075B6B] text-white"
                      : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#0D9488]/50 hover:text-[#193442]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none",
                      selected
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-[#64748B]"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold",
                featuredCount >= 5
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-[#0D9488]/30 bg-[#E8F7F5] text-[#075B6B]"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Featured on Homepage: {featuredCount} / 5</span>
            </span>

            <SearchInput
              id="reviews-search"
              value={search}
              onChange={setSearch}
              placeholder="Search name or review…"
              ariaLabel="Search patient reviews"
              className="w-full sm:w-64"
            />

            <PrimaryButton
              type="button"
              size="sm"
              onClick={() => setBulkOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Bulk Add Reviews</span>
            </PrimaryButton>
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        {filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={MessageSquareQuote}
              title={
                totalCount === 0
                  ? "No patient reviews submitted yet."
                  : "No reviews match your current filter."
              }
              description={
                totalCount === 0
                  ? "When visitors submit feedback through the homepage Write a Review form, it will appear here as Pending for your moderation."
                  : "Try selecting another status tab or clearing your search query."
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className={ADMIN_TABLE_HEAD_ROW_CLASS}>
                  <th className={ADMIN_TABLE_TH_CLASS}>Patient</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Rating</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Review Message</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Submitted</th>
                  <th className={ADMIN_TABLE_TH_CLASS}>Status</th>
                  <th className={cn(ADMIN_TABLE_TH_CLASS, "text-right")}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((review) => {
                  const badge = STATUS_BADGE[review.status];
                  const isBusy = busyId === review.id;
                  const canFeature =
                    !review.is_demo &&
                    review.status === "approved" &&
                    review.consent_to_publish;
                  const featureBlockedByLimit =
                    !review.is_featured && featuredCount >= 5;

                  return (
                    <tr
                      key={review.id}
                      className="transition-colors hover:bg-[#F7F9FA]/70"
                    >
                      <td className={cn(ADMIN_TABLE_TD_CLASS, "whitespace-nowrap font-semibold")}>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <span>{review.display_name}</span>
                            {review.is_demo && (
                              <span className="inline-flex items-center rounded border border-purple-200 bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-purple-700">
                                DEMO
                              </span>
                            )}
                          </div>
                          {review.is_featured && !review.is_demo && (
                            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#E8F7F5] px-2 py-0.5 text-[11px] font-semibold text-[#075B6B]">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              Featured on Homepage
                            </span>
                          )}
                        </div>
                      </td>
                      <td className={ADMIN_TABLE_TD_CLASS}>
                        <div className="flex items-center gap-1.5">
                          <StarDisplay rating={review.rating} />
                          <span className="text-[12px] font-semibold text-[#64748B]">
                            {review.rating}.0
                          </span>
                        </div>
                      </td>
                      <td className={cn(ADMIN_TABLE_TD_CLASS, "max-w-[340px]")}>
                        <p className="line-clamp-2 text-[#475569]">{review.review_text}</p>
                      </td>
                      <td className={cn(ADMIN_TABLE_TD_CLASS, "whitespace-nowrap text-[#64748B]")}>
                        {formatDate(review.created_at)}
                      </td>
                      <td className={ADMIN_TABLE_TD_CLASS}>
                        <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                      </td>
                      <td className={cn(ADMIN_TABLE_TD_CLASS, "whitespace-nowrap text-right")}>
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <SecondaryButton
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setViewing(review)}
                            title="View full review"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">View</span>
                          </SecondaryButton>

                          {review.status !== "approved" && (
                            <SecondaryButton
                              size="sm"
                              disabled={isBusy}
                              onClick={() => void handleModerate(review, "approved")}
                              className="border-emerald-200 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                              title="Approve review"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden xl:inline">Approve</span>
                            </SecondaryButton>
                          )}

                          {review.status !== "rejected" && (
                            <SecondaryButton
                              size="sm"
                              disabled={isBusy}
                              onClick={() => void handleModerate(review, "rejected")}
                              className="border-amber-200 text-amber-800 hover:border-amber-400 hover:bg-amber-50"
                              title="Reject review (keeps stored privately)"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="hidden xl:inline">Reject</span>
                            </SecondaryButton>
                          )}

                          {canFeature && (
                            <SecondaryButton
                              size="sm"
                              disabled={isBusy || featureBlockedByLimit}
                              onClick={() => void handleToggleFeature(review)}
                              title={
                                featureBlockedByLimit
                                  ? "Maximum 5 featured reviews reached"
                                  : review.is_featured
                                  ? "Remove from Homepage"
                                  : "Feature on Homepage"
                              }
                              className={cn(
                                review.is_featured &&
                                  "border-[#0D9488] bg-[#E8F7F5] text-[#075B6B]"
                              )}
                            >
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {review.is_featured
                                  ? "Remove from Homepage"
                                  : "Feature on Homepage"}
                              </span>
                            </SecondaryButton>
                          )}

                          <SecondaryButton
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(review)}
                            className="border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                            title="Delete review"
                            aria-label={`Delete review from ${review.display_name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </SecondaryButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Full Review Modal */}
      {viewing && (
        <ModalDialog
          open={true}
          onClose={() => setViewing(null)}
          title={`Review from ${viewing.display_name}`}
          className="w-[min(94vw,36rem)]"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <StarDisplay rating={viewing.rating} />
                <span className="text-[14px] font-semibold text-[#193442]">
                  {viewing.rating} / 5
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {viewing.is_demo && (
                  <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-purple-700">
                    DEMO
                  </span>
                )}
                <StatusBadge tone={STATUS_BADGE[viewing.status].tone}>
                  {STATUS_BADGE[viewing.status].label}
                </StatusBadge>
                {viewing.is_featured && !viewing.is_demo && (
                  <StatusBadge tone="teal">Featured on Homepage</StatusBadge>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4">
              <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#193442]">
                {viewing.review_text}
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-3">
              <div className="rounded-lg border border-[#E2E8F0] p-3">
                <dt className="font-medium text-[#64748B]">Submitted</dt>
                <dd className="mt-0.5 font-semibold text-[#193442]">
                  {formatDate(viewing.created_at)}
                </dd>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] p-3">
                <dt className="font-medium text-[#64748B]">Permission to Publish</dt>
                <dd className="mt-0.5 font-semibold text-[#193442]">
                  {viewing.consent_to_publish ? "Confirmed by patient" : "Not granted"}
                </dd>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] p-3">
                <dt className="font-medium text-[#64748B]">Source</dt>
                <dd className="mt-0.5 font-semibold text-[#193442]">
                  {viewing.is_demo
                    ? "Demo (Sample Only)"
                    : viewing.source === "clinic_provided"
                    ? "Clinic-Provided"
                    : "Patient-Submitted"}
                </dd>
              </div>
            </dl>

            {viewing.is_demo && (
              <p className="rounded-lg border border-purple-200 bg-purple-50 px-3.5 py-2.5 text-[12px] text-purple-800">
                <strong>DEMO Review:</strong> This sample record is for testing only. It is
                excluded from the public homepage, cannot be featured, and is not counted in
                rating averages.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2E8F0] pt-4">
              <SecondaryButton
                size="sm"
                disabled={busyId === viewing.id}
                onClick={() => setDeleteTarget(viewing)}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </SecondaryButton>

              <div className="flex flex-wrap items-center gap-2">
                {viewing.status !== "rejected" && (
                  <SecondaryButton
                    size="sm"
                    disabled={busyId === viewing.id}
                    onClick={() => void handleModerate(viewing, "rejected")}
                  >
                    Reject
                  </SecondaryButton>
                )}
                {viewing.status !== "approved" && (
                  <PrimaryButton
                    size="sm"
                    disabled={busyId === viewing.id}
                    onClick={() => void handleModerate(viewing, "approved")}
                  >
                    Approve Review
                  </PrimaryButton>
                )}
                {!viewing.is_demo &&
                  viewing.status === "approved" &&
                  viewing.consent_to_publish && (
                    <PrimaryButton
                      size="sm"
                      disabled={
                        busyId === viewing.id ||
                        (!viewing.is_featured && featuredCount >= 5)
                      }
                      onClick={() => void handleToggleFeature(viewing)}
                    >
                      {viewing.is_featured
                        ? "Remove from Homepage"
                        : "Feature on Homepage"}
                    </PrimaryButton>
                  )}
              </div>
            </div>
          </div>
        </ModalDialog>
      )}

      {/* Bulk Add Genuine Reviews Modal */}
      {bulkOpen && (
        <BulkReviewImportModal
          open={bulkOpen}
          onClose={() => setBulkOpen(false)}
          onImported={(inserted, warning) => {
            setReviews((prev) => [...inserted, ...prev]);
            setBulkOpen(false);
            setActiveTab("pending");
            setFeedback({
              type: "success",
              message: warning
                ? `Imported ${inserted.length} genuine review(s) as Pending. ${warning}`
                : `Imported ${inserted.length} genuine review(s) as Pending for moderation.`,
            });
            router.refresh();
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Patient Review?"
        description={
          deleteTarget ? (
            <>
              Are you sure you want to permanently delete the review submitted by{" "}
              <strong className="font-semibold text-[#193442]">
                {deleteTarget.display_name}
              </strong>
              ? This cannot be undone. To hide it without deleting, reject it instead.
            </>
          ) : null
        }
        confirmLabel="Delete Permanently"
        variant="danger"
        busy={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
