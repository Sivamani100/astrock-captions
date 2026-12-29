import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS, findBlogPostBySlug, slugifyCategory } from "@/content/blog";

export function generateStaticParams() {
  return BLOG_POSTS.filter((p) => p.status === "published").map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = findBlogPostBySlug(slug);
  if (!post) return { title: `Blog | ${SITE_CONFIG.productName}` };
  return buildPageMetadata({
    title: `${post.title} | ${SITE_CONFIG.productName}`,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = findBlogPostBySlug(slug);
  if (!post) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: "2026-12-22",
    dateModified: "2026-12-22",
    author: {
      "@type": "Person",
      name: post.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.companyName,
    },
  };

  return (
    <PublicPageShell
      eyebrow={`${post.category} · ${post.cluster} · ${post.readTime}`}
      title={post.title}
      description={post.excerpt}
    >
      <JsonLd data={articleLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <div className="mb-6 flex flex-wrap items-center gap-3 text-[13px] text-[var(--color-fg-muted)]">
        <span>
          Author:{" "}
          <Link href={`/blog/author/${post.authorSlug}`} className="text-[var(--color-accent)] underline">
            {post.authorName}
          </Link>
        </span>
        <span>·</span>
        <span>Updated {post.publishedAt}</span>
        <span>·</span>
        <Link href={`/blog/category/${slugifyCategory(post.category)}`} className="text-[var(--color-accent)] underline">
          {post.category}
        </Link>
      </div>

      {!post.sections ? (
        <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-8">
          <p className="text-[16px] text-[var(--color-fg-muted)]">
            No article content found.
          </p>
          <Link href="/blog" className="mt-4 inline-block text-[14px] text-[var(--color-accent)] underline">
            ← Back to guides
          </Link>
        </div>
      ) : (
        <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[16px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="heading text-[24px] text-[var(--color-fg)]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}

          <div className="flex flex-wrap gap-2 pt-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog/tag/${tag}`}
                className="rounded-full border border-[var(--color-line)] bg-[var(--color-bg)] px-3 py-1 text-[12px] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              >
                #{tag}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-line)] pt-6 text-[14px]">
            <Link href="/blog" className="text-[var(--color-accent)] underline">
              ← Back to Guides
            </Link>
            <Link
              href="/app"
              className="rounded-[12px] bg-[#0568fd] px-4 py-2 font-medium text-white hover:opacity-90"
            >
              Open Studio →
            </Link>
          </div>
        </article>
      )}
    </PublicPageShell>
  );
}
