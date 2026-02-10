# 🛒 SmartMart - Modern E-commerce Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Pages-orange)](https://pages.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

A professional, full-featured e-commerce platform built with Next.js 15 and deployed on Cloudflare's edge network. Designed for performance, scalability, and developer experience.

## ✨ Features

### 🛍️ Shopping Experience
- **Product Catalog** - Browse products with advanced search and filtering
- **Smart Cart** - Real-time cart updates with persistent storage
- **Secure Checkout** - Stripe integration with multiple payment methods
- **Order Tracking** - Real-time order status updates
- **Product Reviews** - Customer ratings and reviews

### 🔐 Authentication
- **Multiple Auth Methods** - Email/password, Google OAuth, GitHub OAuth
- **Session Management** - Secure session handling with BetterAuth
- **Role-Based Access** - Customer, Vendor, and Admin roles
- **Account Management** - Profile updates, password reset, email verification

### 👨‍💼 Admin Dashboard
- **Product Management** - CRUD operations for products
- **Order Management** - View and update order status
- **User Management** - Manage customers and vendors
- **Analytics** - Sales reports and insights
- **Category Management** - Organize products into categories

### ⚡ Performance
- **Edge Rendering** - Deployed on Cloudflare Pages for global performance
- **Image Optimization** - Cloudflare R2 for fast image delivery
- **API Caching** - Smart caching strategies for API responses
- **Optimistic UI** - Instant feedback for user actions

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Cloudflare Pages                          │
│                  (Next.js Frontend)                          │
│              https://www.smrtmart.com                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                 Cloudflare Workers API                       │
│                      (Hono)                                  │
│         https://smrtmart-api.bluehawana.workers.dev         │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼               ▼
   ┌────────┐    ┌─────────┐    ┌─────────┐
   │   D1   │    │   R2    │    │ Stripe  │
   │Database│    │ Storage │    │   API   │
   └────────┘    └─────────┘    └─────────┘
```

## 🚀 Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui components
- **Deployment:** Cloudflare Pages (Edge)
- **API:** Cloudflare Workers (Hono framework)
- **Database:** Cloudflare D1 (SQLite)
- **Storage:** Cloudflare R2 (S3-compatible)
- **Authentication:** BetterAuth
- **Payments:** Stripe
- **State Management:** Zustand
- **Testing:** Vitest, Playwright

## 📦 Project Structure

```
smartmart/
├── smartmart-frontend-next/    # Next.js frontend (Cloudflare Pages)
│   ├── src/
│   │   ├── app/               # Next.js App Router pages
│   │   ├── components/        # React components
│   │   ├── lib/               # Utilities and helpers
│   │   └── styles/            # Global styles
│   ├── public/                # Static assets
│   └── wrangler.toml          # Cloudflare Pages config
│
├── smrtmart-api-worker/        # Cloudflare Workers API
│   ├── src/
│   │   ├── routes/            # API route handlers
│   │   ├── lib/               # Utilities
│   │   └── types/             # TypeScript types
│   ├── migrations/            # D1 database migrations
│   └── wrangler.toml          # Workers config
│
├── smrtmart-auth-worker/       # Authentication worker
│   ├── src/                   # Auth service code
│   ├── migrations/            # Auth database migrations
│   └── wrangler.toml          # Workers config
│
├── docs/                       # Documentation
│   ├── deployment/            # Deployment guides
│   ├── development/           # Development guides
│   ├── features/              # Feature documentation
│   ├── architecture/          # Architecture docs
│   └── guides/                # How-to guides
│
└── scripts/                    # Utility scripts
    ├── migration/             # Data migration scripts
    ├── deployment/            # Deployment scripts
    └── development/           # Development utilities
```

## 🎯 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Cloudflare account (for deployment)
- Stripe account (for payments)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/smartmart.git
   cd smartmart
   ```

2. **Install dependencies**
   ```bash
   cd smartmart-frontend-next
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:3010
   ```

For detailed setup instructions, see [Development Guide](docs/development/getting-started.md).

## 📚 Documentation

- [Getting Started](docs/development/getting-started.md) - Set up your development environment
- [Deployment Guide](docs/deployment/cloudflare-pages.md) - Deploy to Cloudflare Pages
- [Authentication Setup](docs/deployment/AUTH-SETUP-GUIDE.md) - Configure OAuth providers
- [Architecture Overview](docs/architecture/MIGRATION_PLAN.md) - System architecture
- [API Documentation](docs/guides/api-reference.md) - API endpoints and usage
- [Troubleshooting](docs/guides/AUTH_TROUBLESHOOTING.md) - Common issues and solutions

## 🚢 Deployment

### Cloudflare Pages

```bash
# Build for production
npm run pages:build

# Deploy to Cloudflare Pages
npm run pages:deploy
```

For detailed deployment instructions, see [Cloudflare Deployment Guide](docs/deployment/cloudflare-pages.md).

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run E2E tests
npm run test:e2e

# Run linter
npm run lint

# Type check
npm run type-check
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔒 Security

For security concerns, please email security@smrtmart.com. See [SECURITY.md](SECURITY.md) for our security policy.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [Cloudflare](https://www.cloudflare.com/) - Edge platform
- [Stripe](https://stripe.com/) - Payment processing
- [BetterAuth](https://www.better-auth.com/) - Authentication
- [shadcn/ui](https://ui.shadcn.com/) - UI components

## 📞 Support

- **Documentation:** [docs/](docs/)
- **Issues:** [GitHub Issues](https://github.com/yourusername/smartmart/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/smartmart/discussions)
- **Email:** support@smrtmart.com

## 🗺️ Roadmap

- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Vendor marketplace features
- [ ] Subscription products
- [ ] Wishlist functionality
- [ ] Product recommendations (AI)
- [ ] Live chat support

---

**Made with ❤️ by the SmartMart Team**

[Website](https://www.smrtmart.com) • [Documentation](docs/) • [API](https://api.smrtmart.com)
