"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, Leaf, ArrowRight } from "lucide-react";
import BlogAnalytics from "./BlogAnalytics";
import { InlineProductCard, StickyShopBar } from "./BlogProductCta";

const BlogDetailsClient = ({ blog, featuredProduct = null }) => {
  // The CMS content convention starts with an <h1>, while this page already
  // renders the post title as its accessible page-level <h1> above. Remove
  // only a leading content H1 so published articles expose a single H1.
  const articleContent = (blog.content || "").replace(
    /^\s*<h1\b[^>]*>[\s\S]*?<\/h1>/i,
    "",
  );

  // Split the article just before its second <h2> — after the intro and first
  // section — so the product card lands while the reader is still engaged.
  // Posts with fewer than two sections get no inline card.
  const h2Positions = [...articleContent.matchAll(/<h2\b/gi)].map((m) => m.index);
  const splitAt = featuredProduct && h2Positions.length >= 2 ? h2Positions[1] : -1;
  const contentBefore = splitAt > -1 ? articleContent.slice(0, splitAt) : articleContent;
  const rest = splitAt > -1 ? articleContent.slice(splitAt) : "";

  // Long posts get a second card just before the FAQ (or the last section),
  // where only readers who made it through the whole article arrive: the
  // most interested people on the page, who otherwise saw one card 1,000
  // words earlier.
  const restH2 = [...rest.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
  const faqH2 = restH2.find((m) => /frequently asked|faq/i.test(m[1]));
  const endAt =
    h2Positions.length >= 4 && restH2.length >= 3
      ? (faqH2 || restH2[restH2.length - 1]).index
      : -1;
  const contentAfter = endAt > 0 ? rest.slice(0, endAt) : rest;
  const contentEnd = endAt > 0 ? rest.slice(endAt) : "";

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="np-page">
      <BlogAnalytics blog={blog} />
      <main>
        {/* Editorial header — the same warm cream band as <PageHero>, built
            inline so the article keeps its own breadcrumb markup. Runs up
            under the fixed site header. */}
        <div className="relative overflow-hidden np-grain np-surface-alt px-4 sm:px-6 pt-32 pb-12 md:pt-40 md:pb-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl bg-[#e2c47a]/25"
          />

          <div className="relative max-w-3xl mx-auto text-center">
            {/* Breadcrumb Navigation */}
            <nav aria-label="breadcrumb" className="mb-8">
              <ol className="flex items-center justify-center gap-2 flex-wrap text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">
                <li>
                  <Link href="/" className="transition-colors hover:text-[#1b261b]">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[#b8913a]">✦</li>
                <li>
                  <Link href="/blog" className="transition-colors hover:text-[#1b261b]">
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[#b8913a]">✦</li>
                <li
                  className="text-[#8a6820] truncate max-w-[200px] sm:max-w-xs"
                  aria-current="page"
                >
                  {blog.title}
                </li>
              </ol>
            </nav>

            {/* Header */}
            {blog.category && (
              <span className="np-eyebrow">
                {blog.category.name}
              </span>
            )}
            <h1 className="np-display text-3xl sm:text-4xl md:text-[2.9rem] leading-[1.12]">
              {blog.title}
            </h1>
            <div aria-hidden="true" className="np-ornament my-6 md:my-7">
              ✦
            </div>
            <p className="np-lead max-w-2xl mx-auto">
              {blog.excerpt}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">
              <span className="flex items-center gap-1.5">
                <Clock size={12} /> {blog.read_time}
              </span>
              <span aria-hidden="true" className="w-6 h-px bg-[#b8913a]/50" />
              <span>{formatDate(blog.created_at)}</span>
            </div>
          </div>

          {/* gold hairline where the header meets the article */}
          <div aria-hidden="true" className="np-rule absolute inset-x-0 bottom-0" />
        </div>

        <div className="np-surface px-4 sm:px-6 pt-10 pb-14 md:pt-14 md:pb-20">
          <div className="max-w-3xl mx-auto">
            {/* Thumbnail */}
            {blog.thumbnail && (
              <div className="np-frame rounded-[1.75rem] mr-3 mb-12 md:mr-4 md:mb-16">
                <div className="relative aspect-[16/9] rounded-[1.75rem] overflow-hidden bg-[#f3ecdd] ring-1 ring-[#b8913a]/20 shadow-[0_40px_80px_-40px_rgba(60,45,20,0.6)]">
                  <Image
                    src={blog.thumbnail}
                    alt={blog.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 768px"
                    priority
                  />
                </div>
              </div>
            )}

            {/* Blog Content */}
            <article>
              <div
                className="blog-content"
                dangerouslySetInnerHTML={{ __html: contentBefore }}
              />
              {contentAfter && (
                <>
                  <InlineProductCard product={featuredProduct} blog={blog} />
                  <div
                    className="blog-content"
                    dangerouslySetInnerHTML={{ __html: contentAfter }}
                  />
                </>
              )}
              {contentEnd && (
                <>
                  <InlineProductCard product={featuredProduct} blog={blog} placement="inline_card_end" />
                  <div
                    className="blog-content"
                    dangerouslySetInnerHTML={{ __html: contentEnd }}
                  />
                </>
              )}
            </article>

            {/* Footer */}
            <div className="mt-14 md:mt-16">
              <div aria-hidden="true" className="np-rule mb-8" />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="np-medallion w-11 h-11">
                    <Leaf size={16} strokeWidth={1.7} />
                  </div>
                  <span className="text-[15px] font-semibold text-[#1b261b]">NavPrana Team</span>
                </div>
                <Link
                  href="/blog"
                  className="np-link inline-flex relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-['']"
                >
                  More Articles <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <StickyShopBar product={featuredProduct} blog={blog} />
    </div>
  );
};

export default BlogDetailsClient;
