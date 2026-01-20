import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { CheckCircle, Loader2, XCircle } from "lucide-react";

interface VerifyResponse {
  success: boolean;
  paymentStatus: string;
  orderCount?: number;
}

export default function CheckoutSuccess() {
  const searchParams = useSearch();
  const params = new URLSearchParams(searchParams);
  const sessionId = params.get("session_id");
  const [, navigate] = useLocation();
  const { clearCart } = useCart();
  const [cleared, setCleared] = useState(false);

  const { data, isLoading, error } = useQuery<VerifyResponse>({
    queryKey: ["/api/checkout/verify", sessionId],
    queryFn: async () => {
      const res = await fetch(`/api/checkout/verify/${sessionId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!res.ok) {
        throw new Error("Failed to verify checkout");
      }
      return res.json();
    },
    enabled: !!sessionId,
  });

  useEffect(() => {
    if (data?.success && !cleared) {
      clearCart();
      setCleared(true);
    }
  }, [data, cleared, clearCart]);

  if (!sessionId) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <Card className="max-w-md w-full text-center p-8">
            <XCircle className="h-16 w-16 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-semibold mb-2">Invalid Session</h2>
            <p className="text-muted-foreground mb-6">
              No checkout session found.
            </p>
            <Button onClick={() => navigate("/products")}>Browse Products</Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <Card className="max-w-md w-full text-center p-8">
            <Loader2 className="h-16 w-16 mx-auto text-primary mb-4 animate-spin" />
            <h2 className="text-xl font-semibold mb-2">Verifying Payment...</h2>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment.
            </p>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data?.success) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-12 px-4">
          <Card className="max-w-md w-full text-center p-8">
            <XCircle className="h-16 w-16 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-semibold mb-2">Payment Not Completed</h2>
            <p className="text-muted-foreground mb-6">
              Your payment was not completed. Please try again.
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => navigate("/cart")}>
                Back to Cart
              </Button>
              <Button onClick={() => navigate("/products")}>
                Continue Shopping
              </Button>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <Card className="max-w-md w-full text-center p-8">
          <CheckCircle className="h-16 w-16 mx-auto text-green-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
          <p className="text-muted-foreground mb-6">
            Thank you for your purchase. Your order has been confirmed and you will receive a confirmation email shortly.
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            {data.orderCount} item(s) ordered
          </p>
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
