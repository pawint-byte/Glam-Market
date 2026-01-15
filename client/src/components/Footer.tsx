import { Link } from "wouter";
import { ShoppingBag, Shield, CreditCard, Award } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4">
        <div className="py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-primary" />
              <span className="font-semibold text-lg">GlamMarket</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Discover curated beauty products from independent sellers with
              transparent pricing and secure payments.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/products" className="hover:text-foreground">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?category=Skincare" className="hover:text-foreground">
                  Skincare
                </Link>
              </li>
              <li>
                <Link href="/products?category=Makeup" className="hover:text-foreground">
                  Makeup
                </Link>
              </li>
              <li>
                <Link href="/products?category=Haircare" className="hover:text-foreground">
                  Haircare
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Sellers</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/register?role=seller" className="hover:text-foreground">
                  Start Selling
                </Link>
              </li>
              <li>
                <span>12% Commission Rate</span>
              </li>
              <li>
                <span>Seller Dashboard</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Trust & Safety</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground">
                <Shield className="h-4 w-4 text-primary" />
                Secure Payments
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <CreditCard className="h-4 w-4 text-primary" />
                Protected Transactions
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <Award className="h-4 w-4 text-primary" />
                Vetted Sellers
              </li>
            </ul>
          </div>
        </div>

        <div className="py-6 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} GlamMarket. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
