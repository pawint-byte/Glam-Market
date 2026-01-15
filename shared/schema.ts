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
}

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
  status: "pending" | "completed" | "cancelled";
  createdAt: string;
}

export const insertOrderSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;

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
