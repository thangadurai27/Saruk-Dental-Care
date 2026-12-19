"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Info,
  Sparkles,
} from "lucide-react";
import { DentalLogoIcon } from "@/components/icons/DentalIcons";
import { Container, Section, SectionHeader } from "@/components/layout/PageContainer";
import { Badge } from "@/components/ui/badge";
import { formatDateDisplay } from "@/lib/utils";
import type { BlogPost } from "@/types/database";

export interface BlogExplorerProps {
  posts: BlogPost[];
  initialCategory?: string;
}

export function BlogExplorer({ posts, initialCategory }: BlogExplorerProps) {
  const categories = React.useMemo(
    () => Array.from(new Set(posts.map((p) => p.category).filter(Boolean))),
    [posts]
  );

  const normalizedInitial = React.useMemo(() => {
    if (!initialCategory) return "All";
    const match = categories.find(
      (cat) => cat.toLowerCase() === initialCategory.toLowerCase()
    );
    return match ?? "All";
  }, [categories, initialCategory]);

  const [selectedCategory, setSelectedCategory] =
    React.useState<string>(normalizedInitial);

  const filteredPosts = React.useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter(
      (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [posts, selectedCategory]);

  const featured =
    filteredPosts.find((p) => p.is_featured) ?? filteredPosts[0] ?? null;
  const rest = React.useMemo(
    () => (featured ? filteredPosts.filter((p) => p.id !== featured.id) : []),
    [featured, filteredPosts]
  );

  function selectCategory(cat: string) {
    setSelectedCategory(cat);
    if (typeof window !== "undefined") {
      const nextUrl =
        cat === "All"
          ? "/blog"
          : `/blog?category=${encodeURIComponent(cat)}`;
      window.history.replaceState(null, "", nextUrl);
    }
  }

  function handleBrowseAll() {
    selectCategory("All");
    if (typeof document !== "undefined") {
      document
        .getElementById("blog-articles")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      {/* SECTION 1 – HERO */}
      <section className="border-b border-[#DCEAE8] bg-[#EAF7F5] py-11 md:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F] sm:text-[13px]">
                ORAL HEALTH GUIDES
              </p>

              <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#123247] sm:text-[42px] lg:text-[48px]">
                Dental Health Education &amp; Guides
              </h1>

              <p className="max-w-xl text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                Explore helpful articles about preventive oral hygiene, dental care and
                healthy habits. Learn simple ways to maintain a healthy smile.
              </p>

              {/* Category Buttons in Hero */}
              <div
                role="tablist"
                aria-label="Filter dental articles by topic"
                className="flex flex-wrap items-center gap-2.5 pt-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === "All"}
                  onClick={() => selectCategory("All")}
                  className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-colors cursor-pointer ${
                    selectedCategory === "All"
                      ? "bg-[#008F8F] text-white shadow-2xs"
                      : "border border-[#DCEAE8] bg-white text-[#123247] hover:border-[#008F8F]/60 hover:bg-white/90"
                  }`}
                >
                  <span>All Topics</span>
                </button>

                {categories.map((cat) => {
                  const active =
                    selectedCategory.toLowerCase() === cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectCategory(cat)}
                      className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#008F8F] text-white shadow-2xs"
                          : "border border-[#DCEAE8] bg-white text-[#123247] hover:border-[#008F8F]/60 hover:bg-white/90"
                      }`}
                    >
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCEAE8] bg-white shadow-sm">
                <Image
                  src="/images/blog/blog-hero.webp"
                  alt="3D white tooth beside translucent teal shield inside a dental clinic"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* SECTION 2 – FEATURED ARTICLE & SECTION 3 – BLOG ARTICLES */}
      <Section id="blog-articles" variant="white">
        <Container className="space-y-12 md:space-y-14">
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]/55 p-8 text-center sm:p-10">
              <BookOpen
                className="mx-auto h-10 w-10 text-[#008F8F]"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-serif text-[22px] font-bold text-[#123247]">
                No Articles Under This Topic Yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] text-[#526575]">
                No published guides match the selected category right now. View all
                published topics below.
              </p>
              <button
                type="button"
                onClick={() => selectCategory("All")}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white hover:bg-[#07566A] cursor-pointer"
              >
                <span>Show All Topics</span>
              </button>
            </div>
          ) : (
            <>
              {/* SECTION 2 – FEATURED ARTICLE */}
              {featured && (
                <article className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white shadow-2xs lg:grid-cols-12">
                  <div className="relative aspect-video w-full bg-[#EAF7F5] lg:col-span-5 lg:h-full lg:min-h-[290px] lg:aspect-auto">
                    <Image
                      src={featured.featured_image || "/images/blog/blog-featured.webp"}
                      alt={featured.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 480px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="gap-1">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Featured Article</span>
                        </Badge>
                        <Badge>{featured.category}</Badge>
                      </div>

                      <h2 className="font-serif text-[23px] font-bold leading-[1.25] text-[#123247] lg:text-[26px]">
                        <Link
                          href={`/blog/${featured.slug}`}
                          className="transition-colors hover:text-[#008F8F]"
                        >
                          {featured.title}
                        </Link>
                      </h2>

                      <p className="text-[15px] leading-[1.65] text-[#526575] sm:text-base">
                        {featured.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCEAE8] pt-4">
                      {featured.published_at ? (
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#526575]">
                          <CalendarDays
                            className="h-4 w-4 text-[#008F8F]"
                            aria-hidden="true"
                          />
                          <span>{formatDateDisplay(featured.published_at)}</span>
                        </span>
                      ) : (
                        <span />
                      )}

                      <Link
                        href={`/blog/${featured.slug}`}
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#008F8F] bg-white px-4 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#008F8F] hover:text-white"
                      >
                        <span>Read Full Article</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* SECTION 3 – BLOG ARTICLES (rendered cleanly when extra articles exist) */}
              {rest.length > 0 && (
                <div className="space-y-8">
                  <SectionHeader
                    title="Latest Dental Health Articles"
                    description="Explore useful information and simple tips for better oral health."
                  />

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((post) => (
                      <article
                        key={post.id}
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white shadow-2xs transition-colors hover:border-[#008F8F]/50"
                      >
                        <Link
                          href={`/blog/${post.slug}`}
                          className="relative block aspect-video w-full overflow-hidden border-b border-[#DCEAE8] bg-[#EAF7F5]"
                        >
                          <Image
                            src={post.featured_image || "/images/blog/blog-placeholder.webp"}
                            alt={post.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <Badge className="w-fit">{post.category}</Badge>
                            <h3 className="mt-3 font-serif text-[19px] font-bold leading-snug text-[#123247]">
                              <Link
                                href={`/blog/${post.slug}`}
                                className="transition-colors hover:text-[#008F8F]"
                              >
                                {post.title}
                              </Link>
                            </h3>
                            <p className="mt-2 line-clamp-3 text-[15px] leading-[1.6] text-[#526575]">
                              {post.excerpt}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DCEAE8] pt-4 text-[13px]">
                            <span className="inline-flex items-center gap-1.5 text-[#526575]">
                              {post.published_at && (
                                <>
                                  <CalendarDays
                                    className="h-3.5 w-3.5 text-[#008F8F]"
                                    aria-hidden="true"
                                  />
                                  <span>{formatDateDisplay(post.published_at)}</span>
                                </>
                              )}
                            </span>

                            <Link
                              href={`/blog/${post.slug}`}
                              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:text-[#07566A] hover:underline underline-offset-4"
                            >
                              <span>Read Article</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* Educational Disclaimer Note */}
              <div className="flex items-start gap-3 rounded-xl border border-[#DCEAE8] bg-[#EAF7F5]/60 px-5 py-4 text-[14px] text-[#526575]">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#008F8F]"
                  aria-hidden="true"
                />
                <p className="leading-[1.6]">
                  Articles are intended for general awareness and do not replace an
                  in-person dental consultation.
                </p>
              </div>
            </>
          )}
        </Container>
      </Section>

      {/* SECTION 4 – FINAL CTA */}
      <Section variant="white" className="pt-0">
        <Container>
          <div className="flex flex-col justify-between gap-6 rounded-2xl bg-[#07566A] p-6 text-white sm:p-8 md:flex-row md:items-center lg:px-10">
            <div className="flex items-center gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-[#5EEAD4] sm:flex">
                <DentalLogoIcon className="h-7 w-7" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="font-serif text-[26px] font-bold leading-tight tracking-tight text-white lg:text-[32px]">
                  Need More Dental Care Tips?
                </h2>
                <p className="max-w-xl text-[15px] leading-[1.6] text-white/90 sm:text-base">
                  Explore more articles and learn simple ways to maintain a healthy
                  smile.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleBrowseAll}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[14px] font-semibold text-[#07566A] transition-colors hover:bg-[#EAF7F5] sm:text-[15px] cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                <span>Browse More Articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
