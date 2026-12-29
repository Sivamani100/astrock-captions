import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS, getAllBlogTags } from "@/content/blog";

export function generateStaticParams() {
  return getAllBlogTags().map((tag) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  return buildPageMetadata({
    title: `Tag: #${tag} | ${SITE_CONFIG.productName}`,
    description: `Guides tagged #${tag} on ${SITE_CONFIG.productName}.`,
    path: `/blog/tag/${tag}`,
  });
}

export default async function BlogTagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const posts = BLOG_POSTS.filter((p) => p.tags.includes(tag));
  if (posts.length === 0) notFound();

  return (
    <PublicPageShell
      eyebrow="Guide Tag"
      title={`#${tag}`}
      description={`${posts.length} guide${posts.length === 1 ? "" : "s"} matching #${tag}.`}
    >
      <div className="mb-6">
        <Link href="/blog" className="text-[14px] text-[var(--color-accent)] underline">
          ← All guides
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
              {post.category} · {post.readTime}
            </p>
            <h2 className="heading mt-2 text-[20px] text-[var(--color-fg)]">{post.title}</h2>
            <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`} className="mt-4 inline-block text-[14px] font-medium text-[var(--color-accent)] underline">
              Read guide →
            </Link>
          </article>
        ))}
      </div>
    </PublicPageShell>
  );
}
