# Feature Catalogue & Role Access Matrix

This catalog details all functional features in Macra Admin, indicating current Stage A implementation status and role permissions.

## 1. Matrix Legend
- **Status:**
  - `MOCK_COMPLETE`: Fully functional in Stage A using seeded mock store and simulated in-memory state mutations.
  - `NEEDS_BACKEND`: UI and typed service stubs complete; awaiting Stage B Express/Neon endpoint integration.
  - `FUTURE`: Planned enhancement.
- **Roles:** `SA` = Super Admin, `OM` = Operations Manager, `FM` = Finance Manager, `SM` = Support Manager.

---

## 2. Module Feature Inventory

| Module | Feature | Status | Role Access | PRD Story Reference |
|---|---|---|---|---|
| **Auth** | Email & password login with validation | `MOCK_COMPLETE` | All Roles | PRD §3.1 |
| **Auth** | Password reset & recovery flow | `MOCK_COMPLETE` | All Roles | PRD §3.1 |
| **Auth** | Session timeout warning & renewal | `MOCK_COMPLETE` | All Roles | PRD §3.1 |
| **Dashboard** | 8 aggregated operational & financial KPIs | `MOCK_COMPLETE` | All Roles (Role-Aware) | PRD §3.2 |
| **Dashboard** | Revenue trend visualization with intervals | `MOCK_COMPLETE` | `SA`, `FM`, `OM` | PRD §3.2 |
| **Dashboard** | Live order status funnel | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.2 |
| **Dashboard** | Daily trending dishes ranked list | `MOCK_COMPLETE` | All Roles | PRD §3.2 |
| **Orders** | Filterable orders table with status chips | `MOCK_COMPLETE` | `SA`, `OM`, `SM` | PRD §3.3 |
| **Orders** | Delayed order escalation queue | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.3 |
| **Orders** | Order detail inspection with timeline | `MOCK_COMPLETE` | `SA`, `OM`, `SM` | PRD §3.3 |
| **Orders** | Kitchen & Raider reassignment modals | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.3 |
| **Orders** | Order cancellation with mandatory reason | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.3 |
| **Catalog** | Dish catalog table with kitchen availability | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.4 |
| **Catalog** | Category CRUD & reordering | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.4 |
| **Catalog** | Multi-section Add/Edit Dish wizard | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.4 |
| **Catalog** | User App mobile dish preview modal | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.4 |
| **Catalog** | Dish publishing state machine transition | `MOCK_COMPLETE` | `SA` only | PRD §3.4 |
| **Pricing** | Base pricing and kitchen price overrides | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.5 |
| **Pricing** | Historical price audit trail | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.5 |
| **Coupons** | Coupon creation with rule definitions | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.5 |
| **Coupons** | Live discount validation testing sandbox | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.5 |
| **Analytics** | City, kitchen, category & dish analytics | `MOCK_COMPLETE` | `SA`, `FM`, `OM` | PRD §3.6 |
| **Analytics** | CSV data export with sanitization | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.6 |
| **Kitchens** | Kitchen directory with status indicators | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.7 |
| **Kitchens** | 11-tab kitchen detail profile | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.7 |
| **Kitchens** | Inventory threshold alerts (Normal/Low/Out) | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.7 |
| **Raiders** | Raider roster with active delivery status | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.8 |
| **Raiders** | Interactive Google Maps live tracking | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.8 |
| **Raiders** | Stale GPS telemetry detection (<60s, >180s) | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.8 |
| **Raiders** | Transparent multi-factor assignment scoring | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.8 |
| **Customers** | Customer directory with spend metrics | `MOCK_COMPLETE` | `SA`, `SM`, `OM` | PRD §3.9 |
| **Customers** | Customer profile, addresses, & order history | `MOCK_COMPLETE` | `SA`, `SM` | PRD §3.9 |
| **Expansion** | Geospatial demand heatmap by pincode | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.10 |
| **Expansion** | Pipeline board (New → Review → Planned) | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.10 |
| **Expansion** | Serviceability polygon & kitchen zone config | `MOCK_COMPLETE` | `SA`, `OM` | PRD §3.10 |
| **Finance** | Financial overview (GOV, Net Sales, Fees) | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.11 |
| **Finance** | Refund processing queue with limit guards | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.11 |
| **Finance** | 6-way reconciliation view with discrepancy flag | `MOCK_COMPLETE` | `SA`, `FM` | PRD §3.11 |
| **Support** | Ticket management kanban and list | `MOCK_COMPLETE` | `SA`, `SM` | PRD §3.12 |
| **Support** | Dual-channel communication thread | `MOCK_COMPLETE` | `SA`, `SM` | PRD §3.12 |
| **Campaigns** | Multi-step push campaign creation wizard | `MOCK_COMPLETE` | `SA`, `SM` | PRD §3.13 |
| **Campaigns** | Live mobile push preview (iOS & Android) | `MOCK_COMPLETE` | `SA`, `SM` | PRD §3.13 |
| **Admin Users** | User directory and account provisioning | `MOCK_COMPLETE` | `SA` only | PRD §3.14 |
| **Admin Users** | Granular permission matrix grid editor | `MOCK_COMPLETE` | `SA` only | PRD §3.14 |
| **Admin Users** | Immediate session revocation | `MOCK_COMPLETE` | `SA` only | PRD §3.14 |
| **Audit Logs** | Immutable append-only audit trail | `MOCK_COMPLETE` | `SA` only | PRD §3.15 |
| **Audit Logs** | Expandable before/after JSON diff viewer | `MOCK_COMPLETE` | `SA` only | PRD §3.15 |
| **Settings** | City, tax, and operational threshold config | `MOCK_COMPLETE` | `SA` only | PRD §3.16 |
| **Settings** | Developer simulator controls (latency, errors) | `MOCK_COMPLETE` | All (Dev only) | PRD §3.16 |

