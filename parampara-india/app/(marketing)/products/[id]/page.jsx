import Script from "next/script";
import { notFound, permanentRedirect } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { formatInr, getProductBySlug, products } from "@/data/products";
import { SITE_NAME, SITE_URL } from "@/data/site";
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
    return {
      title: "Product Not Found",
    };
  }

  const pricing = priced(product);
  const priceLine = pricing.onSale
    ? `Year-end sale ${formatInr(pricing.price)} (was ${formatInr(pricing.regularPrice)}), incl. GST, till 31 December 2026.`
    : `${formatInr(pricing.price)}, incl. GST.`;

  return {
    title: `${product.name} — ${product.capacityLabel}`,
    description: `${product.description} Price: ${product.priceLabel}. Manufactured by ${SITE_NAME} in Bengaluru with PAN India delivery.`,
    alternates: {
      canonical: `/products/${product.id}`,
    },
    openGraph: {
      title: `${product.name} | ${SITE_NAME}`,
      description: product.description,
      url: `${SITE_URL}/products/${product.id}`,
      images: product.image ? [{ url: product.image, alt: product.name }] : [],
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

  const relatedProducts = products
    .filter((item) => item.id !== product.id)
    .slice(0, 3);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.model,
    image: product.image ? [`${SITE_URL}${product.image}`] : undefined,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.id}`,
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.availability === "in_stock"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${SITE_URL}/products/${product.id}`,
      },
    ],
  };

  return (
    <>
      <Script
        id={`product-schema-${product.id}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <Script
        id={`breadcrumb-schema-${product.id}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}
