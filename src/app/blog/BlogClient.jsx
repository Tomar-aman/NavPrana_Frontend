"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, ArrowRight, Leaf, ChevronRight } from "lucide-react";
import { subscribeNewsletter } from "@/services/contact/subscribe";
import { toast } from "sonner";
import PageHero from "../../../components/premium/PageHero";
import CtaBand from "../../../components/premium/CtaBand";

const BlogClient = ({ initialBlogs, initialCategories }) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const blogs = initialBlogs || [];
  const categories = initialCategories || [];

  const featuredBlog = blogs.find((b) => b.is_featured) || blogs[0];

  const filteredBlogs =
    activeCategory === "All"
      ? blogs.filter((b) => b.id !== featuredBlog?.id)
      : blogs.filter((b) => b.category?.name === activeCategory);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="np-page">
      {/* Hero */}
      <PageHero
        tone="dark"
        eyebrow="NavPrana Blog"
        title={
          <>
            Traditional Food &amp; <em>Food Wisdom</em>
          </>
        }
        lead={
          <>
            Explore our articles on ghee, traditional preparation
            methods, clean eating, and how pure ingredients can transform
            your family&apos;s health.
          </>
        }
      />

      <main className="np-surface px-4 sm:px-6 py-12 md:py-20">
        <div className="container mx-auto max-w-6xl">
          {/* Category Pills */}
          <div className="mb-12 md:mb-16 flex justify-center">
            <div className="flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-[1.75rem] border border-[#b8913a]/25 bg-[#fffdf8]/80 p-1.5 shadow-[0_18px_40px_-30px_rgba(60,45,20,0.45)]">
              <span
                onClick={() => setActiveCategory("All")}
                className={`np-tab inline-flex min-h-10 items-center cursor-pointer ${activeCategory === "All"
                  ? "is-active"
                  : ""
                  }`}
              >
                All
              </span>
              {categories.map((cat) => (
                <span
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`np-tab inline-flex min-h-10 items-center cursor-pointer ${activeCategory === cat.name
                    ? "is-active"
                    : ""
                    }`}
                >
                  {cat.name}
                </span>
              ))}
            </div>
          </div>

          {/* Featured Post */}
          {featuredBlog && activeCategory === "All" && (
            <Link href={`/blog/${featuredBlog.slug}`} className="group block mb-16 md:mb-20">
              <div className="np-card np-card-hover overflow-hidden">
                <div className="grid md:grid-cols-2">
                  <div className="aspect-[4/3] md:aspect-auto md:min-h-[420px] relative overflow-hidden bg-[#f3ecdd]">
                    {featuredBlog.thumbnail ? (
                      <Image
                        src={featuredBlog.thumbnail}
                        alt={featuredBlog.title}
                        fill
                        className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-[radial-gradient(circle_at_50%_40%,#fbf3df,#f2eadb)] flex items-center justify-center">
                        <div className="np-medallion w-20 h-20">
                          <Leaf size={30} strokeWidth={1.5} />
                        </div>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#12201a]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                    />
                    <span className="np-badge absolute top-4 left-4">Featured article</span>
                  </div>
                  <div className="p-7 sm:p-9 md:p-12 flex flex-col justify-center">
                    {featuredBlog.category && (
                      <span className="w-fit mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6820]">
                        {featuredBlog.category.name}
                      </span>
                    )}
                    <h2 className="np-display text-2xl sm:text-3xl md:text-[2.15rem] leading-[1.15] mb-4">
                      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat group-hover:bg-[length:100%_1px] transition-[background-size] duration-700">
                        {featuredBlog.title}
                      </span>
                    </h2>
                    <p className="text-[15px] md:text-base text-[#5f6b5c] mb-6 leading-relaxed">
                      {featuredBlog.excerpt}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55] mb-7">
                      <span className="flex items-center gap-1.5">
                        <Clock size={12} /> {featuredBlog.read_time}
                      </span>
                      <span aria-hidden="true" className="w-6 h-px bg-[#b8913a]/50" />
                      <span>{formatDate(featuredBlog.created_at)}</span>
                    </div>
                    <span className="np-link inline-flex w-fit">
                      Read Article <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Blog Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 md:gap-x-10 md:gap-y-14 mb-16 md:mb-20">
            {filteredBlogs.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="block">
                <article className="group h-full flex flex-col">
                  {/* Thumbnail */}
                  <div className="aspect-[4/3] relative overflow-hidden rounded-[1.5rem] bg-[#f3ecdd] ring-1 ring-[#b8913a]/20 shadow-[0_30px_60px_-36px_rgba(60,45,20,0.55)] mb-6">
                    {post.thumbnail ? (
                      <Image
                        src={post.thumbnail}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-[radial-gradient(circle_at_50%_40%,#fbf3df,#f2eadb)] flex items-center justify-center">
                        <div className="np-medallion w-14 h-14">
                          <Leaf size={22} strokeWidth={1.5} />
                        </div>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#12201a]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3 text-[10px] font-semibold uppercase tracking-[0.2em]">
                      {post.category && (
                        <span className="flex items-center gap-3 text-[#8a6820]">
                          {post.category.name}
                          <span aria-hidden="true" className="w-6 h-px bg-[#b8913a]/50" />
                        </span>
                      )}
                      <span className="text-[#5f6b5c] flex items-center gap-1.5">
                        <Clock size={11} /> {post.read_time}
                      </span>
                    </div>
                    <h3 className="np-display text-xl md:text-2xl leading-snug mb-3 line-clamp-2">
                      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat group-hover:bg-[length:100%_1px] transition-[background-size] duration-700">
                        {post.title}
                      </span>
                    </h3>
                    <p className="text-[15px] text-[#5f6b5c] mb-5 line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-4 pt-4 border-t border-[#b8913a]/20">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">
                        {formatDate(post.created_at)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1b4d23] group-hover:text-[#8a6820] group-hover:gap-2 transition-all">
                        Read <ChevronRight size={13} />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>

          {filteredBlogs.length === 0 && activeCategory !== "All" && (
            <div className="np-panel text-center py-12 px-6 mb-16 md:mb-20">
              <div aria-hidden="true" className="np-ornament mb-4">
                ✦
              </div>
              <p className="text-[15px] text-[#5f6b5c]">
                No blogs found in &quot;{activeCategory}&quot; category.
              </p>
            </div>
          )}

          {/* Newsletter CTA */}
          <CtaBand
            eyebrow="The NavPrana newsletter"
            title={
              <>
                Stay Connected with <em>NavPrana</em>
              </>
            }
            lead={
              <>
                Get the latest articles on ghee, health tips, new product
                launches, and exclusive offers delivered to your inbox.
              </>
            }
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!subscribeEmail.trim()) {
                  toast.error("Please enter your email address");
                  return;
                }
                setSubscribing(true);
                try {
                  await subscribeNewsletter(subscribeEmail.trim());
                  toast.success("Subscribed successfully! 🎉");
                  setSubscribeEmail("");
                } catch (err) {
                  toast.error(
                    err.response?.data?.email?.[0] ||
                    err.response?.data?.message ||
                    "Failed to subscribe. Please try again."
                  );
                } finally {
                  setSubscribing(false);
                }
              }}
              className="flex w-full max-w-md flex-col sm:flex-row gap-3 mx-auto"
            >
              <label htmlFor="blog-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="blog-newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Your email address"
                value={subscribeEmail}
                onChange={(e) => setSubscribeEmail(e.target.value)}
                className="np-input flex-1 min-w-0 rounded-full px-5"
                required
              />
              <button
                type="submit"
                disabled={subscribing}
                aria-label="Subscribe to the NavPrana newsletter"
                className="np-btn-gold justify-center whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
              >
                {subscribing ? "..." : "Subscribe"}
              </button>
            </form>
          </CtaBand>
        </div>
      </main>
    </div>
  );
};

export default BlogClient;
