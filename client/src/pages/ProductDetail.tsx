import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { SocialShare } from "@/components/SocialShare";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/lib/cart";
import { ShoppingCart, ArrowLeft, Store, Share2, Check } from "lucide-react";
import type { Product } from "@shared/schema";
import { useState } from "react";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export default function ProductDetail() {
  const [match, params] = useRoute("/product/:id");
  const [, navigate] = useLocation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [added, setAdded] = useState(false);

  const productId = params?.id;

  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: ["/api/products", productId],
    enabled: !!productId,
  });

  const handleAddToCart = () => {
    if (product) {
      addItem(product);
      setAdded(true);
      toast({
        title: "Added to Cart",
        description: `${product.title} has been added to your cart.`,
      });
      setTimeout(() => setAdded(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-8 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              <Skeleton className="aspect-square rounded-lg" />
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-2">Product Not Found</h2>
            <p className="text-muted-foreground mb-4">This product may have been removed.</p>
            <Button onClick={() => navigate("/products")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const productUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/product/${product.id}` 
    : "";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title={`${product.title} - ${product.category}`}
        description={product.description}
        image={product.imageUrl}
        url={productUrl}
        type="product"
        price={product.price}
      />
      <Header />

      <main className="flex-1 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <Button
            variant="ghost"
            className="mb-6"
            onClick={() => navigate("/products")}
            data-testid="button-back-products"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="aspect-square rounded-lg overflow-hidden bg-secondary">
              <img
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover"
                data-testid="img-product-detail"
              />
            </div>

            <div className="space-y-6">
              <div>
                <Badge variant="secondary" className="mb-2" data-testid="badge-category">
                  {product.category}
                </Badge>
                <h1 className="text-3xl font-bold mb-2" data-testid="text-product-title">
                  {product.title}
                </h1>
                <p className="text-4xl font-bold text-primary" data-testid="text-product-price">
                  {formatPrice(product.price)}
                </p>
              </div>

              <div className="flex items-center gap-2 text-muted-foreground">
                <Store className="h-4 w-4" />
                <span data-testid="text-seller-name">Sold by {product.sellerName}</span>
              </div>

              <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
                {product.description}
              </p>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-muted-foreground">Commission Transparency</span>
                    <Badge variant="outline">12% Platform Fee</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This price includes a platform fee that supports our marketplace and seller community.
                  </p>
                </CardContent>
              </Card>

              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                {added ? (
                  <>
                    <Check className="mr-2 h-5 w-5" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Add to Cart
                  </>
                )}
              </Button>

              <div className="pt-4 border-t">
                <div className="flex items-center gap-2 mb-3">
                  <Share2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Share this product</span>
                </div>
                <SocialShare
                  url={productUrl}
                  title={product.title}
                  description={product.description}
                  image={product.imageUrl}
                  hashtags={["GlamMarket", "Beauty", product.category.replace(/\s+/g, "")]}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
