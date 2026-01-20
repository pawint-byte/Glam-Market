import { randomUUID } from "crypto";
import type {
  User,
  InsertUser,
  Product,
  InsertProduct,
  Order,
  Registry,
  InsertRegistry,
  RegistryItem,
  InsertRegistryItem,
  RegistryInvitation,
  ContactSubmission,
  InsertContact,
  AffiliateProduct,
  InsertAffiliateProduct,
  AffiliatePlatformConfig,
  InsertAffiliatePlatformConfig,
  AffiliatePlatform,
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
    product: Product,
    stripeSessionId?: string
  ): Promise<Order>;
  getOrdersByStripeSession(sessionId: string): Promise<Order[]>;
  updateOrderPayment(orderId: string, paymentIntentId: string): Promise<Order | undefined>;

  getRegistriesByUser(userId: string): Promise<Registry[]>;
  getRegistry(id: string): Promise<Registry | undefined>;
  getRegistryByShareCode(shareCode: string): Promise<Registry | undefined>;
  createRegistry(registry: InsertRegistry, userId: string): Promise<Registry>;
  updateRegistry(id: string, registry: Partial<InsertRegistry>): Promise<Registry | undefined>;
  deleteRegistry(id: string): Promise<boolean>;

  getRegistryItems(registryId: string): Promise<RegistryItem[]>;
  getRegistryItem(id: string): Promise<RegistryItem | undefined>;
  createRegistryItem(item: InsertRegistryItem, registryId: string): Promise<RegistryItem>;
  updateRegistryItem(id: string, item: Partial<InsertRegistryItem>): Promise<RegistryItem | undefined>;
  deleteRegistryItem(id: string): Promise<boolean>;
  markItemReceived(id: string, quantity: number): Promise<RegistryItem | undefined>;

  createInvitation(registryId: string, email: string): Promise<RegistryInvitation>;
  getInvitationsByRegistry(registryId: string): Promise<RegistryInvitation[]>;

  createContactSubmission(contact: InsertContact): Promise<ContactSubmission>;
  getContactSubmissions(): Promise<ContactSubmission[]>;

  // Affiliate products
  getAffiliateProducts(): Promise<AffiliateProduct[]>;
  getAffiliateProductsByPlatform(platform: AffiliatePlatform): Promise<AffiliateProduct[]>;
  getAffiliateProductsByCategory(category: string): Promise<AffiliateProduct[]>;
  getAffiliateProduct(id: string): Promise<AffiliateProduct | undefined>;
  createAffiliateProduct(product: InsertAffiliateProduct, affiliateUrl: string): Promise<AffiliateProduct>;
  updateAffiliateProduct(id: string, product: Partial<InsertAffiliateProduct>): Promise<AffiliateProduct | undefined>;
  deleteAffiliateProduct(id: string): Promise<boolean>;
  incrementAffiliateProductClicks(id: string): Promise<AffiliateProduct | undefined>;

  // Affiliate platform configs
  getAffiliatePlatformConfigs(): Promise<AffiliatePlatformConfig[]>;
  getAffiliatePlatformConfig(platform: AffiliatePlatform): Promise<AffiliatePlatformConfig | undefined>;
  createAffiliatePlatformConfig(config: InsertAffiliatePlatformConfig): Promise<AffiliatePlatformConfig>;
  updateAffiliatePlatformConfig(id: string, config: Partial<InsertAffiliatePlatformConfig>): Promise<AffiliatePlatformConfig | undefined>;
  deleteAffiliatePlatformConfig(id: string): Promise<boolean>;
}

function generateShareCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private orders: Map<string, Order>;
  private registries: Map<string, Registry>;
  private registryItems: Map<string, RegistryItem>;
  private invitations: Map<string, RegistryInvitation>;
  private contactSubmissions: Map<string, ContactSubmission>;
  private affiliateProducts: Map<string, AffiliateProduct>;
  private affiliatePlatformConfigs: Map<string, AffiliatePlatformConfig>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.orders = new Map();
    this.registries = new Map();
    this.registryItems = new Map();
    this.invitations = new Map();
    this.contactSubmissions = new Map();
    this.affiliateProducts = new Map();
    this.affiliatePlatformConfigs = new Map();
    
    this.seedData();
    this.seedAffiliateData();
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
      // Additional Makeup
      {
        title: "Luminous Foundation",
        description: "Buildable coverage foundation with a natural dewy finish. Infused with hyaluronic acid for all-day hydration.",
        price: 48,
        imageUrl: "https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?w=400",
        category: "Makeup",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Volumizing Mascara",
        description: "Dramatic volume and length without clumping. Smudge-proof formula lasts up to 24 hours.",
        price: 26,
        imageUrl: "https://images.unsplash.com/photo-1512207576665-40f8a0e10875?w=400",
        category: "Makeup",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Eyeshadow Palette - Sunset",
        description: "12 highly pigmented shades from warm neutrals to bold oranges. Matte and shimmer finishes.",
        price: 52,
        imageUrl: "https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=400",
        category: "Makeup",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Cream Blush Duo",
        description: "Creamy, blendable blush in two complementary shades. Gives a natural flush that lasts.",
        price: 34,
        imageUrl: "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400",
        category: "Makeup",
        sellerId,
        sellerName: seller.name,
      },
      // Additional Haircare
      {
        title: "Repair Shampoo",
        description: "Sulfate-free shampoo that repairs damaged hair. Enriched with keratin and argan oil.",
        price: 28,
        imageUrl: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400",
        category: "Haircare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Deep Conditioning Mask",
        description: "Intensive weekly treatment for dry, damaged hair. Restores softness and shine in minutes.",
        price: 38,
        imageUrl: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400",
        category: "Haircare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Heat Protectant Spray",
        description: "Lightweight spray shields hair from heat damage up to 450°F. Adds shine without buildup.",
        price: 22,
        imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400",
        category: "Haircare",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Volumizing Mousse",
        description: "Adds body and bounce to fine, limp hair. Flexible hold without stiffness or crunch.",
        price: 24,
        imageUrl: "https://images.unsplash.com/photo-1590159763121-7c9fd312190d?w=400",
        category: "Haircare",
        sellerId,
        sellerName: seller.name,
      },
      // Additional Fragrance
      {
        title: "Rose Garden Eau de Parfum",
        description: "A romantic blend of Bulgarian rose, peony, and white musk. Elegant and feminine.",
        price: 95,
        imageUrl: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=400",
        category: "Fragrance",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Citrus Burst Cologne",
        description: "Fresh and invigorating blend of bergamot, lemon, and green tea. Perfect for everyday wear.",
        price: 65,
        imageUrl: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400",
        category: "Fragrance",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Oud Wood Parfum",
        description: "Rich and mysterious blend of oud, sandalwood, and amber. A luxurious evening scent.",
        price: 120,
        imageUrl: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400",
        category: "Fragrance",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Vanilla Dreams Body Mist",
        description: "Sweet and cozy vanilla with hints of caramel and tonka bean. Light and wearable.",
        price: 32,
        imageUrl: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=400",
        category: "Fragrance",
        sellerId,
        sellerName: seller.name,
      },
      // Additional Wellness
      {
        title: "Aromatherapy Candle Set",
        description: "Set of 3 soy candles: Lavender Calm, Eucalyptus Focus, and Citrus Energy. 40-hour burn time each.",
        price: 48,
        imageUrl: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=400",
        category: "Wellness",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Essential Oil Diffuser",
        description: "Ultrasonic diffuser with color-changing LED lights. Whisper-quiet operation for 8+ hours.",
        price: 42,
        imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400",
        category: "Wellness",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Jade Face Roller",
        description: "Authentic jade stone roller for facial massage. Reduces puffiness and promotes circulation.",
        price: 35,
        imageUrl: "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=400",
        category: "Wellness",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Herbal Sleep Tea",
        description: "Organic blend of chamomile, valerian, and passionflower. 30 sachets for restful nights.",
        price: 18,
        imageUrl: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400",
        category: "Wellness",
        sellerId,
        sellerName: seller.name,
      },
      // Additional T-Shirts
      {
        title: "Striped Crew Neck Tee",
        description: "Classic Breton-style striped t-shirt. 100% cotton with a comfortable regular fit.",
        price: 38,
        imageUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400",
        category: "T-Shirts",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "V-Neck Essential Tee",
        description: "Wardrobe essential v-neck in soft pima cotton. Available in multiple colors.",
        price: 32,
        imageUrl: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400",
        category: "T-Shirts",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Oversized Drop Shoulder Tee",
        description: "Trendy oversized fit with drop shoulders. Made from heavyweight cotton for a premium feel.",
        price: 45,
        imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400",
        category: "T-Shirts",
        sellerId,
        sellerName: seller.name,
      },
      // Additional Hoodies
      {
        title: "Cropped Hoodie",
        description: "Trendy cropped hoodie with raw hem. Perfect for high-waisted pants and skirts.",
        price: 58,
        imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400",
        category: "Hoodies",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Tie-Dye Pullover Hoodie",
        description: "Unique hand-dyed pattern on soft fleece. No two hoodies are exactly alike.",
        price: 72,
        imageUrl: "https://images.unsplash.com/photo-1578681994506-b8f463449011?w=400",
        category: "Hoodies",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "Lightweight Summer Hoodie",
        description: "Thin cotton hoodie perfect for cool summer evenings. Breathable and packable.",
        price: 48,
        imageUrl: "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=400",
        category: "Hoodies",
        sellerId,
        sellerName: seller.name,
      },
      // Additional Pants
      {
        title: "Cargo Pants",
        description: "Utility-inspired cargo pants with multiple pockets. Relaxed fit with tapered leg.",
        price: 68,
        imageUrl: "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=400",
        category: "Pants",
        sellerId,
        sellerName: seller.name,
      },
      {
        title: "High-Waist Leggings",
        description: "Buttery soft leggings with tummy control waistband. Perfect for yoga or everyday wear.",
        price: 45,
        imageUrl: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400",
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
    product: Product,
    stripeSessionId?: string
  ): Promise<Order> {
    const id = randomUUID();
    const user = await this.getUser(product.sellerId);
    const tier = user?.subscriptionTier || "free";
    
    const commissionRates: Record<string, number> = {
      free: 0.12,
      basic: 0.10,
      pro: 0.08,
      premium: 0.05,
    };
    const commissionRate = commissionRates[tier] || 0.12;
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
      paymentStatus: "unpaid",
      stripeSessionId,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(id, order);
    return order;
  }

  async getOrdersByStripeSession(sessionId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      (order) => order.stripeSessionId === sessionId
    );
  }

  async updateOrderPayment(orderId: string, paymentIntentId: string): Promise<Order | undefined> {
    const order = this.orders.get(orderId);
    if (!order) return undefined;
    
    order.paymentStatus = "paid";
    order.status = "paid";
    order.stripePaymentIntentId = paymentIntentId;
    this.orders.set(orderId, order);
    return order;
  }

  async updateUserStripeInfo(
    userId: string,
    info: {
      stripeCustomerId?: string;
      stripeSubscriptionId?: string;
      subscriptionTier?: "free" | "basic" | "pro" | "premium";
      subscriptionStatus?: "active" | "cancelled" | "past_due" | "trialing";
    }
  ): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;

    const updatedUser: User = {
      ...user,
      ...info,
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async getRegistriesByUser(userId: string): Promise<Registry[]> {
    return Array.from(this.registries.values()).filter(
      (registry) => registry.userId === userId
    );
  }

  async getRegistry(id: string): Promise<Registry | undefined> {
    return this.registries.get(id);
  }

  async getRegistryByShareCode(shareCode: string): Promise<Registry | undefined> {
    return Array.from(this.registries.values()).find(
      (registry) => registry.shareCode === shareCode
    );
  }

  async createRegistry(registry: InsertRegistry, userId: string): Promise<Registry> {
    const id = randomUUID();
    const newRegistry: Registry = {
      ...registry,
      id,
      userId,
      shareCode: generateShareCode(),
      createdAt: new Date().toISOString(),
    };
    this.registries.set(id, newRegistry);
    return newRegistry;
  }

  async updateRegistry(id: string, registry: Partial<InsertRegistry>): Promise<Registry | undefined> {
    const existing = this.registries.get(id);
    if (!existing) return undefined;
    const updated: Registry = { ...existing, ...registry };
    this.registries.set(id, updated);
    return updated;
  }

  async deleteRegistry(id: string): Promise<boolean> {
    const items = await this.getRegistryItems(id);
    items.forEach((item) => this.registryItems.delete(item.id));
    return this.registries.delete(id);
  }

  async getRegistryItems(registryId: string): Promise<RegistryItem[]> {
    return Array.from(this.registryItems.values()).filter(
      (item) => item.registryId === registryId
    );
  }

  async getRegistryItem(id: string): Promise<RegistryItem | undefined> {
    return this.registryItems.get(id);
  }

  async createRegistryItem(item: InsertRegistryItem, registryId: string): Promise<RegistryItem> {
    const id = randomUUID();
    const newItem: RegistryItem = {
      id,
      registryId,
      title: item.title,
      description: item.description,
      price: item.price,
      imageUrl: item.imageUrl || undefined,
      externalUrl: item.externalUrl || undefined,
      quantity: item.quantity || 1,
      quantityReceived: 0,
      priority: item.priority || "medium",
      createdAt: new Date().toISOString(),
    };
    this.registryItems.set(id, newItem);
    return newItem;
  }

  async updateRegistryItem(id: string, item: Partial<InsertRegistryItem>): Promise<RegistryItem | undefined> {
    const existing = this.registryItems.get(id);
    if (!existing) return undefined;
    const updated: RegistryItem = { ...existing, ...item };
    this.registryItems.set(id, updated);
    return updated;
  }

  async deleteRegistryItem(id: string): Promise<boolean> {
    return this.registryItems.delete(id);
  }

  async markItemReceived(id: string, quantity: number): Promise<RegistryItem | undefined> {
    const existing = this.registryItems.get(id);
    if (!existing) return undefined;
    const updated: RegistryItem = {
      ...existing,
      quantityReceived: Math.min(existing.quantityReceived + quantity, existing.quantity),
    };
    this.registryItems.set(id, updated);
    return updated;
  }

  async createInvitation(registryId: string, email: string): Promise<RegistryInvitation> {
    const id = randomUUID();
    const invitation: RegistryInvitation = {
      id,
      registryId,
      email,
      sentAt: new Date().toISOString(),
      status: "pending",
    };
    this.invitations.set(id, invitation);
    return invitation;
  }

  async getInvitationsByRegistry(registryId: string): Promise<RegistryInvitation[]> {
    return Array.from(this.invitations.values()).filter(
      (invitation) => invitation.registryId === registryId
    );
  }

  async createContactSubmission(contact: InsertContact): Promise<ContactSubmission> {
    const id = randomUUID();
    const submission: ContactSubmission = {
      ...contact,
      id,
      createdAt: new Date().toISOString(),
    };
    this.contactSubmissions.set(id, submission);
    return submission;
  }

  async getContactSubmissions(): Promise<ContactSubmission[]> {
    return Array.from(this.contactSubmissions.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  private seedAffiliateData() {
    const amazonConfig: AffiliatePlatformConfig = {
      id: randomUUID(),
      platform: "amazon",
      affiliateTag: process.env.AMAZON_ASSOCIATE_TAG || "pawint-20",
      commissionRate: 10,
      cookieDuration: "24 hours",
      isActive: true,
    };
    this.affiliatePlatformConfigs.set(amazonConfig.id, amazonConfig);

    const sampleAffiliateProducts: Omit<AffiliateProduct, "id" | "affiliateUrl" | "clicks" | "createdAt">[] = [
      {
        title: "Dyson Airwrap Multi-Styler",
        description: "Complete styling tool that curls, waves, smooths, and dries with no extreme heat. Engineered for multiple hair types.",
        price: 599.99,
        imageUrl: "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=400",
        category: "Haircare",
        platform: "amazon",
        originalUrl: "https://www.amazon.com/dp/B0BXTYFXHQ",
        asin: "B0BXTYFXHQ",
        isActive: true,
      },
      {
        title: "CeraVe Hydrating Facial Cleanser",
        description: "Daily face wash for dry skin with hyaluronic acid and ceramides. Fragrance-free and non-comedogenic.",
        price: 16.99,
        imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400",
        category: "Skincare",
        platform: "amazon",
        originalUrl: "https://www.amazon.com/dp/B01MSSDEPK",
        asin: "B01MSSDEPK",
        isActive: true,
      },
      {
        title: "Rare Beauty Soft Pinch Liquid Blush",
        description: "Weightless, long-lasting liquid blush that blends and builds beautifully for a soft, healthy flush.",
        price: 23.00,
        imageUrl: "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400",
        category: "Makeup",
        platform: "amazon",
        originalUrl: "https://www.amazon.com/dp/B08HY8HZXQ",
        asin: "B08HY8HZXQ",
        isActive: true,
      },
      {
        title: "Olaplex No. 3 Hair Perfector",
        description: "At-home treatment that reduces breakage and visibly strengthens hair. Use once a week for best results.",
        price: 30.00,
        imageUrl: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400",
        category: "Haircare",
        platform: "amazon",
        originalUrl: "https://www.amazon.com/dp/B00SNM5US4",
        asin: "B00SNM5US4",
        isActive: true,
      },
      {
        title: "The Ordinary Niacinamide 10% + Zinc 1%",
        description: "High-strength vitamin and mineral blemish formula that targets the look of blemishes and congestion.",
        price: 11.90,
        imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400",
        category: "Skincare",
        platform: "amazon",
        originalUrl: "https://www.amazon.com/dp/B06W55G5TN",
        asin: "B06W55G5TN",
        isActive: true,
      },
      {
        title: "Sol de Janeiro Brazilian Bum Bum Cream",
        description: "Fast-absorbing body cream with cupuaçu butter that helps tighten and smooth skin while providing deep hydration.",
        price: 48.00,
        imageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400",
        category: "Wellness",
        platform: "amazon",
        originalUrl: "https://www.amazon.com/dp/B01LYCMMXB",
        asin: "B01LYCMMXB",
        isActive: true,
      },
    ];

    sampleAffiliateProducts.forEach((product) => {
      const id = randomUUID();
      const affiliateUrl = this.generateAffiliateUrl(product.platform, product.originalUrl, product.asin);
      this.affiliateProducts.set(id, {
        ...product,
        id,
        affiliateUrl,
        clicks: 0,
        createdAt: new Date().toISOString(),
      });
    });
  }

  private generateAffiliateUrl(platform: AffiliatePlatform, originalUrl: string, asin?: string): string {
    const config = Array.from(this.affiliatePlatformConfigs.values()).find(c => c.platform === platform);
    
    switch (platform) {
      case "amazon":
        const tag = config?.affiliateTag || process.env.AMAZON_ASSOCIATE_TAG || "pawint-20";
        if (asin) {
          return `https://www.amazon.com/dp/${asin}?tag=${tag}`;
        }
        const url = new URL(originalUrl);
        url.searchParams.set("tag", tag);
        return url.toString();
      case "etsy":
        // Etsy uses Awin for affiliate tracking
        // Format: https://www.awin1.com/cread.php?awinmid=6220&awinaffid=PUBLISHER_ID&ued=ENCODED_URL
        const etsyPublisherId = config?.affiliateTag || process.env.ETSY_AWIN_PUBLISHER_ID || "2735710";
        const encodedUrl = encodeURIComponent(originalUrl);
        return `https://www.awin1.com/cread.php?awinmid=6220&awinaffid=${etsyPublisherId}&ued=${encodedUrl}`;
      case "sephora":
      case "ulta":
      case "target":
      case "walmart":
        return originalUrl;
      default:
        return originalUrl;
    }
  }

  async getAffiliateProducts(): Promise<AffiliateProduct[]> {
    return Array.from(this.affiliateProducts.values()).filter(p => p.isActive).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getAffiliateProductsByPlatform(platform: AffiliatePlatform): Promise<AffiliateProduct[]> {
    return Array.from(this.affiliateProducts.values()).filter(
      (product) => product.platform === platform && product.isActive
    );
  }

  async getAffiliateProductsByCategory(category: string): Promise<AffiliateProduct[]> {
    return Array.from(this.affiliateProducts.values()).filter(
      (product) => product.category === category && product.isActive
    );
  }

  async getAffiliateProduct(id: string): Promise<AffiliateProduct | undefined> {
    return this.affiliateProducts.get(id);
  }

  async createAffiliateProduct(product: InsertAffiliateProduct, affiliateUrl: string): Promise<AffiliateProduct> {
    const id = randomUUID();
    const newProduct: AffiliateProduct = {
      ...product,
      id,
      affiliateUrl,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };
    this.affiliateProducts.set(id, newProduct);
    return newProduct;
  }

  async updateAffiliateProduct(id: string, product: Partial<InsertAffiliateProduct>): Promise<AffiliateProduct | undefined> {
    const existing = this.affiliateProducts.get(id);
    if (!existing) return undefined;
    
    let affiliateUrl = existing.affiliateUrl;
    if (product.originalUrl || product.asin || product.platform) {
      affiliateUrl = this.generateAffiliateUrl(
        product.platform || existing.platform,
        product.originalUrl || existing.originalUrl,
        product.asin || existing.asin
      );
    }
    
    const updated: AffiliateProduct = { ...existing, ...product, affiliateUrl };
    this.affiliateProducts.set(id, updated);
    return updated;
  }

  async deleteAffiliateProduct(id: string): Promise<boolean> {
    return this.affiliateProducts.delete(id);
  }

  async incrementAffiliateProductClicks(id: string): Promise<AffiliateProduct | undefined> {
    const existing = this.affiliateProducts.get(id);
    if (!existing) return undefined;
    const updated: AffiliateProduct = { ...existing, clicks: existing.clicks + 1 };
    this.affiliateProducts.set(id, updated);
    return updated;
  }

  async getAffiliatePlatformConfigs(): Promise<AffiliatePlatformConfig[]> {
    return Array.from(this.affiliatePlatformConfigs.values());
  }

  async getAffiliatePlatformConfig(platform: AffiliatePlatform): Promise<AffiliatePlatformConfig | undefined> {
    return Array.from(this.affiliatePlatformConfigs.values()).find(c => c.platform === platform);
  }

  async createAffiliatePlatformConfig(config: InsertAffiliatePlatformConfig): Promise<AffiliatePlatformConfig> {
    const id = randomUUID();
    const newConfig: AffiliatePlatformConfig = {
      ...config,
      id,
      cookieDuration: config.cookieDuration || "24 hours",
    };
    this.affiliatePlatformConfigs.set(id, newConfig);
    return newConfig;
  }

  async updateAffiliatePlatformConfig(id: string, config: Partial<InsertAffiliatePlatformConfig>): Promise<AffiliatePlatformConfig | undefined> {
    const existing = this.affiliatePlatformConfigs.get(id);
    if (!existing) return undefined;
    const updated: AffiliatePlatformConfig = { ...existing, ...config };
    this.affiliatePlatformConfigs.set(id, updated);
    return updated;
  }

  async deleteAffiliatePlatformConfig(id: string): Promise<boolean> {
    return this.affiliatePlatformConfigs.delete(id);
  }
}

export const storage = new MemStorage();
