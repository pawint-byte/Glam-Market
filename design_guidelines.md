# GlamMarket Design Guidelines

## Design Approach
**Reference-Based**: Drawing from premium beauty e-commerce (Sephora, Glossier) and curated marketplaces (Etsy). Focus on elegant product presentation with trust-building elements for two-sided marketplace dynamics.

## Core Design Elements

### Typography
- **Headings**: Plus Jakarta Sans (600-700 weight) - modern, geometric elegance
- **Body**: Inter (400-500 weight) - excellent readability
- **Hierarchy**: h1 (3xl-4xl), h2 (2xl-3xl), h3 (xl-2xl), body (base-lg)
- CDN: Google Fonts

### Layout System
**Spacing Units**: Tailwind units of 3, 4, 6, 8, 12, 16, 20
- Sections: py-16 to py-24
- Cards: p-6
- Component gaps: gap-4 to gap-8
- Container: max-w-7xl with px-4

### Component Library

**Navigation**
- Sticky header with logo left, main nav center, auth/cart right
- Dual CTAs: "Sell on GlamMarket" (outline) + "Sign In" (ghost)
- Mobile: Hamburger with slide-out menu

**Product Cards** (masonry grid lg:grid-cols-4 md:grid-cols-3)
- Image with subtle hover scale (1.02)
- Seller avatar overlay (bottom-left)
- Title, price (bold), seller name (muted)
- Wishlist icon (top-right corner)

**Hero Section**
- Large image: Curated beauty products on elegant surface
- Split layout: Image right (60%), content left (40%)
- Headline: "Discover Curated Beauty From Independent Sellers"
- Dual CTAs: "Shop Now" + "Start Selling"
- Trust badges below: "12% Commission" + "Secure Payments" + "Vetted Sellers"

**Category Navigation**
- Horizontal scroll pills below hero
- Icon + label for: Skincare, Makeup, Haircare, Fragrance, Wellness

**Trust Elements**
- Seller profiles with ratings/badges
- Commission transparency callout
- Secure payment badges in footer

**Forms**
- Floating labels with smooth transitions
- Inline validation with icon indicators
- Auth: Side-by-side email/password with role toggle (Buyer/Seller)

**Seller Dashboard**
- Card-based metrics: Total Sales, Commission Paid, Active Listings
- Product management table with inline edit
- Upload product with image drag-drop zone

### Icons
Font Awesome via CDN (fas/far classes)

### Images
**Hero**: Overhead flatlay of luxury beauty products on marble/silk surface, warm natural lighting
**Category Cards**: Close-up product photography, lifestyle shots
**Seller Profiles**: Avatar circles with verified badges
**Empty States**: Illustrated beauty-themed placeholders

### Layout Specifics
**Homepage**
1. Hero (80vh split layout)
2. Category Pills (sticky on scroll)
3. Featured Products (4-column masonry)
4. Seller Spotlight (3-column cards with stats)
5. How It Works (3-step process with icons)
6. Trust Section (stats grid: 2k+ sellers, 50k products, etc.)
7. CTA Banner (centered, full-width with image background blur)

**Product Detail**
- Gallery left (60%), sticky details right (40%)
- Breadcrumb navigation
- Seller card with contact button
- Add to cart with quantity selector

**Marketplace Pages**
- Filters sidebar (collapsible on mobile)
- Sort dropdown (Price, Newest, Popular)
- Grid view toggle (3 or 4 columns)

### Accessibility
- ARIA labels on all interactive elements
- Focus states with visible outlines (ring-2 ring-offset-2)
- Min contrast ratios 4.5:1
- Keyboard navigation throughout

### Animations
**Minimal & Purposeful**
- Product card hover: scale(1.02) + shadow increase
- Add to cart: Brief success animation
- Page transitions: Subtle fade
- Avoid scroll-triggered animations

This creates a premium, trustworthy marketplace that serves both buyers seeking curated beauty products and sellers building their brands.