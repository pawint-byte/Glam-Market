import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { Header } from "@/components/Header";
import { CategoryPills } from "@/components/CategoryPills";
import { ProductGrid } from "@/components/ProductGrid";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product } from "@shared/schema";
import { useState, useMemo } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";

type SortOption = "newest" | "price-low" | "price-high" | "popular";

export default function Products() {
  const searchParams = useSearch();
  const params = new URLSearchParams(searchParams);
  const initialCategory = params.get("category");

  const { addItem } = useCart();
  const { toast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = useMemo(() => {
    let filtered = products;

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.sellerName.toLowerCase().includes(query)
      );
    }

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
      default:
        break;
    }

    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = (product: Product) => {
    addItem(product);
    toast({
      title: "Added to Cart",
      description: `${product.title} has been added to your cart.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title="Shop Beauty Products"
        description="Browse our collection of premium beauty and fashion products. Shop skincare, makeup, haircare, fragrance, wellness, t-shirts, hoodies, and pants from independent sellers."
      />
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-muted/30 border-b">
          <div className="mx-auto max-w-7xl px-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Shop Beauty Products
            </h1>
            <p className="text-muted-foreground">
              Discover curated products from independent sellers
            </p>
          </div>
        </section>

        <section className="py-4 border-b sticky top-16 z-40 bg-background/95 backdrop-blur">
          <div className="mx-auto max-w-7xl">
            <CategoryPills
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </section>

        <section className="py-8">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>

              <div className="flex items-center gap-4">
                <Select
                  value={sortBy}
                  onValueChange={(v) => setSortBy(v as SortOption)}
                >
                  <SelectTrigger
                    className="w-[180px]"
                    data-testid="select-sort"
                  >
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="popular">Most Popular</SelectItem>
                  </SelectContent>
                </Select>

                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  {filteredProducts.length} products
                </span>
              </div>
            </div>

            <ProductGrid
              products={filteredProducts}
              isLoading={isLoading}
              onAddToCart={handleAddToCart}
              emptyMessage="No products match your search. Try different filters."
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
