import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "product" | "article";
  price?: number;
  currency?: string;
}

export function SEO({
  title = "GlamMarket - Premium Beauty Marketplace",
  description = "Discover curated beauty products from independent sellers. Shop skincare, makeup, haircare, fragrance, and wellness products with transparent pricing.",
  image = "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200",
  url,
  type = "website",
  price,
  currency = "USD",
}: SEOProps) {
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const fullUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const fullTitle = title.includes("GlamMarket") ? title : `${title} | GlamMarket`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={fullUrl} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="GlamMarket" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {type === "product" && price && (
        <>
          <meta property="product:price:amount" content={price.toString()} />
          <meta property="product:price:currency" content={currency} />
        </>
      )}

      <meta name="robots" content="index, follow" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta charSet="utf-8" />
    </Helmet>
  );
}
