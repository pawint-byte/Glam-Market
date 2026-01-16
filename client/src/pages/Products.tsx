import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Header } from "@/components/Header";
import { CategoryPills } from "@/components/CategoryPills";
import { ProductGrid } from "@/components/ProductGrid";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Product } from "@shared/schema";
import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, Check, ShoppingBag } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";

type SortOption = "newest" | "price-low" | "price-high" | "popular";

export default function Products() {
  const searchParams = useSearch();
  const params = new URLSearchParams(searchParams);
  const initialCategory = params.get("category");

  const [, navigate] = useLocation();
  const { isAuthenticated, isBuyer } = useAuth();
  const { toast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [purchaseProduct, setPurchaseProduct] = useState<Product | null>(null);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const orderMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await apiRequest("POST", "/api/orders", { productId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order Placed!",
        description: "Your order has been successfully placed.",
      });
      setPurchaseProduct(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Order Failed",
        description: error.message,
        variant: "destructive",
      });
    },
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
    if (!isAuthenticated) {
      toast({
        title: "Sign in Required",
        description: "Please sign in as a buyer to make purchases.",
      });
      navigate("/login");
      return;
    }

    if (!isBuyer) {
      toast({
        title: "Buyers Only",
        description: "Only buyers can make purchases. Sign in as a buyer.",
        variant: "destructive",
      });
      return;
    }

    setPurchaseProduct(product);
  };

  const confirmPurchase = () => {
    if (purchaseProduct) {
      orderMutation.mutate(purchaseProduct.id);
    }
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

      <Dialog open={!!purchaseProduct} onOpenChange={() => setPurchaseProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Confirm Purchase
            </DialogTitle>
            <DialogDescription>
              You're about to purchase this product
            </DialogDescription>
          </DialogHeader>

          {purchaseProduct && (
            <div className="space-y-4">
              <div className="flex gap-4 p-4 bg-muted rounded-lg">
                <div className="h-16 w-16 rounded-md overflow-hidden bg-accent flex-shrink-0">
                  {purchaseProduct.imageUrl ? (
                    <img
                      src={purchaseProduct.imageUrl}
                      alt={purchaseProduct.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center">
                      <span className="text-lg font-bold text-primary/30">
                        {purchaseProduct.title[0]}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold truncate">
                    {purchaseProduct.title}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    by {purchaseProduct.sellerName}
                  </p>
                  <p className="font-bold text-lg mt-1">
                    {formatPrice(purchaseProduct.price)}
                  </p>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                <p>
                  12% commission ({formatPrice(purchaseProduct.price * 0.12)})
                  goes to GlamMarket. The seller receives{" "}
                  {formatPrice(purchaseProduct.price * 0.88)}.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseProduct(null)}>
              Cancel
            </Button>
            <Button
              onClick={confirmPurchase}
              disabled={orderMutation.isPending}
              data-testid="button-confirm-purchase"
            >
              {orderMutation.isPending ? (
                "Processing..."
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Confirm Purchase
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
