import { SITE_URL, getProducts } from "@/lib/site";
import { productFamily } from "@/lib/reviews";
import { familyName } from "@/lib/variants";
import { fetchPricingServer } from "@/lib/pricing";
import { generateSlug } from "@/utils/slug";

/**
 * Google Merchant Center product feed (RSS 2.0 + g: namespace).
 *
 * Merchant Center's website crawl only picks up the 500 ml pages: every 1 litre
 * page names its 500 ml sibling as canonical (see lib/variants.js), so the 1 L
 * jars had to be added by hand there, under IDs that never update when a price
 * changes. A price mismatch between listing and page gets items disapproved.
 * This feed lists every pack size from the same API the product pages render
 * from, so the two cannot drift. Add it in Merchant Center as a scheduled fetch:
 * https://navprana.com/merchant-feed.xml
 *
 * IDs are NP-<product id>, the same value as the `sku` in the Product JSON-LD.
 */

export const revalidate = 3600;

const BRAND = "NavPrana Organics";

function xml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function plainText(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inr(amount) {
  return `${Number(amount).toFixed(2)} INR`;
}

/** "Desi Cow A2 Bilona Ghee (500 ml)" → "500 ml" */
function packSize(product) {
  return String(product?.name || "").match(/\(([^)]+)\)/)?.[1]?.trim() || "";
}

function item(product, pricing) {
  const slug = generateSlug(product.name);
  const size = packSize(product);
  const price = Number(product.price);
  const mrp = Number(product.max_price);
  const inStock = Number(product.available_quantity ?? product.max_quantity ?? 1) > 0;

  const images = product.images || [];
  const featured = images.find((img) => img.is_feature) || images[0];
  const extraImages = images.filter((img) => img !== featured).slice(0, 10);

  // Same rule as the Product JSON-LD shippingDetails, so feed and page agree.
  const shipping =
    price > Number(pricing.free_shipping_threshold) ? 0 : Number(pricing.shipping_fee);

  // Title is what Shopping matches queries against: brand, ghee, size, method.
  const title = `${BRAND} ${familyName(product)}${size ? ` ${size}` : ""}, Hand-Churned from Curd, Glass Jar`;
  const description =
    plainText(product.description || product.details) ||
    `${familyName(product)} made by the traditional bilona method in the Chambal valley.`;

  const fields = [
    ["g:id", `NP-${product.id}`],
    ["g:title", title.slice(0, 150)],
    ["g:description", description.slice(0, 5000)],
    ["g:link", `${SITE_URL}/products/${slug}`],
    featured && ["g:image_link", featured.image],
    ...extraImages.map((img) => ["g:additional_image_link", img.image]),
    ["g:availability", inStock ? "in_stock" : "out_of_stock"],
    // The page shows max_price struck through and price as the selling price;
    // mirror that, and send only one price when there is no markdown.
    ...(mrp > price
      ? [["g:price", inr(mrp)], ["g:sale_price", inr(price)]]
      : [["g:price", inr(price)]]),
    ["g:brand", BRAND],
    ["g:mpn", `NP-${product.id}`],
    // Own-brand food with no barcode.
    ["g:identifier_exists", "no"],
    ["g:condition", "new"],
    ["g:google_product_category", "Food, Beverages & Tobacco > Food Items > Dairy Products"],
    ["g:product_type", `Ghee > ${familyName(product)}`],
    // Pack sizes of one ghee are variants of one product.
    ["g:item_group_id", productFamily(product).replace(/\s+/g, "-")],
    size && ["g:size", size],
    ...(product.features || [])
      .map((f) => f?.feature)
      .filter(Boolean)
      .slice(0, 10)
      .map((f) => ["g:product_highlight", f]),
  ].filter(Boolean);

  const shippingXml =
    `<g:shipping><g:country>IN</g:country><g:service>Standard</g:service>` +
    `<g:price>${inr(shipping)}</g:price></g:shipping>`;

  return (
    "<item>" +
    fields.map(([tag, value]) => `<${tag}>${xml(value)}</${tag}>`).join("") +
    shippingXml +
    "</item>"
  );
}

export async function GET() {
  const [products, pricing] = await Promise.all([getProducts(), fetchPricingServer()]);

  // An empty feed would make Merchant Center drop every listing; fail the
  // fetch instead so it keeps the last good copy and retries.
  if (!products.length) {
    return new Response("Product catalogue unavailable", { status: 503 });
  }

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>` +
    `<title>${xml(BRAND)}</title><link>${SITE_URL}</link>` +
    `<description>${xml(`${BRAND} product feed`)}</description>` +
    products.map((p) => item(p, pricing)).join("") +
    `</channel></rss>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
