# Macra Admin Application: Complete System Architecture & Functional Requirements

> Source reference specification for the Macra Admin Web Application.
> Attached and documented as the single source of truth for Stage A and Stage B.

## 1. System Ecosystem Overview
Macra operates across four applications on one shared backend and one shared Neon PostgreSQL database:
1. **Macra Admin** (Internal management): Central control, monitoring, configuration, analytics.
2. **User App** (Customers): Browse, order, pay, track, complain, request new locations.
3. **Kitchen Module** (Kitchen teams): Orders, inventory, recipes, production, procurement, wastage, staff.
4. **Raider App** (Delivery partners): Assignments, pickup, GPS, OTP delivery.

Admin is an authorized client reading shared records and issuing validated commands. One authoritative record per entity.

## 2. Core Modules
- Module 1: Authentication & Authorization (RBAC: SUPER_ADMIN, OPERATIONS_MANAGER, FINANCE_MANAGER, SUPPORT_MANAGER + City Scoping).
- Module 2: Dashboard & Overview (8 KPIs, revenue area/line chart, order funnel, kitchen/raider status, trending dishes, activities feed).
- Module 3: Order Management (Filter chips, delayed order escalations, full order detail with timeline, kitchen/raider reassignment, cancel/refund policies).
- Module 4: Menu & Catalog Management (Multi-section Add Dish, dynamic ingredients/nutrition/allergens, kitchen-level availability, price overrides).
- Module 5: Pricing & Coupons (Effective-from dates, price history, multi-type coupons, validation testing sandbox).
- Module 6: Sales & Analytics (City/kitchen/dish/category reporting, CSV export, comparison intervals).
- Module 7: Kitchen Management (11 detailed tabs: Overview, Orders, Menu availability, Inventory, Procurement, Suppliers, Production, Wastage, Staff, Attendance, Performance).
- Module 8: Raiders & Live Tracking (Google Maps live tracking, stale GPS warnings, transparent multi-factor raider assignment recommendation).
- Module 9: Customer Management (Profiles, order history, tickets, masked PII, account status transitions).
- Module 10: Expansion Requests & Serviceability (Demand heatmap, cluster pipeline, feasibility checklist, serviceability polygon/postal code mapping).
- Module 11: Finance & Settlement (Gross/Net sales, gateway fees, refunds queue, 6-way reconciliation view with discrepancy highlighting).
- Module 12: Support & Complaints (Ticket board, customer/internal threads, order linkage, resolution flow).
- Module 13: Push Notifications & Campaigns (Campaign wizard with live push preview, audience segments, conversion tracking).
- Module 14: Admin Users & Role Management (Permission matrix editor, city-scope assignment, session revocation).
- Module 15: Audit Logs (Append-only immutable log, before/after diff inspector).
- Module 16: Settings & System Configuration (Cities, zones, delivery thresholds, tax slabs, mock simulator controls).

