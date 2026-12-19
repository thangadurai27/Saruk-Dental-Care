"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { deleteBlogPostAction, saveBlogPostAction } from "@/app/admin/actions";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminBanner,
  ConfirmDialog,
  EmptyState,
  FilterDropdown,
  FormField,
  PageHeader,
  PrimaryButton,
  SearchInput,
  SecondaryButton,
} from "@/components/admin/ui";
import { ModalDialog } from "@/components/ui/dialog";
import { formatDateDisplay, slugify } from "@/lib/utils";
import type { BlogPost, ImageCropMetadata } from "@/types/database";

function ArticleMoreMenu({
  post,
  busy,
  onTogglePublish,
  onView,
  onRequestDelete,
}: {
  post: BlogPost;
  busy: boolean;
  onTogglePublish: () => void;
  onView: () => void;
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
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
        aria-label={`More actions for ${post.title}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F7F9FA] hover:text-[#193442] disabled:opacity-50 cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-[#E2E8F0] bg-white p-1 text-left shadow-lg"
        >
          <button
            role="menuitem"
            type="button"
            disabled={busy}
            onClick={() => {
              setOpen(false);
              onTogglePublish();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-[#193442] hover:bg-[#F7F9FA] cursor-pointer"
          >
            {post.is_published ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                <span>Unpublish (Draft)</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                <span>Publish Article</span>
              </>
            )}
          </button>

          {post.is_published && (
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                onView();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-[#193442] hover:bg-[#F7F9FA] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
              <span>View Public Page</span>
            </button>
          )}

          <div className="my-1 border-t border-[#E2E8F0]" />

          <button
            role="menuitem"
            type="button"
            disabled={busy}
            onClick={() => {
              setOpen(false);
              onRequestDelete();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete Article</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function BlogManager({ initialPosts }: { initialPosts: BlogPost[] }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "published" | "draft">("all");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BlogPost | null>(null);
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [category, setCategory] = React.useState("Preventive Care");
  const [excerpt, setExcerpt] = React.useState("");
  const [content, setContent] = React.useState("");
  const [featuredImage, setFeaturedImage] = React.useState("");
  const [originalImageUrl, setOriginalImageUrl] = React.useState("");
  const [imageCrop, setImageCrop] = React.useState<ImageCropMetadata | null>(null);
  const [metaTitle, setMetaTitle] = React.useState("");
  const [metaDescription, setMetaDescription] = React.useState("");
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isPublished, setIsPublished] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<BlogPost | null>(null);

  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== "all";
  const filteredPosts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialPosts.filter((post) => {
      if (statusFilter === "published" && !post.is_published) return false;
      if (statusFilter === "draft" && post.is_published) return false;
      if (
        q &&
        !post.title.toLowerCase().includes(q) &&
        !post.category.toLowerCase().includes(q) &&
        !post.slug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [initialPosts, searchQuery, statusFilter]);

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  function openNew() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setCategory("Preventive Care");
    setExcerpt("");
    setContent("");
    setFeaturedImage("");
    setOriginalImageUrl("");
    setImageCrop(null);
    setMetaTitle("");
    setMetaDescription("");
    setIsFeatured(false);
    setIsPublished(false);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setFeaturedImage(post.featured_image || "");
    setOriginalImageUrl(post.original_image_url || "");
    setImageCrop(post.image_crop || null);
    setMetaTitle(post.meta_title || "");
    setMetaDescription(post.meta_description || "");
    setIsFeatured(post.is_featured);
    setIsPublished(post.is_published);
    setFormError(null);
    setModalOpen(true);
  }

  async function saveArticle(publishOverride?: boolean) {
    const cleanSlug = slugify(slug || title);
    if (title.trim().length < 3) {
      setFormError("Please enter an article title (at least 3 characters).");
      return;
    }
    if (!cleanSlug || cleanSlug.length < 2) {
      setFormError("Please enter a valid URL slug.");
      return;
    }
    if (content.trim().length < 20) {
      setFormError("Article content must be at least 20 characters.");
      return;
    }
    const duplicate = initialPosts.find(
      (p) => p.slug.toLowerCase() === cleanSlug && p.id !== editing?.id
    );
    if (duplicate) {
      setFormError(`An article with slug "/${cleanSlug}" already exists.`);
      return;
    }

    const nextPublished =
      typeof publishOverride === "boolean" ? publishOverride : isPublished;

    setBusy(true);
    setFormError(null);
    setFeedback(null);

    const res = await saveBlogPostAction(editing?.id || null, {
      title,
      slug: cleanSlug,
      category,
      excerpt,
      content,
      featured_image: featuredImage,
      original_image_url: originalImageUrl,
      image_crop: imageCrop,
      meta_title: metaTitle,
      meta_description: metaDescription,
      is_featured: isFeatured,
      is_published: nextPublished,
    });
    setBusy(false);

    if (!res.success) {
      setFormError(res.error || "Failed to save blog article.");
      return;
    }
    setModalOpen(false);
    setFeedback({
      type: "success",
      message: editing
        ? `Updated "${title}" (${nextPublished ? "Published" : "Draft"}).`
        : `Created "${title}"${nextPublished ? " and published it." : " as a draft."}`,
    });
    router.refresh();
  }

  async function handleTogglePublish(post: BlogPost) {
    setBusy(true);
    setFeedback(null);
    const res = await saveBlogPostAction(post.id, {
      title: post.title,
      slug: post.slug,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      featured_image: post.featured_image || "",
      original_image_url: post.original_image_url || "",
      image_crop: post.image_crop ?? null,
      meta_title: post.meta_title || "",
      meta_description: post.meta_description || "",
      is_featured: post.is_featured,
      is_published: !post.is_published,
    });
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Could not update publish status." });
      return;
    }
    setFeedback({
      type: "success",
      message: `"${post.title}" is now ${!post.is_published ? "Published" : "Draft (Hidden)"}.`,
    });
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setFeedback(null);
    const res = await deleteBlogPostAction(deleteTarget.id);
    setBusy(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error || "Failed to delete article." });
      return;
    }
    setFeedback({ type: "success", message: `Deleted "${deleteTarget.title}".` });
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Blog Management"
        description="Manage your dental health articles in one place."
        icon={FileText}
        actions={
          <PrimaryButton onClick={openNew}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Article</span>
          </PrimaryButton>
        }
      />

      {feedback && (
        <AdminBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Search & Status Filter Bar */}
      <search className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            id="blog-search"
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search articles by title, category, or slug…"
            ariaLabel="Search blog articles"
          />

          <FilterDropdown
            id="blog-status-filter"
            ariaLabel="Filter articles by status"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as "all" | "published" | "draft")}
            className="sm:w-44"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </FilterDropdown>

          {hasActiveFilters && (
            <SecondaryButton onClick={clearFilters}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </SecondaryButton>
          )}
        </div>
      </search>

      {/* Article Cards */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <EmptyState
            icon={FileText}
            title={
              hasActiveFilters
                ? "No articles match your search or filter"
                : "No articles created yet"
            }
            description={
              hasActiveFilters
                ? "Try adjusting your search query or clearing the status filter."
                : "Click New Article to write and publish your first oral health guide."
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
          {filteredPosts.map((post) => {
            const dateLabel = post.published_at || post.created_at;
            return (
              <article
                key={post.id}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#0D9488]/50 sm:flex-row sm:items-stretch"
              >
                {/* Left: Featured Image Thumbnail or Placeholder */}
                <div className="w-full shrink-0 sm:w-[168px]">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#E8F7F5] sm:aspect-square">
                    {post.featured_image ? (
                      <Image
                        src={post.featured_image}
                        alt={post.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 168px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1.5 text-[#0D9488]">
                        <FileText className="h-8 w-8 opacity-75" strokeWidth={1.6} aria-hidden="true" />
                        <span className="text-[11px] font-medium text-[#64748B]">
                          No image
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Article Info & Actions */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={post.is_published ? "published" : "draft"} />
                        <span className="rounded-md bg-[#E8F7F5] px-2 py-0.5 text-[11px] font-medium text-[#075B6B]">
                          {post.category}
                        </span>
                      </div>

                      <ArticleMoreMenu
                        post={post}
                        busy={busy}
                        onTogglePublish={() => void handleTogglePublish(post)}
                        onView={() => window.open(`/blog/${post.slug}`, "_blank", "noopener,noreferrer")}
                        onRequestDelete={() => setDeleteTarget(post)}
                      />
                    </div>

                    <h3 className="text-[16px] font-semibold leading-snug text-[#193442] line-clamp-2">
                      {post.title}
                    </h3>

                    <p className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                      <span>
                        {post.is_published ? "Published" : "Created"}: {formatDateDisplay(dateLabel)}
                      </span>
                    </p>

                    {post.excerpt && (
                      <p className="text-[13px] leading-relaxed text-[#64748B] line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                  </div>

                  {/* Action Row */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openEdit(post)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B] disabled:opacity-50 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    {post.is_published ? (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12px] font-medium text-[#193442] transition-colors hover:border-[#0D9488]/50 hover:bg-[#E8F7F5] hover:text-[#075B6B]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                        <span>View</span>
                      </a>
                    ) : (
                      <span
                        title="Publish this article to view it on the public blog"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F7F9FA] px-3 text-[12px] font-medium text-[#94A3B8]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteTarget(post)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DC2626]/25 bg-white px-3 text-[12px] font-medium text-[#DC2626] transition-colors hover:bg-red-50 disabled:opacity-50 cursor-pointer"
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

      {/* Create / Edit Article Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => (busy ? undefined : setModalOpen(false))}
        title={editing ? "Edit Blog Article" : "Create New Article"}
        className="w-[min(95vw,52rem)]"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveArticle(editing ? isPublished : true);
          }}
          className="space-y-5"
        >
          {formError && <AdminBanner type="error" message={formError} />}

          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#075B6B]">
              Basic Information
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField htmlFor="blog-title" label="Article Title" required>
                <input
                  id="blog-title"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editing) setSlug(slugify(e.target.value));
                  }}
                  className={ADMIN_INPUT_CLASS}
                />
              </FormField>
              <FormField htmlFor="blog-slug" label="URL Slug" required>
                <input
                  id="blog-slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className={ADMIN_INPUT_CLASS}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField htmlFor="blog-cat" label="Category">
                <input
                  id="blog-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </FormField>
              <FormField htmlFor="blog-excerpt" label="Short Description">
                <input
                  id="blog-excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise summary for article cards…"
                  className={ADMIN_INPUT_CLASS}
                />
              </FormField>
            </div>

            <FormField htmlFor="blog-content" label="Full Article Content" required>
              <textarea
                id="blog-content"
                rows={7}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </FormField>
          </div>

          {/* Featured Image */}
          <div className="space-y-2">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#075B6B]">
              Featured Image
            </h3>
            <ImageUploadField
              label="Article Thumbnail"
              value={featuredImage}
              originalValue={originalImageUrl}
              cropMetadata={imageCrop}
              onImageChange={({
                imageUrl: nextUrl,
                originalImageUrl: nextOrig,
                cropMetadata: nextCrop,
              }) => {
                setFeaturedImage(nextUrl);
                setOriginalImageUrl(nextOrig);
                setImageCrop(nextCrop);
              }}
              folder="blog"
              defaultPreset="blog"
              allowPresetSwitch={false}
            />
          </div>

          {/* SEO Settings */}
          <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F7F9FA] p-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#075B6B]">
              SEO Settings
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField htmlFor="blog-meta-title" label="SEO Title">
                <input
                  id="blog-meta-title"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Title shown in search results"
                  className={ADMIN_INPUT_CLASS}
                />
              </FormField>
              <FormField htmlFor="blog-meta-desc" label="Meta Description">
                <input
                  id="blog-meta-desc"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Short search snippet (up to 160 chars)"
                  className={ADMIN_INPUT_CLASS}
                />
              </FormField>
            </div>
          </div>

          {/* Publishing Options */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#193442]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#0D9488]"
              />
              <span>Featured article</span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <SecondaryButton disabled={busy} onClick={() => setModalOpen(false)}>
                Cancel
              </SecondaryButton>
              <SecondaryButton disabled={busy} onClick={() => void saveArticle(false)}>
                {busy ? "Saving…" : "Save as Draft"}
              </SecondaryButton>
              <PrimaryButton type="submit" disabled={busy}>
                {busy
                  ? "Saving…"
                  : editing
                    ? isPublished
                      ? "Update Article"
                      : "Publish Article"
                    : "Publish Article"}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article?"
        description={
          deleteTarget ? (
            <>
              Are you sure you want to permanently delete{" "}
              <strong className="font-semibold text-[#193442]">{deleteTarget.title}</strong>? This
              removes it from both the admin portal and the public blog.
            </>
          ) : null
        }
        confirmLabel="Delete Article"
        variant="danger"
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
