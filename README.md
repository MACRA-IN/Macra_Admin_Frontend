# Macra Admin — Cloud Kitchen Management & Operations Portal

Central administrative, operations management, menu catalog configuration, facility monitoring, and logistics tracking platform for the **Macra** cloud-kitchen ecosystem.

Built with **Expo (SDK 58) for Web**, **Expo Router**, **React 19**, **TanStack Query**, **CSS Modules**, and high-performance **Bklit UI** charts.

---

## ⚡ Quick Start (3 Steps)

Anyone can clone, install, and run this application in 3 steps without any dependency issues:

### 1. Clone the repository
```bash
git clone https://github.com/MACRA-IN/Macra_Admin_Frontend.git
cd Macra_Admin_Frontend
```

### 2. Install dependencies
```bash
npm install
```
> **Note:** Node.js v18+, v20+, or v22+ is recommended. All peer dependencies are pinned and verified.

### 3. Start the application
```bash
npm run web
```
*(or `npx expo start --web`)*

Open your browser at **[http://localhost:8081](http://localhost:8081)**.

---

## 🔐 Demo Credentials (Mock Mode)

The application starts in **Mock Mode** by default (`EXPO_PUBLIC_USE_MOCK=true`), requiring zero backend setup:

- **Phone Number:** Enter any 10-digit number (e.g., `9876543210`)
- **Verification OTP:** `123456`
- **Session Behavior:** In accordance with security audit policies, refreshing the application prompts for authentication.

---

## 📦 Features & Administration Modules

Macra Admin delivers internal management across **14 production-grade modules**:

1. **Dashboard:** Real-time operational overview with Bklit-styled GOV revenue trend, order pipeline funnel, city-wise sales distribution, and key performance indicators.
2. **Order Management:** Lifecycle tracking (Placed → Preparing → Ready → Out for Delivery → Delivered → Cancelled), SLA breach indicators, and audited cancellation with mandatory reasons.
3. **Menu & Catalog:** Macro recipe curation, nutritional profile definitions (calories, protein, fats, carbs), kitchen-level price overrides, and QA publishing workflow.
4. **Pricing & Coupons:** City price differentials, discount coupon rules engine, validation sandbox, and minimum order value restrictions.
5. **Kitchen Facilities & Overview:** Cloud kitchen monitoring with **facility-specific Bklit charts**:
   - Hourly order prep throughput vs max station capacity
   - Shift-by-shift prep time distribution vs 18-minute SLA limit
   - Recipe category production mix (Donut chart with `PieCenter`)
   - 7-day facility gross revenue velocity
   - Workstation utilization progress bars and active batch queues
6. **Delivery Fleet & Raiders:** Delivery partner connectivity, real-time GPS telemetry freshness, battery level monitoring, and live map view.
7. **Serviceability & Expansion:** Pincode cluster demand aggregation, unserviceable request heatmaps, and structured kitchen expansion pipeline.
8. **Customers 360°:** Registered profiles, lifetime spend, verified delivery addresses, and account status controls.
9. **Financial Control & Settlements:** 6-way automated reconciliation, Razorpay transaction ledgers, and tiered supervisor refund approvals.
10. **Customer Support:** Dispute desk, SLA resolution tracking, linked orders, and internal team discussion threads.
11. **Push Notifications & Campaigns:** Targeted promotional campaign authoring with real-time lock-screen previews and open-rate telemetry.
12. **Admin Users & RBAC:** Multi-tier role permissions (Super Admin, Operations Manager, Finance Manager, Support Manager) and active session revocation.
13. **Security Audit Logs:** Append-only, immutable chronological audit trail with JSON diff visualizer (before/after states).
14. **System Settings:** Operational thresholds, tax slabs (GST), delivery fee rules, notification triggers, and simulator parameters.

---

## 🛠️ Technology Stack

- **Framework:** Expo (SDK 58) Web + Expo Router (File-based routing)
- **Runtime & UI:** React 19 + React Native Web
- **Charts & Visualizations:** Bklit UI-inspired SVG charts suite built on Recharts
- **Design Tokens:** Strict 4px grid, graphite neutral ramp, nested radii (`inner ≤ outer - padding`), and tabular numerals (`src/styles/tokens.css`)
- **State & Data Fetching:** TanStack React Query v5
- **Icons:** Lucide React
- **Forms:** React Hook Form + Zod
- **Testing:** Vitest + React Testing Library

---

## 🧪 Available Scripts

| Command | Description |
|---|---|
| `npm run web` | Starts the local Metro development web server |
| `npm test` | Runs the Vitest automated test suite |
| `npm run export` | Compiles a static production web bundle to `dist/` |
| `npm run lint` | Lints project files against code quality rules |

---

## 🌐 Environment Variables

A ready-to-use `.env.example` is provided in the repository root:

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api/admin
EXPO_PUBLIC_USE_MOCK=true
EXPO_PUBLIC_WS_URL=ws://localhost:5000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=
EXPO_PUBLIC_APP_ENV=development
```

To connect to a live Stage B backend, set `EXPO_PUBLIC_USE_MOCK=false` and point `EXPO_PUBLIC_API_BASE_URL` to your API gateway.

---

## 📄 License

Proprietary © 2026 **Macra Technologies Inc.** All rights reserved.
