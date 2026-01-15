import { Link, useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { insertUserSchema, type InsertUser, type AuthResponse, type UserRole } from "@shared/schema";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, UserPlus, ShoppingCart, Store } from "lucide-react";
import { useState } from "react";

export default function Register() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const params = new URLSearchParams(searchParams);
  const initialRole = (params.get("role") as UserRole) || "buyer";

  const { login } = useAuth();
  const { toast } = useToast();
  const [role, setRole] = useState<UserRole>(initialRole);

  const form = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
      role: initialRole,
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const res = await apiRequest("POST", "/api/register", data);
      return res.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      login(data.token, data.user);
      toast({
        title: "Welcome to GlamMarket!",
        description: `Your ${data.user.role} account has been created.`,
      });
      if (data.user.role === "seller") {
        navigate("/dashboard");
      } else {
        navigate("/products");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertUser) => {
    registerMutation.mutate({ ...data, role });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <div className="flex justify-center mb-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>
              Join GlamMarket as a buyer or seller
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <Tabs
              value={role}
              onValueChange={(v) => setRole(v as UserRole)}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="buyer"
                  className="gap-2"
                  data-testid="tab-buyer"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Buyer
                </TabsTrigger>
                <TabsTrigger
                  value="seller"
                  className="gap-2"
                  data-testid="tab-seller"
                >
                  <Store className="h-4 w-4" />
                  Seller
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="p-3 rounded-lg bg-muted text-sm text-muted-foreground">
              {role === "buyer" ? (
                <p>
                  As a buyer, you can browse and purchase curated beauty products
                  from independent sellers.
                </p>
              ) : (
                <p>
                  As a seller, you can list your beauty products and reach
                  thousands of customers. Just 12% commission on sales.
                </p>
              )}
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {role === "seller" ? "Store Name" : "Full Name"}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={
                            role === "seller"
                              ? "Your Beauty Store"
                              : "Jane Smith"
                          }
                          data-testid="input-name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="At least 6 characters"
                          data-testid="input-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={registerMutation.isPending}
                  data-testid="button-register"
                >
                  {registerMutation.isPending ? (
                    "Creating account..."
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Create {role === "seller" ? "Seller" : "Buyer"} Account
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <div className="text-center text-sm">
              <span className="text-muted-foreground">
                Already have an account?{" "}
              </span>
              <Link
                href="/login"
                className="text-primary hover:underline font-medium"
                data-testid="link-login"
              >
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
