import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { CategoryPills } from "@/components/CategoryPills";
import { ProductGrid } from "@/components/ProductGrid";
import { AffiliatePicks } from "@/components/AffiliatePicks";
import { QRCodeSection, FAQSection } from "@/components/QRCodeSection";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@shared/schema";
import { useState } from "react";
import { ArrowRight, Users, Package, TrendingUp } from "lucide-react";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category === selectedCategory)
    : products;

  const featuredProducts = filteredProducts.slice(0, 8);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title="GlamMarket - Premium Beauty Marketplace"
        description="Discover curated beauty products from independent sellers. Shop skincare, makeup, haircare, fragrance, wellness, and fashion with transparent pricing and commission transparency."
      />
      <Header />

      <main className="flex-1">
        <Hero />

        <section className="py-8 border-b sticky top-16 z-40 bg-background/95 backdrop-blur">
          <div className="mx-auto max-w-7xl">
            <CategoryPills
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold">
                  {selectedCategory ? selectedCategory : "Featured Products"}
                </h2>
                <p className="text-muted-foreground mt-1">
                  Discover curated beauty from independent sellers
                </p>
              </div>
              <Link href="/products">
                <Button variant="ghost" data-testid="button-view-all">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            <ProductGrid
              products={featuredProducts}
              isLoading={isLoading}
              emptyMessage="Check back soon for amazing products from our sellers"
            />
          </div>
        </section>

        <AffiliatePicks 
          limit={6}
          title="Top Picks from Amazon"
          subtitle="Shop these curated beauty products from Amazon"
        />

        <section className="py-16 bg-muted/50">
          <div className="mx-auto max-w-7xl px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                How GlamMarket Works
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                A transparent marketplace connecting beauty lovers with
                independent sellers
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <HowItWorksCard
                step={1}
                title="Discover Products"
                description="Browse curated beauty products from vetted independent sellers across skincare, makeup, and more."
              />
              <HowItWorksCard
                step={2}
                title="Shop Securely"
                description="Make purchases with confidence through our secure payment system with buyer protection."
              />
              <HowItWorksCard
                step={3}
                title="Support Sellers"
                description="88% of your purchase goes directly to the seller with our transparent 12% commission model."
              />
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="grid md:grid-cols-3 gap-8">
              <StatCard
                icon={Users}
                value="2,000+"
                label="Independent Sellers"
              />
              <StatCard
                icon={Package}
                value="50,000+"
                label="Beauty Products"
              />
              <StatCard
                icon={TrendingUp}
                value="12%"
                label="Transparent Commission"
              />
            </div>
          </div>
        </section>

        <QRCodeSection />

        <FAQSection />

        <section className="py-16 bg-primary text-primary-foreground">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to Start Your Beauty Business?
            </h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Join thousands of independent sellers on GlamMarket. Low
              commission, powerful tools, and a community of beauty enthusiasts.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/register?role=seller">
                <Button
                  size="lg"
                  variant="secondary"
                  data-testid="button-cta-sell"
                >
                  Start Selling Today
                </Button>
              </Link>
              <Link href="/products">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10"
                  data-testid="button-cta-shop"
                >
                  Shop Products
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function HowItWorksCard({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <Card className="text-center">
      <CardContent className="pt-8 pb-6">
        <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold mx-auto mb-4">
          {step}
        </div>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Users;
  value: string;
  label: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6 flex flex-col items-center text-center">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <p className="text-3xl font-bold mb-1">{value}</p>
        <p className="text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
