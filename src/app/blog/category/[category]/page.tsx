import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";
import {
  BLOG_POSTS,
  findBlogCategoryBySlug,
  getAllBlogCategories,
  slugifyCategory,
} from "@/content/blog";

export function generateStaticParams() {
  return getAllBlogCategories().map((cat) => ({
    category: slugifyCategory(cat),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const label = findBlogCategoryBySlug(category);
  if (!label) return { title: `Blog Category | ${SITE_CONFIG.productName}` };
  return {
    title: `${label} Articles | ${SITE_CONFIG.productName} Blog`,
    description: `All published and planned ${label} articles on ${SITE_CONFIG.productName}.`,
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const label = findBlogCategoryBySlug(category);
  if (!label) notFound();

  const posts = BLOG_POSTS.filter((p) => p.category === label);

  return (
    <PublicPageShell
      eyebrow="Blog Category"
      title={label}
      description={`${posts.length} articles and planned topics filed under ${label}.`}
    >
      <div className="mb-6">
        <Link href="/blog" className="text-[14px] text-[var(--color-accent)] underline">
          ← All blog posts
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
              {post.cluster} · {post.status === "published" ? post.readTime : "Planned"}
            </p>
            <h2 className="heading mt-2 text-[20px] text-[var(--color-fg)]">{post.title}</h2>
            <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">{post.excerpt}</p>
            {post.status === "published" && (
              <Link href={`/blog/${post.slug}`} className="mt-4 inline-block text-[14px] font-medium text-[var(--color-accent)] underline">
                Read full post →
              </Link>
            )}
          </article>
        ))}
      </div>
    </PublicPageShell>
  );
}
