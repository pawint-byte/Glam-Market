import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  insertUserSchema,
  loginSchema,
  insertProductSchema,
  insertOrderSchema,
  subscriptionTiers,
  insertRegistrySchema,
  insertRegistryItemSchema,
  sendInvitationSchema,
  insertContactSchema,
  insertAffiliateProductSchema,
  insertAffiliatePlatformConfigSchema,
  affiliatePlatforms,
  createCheckoutSchema,
  type AffiliatePlatform,
} from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { db } from "./db";
import { sql } from "drizzle-orm";

const JWT_SECRET = process.env.SESSION_SECRET || "glammarket-secret-key";

interface JWTPayload {
  id: string;
  role: "buyer" | "seller";
}

interface AuthRequest extends Request {
  user?: JWTPayload;
}

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.header("Authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "No authentication token provided" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function sellerOnly(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== "seller") {
    return res.status(403).json({ message: "This action is only available for sellers" });
  }
  next();
}

function buyerOnly(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== "buyer") {
    return res.status(403).json({ message: "This action is only available for buyers" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/register", async (req: Request, res: Response) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }

      const { email, password, name, role } = result.data;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        name,
        role,
      });

      const token = jwt.sign(
        { id: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  app.post("/api/login", async (req: Request, res: Response) => {
    try {
      const result = loginSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }

      const { email, password } = result.data;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Failed to log in" });
    }
  });

  app.get("/api/products", async (_req: Request, res: Response) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      console.error("Get products error:", error);
      res.status(500).json({ message: "Failed to get products" });
    }
  });

  app.get("/api/products/my", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const products = await storage.getProductsBySeller(req.user!.id);
      res.json(products);
    } catch (error) {
      console.error("Get my products error:", error);
      res.status(500).json({ message: "Failed to get products" });
    }
  });

  app.get("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Get product error:", error);
      res.status(500).json({ message: "Failed to get product" });
    }
  });

  app.post("/api/products", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertProductSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }

      const seller = await storage.getUser(req.user!.id);
      if (!seller) {
        return res.status(404).json({ message: "Seller not found" });
      }

      const product = await storage.createProduct(
        result.data,
        req.user!.id,
        seller.name
      );

      res.json(product);
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.get("/api/orders", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      let orders;
      if (req.user!.role === "buyer") {
        orders = await storage.getOrdersByBuyer(req.user!.id);
      } else {
        orders = await storage.getOrdersBySeller(req.user!.id);
      }
      res.json(orders);
    } catch (error) {
      console.error("Get orders error:", error);
      res.status(500).json({ message: "Failed to get orders" });
    }
  });

  app.get("/api/orders/seller", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const orders = await storage.getOrdersBySeller(req.user!.id);
      res.json(orders);
    } catch (error) {
      console.error("Get seller orders error:", error);
      res.status(500).json({ message: "Failed to get orders" });
    }
  });

  app.post("/api/orders", authMiddleware, buyerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertOrderSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }

      const { productId } = result.data;

      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const buyer = await storage.getUser(req.user!.id);
      if (!buyer) {
        return res.status(404).json({ message: "Buyer not found" });
      }

      const order = await storage.createOrder(
        req.user!.id,
        buyer.name,
        product
      );

      res.json({
        orderId: order.id,
        total: order.amount,
        commission: order.commission,
        sellerGets: order.sellerGets,
        status: order.status,
      });
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/stripe/publishable-key", async (_req: Request, res: Response) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Get publishable key error:", error);
      res.status(500).json({ message: "Failed to get Stripe publishable key" });
    }
  });

  // Create Stripe Checkout Session for product purchases
  app.post("/api/checkout/create-session", authMiddleware, buyerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = createCheckoutSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }

      const { items } = result.data;
      const buyer = await storage.getUser(req.user!.id);
      if (!buyer) {
        return res.status(404).json({ message: "Buyer not found" });
      }

      // Fetch all products and validate
      const lineItems = [];
      const productsForOrder = [];
      
      for (const item of items) {
        const product = await storage.getProduct(item.productId);
        if (!product) {
          return res.status(404).json({ message: `Product ${item.productId} not found` });
        }
        
        for (let i = 0; i < item.quantity; i++) {
          productsForOrder.push(product);
        }
        
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.title,
              description: product.description.substring(0, 500),
              images: product.imageUrl ? [product.imageUrl] : [],
            },
            unit_amount: Math.round(product.price * 100), // Convert to cents
          },
          quantity: item.quantity,
        });
      }

      const stripe = await getUncachableStripeClient();
      
      // Determine base URL from host header or use protocol + host
      const protocol = req.secure || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
      const host = req.headers.host || 'localhost:5000';
      const baseUrl = `${protocol}://${host}`;
      
      // Create checkout session with card and crypto (stablecoin) payment options
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card', 'crypto'],
        line_items: lineItems,
        mode: 'payment',
        success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/cart`,
        customer_email: buyer.email,
        metadata: {
          buyerId: req.user!.id,
          buyerName: buyer.name,
        },
      });

      // Create orders with pending status linked to session
      const orderIds = [];
      for (const product of productsForOrder) {
        const order = await storage.createOrder(
          req.user!.id,
          buyer.name,
          product,
          session.id
        );
        orderIds.push(order.id);
      }

      res.json({ 
        sessionId: session.id, 
        url: session.url,
        orderIds,
      });
    } catch (error) {
      console.error("Create checkout session error:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  // Verify checkout session and update orders
  app.get("/api/checkout/verify/:sessionId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const { sessionId } = req.params;
      
      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      
      // Security: Verify the session belongs to the requesting user
      const sessionBuyerId = session.metadata?.buyerId;
      if (sessionBuyerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized to access this session" });
      }
      
      if (session.payment_status === 'paid') {
        // Update all orders linked to this session (only if they belong to this user)
        const orders = await storage.getOrdersByStripeSession(sessionId);
        let updatedCount = 0;
        for (const order of orders) {
          if (order.buyerId === req.user!.id) {
            await storage.updateOrderPayment(order.id, session.payment_intent as string);
            updatedCount++;
          }
        }
        
        res.json({ 
          success: true, 
          paymentStatus: session.payment_status,
          orderCount: updatedCount,
        });
      } else {
        res.json({ 
          success: false, 
          paymentStatus: session.payment_status,
        });
      }
    } catch (error) {
      console.error("Verify checkout error:", error);
      res.status(500).json({ message: "Failed to verify checkout" });
    }
  });

  app.get("/api/subscription-plans", async (_req: Request, res: Response) => {
    try {
      const result = await db.execute(sql`
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring
        FROM stripe.products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        WHERE p.active = true
        ORDER BY pr.unit_amount ASC
      `);
      
      const productsMap = new Map();
      for (const row of result.rows as any[]) {
        if (!productsMap.has(row.product_id)) {
          productsMap.set(row.product_id, {
            id: row.product_id,
            name: row.product_name,
            description: row.product_description,
            metadata: row.product_metadata,
            prices: []
          });
        }
        if (row.price_id) {
          productsMap.get(row.product_id).prices.push({
            id: row.price_id,
            unit_amount: row.unit_amount,
            currency: row.currency,
            recurring: row.recurring,
          });
        }
      }

      res.json({ plans: Array.from(productsMap.values()) });
    } catch (error) {
      console.error("Get subscription plans error:", error);
      res.json({ plans: [] });
    }
  });

  app.get("/api/my-subscription", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        tier: user.subscriptionTier || "free",
        status: user.subscriptionStatus || null,
        stripeCustomerId: user.stripeCustomerId || null,
        stripeSubscriptionId: user.stripeSubscriptionId || null,
      });
    } catch (error) {
      console.error("Get subscription error:", error);
      res.status(500).json({ message: "Failed to get subscription" });
    }
  });

  app.post("/api/create-checkout-session", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const { priceId, tier } = req.body;
      
      if (!priceId) {
        return res.status(400).json({ message: "Price ID is required" });
      }

      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const stripe = await getUncachableStripeClient();

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
          metadata: { userId: user.id },
        });
        await storage.updateUserStripeInfo(user.id, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card', 'crypto'],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        success_url: `${baseUrl}/subscription?success=true&tier=${tier}`,
        cancel_url: `${baseUrl}/subscription?cancelled=true`,
        metadata: { userId: user.id, tier },
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Create checkout session error:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post("/api/create-portal-session", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user || !user.stripeCustomerId) {
        return res.status(400).json({ message: "No subscription found" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;

      const session = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: `${baseUrl}/subscription`,
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Create portal session error:", error);
      res.status(500).json({ message: "Failed to create portal session" });
    }
  });

  app.get("/api/subscription-tiers", (_req: Request, res: Response) => {
    res.json(subscriptionTiers);
  });

  // Registry routes
  app.get("/api/registries", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const registries = await storage.getRegistriesByUser(req.user!.id);
      res.json(registries);
    } catch (error) {
      console.error("Get registries error:", error);
      res.status(500).json({ message: "Failed to get registries" });
    }
  });

  app.get("/api/registries/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const registry = await storage.getRegistry(req.params.id);
      if (!registry) {
        return res.status(404).json({ message: "Registry not found" });
      }
      if (registry.userId !== req.user!.id) {
        return res.status(403).json({ message: "Not authorized to view this registry" });
      }
      const items = await storage.getRegistryItems(registry.id);
      res.json({ registry, items });
    } catch (error) {
      console.error("Get registry error:", error);
      res.status(500).json({ message: "Failed to get registry" });
    }
  });

  app.post("/api/registries", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertRegistrySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      const registry = await storage.createRegistry(result.data, req.user!.id);
      res.json(registry);
    } catch (error) {
      console.error("Create registry error:", error);
      res.status(500).json({ message: "Failed to create registry" });
    }
  });

  app.put("/api/registries/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const registry = await storage.getRegistry(req.params.id);
      if (!registry) {
        return res.status(404).json({ message: "Registry not found" });
      }
      if (registry.userId !== req.user!.id) {
        return res.status(403).json({ message: "Not authorized to update this registry" });
      }
      const result = insertRegistrySchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      const updated = await storage.updateRegistry(req.params.id, result.data);
      res.json(updated);
    } catch (error) {
      console.error("Update registry error:", error);
      res.status(500).json({ message: "Failed to update registry" });
    }
  });

  app.delete("/api/registries/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const registry = await storage.getRegistry(req.params.id);
      if (!registry) {
        return res.status(404).json({ message: "Registry not found" });
      }
      if (registry.userId !== req.user!.id) {
        return res.status(403).json({ message: "Not authorized to delete this registry" });
      }
      await storage.deleteRegistry(req.params.id);
      res.json({ message: "Registry deleted" });
    } catch (error) {
      console.error("Delete registry error:", error);
      res.status(500).json({ message: "Failed to delete registry" });
    }
  });

  // Registry items routes
  app.post("/api/registries/:registryId/items", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const registry = await storage.getRegistry(req.params.registryId);
      if (!registry) {
        return res.status(404).json({ message: "Registry not found" });
      }
      if (registry.userId !== req.user!.id) {
        return res.status(403).json({ message: "Not authorized to add items to this registry" });
      }
      const result = insertRegistryItemSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      const item = await storage.createRegistryItem(result.data, req.params.registryId);
      res.json(item);
    } catch (error) {
      console.error("Create registry item error:", error);
      res.status(500).json({ message: "Failed to create registry item" });
    }
  });

  app.put("/api/registry-items/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const item = await storage.getRegistryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      const registry = await storage.getRegistry(item.registryId);
      if (!registry || registry.userId !== req.user!.id) {
        return res.status(403).json({ message: "Not authorized to update this item" });
      }
      const result = insertRegistryItemSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      const updated = await storage.updateRegistryItem(req.params.id, result.data);
      res.json(updated);
    } catch (error) {
      console.error("Update registry item error:", error);
      res.status(500).json({ message: "Failed to update registry item" });
    }
  });

  app.delete("/api/registry-items/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const item = await storage.getRegistryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      const registry = await storage.getRegistry(item.registryId);
      if (!registry || registry.userId !== req.user!.id) {
        return res.status(403).json({ message: "Not authorized to delete this item" });
      }
      await storage.deleteRegistryItem(req.params.id);
      res.json({ message: "Item deleted" });
    } catch (error) {
      console.error("Delete registry item error:", error);
      res.status(500).json({ message: "Failed to delete registry item" });
    }
  });

  // Public registry view by share code
  app.get("/api/registry/share/:shareCode", async (req: Request, res: Response) => {
    try {
      const registry = await storage.getRegistryByShareCode(req.params.shareCode);
      if (!registry) {
        return res.status(404).json({ message: "Registry not found" });
      }
      const items = await storage.getRegistryItems(registry.id);
      const user = await storage.getUser(registry.userId);
      res.json({ 
        registry: {
          id: registry.id,
          title: registry.title,
          eventType: registry.eventType,
          eventDate: registry.eventDate,
          description: registry.description,
          ownerName: user?.name || "Anonymous",
        },
        items: items.map(item => ({
          id: item.id,
          title: item.title,
          description: item.description,
          price: item.price,
          imageUrl: item.imageUrl,
          externalUrl: item.externalUrl,
          quantity: item.quantity,
          quantityReceived: item.quantityReceived,
          priority: item.priority,
        }))
      });
    } catch (error) {
      console.error("Get shared registry error:", error);
      res.status(500).json({ message: "Failed to get registry" });
    }
  });

  // Mark item as received (for public view)
  app.post("/api/registry-items/:id/received", async (req: Request, res: Response) => {
    try {
      const { quantity = 1 } = req.body;
      const item = await storage.markItemReceived(req.params.id, quantity);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Mark item received error:", error);
      res.status(500).json({ message: "Failed to mark item as received" });
    }
  });

  // Contact form submission
  app.post("/api/contact", async (req: Request, res: Response) => {
    try {
      const result = insertContactSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      const submission = await storage.createContactSubmission(result.data);
      res.json({ message: "Thank you for your message! We'll get back to you soon.", id: submission.id });
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({ message: "Failed to submit contact form" });
    }
  });

  // ===== AFFILIATE PRODUCTS =====

  // Get all affiliate products (public)
  app.get("/api/affiliate-products", async (req: Request, res: Response) => {
    try {
      const { platform, category } = req.query;
      let products;
      
      if (platform && affiliatePlatforms.includes(platform as AffiliatePlatform)) {
        products = await storage.getAffiliateProductsByPlatform(platform as AffiliatePlatform);
      } else if (category && typeof category === "string") {
        products = await storage.getAffiliateProductsByCategory(category);
      } else {
        products = await storage.getAffiliateProducts();
      }
      
      res.json(products);
    } catch (error) {
      console.error("Get affiliate products error:", error);
      res.status(500).json({ message: "Failed to get affiliate products" });
    }
  });

  // Get single affiliate product (public)
  app.get("/api/affiliate-products/:id", async (req: Request, res: Response) => {
    try {
      const product = await storage.getAffiliateProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Get affiliate product error:", error);
      res.status(500).json({ message: "Failed to get product" });
    }
  });

  // Track affiliate click and redirect (public)
  app.get("/api/affiliate-products/:id/click", async (req: Request, res: Response) => {
    try {
      const product = await storage.incrementAffiliateProductClicks(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ affiliateUrl: product.affiliateUrl, clicks: product.clicks });
    } catch (error) {
      console.error("Track affiliate click error:", error);
      res.status(500).json({ message: "Failed to track click" });
    }
  });

  // Create affiliate product (seller only)
  app.post("/api/affiliate-products", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertAffiliateProductSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      
      const config = await storage.getAffiliatePlatformConfig(result.data.platform);
      let affiliateUrl = result.data.originalUrl;
      
      if (result.data.platform === "amazon") {
        const tag = config?.affiliateTag || process.env.AMAZON_ASSOCIATE_TAG || "pawint-20";
        if (result.data.asin) {
          affiliateUrl = `https://www.amazon.com/dp/${result.data.asin}?tag=${tag}`;
        } else {
          const url = new URL(result.data.originalUrl);
          url.searchParams.set("tag", tag);
          affiliateUrl = url.toString();
        }
      } else if (result.data.platform === "etsy") {
        const etsyPublisherId = config?.affiliateTag || process.env.ETSY_AWIN_PUBLISHER_ID || "2735710";
        const encodedUrl = encodeURIComponent(result.data.originalUrl);
        affiliateUrl = `https://www.awin1.com/cread.php?awinmid=6220&awinaffid=${etsyPublisherId}&ued=${encodedUrl}`;
      }
      
      const product = await storage.createAffiliateProduct(result.data, affiliateUrl);
      res.json(product);
    } catch (error) {
      console.error("Create affiliate product error:", error);
      res.status(500).json({ message: "Failed to create affiliate product" });
    }
  });

  // Update affiliate product (seller only)
  app.patch("/api/affiliate-products/:id", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertAffiliateProductSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      
      const product = await storage.updateAffiliateProduct(req.params.id, result.data);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Update affiliate product error:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  // Delete affiliate product (seller only)
  app.delete("/api/affiliate-products/:id", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteAffiliateProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ message: "Product deleted" });
    } catch (error) {
      console.error("Delete affiliate product error:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // ===== AFFILIATE PLATFORM CONFIGS =====

  // Get all platform configs (seller only)
  app.get("/api/affiliate-configs", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const configs = await storage.getAffiliatePlatformConfigs();
      res.json(configs);
    } catch (error) {
      console.error("Get affiliate configs error:", error);
      res.status(500).json({ message: "Failed to get configs" });
    }
  });

  // Create platform config (seller only)
  app.post("/api/affiliate-configs", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertAffiliatePlatformConfigSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      
      const existingConfig = await storage.getAffiliatePlatformConfig(result.data.platform);
      if (existingConfig) {
        return res.status(400).json({ message: "Config for this platform already exists" });
      }
      
      const config = await storage.createAffiliatePlatformConfig(result.data);
      res.json(config);
    } catch (error) {
      console.error("Create affiliate config error:", error);
      res.status(500).json({ message: "Failed to create config" });
    }
  });

  // Update platform config (seller only)
  app.patch("/api/affiliate-configs/:id", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const result = insertAffiliatePlatformConfigSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: result.error.errors[0]?.message || "Invalid input" 
        });
      }
      
      const config = await storage.updateAffiliatePlatformConfig(req.params.id, result.data);
      if (!config) {
        return res.status(404).json({ message: "Config not found" });
      }
      res.json(config);
    } catch (error) {
      console.error("Update affiliate config error:", error);
      res.status(500).json({ message: "Failed to update config" });
    }
  });

  // Delete platform config (seller only)
  app.delete("/api/affiliate-configs/:id", authMiddleware, sellerOnly, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteAffiliatePlatformConfig(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Config not found" });
      }
      res.json({ message: "Config deleted" });
    } catch (error) {
      console.error("Delete affiliate config error:", error);
      res.status(500).json({ message: "Failed to delete config" });
    }
  });

  return httpServer;
}
