import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { subscriptionTiers } from "@shared/schema";
import { Check, Crown, Sparkles, Zap, Loader2, Settings } from "lucide-react";

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  metadata: {
    tier: string;
    features: string;
  };
  prices: Array<{
    id: string;
    unit_amount: number;
    currency: string;
    recurring: { interval: string };
  }>;
}

interface UserSubscription {
  tier: string;
  status: string | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
}

export default function Subscription() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const isSeller = user?.role === "seller";
  const isLoggedIn = !!token;

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("success") === "true") {
      const tier = params.get("tier");
      toast({
        title: "Subscription Activated!",
        description: `Welcome to the ${tier || "premium"} plan. Enjoy your new benefits!`,
      });
    } else if (params.get("cancelled") === "true") {
      toast({
        title: "Checkout Cancelled",
        description: "Your subscription was not changed.",
        variant: "destructive",
      });
    }
  }, [searchString, toast]);

  const { data: plans = [], isLoading: plansLoading } = useQuery<SubscriptionPlan[]>({
    queryKey: ["/api/subscription-plans"],
    select: (data: any) => data.plans || [],
  });

  const { data: subscription, isLoading: subLoading } = useQuery<UserSubscription>({
    queryKey: ["/api/my-subscription"],
    enabled: !!token,
  });

  const checkoutMutation = useMutation({
    mutationFn: async ({ priceId, tier }: { priceId: string; tier: string }) => {
      const res = await apiRequest("POST", "/api/create-checkout-session", { priceId, tier });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        setIsRedirecting(true);
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/create-portal-session", {});
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case "basic":
        return <Sparkles className="h-6 w-6" />;
      case "pro":
        return <Zap className="h-6 w-6" />;
      case "premium":
        return <Crown className="h-6 w-6" />;
      default:
        return <Sparkles className="h-6 w-6" />;
    }
  };

  const currentTier = subscription?.tier || "free";
  const hasActiveSubscription = subscription?.status === "active";

  if (plansLoading || subLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Seller Subscription Plans</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upgrade your seller account to list more products and pay lower commission rates.
              All plans include access to our marketplace platform.
            </p>
            
            {hasActiveSubscription && (
              <div className="mt-6 flex justify-center gap-4">
                <Badge variant="secondary" className="text-base px-4 py-2">
                  Current Plan: {currentTier.charAt(0).toUpperCase() + currentTier.slice(1)}
                </Badge>
                <Button 
                  variant="outline" 
                  onClick={() => portalMutation.mutate()}
                  disabled={portalMutation.isPending}
                  data-testid="button-manage-subscription"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Subscription
                </Button>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className={currentTier === "free" ? "border-primary" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Free</CardTitle>
                  {currentTier === "free" && (
                    <Badge variant="default">Current</Badge>
                  )}
                </div>
                <CardDescription>Get started with selling</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <span className="text-4xl font-bold">$0</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="space-y-3">
                  {subscriptionTiers.free.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                {!isLoggedIn ? (
                  <Button variant="outline" className="w-full" onClick={() => navigate("/login")} data-testid="button-free-signin">
                    Sign In
                  </Button>
                ) : currentTier === "free" ? (
                  <Button variant="outline" className="w-full" disabled data-testid="button-free-current">
                    Current Plan
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" disabled data-testid="button-free-tier">
                    Free Tier
                  </Button>
                )}
              </CardFooter>
            </Card>

            {plans.map((plan) => {
              const tier = plan.metadata?.tier || "basic";
              const features = plan.metadata?.features 
                ? JSON.parse(plan.metadata.features)
                : subscriptionTiers[tier as keyof typeof subscriptionTiers]?.features || [];
              const price = plan.prices?.[0];
              const isCurrentPlan = currentTier === tier;

              return (
                <Card 
                  key={plan.id} 
                  className={`relative ${tier === "pro" ? "border-primary shadow-lg" : ""} ${isCurrentPlan ? "border-primary" : ""}`}
                >
                  {tier === "pro" && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary">Most Popular</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getTierIcon(tier)}
                        <CardTitle>{plan.name.replace(" Plan", "")}</CardTitle>
                      </div>
                      {isCurrentPlan && (
                        <Badge variant="default">Current</Badge>
                      )}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6">
                      <span className="text-4xl font-bold">
                        ${price ? (price.unit_amount / 100).toFixed(0) : "0"}
                      </span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    <ul className="space-y-3">
                      {features.map((feature: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    {isCurrentPlan ? (
                      <Button variant="outline" className="w-full" disabled>
                        Current Plan
                      </Button>
                    ) : !isLoggedIn ? (
                      <Button
                        className="w-full"
                        variant={tier === "pro" ? "default" : "secondary"}
                        onClick={() => navigate("/login")}
                        data-testid={`button-subscribe-${tier}`}
                      >
                        Sign In to Subscribe
                      </Button>
                    ) : !isSeller ? (
                      <Button
                        className="w-full"
                        variant={tier === "pro" ? "default" : "secondary"}
                        onClick={() => navigate("/register")}
                        data-testid={`button-subscribe-${tier}`}
                      >
                        Become a Seller
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        variant={tier === "pro" ? "default" : "secondary"}
                        onClick={() => price && checkoutMutation.mutate({ priceId: price.id, tier })}
                        disabled={!price || checkoutMutation.isPending || isRedirecting}
                        data-testid={`button-subscribe-${tier}`}
                      >
                        {checkoutMutation.isPending || isRedirecting ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : null}
                        Subscribe
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          <div className="mt-12 text-center text-muted-foreground">
            <p className="text-sm">
              All subscriptions are billed monthly. You can cancel or change your plan at any time.
              <br />
              Commission rates apply to all sales made through the marketplace.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
