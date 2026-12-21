import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, CalendarDays } from "lucide-react";
import { Container, Section } from "@/components/layout/PageContainer";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge } from "@/components/ui/badge";
import {
  ArticleJsonLd,
  BreadcrumbJsonLd,
} from "@/components/seo/JsonLd";
import {
  getClinicSettings,
  getPublishedBlogBySlug,
  getPublishedBlogs,
} from "@/lib/data";
import { formatDateDisplay } from "@/lib/utils";
import type { BlogPost } from "@/types/database";

export const revalidate = 60;

const FALLBACK_ARTICLE: BlogPost = {
  id: "educational-guide",
  title: "5 Everyday Habits for Stronger Teeth and Healthier Gums",
  slug: "everyday-habits-for-stronger-teeth-and-healthier-gums",
  excerpt:
    "Simple, evidence-based daily oral hygiene habits you can follow at home between dental check-ups.",
  content: [
    "Consistent daily care is the foundation of lifelong oral health. Here are five practical habits recommended in routine preventive dentistry:",
    "1. Brush twice daily for two full minutes using a soft-bristled toothbrush and fluoride toothpaste.",
    "2. Clean between teeth once a day using dental floss or interdental brushes to remove plaque where bristles cannot reach.",
    "3. Rinse with plain water after sugary snacks or acidic beverages before brushing.",
    "4. Replace your toothbrush every 3 to 4 months, or sooner if bristles fray.",
    "5. Schedule regular dental check-ups so minor concerns are spotted early.",
    "If you experience persistent tooth sensitivity, bleeding gums, or pain, please request an appointment with a qualified dentist for an in-person examination.",
  ].join("\n\n"),
  category: "Preventive Care",
  featured_image: null,
  meta_title: "5 Everyday Habits for Stronger Teeth and Healthier Gums | Saruk Dental Care",
  meta_description:
    "Practical daily brushing, flossing, and preventive dental care tips from Saruk Dental Care in Kinathukadavu.",
  is_featured: true,
  is_published: true,
  published_at: "2026-01-15T09:00:00.000Z",
  created_at: "2026-01-15T09:00:00.000Z",
  updated_at: "2026-01-15T09:00:00.000Z",
};

async function resolveBlogPost(slug: string): Promise<BlogPost | null> {
  const dbPost = await getPublishedBlogBySlug(slug);
  if (dbPost) return dbPost;
  if (slug === FALLBACK_ARTICLE.slug) return FALLBACK_ARTICLE;
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await resolveBlogPost(slug);
  if (!post) return { title: "Article Not Found" };

  const rawTitle = post.meta_title || post.title;
  const hasBrandSuffix = /\|\s*saruk dental care$/i.test(rawTitle.trim());

  return {
    title: hasBrandSuffix ? { absolute: rawTitle.trim() } : rawTitle.trim(),
    description: post.meta_description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt,
      url: `/blog/${post.slug}`,
      type: "article",
      ...(post.featured_image ? { images: [{ url: post.featured_image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, post, allPosts] = await Promise.all([
    getClinicSettings(),
    resolveBlogPost(slug),
    getPublishedBlogs(),
  ]);

  if (!post) {
    notFound();
  }

  const related = allPosts
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3);

  return (
    <PublicShell settings={settings}>
      <ArticleJsonLd
        title={post.meta_title || post.title}
        description={post.meta_description || post.excerpt}
        slug={post.slug}
        image={post.featured_image}
        datePublished={post.published_at || post.created_at}
        dateModified={post.updated_at}
        authorName={settings.clinic_name}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      {/* Editorial Article Header */}
      <section className="border-b border-[#DCEAE8] bg-[#EAF7F5] py-10 md:py-14">
        <Container>
          <div className="mx-auto max-w-3xl space-y-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:text-[#07566A] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Blog</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Badge>{post.category}</Badge>
              {post.published_at && (
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#526575]">
                  <CalendarDays
                    className="h-4 w-4 text-[#008F8F]"
                    aria-hidden="true"
                  />
                  <span>{formatDateDisplay(post.published_at)}</span>
                </span>
              )}
            </div>

            <h1 className="font-serif text-[30px] font-bold leading-[1.18] tracking-tight text-[#123247] sm:text-[38px] lg:text-[42px]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-[16px] leading-[1.65] text-[#526575]">
                {post.excerpt}
              </p>
            )}
          </div>
        </Container>
      </section>

      {/* Main Content */}
      <Section variant="white">
        <Container className="space-y-12">
          <article className="mx-auto max-w-3xl space-y-8">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]">
              <Image
                src={post.featured_image || "/images/blog/blog-featured.webp"}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>

            <div className="space-y-5 whitespace-pre-line text-[16px] leading-[1.75] text-[#123247]">
              {post.content}
            </div>

            <aside className="space-y-3 rounded-2xl border border-[#DCEAE8] bg-[#EAF7F5]/65 p-6 sm:p-7">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#008F8F]">
                General Awareness Note
              </p>
              <p className="text-[15px] leading-[1.65] text-[#526575]">
                Articles are intended for general awareness and do not replace an
                in-person dental consultation. Visit {settings.clinic_name} or request a
                consultation for individualized care.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/appointment"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008F8F] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#07566A]"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
                <Link
                  href="/blog"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#DCEAE8] bg-white px-4 text-[14px] font-semibold text-[#123247] hover:border-[#008F8F]"
                >
                  <ArrowLeft className="h-4 w-4 text-[#008F8F]" aria-hidden="true" />
                  <span>All Guides</span>
                </Link>
              </div>
            </aside>
          </article>

          {related.length > 0 && (
            <div className="space-y-6 border-t border-[#DCEAE8] pt-10">
              <h2 className="font-serif text-[26px] font-bold text-[#123247]">
                More Dental Health Articles
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <article
                    key={item.id}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCEAE8] bg-white shadow-2xs"
                  >
                    <Link
                      href={`/blog/${item.slug}`}
                      className="relative block aspect-video w-full border-b border-[#DCEAE8] bg-[#EAF7F5]"
                    >
                      <Image
                        src={item.featured_image || "/images/blog/blog-placeholder.webp"}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 380px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <Badge>{item.category}</Badge>
                        <h3 className="mt-2.5 font-serif text-[18px] font-bold leading-snug text-[#123247]">
                          <Link
                            href={`/blog/${item.slug}`}
                            className="hover:text-[#008F8F]"
                          >
                            {item.title}
                          </Link>
                        </h3>
                      </div>
                      <Link
                        href={`/blog/${item.slug}`}
                        className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#008F8F] hover:underline"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </PublicShell>
  );
}
