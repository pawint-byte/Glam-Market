import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { SiAmazon } from "react-icons/si";
import type { AffiliateProduct, AffiliatePlatform } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

const platformIcons: Record<AffiliatePlatform, React.ReactNode> = {
  amazon: <SiAmazon className="h-4 w-4" />,
  sephora: <ShoppingBag className="h-4 w-4" />,
  ulta: <ShoppingBag className="h-4 w-4" />,
  target: <ShoppingBag className="h-4 w-4" />,
  walmart: <ShoppingBag className="h-4 w-4" />,
};

const platformNames: Record<AffiliatePlatform, string> = {
  amazon: "Amazon",
  sephora: "Sephora",
  ulta: "Ulta Beauty",
  target: "Target",
  walmart: "Walmart",
};

interface AffiliatePicksProps {
  limit?: number;
  platform?: AffiliatePlatform;
  category?: string;
  title?: string;
  subtitle?: string;
}

export function AffiliatePicks({
  limit = 6,
  platform,
  category,
  title = "Top Picks from Our Partners",
  subtitle = "Shop these curated products from trusted retailers",
}: AffiliatePicksProps) {
  const queryParams = new URLSearchParams();
  if (platform) queryParams.set("platform", platform);
  if (category) queryParams.set("category", category);

  const queryUrl = `/api/affiliate-products${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
  
  const { data: products = [], isLoading } = useQuery<AffiliateProduct[]>({
    queryKey: [queryUrl],
  });

  const displayProducts = products.slice(0, limit);

  const handleProductClick = async (product: AffiliateProduct) => {
    try {
      const response = await apiRequest("GET", `/api/affiliate-products/${product.id}/click`);
      const data = await response.json();
      window.open(data.affiliateUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      window.open(product.affiliateUrl, "_blank", "noopener,noreferrer");
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-8">
            <Skeleton className="h-8 w-64 mx-auto mb-2" />
            <Skeleton className="h-5 w-96 mx-auto" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: limit }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="aspect-square w-full" />
                <CardContent className="p-3">
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-20" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (displayProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-muted/30" data-testid="section-affiliate-picks">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {displayProducts.map((product) => (
            <AffiliateProductCard
              key={product.id}
              product={product}
              onClick={() => handleProductClick(product)}
            />
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          As an affiliate, we earn from qualifying purchases. Prices and availability may vary.
        </p>
      </div>
    </section>
  );
}

function AffiliateProductCard({
  product,
  onClick,
}: {
  product: AffiliateProduct;
  onClick: () => void;
}) {
  return (
    <Card 
      className="group cursor-pointer hover-elevate overflow-visible"
      onClick={onClick}
      data-testid={`card-affiliate-product-${product.id}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-t-md">
        <img
          src={product.imageUrl}
          alt={product.title}
          className="object-cover w-full h-full transition-transform group-hover:scale-105"
        />
        <Badge 
          className="absolute top-2 left-2 gap-1"
          variant="secondary"
        >
          {platformIcons[product.platform]}
          <span className="text-xs">{platformNames[product.platform]}</span>
        </Badge>
      </div>
      <CardContent className="p-3">
        <h3 className="font-medium text-sm line-clamp-2 mb-1">
          {product.title}
        </h3>
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-sm">${product.price.toFixed(2)}</span>
          <Button 
            size="sm" 
            variant="ghost" 
            className="gap-1"
            data-testid={`button-shop-${product.id}`}
          >
            <span className="text-xs">Shop</span>
            <ExternalLink className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
