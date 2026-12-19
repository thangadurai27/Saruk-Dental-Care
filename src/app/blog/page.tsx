import type { Metadata } from "next";
import { BlogExplorer } from "@/components/blog/BlogExplorer";
import { PublicShell } from "@/components/layout/PublicShell";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { getClinicSettings, getPublishedBlogs } from "@/lib/data";
import type { BlogPost } from "@/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dental Health Blog & Patient Guides",
  description:
    "Read preventive dental care guides, root canal tips, and oral hygiene articles from Saruk Dental Care in Kinathukadavu.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Dental Health Blog & Patient Guides | Saruk Dental Care",
    description:
      "Preventive dental care articles and oral health education from Saruk Dental Care in Kinathukadavu.",
    url: "/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dental Health Blog & Patient Guides | Saruk Dental Care",
    description:
      "Oral hygiene tips and dental treatment guides from Saruk Dental Care.",
  },
};

const EDUCATIONAL_FALLBACK_POST: BlogPost = {
  id: "educational-guide",
  title: "5 Everyday Habits for Stronger Teeth and Healthier Gums",
  slug: "everyday-habits-for-stronger-teeth-and-healthier-gums",
  excerpt:
    "Simple, evidence-based daily oral hygiene habits you can follow at home between dental check-ups.",
  content:
    "Consistent daily care is the foundation of lifelong oral health. Brush twice daily for two minutes with fluoride toothpaste, clean between teeth once a day, rinse with water after sugary foods, replace your toothbrush every 3 to 4 months, and schedule routine dental check-ups.",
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

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [settings, dbPosts] = await Promise.all([
    getClinicSettings(),
    getPublishedBlogs(),
  ]);

  const posts = dbPosts.length > 0 ? dbPosts : [EDUCATIONAL_FALLBACK_POST];

  return (
    <PublicShell settings={settings}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />
      <BlogExplorer posts={posts} initialCategory={category} />
    </PublicShell>
  );
}
