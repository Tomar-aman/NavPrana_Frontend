import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { generateSlug } from "@/utils/slug";
import { featuredImage } from "@/lib/site";
import { orderProductsForBlog } from "./orderProducts";
import { familyName } from "@/lib/variants";

/**
 * Server component — a product block appended to every blog post.
 *
 * Blog post bodies live in the Django DB and are read-only from here, so some
 * posts link to products and some link to none (a sample of six found two with
 * zero product links). Rendering this from the route means every post — including
 * ones written later — carries crawlable, descriptively-anchored links into the
 * catalogue without anyone having to remember to add them.
 *
 * Products are ordered by relevance to the post: a post about cow ghee leads
 * with the cow SKUs.
 */
export default function ShopTheGhee({ blog, products = [] }) {
  if (!products.length) return null;

  const shown = orderProductsForBlog(blog, products).slice(0, 4);

  return (
    <aside
      aria-labelledby="shop-the-ghee"
      data-cta-placement="shop_the_ghee"
      className="np-surface px-4 sm:px-6 pb-16 md:pb-24"
    >
      <div className="max-w-3xl mx-auto">
        <div aria-hidden="true" className="np-rule mb-12 md:mb-14" />
        <div className="np-eyebrow np-eyebrow--left">Shop the ghee</div>
        <h2 id="shop-the-ghee" className="np-display text-2xl sm:text-3xl md:text-[2.15rem] mb-3">
          The ghee behind <em>this article</em>
        </h2>
        <p className="text-[15px] text-[#5f6b5c] leading-relaxed mb-8 max-w-xl">
          Hand-churned the traditional bilona way in the Chambal valley. Grass-fed,
          FSSAI certified, nothing added.
        </p>

        <ul className="grid sm:grid-cols-2 gap-4 md:gap-5">
          {shown.map((product) => {
            const slug = generateSlug(product.name);
            const image = featuredImage(product);
            return (
              <li
                key={product.id}
                className="group relative flex items-center gap-4 np-card np-card-hover p-3.5"
              >
                {image && (
                  <div className="relative w-20 h-20 shrink-0 rounded-[1rem] overflow-hidden bg-[#f7f2e7] ring-1 ring-[#b8913a]/20">
                    <Image
                      src={image}
                      alt={`${product.name} — pure bilona ghee by NavPrana Organics`}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="min-w-0 flex flex-col self-stretch py-0.5">
                  <h3 className="text-[15px] font-semibold leading-snug text-[#1b261b] mb-1">
                    <Link
                      href={`/products/${slug}`}
                      className="transition-colors group-hover:text-[#8a6820] before:absolute before:inset-0 before:content-['']"
                    >
                      {familyName(product)}
                    </Link>
                  </h3>
                  <span className="text-sm font-bold tracking-tight tabular-nums text-[#1b261b]">
                    From ₹{Math.round(Number(product.price))}
                  </span>
                  <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1b4d23] group-hover:text-[#8a6820] group-hover:gap-2.5 transition-all">
                    View details
                    <ArrowRight size={12} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-8 pt-5 border-t border-[#b8913a]/20 text-sm">
          <Link
            href="/products"
            className="inline-flex min-h-10 items-center font-medium text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-4 transition-colors hover:text-[#8a6820] hover:decoration-current"
          >
            Buy Pure Ghee Online
          </Link>
          <Link
            href="/bilona-ghee"
            className="inline-flex min-h-10 items-center font-medium text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-4 transition-colors hover:text-[#8a6820] hover:decoration-current"
          >
            Buy Pure Bilona Ghee Online
          </Link>
          <Link
            href="/a2-desi-cow-ghee"
            className="inline-flex min-h-10 items-center font-medium text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-4 transition-colors hover:text-[#8a6820] hover:decoration-current"
          >
            Buy A2 Desi Cow Ghee
          </Link>
          <Link
            href="/health-benefits"
            className="inline-flex min-h-10 items-center font-medium text-[#1b4d23] underline decoration-[#b8913a]/60 underline-offset-4 transition-colors hover:text-[#8a6820] hover:decoration-current"
          >
            Health benefits of bilona ghee
          </Link>
        </div>
      </div>
    </aside>
  );
}
