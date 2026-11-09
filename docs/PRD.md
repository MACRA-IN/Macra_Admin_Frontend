# Product Requirements Document (PRD): Macra Admin

## 1. Vision & Executive Summary
Macra is a high-growth cloud-kitchen ecosystem delivering chef-crafted, healthy macro-balanced meals across Indian tier-1 cities (starting with Hyderabad and Bengaluru). The **Macra Admin Application** serves as the mission control center across orders, central catalog, distributed cloud kitchens, delivery fleets (Raiders), customer care, expansion planning, and financial settlement.

The system is designed with a strict single-source-of-truth philosophy: Admin does not replace the User App, Kitchen Module, or Raider App, but acts as a privileged administrative client on a unified backend and shared PostgreSQL database.

---

## 2. Key Personas & Roles

| Role | Primary Objectives | Typical Workflows | Permitted City Scope |
|---|---|---|---|
| **Super Admin** | Total platform oversight, policy formulation, user/role management, high-value financial actions | Manage admin accounts, configure system thresholds, global catalog publish, final refund approval | All Cities |
| **Operations Manager** | City-level SLAs, dispatch efficiency, kitchen uptime, delayed order mitigation | Monitor live orders, reassign kitchens/raiders, track kitchen inventory levels, review expansion clusters | City-Scoped (or All Cities) |
| **Finance Manager** | Revenue integrity, payment settlements, reconciliations, refund audits | Review gateway settlements, process refunds, verify 6-way reconciliation discrepancies, tax reports | All Cities or City-Scoped |
| **Support Manager** | Customer satisfaction, ticket SLA resolution, dispute management | Handle customer complaints, review order timeline, issue goodwill coupons/refunds within limits | City-Scoped (or All Cities) |

---

## 3. High-Level Requirements by Module

### Module 1: Authentication & Authorization
- **Stories:**
  - As an admin user, I need to log in securely with my credentials and receive an active session so I can access administrative tools.
  - As a Super Admin, I want to assign city-scoped permissions to regional managers so they only see data for their operating city.
- **Acceptance Criteria:**
  - Login form validates email and password with error feedback.
  - Passwords masked by default with show/hide toggle.
  - Role and city scoping verified on every route transition.
  - Unauthorized access displays an explicit `/forbidden` access-denied screen.
  - Session expiration warning modal with seamless re-authentication.

### Module 2: Dashboard & Overview
- **Stories:**
  - As an executive or ops lead, I need an immediate overview of today's key operational and financial metrics.
- **Acceptance Criteria:**
  - 8 KPI cards: Total Revenue, Total Orders, Average Order Value, Active Kitchens, Online Raiders, On-Time Delivery Rate, Open Tickets, Expansion Requests.
  - Revenue chart with interval toggle (Today / Weekly / Monthly / Custom) and city breakdown.
  - Order status funnel showing live pipeline from Placed to Delivered.
  - Ranked list of trending dishes with thumbnails, quantities sold, and revenue share.
  - Live activity feed showing administrative and critical system events.

### Module 3: Order Management
- **Stories:**
  - As an Operations Manager, I need to view, filter, and intervene in live customer orders to ensure on-time delivery.
- **Acceptance Criteria:**
  - Filter chips for all statuses plus a dedicated **Delayed Orders** filter.
  - Searchable by order ID, customer name, phone number, and delivery address.
  - Comprehensive order detail view with customer profile, items, kitchen timeline, raider telemetry, and payment breakdown.
  - Safe administrative actions: Reassign kitchen, Reassign raider, Cancel order with mandatory policy reason, and Issue refund (if within role allowance).
  - Illegal status jumps (e.g., Preparing → Delivered) are blocked by UI and state machine guards.

### Module 4: Menu & Catalog Management
- **Stories:**
  - As a culinary operations manager, I want to configure dishes with complete nutritional, allergen, and multi-kitchen pricing specifications.
- **Acceptance Criteria:**
  - Grid and list view toggles with category filters.
  - Sectioned Add/Edit Dish form with sticky section navigation: Basic Info, Media, Ingredients, Nutrition, Allergens, Pricing & Overrides, Kitchen Availability.
  - Multi-image uploader with preview, drag sorting, and validation (≤ 5MB, JPG/PNG/WebP).
  - Publishing state machine: Draft → Pending Review → Published → Unavailable → Archived.
  - Real-time mobile preview modal showing how the dish will render in the customer User App.

### Module 5: Pricing & Coupons
- **Stories:**
  - As a marketing or commercial lead, I want to configure promotional discount campaigns with strict rule validation.
- **Acceptance Criteria:**
  - Base price and kitchen-specific price override management with effective-from dates and historical audit log.
  - Coupon creation supporting Percentage, Flat Amount, Free Shipping, and Buy-X-Get-Y discount models.
  - Validation sandbox allowing admins to test coupon rules against simulated shopping carts before going live.

### Module 6: Sales & Analytics
- **Stories:**
  - As an executive, I need detailed analytics on sales performance across cities, kitchens, meal categories, and timeframes.
- **Acceptance Criteria:**
  - Interactive Recharts visualizations with date-range comparators.
  - Breakdown metrics by City, Kitchen, Category, and Dish.
  - One-click CSV export with sanitized currency and formatted dates.

### Module 7: Kitchen Management
- **Stories:**
  - As an Operations Manager, I need to monitor cloud kitchen facilities, operational statuses, inventory levels, and production quotas.
