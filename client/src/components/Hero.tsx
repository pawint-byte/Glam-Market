import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, BadgePercent, UserCheck } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
      
      <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24 w-full">
        <div className="grid lg:grid-cols-5 gap-12 items-center">
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-4">
              <Badge 
                variant="secondary" 
                className="px-3 py-1 bg-white/10 text-white border-white/20 backdrop-blur"
              >
                Curated Beauty Marketplace
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-white">
                Discover Curated Beauty From{" "}
                <span className="text-pink-300">Independent Sellers</span>
              </h1>
              <p className="text-lg md:text-xl text-white/80 max-w-lg">
                Shop premium skincare, makeup, and wellness products from vetted
                independent sellers with transparent pricing.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" data-testid="button-shop-now">
                  Shop Now
                </Button>
              </Link>
              <Link href="/register?role=seller">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="bg-white/10 border-white/30 text-white backdrop-blur"
                  data-testid="button-start-selling"
                >
                  Start Selling
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap gap-6 pt-4">
              <TrustBadge
                icon={BadgePercent}
                title="12% Commission"
                description="Transparent pricing"
              />
              <TrustBadge
                icon={Shield}
                title="Secure Payments"
                description="Protected transactions"
              />
              <TrustBadge
                icon={UserCheck}
                title="Vetted Sellers"
                description="Quality assured"
              />
            </div>
          </div>

          <div className="lg:col-span-3 relative hidden lg:block">
            <div className="relative max-w-lg ml-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/40 rounded-3xl transform rotate-6 blur-sm" />
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/30 to-primary/30 rounded-3xl transform -rotate-3 blur-sm" />
              <div className="relative bg-card/90 backdrop-blur rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                <div className="aspect-[4/3] bg-gradient-to-br from-card via-card to-muted flex items-center justify-center p-6">
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <ProductPreview
                      title="Luxury Serum"
                      price="$89"
                      category="Skincare"
                      imageUrl="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200"
                    />
                    <ProductPreview
                      title="Rose Mist"
                      price="$45"
                      category="Skincare"
                      imageUrl="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=200"
                    />
                    <ProductPreview
                      title="Lip Gloss"
                      price="$28"
                      category="Makeup"
                      imageUrl="https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200"
                    />
                    <ProductPreview
                      title="Hair Oil"
                      price="$52"
                      category="Haircare"
                      imageUrl="https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=200"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustBadge({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Shield;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur">
        <Icon className="h-5 w-5 text-pink-300" />
      </div>
      <div>
        <p className="font-medium text-sm text-white">{title}</p>
        <p className="text-xs text-white/60">{description}</p>
      </div>
    </div>
  );
}

function ProductPreview({
  title,
  price,
  category,
  imageUrl,
}: {
  title: string;
  price: string;
  category: string;
  imageUrl?: string;
}) {
  return (
    <div className="bg-background rounded-xl p-3 space-y-2 shadow-sm">
      <div className="aspect-square rounded-lg overflow-hidden bg-muted">
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/30" />
        )}
      </div>
      <div>
        <p className="font-medium text-sm truncate">{title}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{category}</span>
          <span className="font-semibold text-sm">{price}</span>
        </div>
      </div>
    </div>
  );
}
