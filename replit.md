# Alevate AP - Intelligent Accounts Payable

## Overview

Alevate AP is an AI-powered accounts payable automation platform built for enterprise productivity. It provides intelligent invoice processing, fraud detection, approval workflows, and conversational business rule creation. The application follows a Carbon Design System aesthetic with Linear-inspired modern enterprise styling, optimized for data-intensive dashboard interfaces.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

The frontend follows a page-based structure with reusable components. Pages include Dashboard, Invoices, Approvals, Exceptions, Analytics, AI Insights, Business Rules, and master data management screens (Suppliers, Purchase Orders, Chart of Accounts, Tax Codes, Users, Settings).

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: REST endpoints prefixed with /api
- **Development**: Vite middleware integration for HMR during development

The server uses a simple storage interface pattern (IStorage) with an in-memory implementation (MemStorage). This abstraction allows easy migration to persistent database storage.

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: Neon serverless PostgreSQL (configured via @neondatabase/serverless)
- **Schema Location**: shared/schema.ts contains all table definitions
- **Migrations**: Managed via drizzle-kit with output to ./migrations

Key database tables include users and invoices with comprehensive fields for multi-tenant invoice processing including vendor information, amounts, dates, line items, and workflow status.

### Design System
- **Typography**: IBM Plex Sans (primary) and IBM Plex Mono (for numbers/codes)
- **Spacing**: Tailwind units of 2, 4, 6, 8, 12, 16
- **Color System**: HSL-based CSS variables supporting light/dark themes
- **Components**: Custom button borders, elevation states (hover-elevate, active-elevate-2), and semantic color tokens

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database requiring DATABASE_URL environment variable
- **WebSocket Support**: Uses 'ws' package for Neon's WebSocket connections

### UI Libraries
- **Radix UI**: Full suite of accessible primitives (dialog, dropdown, tabs, etc.)
- **Recharts**: Data visualization for analytics dashboards
- **Embla Carousel**: Carousel component support
- **React Day Picker**: Calendar/date picker functionality

### Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation (integrated with Drizzle via drizzle-zod)
- **@hookform/resolvers**: Connects Zod schemas to React Hook Form

### Development Tools
- **Replit Plugins**: Runtime error overlay, cartographer, and dev banner for Replit environment
- **esbuild**: Production server bundling
- **drizzle-kit**: Database schema management and migrations