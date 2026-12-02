import { notFound, permanentRedirect } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { formatInr, getProductBySlug, products } from "@/data/products";
import { LPG_SAVINGS_CLAIM, SITE_URL } from "@/data/site";
import { resolveModelPrice } from "@/data/yearEndSale";

export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

function priced(product) {
  return resolveModelPrice(product.model, product.price);
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = getProductBySlug(id);

  if (!product) {
    return { title: "Product Not Found | Parampara India" };
  }

  const pricing = priced(product);
  const priceLine = pricing.onSale
    ? `Year-end sale ${formatInr(pricing.price)} (was ${formatInr(pricing.regularPrice)}), incl. GST, till 31 December 2026.`
    : `${formatInr(pricing.price)}, incl. GST.`;

  return {
    title: `${product.model} smokeless wood gasifier stove | Parampara India`,
    description: `${product.description} Smokeless, no smoke. ${priceLine} ${LPG_SAVINGS_CLAIM}. Free demo.`,
    alternates: { canonical: `${SITE_URL}/products/${product.id}` },
    openGraph: {
      title: `${product.model} smokeless wood gasifier stove | Parampara India`,
      description: `${product.name}. ${priceLine} ${LPG_SAVINGS_CLAIM}.`,
      url: `${SITE_URL}/products/${product.id}`,
      images: product.image ? [`${SITE_URL}${product.image}`] : undefined,
    },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = getProductBySlug(id);

  if (!product) {
    notFound();
  }

  if (id !== product.id) {
    permanentRedirect(`/products/${product.id}`);
  }

  const pricing = priced(product);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: `${product.description} Smokeless wood gasifier stove. No smoke.`,
    sku: product.model,
    image: product.image ? `${SITE_URL}${product.image}` : undefined,
    brand: { "@type": "Brand", name: "Parampara India" },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.id}`,
      priceCurrency: "INR",
      price: pricing.price,
      availability: "https://schema.org/InStock",
      ...(pricing.onSale ? { priceValidUntil: "2026-12-31" } : {}),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}
