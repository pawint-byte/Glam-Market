# GlamMarket

## Overview

GlamMarket is a curated beauty e-commerce marketplace connecting independent beauty sellers with buyers. The platform features a two-sided marketplace model with 12% commission transparency, supporting product categories including Skincare, Makeup, Haircare, Fragrance, and Wellness. The application follows premium beauty e-commerce design patterns inspired by Sephora and Glossier.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React Context for auth and theme
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for beauty/cosmetics branding
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ES modules)
- **API Pattern**: RESTful JSON API with JWT-based authentication
- **Authentication**: JWT tokens stored client-side, bcryptjs for password hashing
- **Validation**: Zod schemas shared between client and server

### Data Storage
- **Current**: In-memory storage (MemStorage class) for development
- **Schema Ready**: Drizzle ORM configured for PostgreSQL migration
- **Schema Location**: `shared/schema.ts` contains all data models with Zod validation

### Key Design Decisions

**Monorepo Structure**
- `client/` - React frontend application
- `server/` - Express backend API
- `shared/` - Shared TypeScript types and Zod schemas
- Enables type safety across the full stack

**Authentication Flow**
- JWT tokens issued on login/register
- Tokens stored in localStorage with user data
- AuthContext provides authentication state to React components
- Role-based access control (buyer vs seller)

**Two-Sided Marketplace Model**
- Sellers can list products and view their orders
- Buyers can browse products and make purchases
- Orders track commission based on seller's subscription tier

**Subscription Tiers (Sellers Only)**
- Free: 12% commission, 10 products max
- Basic ($9.99/mo): 10% commission, 50 products max
- Pro ($29.99/mo): 8% commission, 200 products max
- Premium ($79.99/mo): 5% commission, unlimited products
- Stripe handles checkout and subscription management
- stripe-replit-sync manages webhook data synchronization

**Component Architecture**
- Follows atomic design with reusable UI components
- shadcn/ui "new-york" style with custom color theming
- Dark mode support via CSS variables and ThemeContext

**SEO & Social Sharing**
- react-helmet-async for meta tag management
- SEO component provides title, description, Open Graph, and Twitter Card tags
- Product detail pages include product-specific meta tags for search visibility
- Social sharing buttons (Twitter, Facebook, Pinterest, LinkedIn, Email, Copy Link)
- Product cards link to detail pages for improved user navigation

**Progressive Web App (PWA)**
- Web manifest with app metadata and icons (manifest.json)
- Service worker for offline caching and SPA navigation fallback
- Static assets cached for offline access
- iOS and Android install support with theme color and app icons

**QR Code & FAQ**
- QR code section on homepage for easy mobile access
- QR code links to app URL with GlamMarket branding (pink color)
- Download button saves QR code as PNG image
- Share button uses native sharing or copies link to clipboard
- FAQ section with 9 common questions about:
  - Using the QR code
  - Installing as PWA on mobile
  - Payment methods accepted (cards and crypto)
  - How crypto payments work
  - Supported cryptocurrencies (USDC, BTC, ETH)
  - Payment security (Stripe and blockchain)
  - Commission rates and transparency
  - Becoming a seller
  - Affiliate products
- Component: client/src/components/QRCodeSection.tsx

**Crypto Payments**
- Stripe native crypto/stablecoin payments enabled
- Supports USDC on Ethereum, Polygon, Solana, Arbitrum, Base
- BTC and ETH via Crypto.com partnership (enable in Stripe Dashboard)
- Payment method types: ['card', 'crypto'] in checkout sessions
- Footer displays payment method icons (Visa, Mastercard, Bitcoin, Ethereum, USDC)
- Trust & Safety section mentions crypto acceptance

**Gift Registry Feature**
- Users can create gift registries for events (birthdays, weddings, baby showers, etc.)
- Registry items support external URLs (Amazon, Etsy links) and custom images
- Items have priority levels and track quantity vs quantity received
- Public sharing via unique 8-character share codes
- Guests can mark items as purchased without authentication
- Routes: /registries, /registries/:id, /registry/:shareCode

**Contact Form**
- Public contact form for customer feedback and inquiries
- Route: /contact
- API endpoint: POST /api/contact
- Submissions stored in memory (ContactSubmission schema)

**Shopping Cart & Checkout**
- CartContext (client/src/lib/cart.tsx) manages cart state with localStorage persistence
- Cart stored in localStorage under key: glammarket_cart
- Users can add items to cart without authentication
- Cart page (/cart) shows items, quantities, totals with update/remove options
- Checkout page (/checkout) requires buyer authentication
- Sellers cannot make purchases (checkout restricted to buyers only)
- Orders created via POST /api/orders on successful checkout
- Cart cleared after successful order placement

**Affiliate Products System**
- Multi-platform affiliate product integration (Amazon, Etsy, Sephora, Ulta, Target, Walmart)
- Amazon Associates integration with tag: pawint-20
- Etsy integration via Awin with publisher ID: 2735710 (Format: awin1.com/cread.php?awinmid=6220&awinaffid=PUBLISHER_ID&ued=ENCODED_URL)
- Affiliate products displayed on homepage in "Top Picks from Amazon" section
- Click tracking for affiliate links
- Seller admin page for managing affiliate products (/affiliate-admin)
- Platform config system for managing affiliate tags per retailer
- Affiliate URLs automatically include tracking tags
- Routes: /affiliate-admin (seller only)
- API endpoints: GET /api/affiliate-products, POST/PATCH/DELETE for seller management
- Environment variables: AMAZON_ASSOCIATE_TAG, ETSY_AWIN_PUBLISHER_ID

## External Dependencies

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with drizzle-kit for migrations
- **Session Store**: connect-pg-simple for production sessions

### Authentication
- **JWT**: jsonwebtoken for token generation/verification
- **Password Hashing**: bcryptjs
- **Secret**: `SESSION_SECRET` environment variable

### Third-Party UI Libraries
- **Radix UI**: Full suite of accessible primitives
- **Lucide React**: Icon library
- **React Hook Form**: Form handling with zodResolver
- **date-fns**: Date formatting utilities

### Build & Development
- **Vite**: Frontend bundler with HMR
- **esbuild**: Server bundling for production
- **TypeScript**: Full type checking across client/server

### API Patterns
- All API routes prefixed with `/api/`
- JSON request/response format
- Authorization header with Bearer token for protected routes
- Centralized error handling with toast notifications