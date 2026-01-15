import { randomUUID } from "crypto";
import type {
  User,
  InsertUser,
  Product,
  InsertProduct,
  Order,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getProducts(): Promise<Product[]>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getProductsBySeller(sellerId: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct, sellerId: string, sellerName: string): Promise<Product>;

  getOrders(): Promise<Order[]>;
  getOrdersByBuyer(buyerId: string): Promise<Order[]>;
  getOrdersBySeller(sellerId: string): Promise<Order[]>;
  createOrder(
    buyerId: string,
    buyerName: string,
    product: Product
  ): Promise<Order>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private orders: Map<string, Order>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.orders = new Map();
    
    this.seedData();
  }

  private seedData() {
    const sellerId = randomUUID();
    const seller: User = {
      id: sellerId,
      email: "demo@glammarket.com",
      password: "$2a$10$demohashedpassword",
      name: "GlamBeauty Co",
      role: "seller",
    };
    this.users.set(sellerId, seller);

    const sampleProducts: Omit<Product, "id">[] = [
      {
        title: "Vitamin C Brightening Serum",
        description: "A powerful antioxidant serum that brightens and evens skin tone while protecting against environmental damage.",
        price: 68,
        imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400",
        category: "Skincare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Hydrating Rose Mist",
        description: "Refreshing facial mist with rose water and hyaluronic acid for instant hydration throughout the day.",
        price: 32,
        imageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400",
        category: "Skincare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Velvet Matte Lipstick",
        description: "Long-wearing matte lipstick in a universally flattering rose shade. Comfortable and non-drying formula.",
        price: 28,
        imageUrl: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400",
        category: "Makeup",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Silk Hair Oil",
        description: "Lightweight argan oil treatment that adds shine and tames frizz without weighing hair down.",
        price: 45,
        imageUrl: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400",
        category: "Haircare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Jasmine Perfume Oil",
        description: "A sophisticated blend of jasmine, sandalwood, and vanilla. Long-lasting natural perfume oil.",
        price: 75,
        imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=400",
        category: "Fragrance",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Calming Bath Salts",
        description: "Himalayan pink salt infused with lavender and chamomile for a relaxing spa experience at home.",
        price: 24,
        imageUrl: "https://images.unsplash.com/photo-1600428877878-1a0fd85beda8?w=400",
        category: "Wellness",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Retinol Night Cream",
        description: "Anti-aging night cream with encapsulated retinol for smoother, firmer skin by morning.",
        price: 85,
        imageUrl: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=400",
        category: "Skincare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Natural Bronzer Palette",
        description: "Four buildable bronzer shades for a sun-kissed glow. Silky formula with subtle shimmer.",
        price: 42,
        imageUrl: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400",
        category: "Makeup",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Classic Cotton T-Shirt",
        description: "Premium 100% organic cotton t-shirt with a relaxed fit. Soft, breathable, and perfect for everyday wear.",
        price: 35,
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
        category: "T-Shirts",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Vintage Graphic Tee",
        description: "Retro-inspired graphic t-shirt with a distressed print. Made from soft jersey cotton blend.",
        price: 42,
        imageUrl: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400",
        category: "T-Shirts",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Cozy Fleece Hoodie",
        description: "Ultra-soft fleece hoodie with kangaroo pocket. Perfect for layering or lounging.",
        price: 68,
        imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400",
        category: "Hoodies",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Oversized Zip-Up Hoodie",
        description: "Relaxed fit zip-up hoodie in heavyweight cotton. Features ribbed cuffs and hem.",
        price: 78,
        imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400",
        category: "Hoodies",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Slim Fit Chinos",
        description: "Tailored chino pants in stretch cotton. Versatile style for casual or smart-casual looks.",
        price: 65,
        imageUrl: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400",
        category: "Pants",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Relaxed Joggers",
        description: "Comfortable jogger pants with elastic waistband. Made from premium French terry fabric.",
        price: 55,
        imageUrl: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=400",
        category: "Pants",
        sellerId,
        sellerName: seller.name,
      },
    ];

    sampleProducts.forEach((product) => {
      const id = randomUUID();
      this.products.set(id, { ...product, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.category === category
    );
  }

  async getProductsBySeller(sellerId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.sellerId === sellerId
    );
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(
    insertProduct: InsertProduct,
    sellerId: string,
    sellerName: string
  ): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      sellerId,
      sellerName,
    };
    this.products.set(id, product);
    return product;
  }

  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      (order) => order.buyerId === buyerId
    );
  }

  async getOrdersBySeller(sellerId: string): Promise<Order[]> {
    const sellerProducts = await this.getProductsBySeller(sellerId);
    const productIds = new Set(sellerProducts.map((p) => p.id));
    return Array.from(this.orders.values()).filter((order) =>
      productIds.has(order.productId)
    );
  }

  async createOrder(
    buyerId: string,
    buyerName: string,
    product: Product
  ): Promise<Order> {
    const id = randomUUID();
    const commissionRate = 0.12;
    const commission = product.price * commissionRate;
    const sellerGets = product.price - commission;

    const order: Order = {
      id,
      buyerId,
      buyerName,
      productId: product.id,
      productTitle: product.title,
      amount: product.price,
      commission,
      sellerGets,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    this.orders.set(id, order);
    return order;
  }
}

export const storage = new MemStorage();
