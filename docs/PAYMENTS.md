# Payment Gateway & Settlement Architecture (Razorpay)

## 1. Gateway Overview & PCI Compliance Scope

Macra integrates with **Razorpay** for all customer payment processing, payment links, and instant refunds.

### PCI-DSS Compliance Boundary
Macra operates under **PCI-DSS SAQ-A** compliance:
- **Zero Card Data Handling:** No credit card numbers, CVVs, or cardholder banking credentials ever touch Macra Admin or Macra servers.
- The User App uses Razorpay Checkout (Standard or Custom SDK) where sensitive card data is submitted directly from the customer's device to Razorpay's PCI-DSS Level 1 certified servers.
- Macra servers and Macra Admin handle only non-sensitive tokens, transaction identifiers (`order_id`, `payment_id`, `refund_id`), masked card numbers (e.g., `**** **** **** 1234`), and bank identifiers.

---

## 2. Server-Side Checkout & Signature Verification Flow

```mermaid
sequenceDiagram
    autonumber
    actor Customer as User App
    participant Server as Macra Backend
    participant DB as Neon PostgreSQL
    participant Razorpay as Razorpay Gateway

    Customer->>Server: POST /api/v1/orders (Items, Address, Coupon)
    Server->>DB: Validate inventory, calculate total paise
    Server->>Razorpay: POST /v1/orders (amount_in_paise, receipt, currency="INR")
    Razorpay-->>Server: Returns razorpay_order_id
    Server->>DB: Save Order with razorpay_order_id (Status: PLACED, Payment: PENDING)
    Server-->>Customer: Return orderId + razorpay_order_id

    Customer->>Razorpay: Customer completes payment via Razorpay Checkout
    Razorpay-->>Customer: Returns payment_id & signature
    Customer->>Server: POST /api/v1/payments/verify (order_id, payment_id, signature)
    Server->>Server: Verify HMAC SHA256 signature using RAZORPAY_KEY_SECRET
    alt Signature Valid
        Server->>DB: Update Payment: CAPTURED, Order: ACCEPTED
        Server-->>Customer: Payment Success
    else Signature Invalid
        Server->>DB: Flag Potential Tampering
        Server-->>Customer: Verification Failed
    end
```

---

## 3. Idempotent Webhook Processing

Webhooks provide an asynchronous, authoritative channel for payment and settlement state updates.

### 3.1 Idempotency Architecture
Every incoming webhook is verified by checking the `X-Razorpay-Signature` against `RAZORPAY_WEBHOOK_SECRET`.
To prevent duplicate processing caused by network retries:
1. Extract `event_id` and payload `entity.id` (`payment_id` or `refund_id`).
2. Insert a lock record into `processed_webhook_events(event_id, received_at)`. If a duplicate `event_id` is detected, return HTTP `200 OK` immediately without re-processing.
3. Wrap status mutations in a database transaction.

### 3.2 Supported Webhook Events
- `payment.captured`: Confirms payment receipt; sets order payment status to `CAPTURED`.
- `payment.failed`: Records failure reason; prompts User App to retry or change payment method.
- `refund.processed`: Confirms bank dispatch of refunded funds; updates refund status to `PROCESSED`.
- `refund.failed`: Notifies finance operations; flags for manual bank account resolution.
- `settlement.processed`: Records aggregate settlement amount, payout UTR, and deduction fees.

---

## 4. Refund Management & Supervisor Approvals

### 4.1 Refund Hierarchy & Limits
- **Customer Care Rep:** Full or partial refunds up to **₹500** per order.
- **Operations Manager:** Up to **₹2,000** per order.
- **Finance Manager / Super Admin:** Unlimited refund approval.

### 4.2 Refund Request Payload
```json
{
  "orderId": "MAC-2026-00125",
  "amount": 25000,
  "reasonCategory": "QUALITY_ISSUE",
  "reasonDetails": "Food arrived cold and missing cutlery as reported in ticket #T-882",
  "initiatorId": "usr_9f14b2d5-4721"
}
```

---

## 5. The 6-Way Financial Reconciliation Model

> **Status:** NEEDS FINANCE APPROVAL

Macra Admin includes a dedicated Reconciliation Engine that performs automated 6-way matching to detect discrepancies:

$$\text{Net Settlement} = \text{Gross Order Value} - \text{Discounts} - \text{Refunds} - \text{Gateway Fees} - \text{GST on Fees}$$

### Discrepancy Flagging Table

| Scenario | Discrepancy Flag | Admin Action |
|---|---|---|
| Order marked `DELIVERED`, but Payment is `PENDING` | `PAYMENT_UNVERIFIED` | Immediate notification to Finance; block automated kitchen payout |
| Razorpay captured amount differs from calculated cart paise | `AMOUNT_MISMATCH` | Freeze settlement; audit coupon and tax calculations |
| Refund marked processed in gateway, but order not updated | `DESYNC_REFUND` | Auto-sync webhook replay or manual reconciliation entry |
| Settlement UTR missing from bank statement after T+2 days | `SETTLEMENT_DELAYED` | Escalate to Razorpay merchant support |

---

## 6. Financial Glossary (NEEDS FINANCE APPROVAL)
- **Gross Order Value (GOV):** The total menu price of all items added to the cart before any discount or coupon deduction.
- **Net Sales:** $\text{GOV} - \text{Promotional Discounts} - \text{Customer Refunds}$.
- **Gateway Processing Fees:** 2% + 18% GST charged by Razorpay per successful transaction.
- **Net Settlement Payout:** The actual net amount credited to Macra's corporate bank account.

