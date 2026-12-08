import { ArrowRightIcon, Card, CardPanel, Chip, cx, focusRingNative } from "@agenticuix/react";
import { BLOG_POSTS, formatDate, readingMinutes } from "./blog-content";
import type { BlogPost } from "./blog-content";
import { Markdown, OnThisPage } from "./docs";
import { SITE_NAME } from "./meta";
import { Page, PageHeader } from "./pages";

/**
 * The blog: a list of posts, and one page per post. Posts are Markdown in
 * blog-content.ts, drawn with the docs' Markdown renderer.
 */

const HOVER = "transition-[background-color,color] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none";

function PostMeta({ post }: { post: BlogPost }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-fg-tertiary">
      <time dateTime={post.published}>{formatDate(post.published)}</time>
      <span aria-hidden>·</span>
      <span>{readingMinutes(post)} min read</span>
    </p>
  );
}

export function BlogIndex() {
  return (
    <Page className="gap-10 py-10 sm:py-14">
      <PageHeader
        crumbs={[{ label: "Blog" }]}
        title="Blog"
        lead={`Guides on design systems, dashboards, icons and building UI with AI agents, from the team behind ${SITE_NAME}.`}
      />
      <ul aria-label="Posts" className="grid gap-4 md:grid-cols-2">
        {BLOG_POSTS.map((post) => (
          <li key={post.slug} className="flex">
            <Card variant="framed" className="w-full">
              <a
                href={`/blog/${post.slug}`}
                className={cx("group flex h-full flex-col rounded-surface hover:bg-fg/4", HOVER, focusRingNative)}
              >
                <div className="flex flex-wrap gap-1.5 px-4 pt-3 pb-2">
                  {post.tags.slice(0, 2).map((tag) => (
                    <Chip key={tag} variant="caption" color="blue">
                      {tag}
                    </Chip>
                  ))}
                </div>
                <CardPanel className="relative flex flex-1 flex-col gap-3 p-5">
                  {/* A light wash of the text colour on hover: shows on the panel in both themes. */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-fg/4 opacity-0 transition-opacity duration-(--ds-motion-duration-base) ease-out group-hover:opacity-100 motion-reduce:transition-none" />
                  <h2 className="text-title-md-strong tracking-tight text-balance text-fg">{post.title}</h2>
                  <p className="line-clamp-3 text-body-md text-pretty text-fg-secondary">{post.description}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <PostMeta post={post} />
                    <span className="flex shrink-0 items-center gap-1 text-body-sm-strong text-fg-accent">
                      Read
                      <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-(--ds-motion-duration-base) ease-out group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100" />
                    </span>
                  </div>
                </CardPanel>
              </a>
            </Card>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function BlogPostPage({ post }: { post: BlogPost }) {
  const more = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);
  return (
    <Page className="gap-10 py-10 sm:py-14">
      <article className="flex flex-col gap-10">
        <PageHeader crumbs={[{ label: "Blog", href: "/blog" }, { label: post.title }]} title={post.title}>
          <PostMeta post={post} />
        </PageHeader>
        <div className="flex items-start gap-12">
          <div className="flex min-w-0 flex-1 flex-col">
            <Markdown source={post.body} />
          </div>
          <OnThisPage source={post.body} />
        </div>
      </article>
      {more.length > 0 && (
        <nav aria-label="More posts" className="flex max-w-3xl flex-col gap-3">
          <h2 className="text-title-sm-strong text-fg">More from the blog</h2>
          <ul className="flex flex-col gap-3 sm:flex-row">
            {more.map((p) => (
              <li key={p.slug} className="flex min-w-0 flex-1">
                <a
                  href={`/blog/${p.slug}`}
                  className={cx(
                    "flex min-w-0 flex-1 flex-col gap-1 rounded-surface border border-line bg-surface px-5 py-4 hover:border-line-control hover:bg-surface-hover",
                    "transition-[background-color,border-color] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
                    focusRingNative,
                  )}
                >
                  <span className="text-caption text-fg-tertiary">{formatDate(p.published)}</span>
                  <span className="line-clamp-2 text-body-md-strong text-fg">{p.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Page>
  );
}