- **Acceptance Criteria:**
  - Kitchen directory with operational badges (Open, Busy, Degraded, Offline).
  - Detailed kitchen view with 11 distinct tabs: Overview, Orders, Menu Availability, Inventory (Normal/Low/Out alerts), Procurement, Suppliers, Production, Wastage, Staff, Attendance, Performance.
  - Admin is strictly read-mostly; operational changes (e.g., emergency status change or procurement approval) require supervisor confirmations.

### Module 8: Raiders & Live Tracking
- **Stories:**
  - As a logistics dispatcher, I need to track delivery raiders in real time and assign unassigned orders effectively.
- **Acceptance Criteria:**
  - Interactive Google Maps view rendering active raiders, kitchens, and order delivery destinations.
  - Stale telemetry indicators for GPS updates older than 60s and 180s.
  - Transparent dispatch suggestion engine scoring candidate raiders based on proximity, current workload, battery level, and historical speed.

### Module 9: Customer Management
- **Stories:**
  - As a Support or Ops lead, I need a 360-degree view of customer profiles, order histories, and support interactions.
- **Acceptance Criteria:**
  - Searchable customer directory with lifetime spend, order frequency, and loyalty tier.
  - Profile detail with verified addresses, ticket histories, and masked payment tokens.
  - Account status management with policy-guarded suspension confirmation.

### Module 10: Expansion Requests & Serviceability
- **Stories:**
  - As an expansion strategist, I need to analyze unserviceable customer demand clusters to plan new cloud kitchen locations.
- **Acceptance Criteria:**
  - Geospatial demand heatmap clustering customer requests by pincode and locality.
  - Pipeline board tracking expansion progress: New → Under Review → Planned → Launched/Rejected.
  - Serviceability configuration managing active delivery zones, kitchen radiuses, and serviceable pincode polygons.

### Module 11: Finance & Settlement
- **Stories:**
  - As a Finance Manager, I need to reconcile orders, gateway collections, refunds, and bank settlements.
- **Acceptance Criteria:**
  - 6-way reconciliation view highlighting discrepancies between Gross Order Value, Razorpay captures, platform discounts, gateway fees, and net payouts.
  - Refund approval queue with supervisor limits.
  - Financial tooltips clearly defining GOV, Net Sales, and Platform Deductions.

### Module 12: Support & Complaints
- **Stories:**
  - As a Support representative, I want to manage customer tickets with internal collaboration and order context.
- **Acceptance Criteria:**
  - Kanban and list views categorized by issue type (Food Quality, Delayed Delivery, Missing Items, Payment Failure).
  - Dual conversation threads: Customer-visible messages vs. Internal administrative notes.
  - Direct order inspection drawer with action shortcuts.

### Module 13: Push Notifications & Campaigns
- **Stories:**
  - As a growth marketer, I want to schedule targeted push campaigns with audience segmentation and live mobile preview.
- **Acceptance Criteria:**
  - Multi-step campaign wizard: Campaign Info → Audience Criteria → Message Content → Schedule & Review.
  - Interactive push preview simulating iOS and Android lock screen notifications.
  - Attribution reporting on deliveries, opens, clicks, and attributed orders.

### Module 14: Admin Users & Permissions
- **Stories:**
  - As a Super Admin, I want to control team access and manage fine-grained permissions across all 14 modules.
- **Acceptance Criteria:**
  - User directory with role and city tags.
  - Permission matrix editor enabling granular module × action (View, Create, Edit, Approve, Publish, Refund, Export, Delete) assignments.
  - One-click session revocation and account deactivation with reason logging.

### Module 15: Audit Logs
- **Stories:**
  - As a compliance officer, I need an immutable trail of all administrative actions.
- **Acceptance Criteria:**
  - Filterable by actor, role, action, entity type, and date range.
  - Expandable rows displaying before-and-after state diffs.
  - Append-only structure with no UI edit or deletion mechanisms.

### Module 16: Settings
- **Stories:**
  - As an admin, I want to configure platform parameters, delivery fees, tax slabs, and developer simulation settings.
- **Acceptance Criteria:**
  - Tabbed settings covering Business Info, Operational Thresholds, Delivery Rules, Tax Slabs, and Payment references.
  - Developer panel for mock latency, forced error simulation, and real-time event generator toggles.

---

## 4. Stage A vs Stage B Scope

| Area | Stage A (Current Build) | Stage B (Next Phase) |
|---|---|---|
| Frontend UI & UX | 100% complete, all 16 modules, responsive | Retained without redesign |
| Data Layer | Deterministic seeded mock store with in-memory mutations | PostgreSQL on Neon with Prisma/Kysely/pg |
| API Communication | `services/mock/*.mock.js` with simulated latency | `services/api/*.api.js` calling Express backend |
| Real-time Telemetry | Simulated `mockEventBus` generating random events | WebSocket/SSE connected to live Redis/PubSub |
| Maps | Google Maps with styled fallback & simulated coordinates | Google Maps with live PostGIS coordinates |
| Payment Gateway | Mock Razorpay payment references & refunds | Live Razorpay server SDK & webhook endpoints |

---

## 5. Success Metrics
- **UI Performance:** Lighthouse Performance score ≥ 85; LCP < 2.5s on desktop.
- **Accessibility:** Zero critical axe-core violations; WCAG 2.1 AA contrast compliance.
- **Operational Efficiency:** Zero illegal order transitions permitted in UI; transparent raider assignment suggestions.
- **Code Quality:** 100% clean ESLint, structured JSDoc types for all domain models, modular CSS Modules.

