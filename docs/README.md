# Macra Admin Web Application

Central administration, operations management, catalog configuration, and logistics tracking platform for the **Macra** cloud-kitchen ecosystem.

---

## 1. Overview & Architecture
Macra operates across four unified applications sharing a single backend and PostgreSQL database on Neon:
- **Macra Admin:** Central control, monitoring, analytics, and operational overrides (this application).
- **User App:** Customer food ordering, subscriptions, and live order tracking.
- **Kitchen Module:** Cloud kitchen order preparation, recipe batching, and inventory management.
- **Raider App:** Delivery fleet order assignments, route navigation, and OTP handover.

Currently running in **Stage A (Frontend & Mock Layer)** with a complete mock service store, realistic simulation events, and full architectural preparation for **Stage B (Backend Integration)**.

---

## 2. Technology Stack
- **Framework:** Expo (SDK 58) + Expo Router (Web-first)
- **Styling:** CSS Modules (`*.module.css`) + CSS Custom Properties (`src/styles/tokens.css`)
- **Server State:** TanStack React Query
- **Forms & Validation:** React Hook Form + Zod
- **Visualizations:** Recharts
- **Geospatial & Maps:** Google Maps Platform (`@vis.gl/react-google-maps`)
- **Icons:** Lucide React
- **Fonts:** Poppins (Headings, KPIs) & Inter (Body, Tables)
- **Testing:** Vitest, React Testing Library, Playwright

---

## 3. Quick Start & Development

### Prerequisites
- Node.js LTS (v20+ or v22+)
- npm or pnpm

### Installation & Run
```bash
# Clone and install dependencies
git clone <repo-url>
cd Macra_Admin_Module
npm install

# Start development web server
npm run web
# or
npx expo start --web
```
Open your browser at `http://localhost:8081`.

### Production Build
```bash
# Export static web bundle
npm run export
```
Static production artifacts will be generated in `dist/`.

---

## 4. Role & City Switcher (Mock Mode Demo)
While `EXPO_PUBLIC_USE_MOCK=true`, a floating **Dev Role & City Switcher** is accessible at the bottom-right corner of the interface. This allows instant previewing of the app under different personas:
- **Super Admin:** Unrestricted global access across all cities and modules.
- **Operations Manager:** Operational views (Orders, Kitchens, Raiders, Expansion) scoped to specific cities (e.g. Hyderabad).
- **Finance Manager:** Scoped to Transactions, Refunds, and Reconciliation.
- **Support Manager:** Scoped to Customer Profiles and Support Complaints.

---

## 5. Documentation Directory

| Document | Purpose |
|---|---|
| [`PRD.md`](./docs/PRD.md) | Product requirements and acceptance criteria across all 14 modules |
| [`UI_DESIGN.md`](./docs/UI_DESIGN.md) | Design tokens, typography, contrast matrix, and responsive rules |
| [`ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Multi-application topology, Express layered backend, middleware pipeline |
| [`DATABASE.md`](./docs/DATABASE.md) | Entity ERDs, PostgreSQL DDL schemas, index plans, and reconciliation rules |
| [`API.md`](./docs/API.md) | REST endpoint catalog, pagination standards, and WebSocket events |
| [`AUTHENTICATION.md`](./docs/AUTHENTICATION.md) | JWT architecture, rotating refresh tokens, RBAC, and OWASP mapping |
| [`PAYMENTS.md`](./docs/PAYMENTS.md) | Razorpay gateway flows, webhook idempotency, and 6-way reconciliation |
| [`MCP.md`](./docs/MCP.md) | Model Context Protocol servers for development and runtime inspection |
| [`TESTING.md`](./docs/TESTING.md) | Unit, integration, E2E, accessibility, and visual testing strategy |
| [`DEBUGGING.md`](./docs/DEBUGGING.md) | Troubleshooting playbook, Metro cache clearing, and error runbooks |
| [`PLAN.md`](./docs/PLAN.md) | Implementation roadmap and phase checklist |
| [`DECISIONS.md`](./docs/DECISIONS.md) | Architecture Decision Records (ADRs) |
| [`SPEC_GAPS.md`](./docs/SPEC_GAPS.md) | Ambiguities resolved from source specification |
| [`AGENTS.md`](./docs/AGENTS.md) | Golden rules and engineering standards for autonomous AI agents |

