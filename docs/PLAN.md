# Implementation Plan: Macra Admin (Stage A & Stage B)

## Overview & Execution Strategy
This document tracks the phased development of the **Macra Admin Web Application**.
Stage A builds a complete, production-quality frontend with comprehensive mock datasets and documentation.
Stage B will connect the application to the Express/Neon PostgreSQL backend.

---

### Phase 0: Spike & Foundation Scaffold
- [x] Create project workspace & verify Expo SDK 58 web setup
- [x] Configure Metro bundler for web with `"output": "single"` in `app.json`
- [x] Install Expo Router, Recharts, Google Maps wrapper, React Hook Form, Zod, TanStack Query, Axios, Lucide icons
- [x] Verify Metro handling of CSS Modules (`*.module.css`) and global CSS imports
- [x] Verify semantic DOM elements rendering in React DOM target
- [x] Verify web export bundling with `npx expo export --platform web`
- [x] Setup `.env.example`, `.env`, and git configuration
- [x] Record Phase-0 outcomes in `docs/DECISIONS.md`

---

### Phase 1: Comprehensive Documentation Generation
- [x] `docs/DECISIONS.md` - Running Architecture Decision Records
- [x] `docs/PLAN.md` - Implementation roadmap and task tracking
- [x] `docs/PRD.md` - Product Requirements Document across all 14 modules
- [x] `docs/UI_DESIGN.md` - Design tokens, typography, responsive rules, ASCII wireframes
- [x] `docs/ARCHITECTURE.md` - System diagrams, layered Express backend design, middleware chain
- [x] `docs/DATABASE.md` - Entity ERDs, PostgreSQL DDL schemas, index plans, data retention
- [x] `docs/API.md` & `docs/openapi.yaml` - Comprehensive REST endpoints and WebSocket events
- [x] `docs/AGENTS.md` (and root `AGENTS.md`) - Rules for autonomous AI agents
- [x] `docs/README.md` (and root `README.md`) - System overview, installation, demo instructions
- [x] `docs/SETUP.md` - Developer setup, web build instructions, Stage B backend setup
- [x] `docs/FEATURES.md` - Complete feature catalogue with role access matrix
- [x] `docs/AUTHENTICATION.md` - JWT, refresh tokens, Argon2id, RBAC, city scoping, OWASP mapping
- [x] `docs/MCP.md` - Model Context Protocol dev-time and admin runtime integration
- [x] `docs/PAYMENTS.md` - Razorpay integration, webhook idempotency, reconciliation algorithm
- [x] `docs/TESTING.md` - Test pyramid, Vitest, Playwright, responsive screen testing, axe-core
- [x] `docs/DEBUGGING.md` - Troubleshooting playbook, Metro cache clear, error signatures
- [x] `docs/SPEC_GAPS.md` - Resolution of ambiguities and specification clarifications

---

### Phase 2: Design System & Core Foundation
- [x] Complete CSS token system (`tokens.css`, `reset.css`, `global.css`, `typography.css`, `utilities.css`)
- [x] Build reusable component library:
  - `Button`, `Input`, `Textarea`, `Select`, `Switch`
  - `StatusBadge` (centralized color & icon mapping)
  - `KpiCard` (with trend sparkline and delta)
  - `DataTable` (sortable, selectable, pagination, responsive card mode, skeleton)
  - `Modal`, `ConfirmDialog` (reason-required variant), `DetailDrawer`
  - `Toast` system with auto-dismiss and progress indicator
  - `EmptyState`, `ErrorState`, `Skeleton`, `SampleDataBanner`, `PermissionGate`
- [x] Build `AdminLayout`:
  - Branded Neon Pink collapsible Sidebar with active white pill & submenus
  - Sticky Topbar with command palette (Ctrl+K), City selector, notification dropdown, profile menu
  - Floating Dev Role & City Switcher (mock mode only)
- [x] Authentication system:
  - Branded login layout (split pink panel)
  - Forgot password & reset password flows
  - `AuthContext` with memory token storage, mock login, logout, and role switcher
  - Role & City scoping permission matrix helpers (`can()`, `inCityScope()`)
- [x] Service layer skeleton (`src/services/client.js`, `mockEventBus.js`, `realtimeClient.js`, `mockStore.js`)

---

