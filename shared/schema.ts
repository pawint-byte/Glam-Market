import { z } from "zod";

// User roles
export const userRoles = ["buyer", "seller"] as const;
export type UserRole = typeof userRoles[number];

// User schema
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionTier?: "free" | "basic" | "pro" | "premium";
  subscriptionStatus?: "active" | "cancelled" | "past_due" | "trialing";
}

// Subscription tier details
export const subscriptionTiers = {
  free: {
    name: "Free",
    price: 0,
    productLimit: 10,
    commissionRate: 0.12,
    features: ["List up to 10 products", "Standard support", "12% commission"],
  },
  basic: {
    name: "Basic",
    price: 9.99,
    productLimit: 50,
    commissionRate: 0.10,
    features: ["List up to 50 products", "Priority support", "10% commission", "Basic analytics"],
  },
  pro: {
    name: "Pro",
    price: 29.99,
    productLimit: 200,
    commissionRate: 0.08,
    features: ["List up to 200 products", "Premium support", "8% commission", "Advanced analytics", "Featured listings"],
  },
  premium: {
    name: "Premium",
    price: 79.99,
    productLimit: -1,
    commissionRate: 0.05,
    features: ["Unlimited products", "Dedicated support", "5% commission", "Full analytics suite", "Priority featured listings", "Custom storefront"],
  },
} as const;

export type SubscriptionTier = keyof typeof subscriptionTiers;

export const insertUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(userRoles),
});

export type InsertUser = z.infer<typeof insertUserSchema>;

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginCredentials = z.infer<typeof loginSchema>;

// Product schema
export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  sellerId: string;
  sellerName: string;
}

export const productCategories = [
  "Skincare",
  "Makeup",
  "Haircare",
  "Fragrance",
  "Wellness",
  "T-Shirts",
  "Hoodies",
  "Pants",
] as const;

export type ProductCategory = typeof productCategories[number];

export const insertProductSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("Price must be positive"),
  imageUrl: z.string().url("Invalid image URL").or(z.string().min(1)),
  category: z.string().min(1, "Category is required"),
});

export type InsertProduct = z.infer<typeof insertProductSchema>;

// Order schema
export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  productId: string;
  productTitle: string;
  amount: number;
  commission: number;
  sellerGets: number;
  status: "pending" | "paid" | "completed" | "cancelled";
  paymentStatus: "unpaid" | "paid" | "refunded";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  createdAt: string;
}

export const insertOrderSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;

// Checkout session schema
export interface CartItem {
  productId: string;
  quantity: number;
}

export const createCheckoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive(),
  })).min(1, "Cart cannot be empty"),
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;

// Auth response
export interface AuthResponse {
  token: string;
  user: Omit<User, "password">;
}

// API types
export interface ProductWithSeller extends Product {
  seller?: {
    id: string;
    name: string;
  };
}

// Event types for registries
export const eventTypes = [
  "Birthday Party",
  "Wedding",
  "Baby Shower",
  "Bridal Shower",
  "Graduation",
  "Housewarming",
  "Anniversary",
  "Holiday",
  "Other",
] as const;

export type EventType = typeof eventTypes[number];

// Registry schema
export interface Registry {
  id: string;
  userId: string;
  title: string;
  eventType: EventType;
  eventDate?: string;
  description?: string;
  shareCode: string;
  createdAt: string;
}

export const insertRegistrySchema = z.object({
  title: z.string().min(1, "Title is required"),
  eventType: z.enum(eventTypes),
  eventDate: z.string().optional(),
  description: z.string().optional(),
});

export type InsertRegistry = z.infer<typeof insertRegistrySchema>;

// Registry item schema
export interface RegistryItem {
  id: string;
  registryId: string;
  title: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  externalUrl?: string;
  quantity: number;
  quantityReceived: number;
  priority: "low" | "medium" | "high";
  createdAt: string;
}

export const insertRegistryItemSchema = z.object({
  title: z.string().min(1, "Item title is required"),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  externalUrl: z.string().url().optional().or(z.literal("")),
  quantity: z.number().int().positive().default(1),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export type InsertRegistryItem = z.infer<typeof insertRegistryItemSchema>;

// Registry share invitation
export interface RegistryInvitation {
  id: string;
  registryId: string;
  email: string;
  sentAt: string;
  status: "pending" | "viewed";
}

export const sendInvitationSchema = z.object({
  emails: z.array(z.string().email()).min(1, "At least one email is required"),
  message: z.string().optional(),
});

export type SendInvitationInput = z.infer<typeof sendInvitationSchema>;

// Contact form schema
export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const insertContactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export type InsertContact = z.infer<typeof insertContactSchema>;

// Affiliate platforms
export const affiliatePlatforms = [
  "amazon",
  "etsy",
  "sephora",
  "ulta",
  "target",
  "walmart",
] as const;

export type AffiliatePlatform = typeof affiliatePlatforms[number];

// Affiliate platform configuration
export interface AffiliatePlatformConfig {
  id: string;
  platform: AffiliatePlatform;
  affiliateTag: string;
  commissionRate: number;
  cookieDuration: string;
  isActive: boolean;
}

export const insertAffiliatePlatformConfigSchema = z.object({
  platform: z.enum(affiliatePlatforms),
  affiliateTag: z.string().min(1, "Affiliate tag is required"),
  commissionRate: z.number().min(0).max(100),
  cookieDuration: z.string().optional(),
  isActive: z.boolean().default(true),
});

export type InsertAffiliatePlatformConfig = z.infer<typeof insertAffiliatePlatformConfigSchema>;

// Affiliate product schema
export interface AffiliateProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  platform: AffiliatePlatform;
  originalUrl: string;
  affiliateUrl: string;
  asin?: string;
  isActive: boolean;
  clicks: number;
  createdAt: string;
}

export const insertAffiliateProductSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("Price must be positive"),
  imageUrl: z.string().url("Invalid image URL"),
  category: z.string().min(1, "Category is required"),
  platform: z.enum(affiliatePlatforms),
  originalUrl: z.string().url("Invalid product URL"),
  asin: z.string().optional(),
  isActive: z.boolean().default(true),
});

export type InsertAffiliateProduct = z.infer<typeof insertAffiliateProductSchema>;
