import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Share2 } from "lucide-react";
import { formatPrice, getInitials } from "@/lib/utils";
import type { Product } from "@shared/schema";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  return (
    <Card
      className="group overflow-hidden hover-elevate"
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Link href={`/product/${product.id}`} className="block h-full w-full">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              loading="lazy"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/10 via-accent/20 to-muted flex items-center justify-center">
              <span className="text-4xl font-bold text-primary/20">
                {product.title[0]}
              </span>
            </div>
          )}
        </Link>

        <button
          onClick={(e) => { e.stopPropagation(); setIsWishlisted(!isWishlisted); }}
          className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover-elevate"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          data-testid={`button-wishlist-${product.id}`}
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? "fill-primary text-primary" : "text-foreground"
            }`}
          />
        </button>

        <div className="absolute bottom-3 left-3">
          <Avatar className="h-8 w-8 border-2 border-background">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              {getInitials(product.sellerName)}
            </AvatarFallback>
          </Avatar>
        </div>

        <Badge
          variant="secondary"
          className="absolute top-3 left-3 text-xs"
        >
          {product.category}
        </Badge>
      </div>

      <CardContent className="p-4 space-y-3">
        <div>
          <Link href={`/product/${product.id}`}>
            <h3 className="font-semibold text-base leading-tight line-clamp-1 hover:text-primary transition-colors cursor-pointer">
              {product.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-lg">{formatPrice(product.price)}</p>
            <p className="text-xs text-muted-foreground">
              by {product.sellerName}
            </p>
          </div>

          {onAddToCart && (
            <Button
              size="sm"
              onClick={() => onAddToCart(product)}
              data-testid={`button-add-to-cart-${product.id}`}
            >
              <ShoppingCart className="h-4 w-4 mr-1" />
              Add to Cart
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-square bg-muted animate-pulse" />
      <CardContent className="p-4 space-y-3">
        <div className="space-y-2">
          <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-full" />
          <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
        </div>
        <div className="flex items-center justify-between">
          <div className="h-6 bg-muted rounded animate-pulse w-20" />
          <div className="h-8 bg-muted rounded animate-pulse w-16" />
        </div>
      </CardContent>
    </Card>
  );
}