### Phase 3: Core Business Modules
- [x] Deterministic seed data generation (Cities, Kitchens, Dishes, Orders, Customers)
- [x] **Dashboard (`/dashboard`):** 8 KPI cards, Revenue chart with period dropdown, Orders status funnel, Kitchen overview, Raider overview, Daily trending dishes, Recent activity feed, Recent orders table
- [x] **Orders (`/orders`):** Status chips, search, date filter, CSV export, Order detail page (`[id].jsx`) with items, timeline, kitchen/raider assignment, cancellation & refund actions with reason modal
- [x] **Catalog & Categories (`/catalog`):** Grid/list toggle, category management, dish detail (`[id].jsx`), Add/Edit Dish wizard (`new.jsx`) with multi-section sticky nav, media uploader, dynamic ingredients/nutrition/allergens, kitchen pricing overrides, and User App preview modal
- [x] **Pricing & Coupons (`/pricing`):** Price change history, coupon management (`coupons.jsx`, `coupon-new.jsx`) with live discount simulation sandbox

---

### Phase 4: Operations Modules
- [x] Seed data for Raider locations, inventory, procurement, and suppliers
- [x] **Kitchens (`/kitchens`):** Kitchen list with status badges, Kitchen detail (`[id].jsx`) with all 11 tabs (Overview, Orders, Menu availability, Inventory, Procurement, Suppliers, Production, Wastage, Staff, Attendance, Performance)
- [x] **Raiders & Live Tracking (`/raiders`):** Raider list with status and freshness, Live map (`live-map.jsx`) with Google Maps (markers, route lines, stale GPS warnings), Raider assignment modal with multi-factor transparent scoring
- [x] Real-time simulated events via `mockEventBus` (new orders, status updates, raider movements, stock alerts)

---

### Phase 5: Customers & Expansion Modules
- [x] Seed data for expansion requests, clusters, and customer ticket history
- [x] **Customers (`/customers`):** Customer table, profile detail (`[id].jsx`) with addresses, order timeline, tickets, masked PII, account status transitions
- [x] **Expansion Requests (`/expansion`):** Demand heatmap, cluster ranking by postal code/locality, pipeline board (New → Under Review → Planned → Launched/Rejected), feasibility checklist, Serviceability configuration (`serviceability.jsx`)

---

### Phase 6: Finance & Administration Modules
- [x] **Sales & Analytics (`/analytics`):** Multi-dimensional sales reporting (city, kitchen, dish, category, period), CSV export, comparison intervals
- [x] **Finance (`/finance`):** Financial overview, transactions table (`transactions.jsx`), refunds queue (`refunds.jsx`) with approval limits, 6-way reconciliation view (`reconciliation.jsx`) with discrepancy flagging
- [x] **Support & Complaints (`/support`):** Ticket kanban/list, ticket detail (`[id].jsx`) with customer thread vs internal notes, linked order inspection, escalation and refund hand-off
- [x] **Notifications & Campaigns (`/notifications`):** Campaign wizard (`campaign-new.jsx`) with audience segmentation, schedule, and live mobile push preview
- [x] **Admin Users & Permissions (`/admin-users`):** User list, create/edit (`[id].jsx`), interactive permission matrix grid (module × action), session revoke
- [x] **Audit Logs (`/audit-logs`):** Append-only audit table with expandable before/after JSON diffs
- [x] **Settings (`/settings`):** System parameters, city/zone definitions, tax slabs, payment gateway references, mock simulator controls
- [x] **Settings → Invoice:** seller details printed on customer bills (legal name, GSTIN, PAN, FSSAI, SAC), format checks, warnings (Bill of Supply / FSSAI / GST charged without GSTIN); saves are audited (`INVOICE_CONFIG_UPDATED`)
- [x] **Settings → Delivery time:** road-distance limit for radius kitchens (`maxRoadDistanceFactor`, 0 = off); the queue setting is now a fallback for kitchens without measured throughput
- [x] **Settings → Delivery time:** owner formula fields `orderAcceptMinutes` (1) and `fixedPrepMinutes` (5, 0 = per-dish prep); handover default 1; road factor / speed marked unused for the customer estimate

---

### Phase 7: Hardening, Testing & Polish
- [x] Responsive pass across all breakpoints (1440px desktop, 1024px laptop, 820px tablet, 390px mobile)
- [x] Accessibility audit: semantic HTML, ARIA dialogs, keyboard navigation, visible focus rings, WCAG AA contrast compliance
- [x] Unit tests (Vitest) for utils, permission helpers, state machine transitions, and currency formatting (13/13 passed)
- [x] Production web export verified via `npx expo export --platform web` (3,415 modules bundled cleanly into `dist/`)
- [x] Final verification of all 17 documents and README quickstart
