# SUYD ERP/CRM

A full-stack ERP and CRM system built with Next.js, designed for small and medium businesses to manage clients, sales, inventory, and business analytics in one place.

## Features

- **Authentication** — Secure login and registration with role-based access control (Admin / Employee)
- **Client Management (CRM)** — Create, edit, and track clients with contact details, company info, and notes
- **Interaction Tracking** — Log calls, emails, meetings, and notes per client
- **Sales Management** — Create and manage sales orders with status tracking (Pending, Confirmed, Shipped, Delivered, Cancelled)
- **Inventory Control** — Product catalog with SKU, pricing, stock levels, and low-stock alerts
- **Reports & Analytics** — Visual dashboards with sales metrics, revenue charts, and client insights
- **Multi-language** — Full Spanish and English support with language toggle
- **Dark Mode** — Theme switching with next-themes

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL (Neon Serverless) |
| ORM | Prisma |
| Auth | NextAuth.js |
| Charts | Recharts |
| Forms | React Hook Form + Zod |

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login & Register pages
│   ├── (dashboard)/     # Main app pages
│   │   ├── clients/     # Client CRUD & detail view
│   │   ├── sales/       # Sales management
│   │   ├── inventory/   # Product management
│   │   └── reports/     # Analytics & reports
│   └── api/             # REST API routes
├── components/
│   ├── layout/          # Sidebar & Topbar
│   └── ui/              # shadcn/ui components
├── lib/                 # Auth config, Prisma client, i18n
└── types/               # TypeScript definitions
```

## Data Model

```
User ──< Client ──< Interaction
  │         │
  │         └──< Sale ──< SaleItem >── Product
  └──────────────┘
```

- **User** — Admin or Employee roles
- **Client** — Contact info, company, notes
- **Interaction** — Call, Email, Meeting, or Note
- **Product** — SKU, price, stock, min stock threshold
- **Sale** — Order with status workflow and line items

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (or [Neon](https://neon.tech) account)

### Installation

```bash
git clone https://github.com/RafaelJCR/suyd-erp.git
cd suyd-erp
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="your-postgresql-connection-string"
DIRECT_URL="your-postgresql-direct-connection-string"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### Database Setup

```bash
npx prisma db push
npx prisma db seed
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Screenshots

> Coming soon

## License

MIT
