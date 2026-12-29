import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { BLOG_AUTHORS, BLOG_POSTS, findAuthorBySlug } from "@/content/blog";

export function generateStaticParams() {
  return BLOG_AUTHORS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = findAuthorBySlug(slug);
  if (!author) return { title: `Author | ${SITE_CONFIG.productName}` };
  return buildPageMetadata({
    title: `${author.name} · Author | ${SITE_CONFIG.productName}`,
    description: author.bio,
    path: `/blog/author/${author.slug}`,
  });
}

export default async function BlogAuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = findAuthorBySlug(slug);
  if (!author) notFound();

  const posts = BLOG_POSTS.filter((p) => p.authorSlug === author.slug && p.status === "published");

  return (
    <PublicPageShell
      eyebrow={author.role}
      title={author.name}
      description={author.bio}
    >
      <div className="space-y-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="block rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 hover:bg-[var(--color-card-hover)]"
          >
            <p className="text-[12px] text-[var(--color-accent)]">
              {post.category} · {post.publishedAt}
            </p>
            <h2 className="heading mt-1 text-[21px] text-[var(--color-fg)]">{post.title}</h2>
            <p className="mt-1.5 text-[14px] text-[var(--color-fg-muted)]">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
