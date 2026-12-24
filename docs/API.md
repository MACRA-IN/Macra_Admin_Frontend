# REST API & WebSocket Telemetry Specification

## 1. API Conventions

All administrative API endpoints adhere to strict RESTful conventions:
- **Base URL:** `/api/admin/v1`
- **Timestamps:** ISO-8601 UTC (`2026-11-09T15:30:00.000Z`).
- **Currency & Money:** Integer **paise** (1 INR = 100 paise). Never floating point.
- **Pagination:** Standard query parameters `?page=1&limit=25&sort=created_at:desc`.
- **Idempotency:** State-mutating requests (`POST`, `PUT`, `DELETE`) accept an `Idempotency-Key: <UUID>` header.

### 1.1 Standard Response Envelopes

#### Success Envelope
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 25,
    "total": 142,
    "totalPages": 6
  },
  "requestId": "req_8f14b2d5-4721"
}
```

#### Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "ORDER_ALREADY_DISPATCHED",
    "message": "Cannot reassign kitchen once the order is in OUT_FOR_DELIVERY status.",
    "details": {
      "orderId": "MAC-2026-00125",
      "currentStatus": "OUT_FOR_DELIVERY"
    }
  },
  "requestId": "req_8f14b2d5-4721"
}
```

---

## 2. Core Endpoint Directory

| Method | Endpoint | Description | Required Permission | Audit Logged? |
|---|---|---|---|---|
| `POST` | `/auth/login` | Authenticate admin user with email/password | Public | Yes |
| `POST` | `/auth/refresh` | Rotate access token via httpOnly cookie | Public | No |
| `POST` | `/auth/logout` | Revoke session and clear refresh token | Authenticated | Yes |
| `GET` | `/dashboard/metrics` | Retrieve 8 aggregated KPI metrics | `dashboard.view` | No |
| `GET` | `/orders` | Filtered and paginated orders list | `orders.view` | No |
| `GET` | `/orders/:id` | Full order detail, timeline & assignment | `orders.view` | No |
| `POST` | `/orders/:id/reassign-kitchen` | Reassign order to an alternate kitchen | `orders.edit` | Yes (Reason) |
| `POST` | `/orders/:id/reassign-raider` | Dispatch order to a specific raider | `orders.edit` | Yes (Reason) |
| `POST` | `/orders/:id/cancel` | Cancel order with mandatory policy reason | `orders.cancel` | Yes (Reason) |
| `POST` | `/orders/:id/refund` | Initiate partial or full Razorpay refund | `finance.refund` | Yes (Reason) |
| `GET` | `/catalog/dishes` | Retrieve dishes with kitchen availability | `catalog.view` | No |
| `POST` | `/catalog/dishes` | Create dish draft with ingredients & pricing | `catalog.create` | Yes |
| `PUT` | `/catalog/dishes/:id` | Update dish details and kitchen overrides | `catalog.edit` | Yes |
| `POST` | `/catalog/dishes/:id/publish` | Advance dish status to PUBLISHED | `catalog.publish` | Yes (Reason) |
| `GET` | `/kitchens` | Cloud kitchens with operational status | `kitchens.view` | No |
| `GET` | `/kitchens/:id` | 11-tab detailed kitchen profile | `kitchens.view` | No |
| `GET` | `/raiders/live-locations` | Live GPS coordinates of active raiders | `raiders.view` | No |
| `POST` | `/raiders/suggest-assignment` | Multi-factor raider recommendation | `orders.edit` | No |
| `GET` | `/expansion/clusters` | Geospatial demand clusters by pincode | `expansion.view` | No |
| `PUT` | `/expansion/requests/:id/status` | Advance expansion request lifecycle | `expansion.edit` | Yes (Reason) |
| `GET` | `/finance/reconciliation` | 6-way financial comparison table | `finance.view` | No |
| `GET` | `/audit-logs` | Filterable immutable audit trail | `audit.view` | No |
| `GET` | `/admin/invoice-config` *(server root, not `/console`)* | Seller details for customer bills + per-kitchen details + `warnings[]` | Admin role (`adminOnly`) | No |
| `PUT` | `/admin/invoice-config` *(server root, not `/console`)* | Save seller details (GSTIN/PAN/FSSAI/CIN/SAC format-checked server-side) | Admin role (`adminOnly`) | Yes (`INVOICE_CONFIG_UPDATED`, before/after) |

---

## 3. Real-Time WebSocket Telemetry Catalogue

| Event Name | Direction | Payload Example | Description |
|---|---|---|---|
| `order.created` | Server → Client | `{"orderId": "MAC-00125", "cityId": "hyd", "amount": 45000}` | New order placed by customer |
| `order.status_changed` | Server → Client | `{"orderId": "MAC-00125", "from": "PLACED", "to": "PREPARING"}` | Status update from kitchen |
| `raider.location` | Server → Client | `{"raiderId": "R-102", "lat": 17.4435, "lng": 78.3772, "speed": 24}` | Periodic GPS ping (every 10s) |
| `raider.stale` | Server → Client | `{"raiderId": "R-102", "lastSeen": 185}` | Telemetry delayed beyond 180s |
| `inventory.low_stock` | Server → Client | `{"kitchenId": "K-01", "ingredient": "Paneer", "currentKg": 2.5}` | Stock dropped below threshold |

