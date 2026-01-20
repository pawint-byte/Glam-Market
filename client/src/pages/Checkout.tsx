import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ShoppingBag, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { isAuthenticated, isBuyer } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderIds, setOrderIds] = useState<string[]>([]);

  const orderMutation = useMutation({
    mutationFn: async () => {
      const orders = [];
      for (const item of items) {
        for (let i = 0; i < item.quantity; i++) {
          const res = await apiRequest("POST", "/api/orders", { productId: item.product.id });
          const data = await res.json();
          orders.push(data);
        }
      }
      return orders;
    },
    onSuccess: (orders) => {
      setOrderIds(orders.map((o) => o.orderId));
      setOrderComplete(true);
      clearCart();
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order Placed Successfully!",
        description: `${orders.length} item(s) ordered. Thank you for your purchase!`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Order Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  if (!isBuyer) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <Card className="max-w-md w-full text-center p-8">
            <h2 className="text-xl font-semibold mb-2">Buyers Only</h2>
            <p className="text-muted-foreground mb-6">
              Switch to a buyer account to make purchases.
            </p>
            <Button onClick={() => navigate("/products")}>Back to Products</Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <Card className="max-w-md w-full text-center p-8">
            <CheckCircle className="h-16 w-16 mx-auto text-green-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
            <p className="text-muted-foreground mb-6">
              Thank you for your purchase. You can view your orders in your account.
            </p>
            <div className="space-y-2 mb-6">
              {orderIds.slice(0, 3).map((id) => (
                <p key={id} className="text-sm text-muted-foreground">
                  Order #{id.slice(0, 8).toUpperCase()}
                </p>
              ))}
              {orderIds.length > 3 && (
                <p className="text-sm text-muted-foreground">
                  +{orderIds.length - 3} more orders
                </p>
              )}
            </div>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => navigate("/orders")} data-testid="button-view-orders">
                View Orders
              </Button>
              <Button onClick={() => navigate("/products")} data-testid="button-continue-shopping">
                Continue Shopping
              </Button>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <Card className="max-w-md w-full text-center p-8">
            <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">
              Add some products to your cart before checking out.
            </p>
            <Button onClick={() => navigate("/products")}>Browse Products</Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Button
            variant="ghost"
            className="mb-6"
            onClick={() => navigate("/cart")}
            data-testid="button-back-cart"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Cart
          </Button>

          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex justify-between items-center py-2 border-b last:border-0"
                  data-testid={`checkout-item-${item.product.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded overflow-hidden bg-secondary">
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-medium">{item.product.title}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-medium">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>
              ))}

              <div className="pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Platform Fee (included)</span>
                  <span>12%</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between font-bold text-xl">
                    <span>Total</span>
                    <span data-testid="text-checkout-total">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                size="lg"
                onClick={() => orderMutation.mutate()}
                disabled={orderMutation.isPending}
                data-testid="button-place-order"
              >
                {orderMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Place Order - ${formatPrice(total)}`
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
