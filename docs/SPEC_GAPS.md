# Specification Clarifications & Ambiguity Resolutions (SPEC_GAPS)

This document catalogs every ambiguity, missing detail, or potential conflict identified in the source requirements and documents the exact resolution adopted in the Macra Admin application.

---

## 1. Order State Machine & Transitions

### Issue
The spec lists several order statuses (`PLACED`, `ACCEPTED`, `PREPARING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`, `REFUNDED`), but does not exhaustively specify which transitions are permissible by Admin users versus kitchen staff or automated systems.

### Resolution
- **Strict Directional Transition:** Admin users can only advance orders through authorized administrative interventions.
- Direct status jumps (e.g., `PREPARING` → `DELIVERED`) are strictly disallowed in both UI and API layer.
- `CANCELLED` can only be triggered prior to dispatch (`OUT_FOR_DELIVERY`), unless accompanied by an explicit supervisor override reason.
- `REFUNDED` is not an operational delivery status; it is a financial settlement state linked to a processed refund record.
- Added explicit state transition matrix in `src/config/orderStatus.js`.

---

## 2. Raider GPS Freshness & Stale Location Thresholds

### Issue
The spec mandates flagging stale Raider locations but leaves the duration threshold unspecified.

### Resolution
- **Fresh:** Telemetry received within the last 60 seconds (`< 60s`).
- **Warning / Degraded:** Telemetry received between 60 seconds and 3 minutes (`60s - 180s`).
- **Stale:** Telemetry older than 3 minutes (`> 180s`). A distinct orange/red stale badge and tooltip appear on the live map and raider table, preventing automatic dispatch assignment without an explicit dispatcher confirmation.
- Offline raiders are excluded from live map route rendering and marked with an offline status indicator.

---

## 3. Dish Publishing Lifecycle & Kitchen Availability

### Issue
The spec mentions that publishing a dish does not automatically mean every kitchen sells it, but the state lifecycle needed explicit definitions.

### Resolution
- Dish status consists of two distinct layers:
  1. **Global Catalog Status:** `DRAFT` → `PENDING_REVIEW` → `PUBLISHED` → `UNAVAILABLE` → `ARCHIVED`.
  2. **Kitchen-Level Availability:** Even if `PUBLISHED`, a dish must be explicitly assigned to specific kitchens with active status and per-kitchen price override (if applicable).
- A dish cannot be marked `PUBLISHED` without at least one ingredient and valid pricing defined.

---

## 4. Expansion Request Lifecycle & Serviceability Mapping

### Issue
The relationship between customer expansion demand requests and actual kitchen launch was loosely described.

### Resolution
- Expansion request lifecycle formalized: `NEW` → `UNDER_REVIEW` → `PLANNED` → `LAUNCHED` or `REJECTED`.
- Rejection strictly requires an administrative reason (e.g., "Outside delivery radius", "Insufficient density").
- Transition to `LAUNCHED` is guarded: it requires linking to an active serviceable kitchen and an established delivery zone/pincode polygon in the serviceability settings.

---

## 5. Currency & Decimal Precision

### Issue
Displaying prices in rupees while avoiding JavaScript floating point roundoff errors during tax, coupon, and refund calculations.

### Resolution
- All monetary amounts in the data model, API schemas, and mock generators are stored as **integer paise** (1 INR = 100 paise).
- Example: ₹249.50 is stored as `24950`.
- All display formatting is centralized in `src/utils/format.js` using `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.

---

## 6. Audit Log Retention & Immutability

### Issue
Spec requires an immutable append-only audit log but did not specify retention or schema structure.

### Resolution
- Audit logs contain `id`, `timestamp`, `actor_id`, `actor_name`, `role`, `action`, `entity_type`, `entity_id`, `city_id`, `ip_address`, `before_state`, `after_state`, and `reason`.
- No `UPDATE` or `DELETE` endpoints exist for audit logs.
- Stage B backend specification specifies database REVOKE permissions for UPDATE and DELETE on the `audit_logs` table.

