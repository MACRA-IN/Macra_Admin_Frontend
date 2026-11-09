# Database Schema & Entity Architecture (PostgreSQL on Neon)

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    CITY ||--o{ SERVICE_AREA : defines
    CITY ||--o{ KITCHEN : operates_in
    CITY ||--o{ ORDER : belongs_to
    CITY ||--o{ EXPANSION_REQUEST : recorded_in

    KITCHEN ||--o{ KITCHEN_DISH : stocks
    KITCHEN ||--o{ INVENTORY_STOCK : holds
    KITCHEN ||--o{ RAIDER_ASSIGNMENT : dispatches_from
    KITCHEN ||--o{ ORDER : prepares

    DISH ||--o{ KITCHEN_DISH : availability
    DISH ||--o{ ORDER_ITEM : ordered_as
    DISH ||--o{ RECIPE : defined_by
    CATEGORY ||--o{ DISH : categorizes

    USER ||--o{ ORDER : places
    USER ||--o{ ADDRESS : registers
    USER ||--o{ SUPPORT_TICKET : files
    USER ||--o{ EXPANSION_REQUEST : submits

    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o| PAYMENT : paid_via
    ORDER ||--o{ REFUND : adjusted_by
    ORDER ||--o| RAIDER_ASSIGNMENT : delivered_by
    ORDER }o--o| COUPON : discounts

    RAIDER ||--o{ RAIDER_LOCATION : emits
    RAIDER ||--o{ RAIDER_ASSIGNMENT : executes

    INGREDIENT ||--o{ INVENTORY_STOCK : tracks
    INGREDIENT ||--o{ RECIPE : required_in
    SUPPLIER ||--o{ PURCHASE_ORDER : supplies

    ADMIN_USER }o--o{ ROLE : possesses
    ADMIN_USER ||--o{ AUDIT_LOG : initiates
```

---

## 2. Proposed PostgreSQL DDL for Admin-Owned Tables

### 2.1 Admin Users & Role-Based Access Control
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

CREATE TYPE admin_role_enum AS ENUM (
    'SUPER_ADMIN',
    'OPERATIONS_MANAGER',
    'FINANCE_MANAGER',
    'SUPPORT_MANAGER'
);

CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role admin_role_enum NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    perm_version INT DEFAULT 1,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE admin_user_cities (
    admin_user_id UUID REFERENCES admin_users(id) ON DELETE CASCADE,
    city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
    PRIMARY KEY (admin_user_id, city_id)
);
```

### 2.2 Immutable Append-Only Audit Logs
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    actor_id UUID REFERENCES admin_users(id),
    actor_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    city_id UUID REFERENCES cities(id),
    ip_address INET,
    user_agent TEXT,
    reason TEXT,
    before_state JSONB,
    after_state JSONB
);

-- Revoke mutation rights to enforce immutability
REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM PUBLIC;
```

### 2.3 Expansion Requests & Geospatial Demand Tracking
```sql
CREATE TYPE expansion_status_enum AS ENUM (
    'NEW',
    'UNDER_REVIEW',
    'PLANNED',
    'LAUNCHED',
    'REJECTED'
);

CREATE TABLE expansion_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES users(id),
    customer_phone VARCHAR(20) NOT NULL,
    city_id UUID REFERENCES cities(id),
    pincode VARCHAR(10) NOT NULL,
    locality VARCHAR(255) NOT NULL,
    delivery_address TEXT,
    location GEOMETRY(Point, 4326),
    status expansion_status_enum DEFAULT 'NEW' NOT NULL,
    rejection_reason TEXT,
    serviceable_kitchen_id UUID REFERENCES kitchens(id),
    internal_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_expansion_requests_pincode ON expansion_requests(pincode);
CREATE INDEX idx_expansion_requests_geom ON expansion_requests USING GIST(location);
```

---

## 3. High-Performance Indexing Strategy
- `orders(city_id, status, created_at DESC)`: Primary query optimization for the real-time operational dashboard and order filtering.
- `raider_locations(raider_id, timestamp DESC)`: Supports quick retrieval of the latest known coordinates and stale-timestamp verification.
- `inventory_stocks(kitchen_id, quantity)`: Enables immediate low-stock threshold queries across cloud kitchens.

---

## 4. Existing Schema Reconciliation Instructions (For Stage B Team)
1. **Never Duplicate Entities:** The Macra ecosystem shares a single PostgreSQL database on Neon. The Stage B team must first run an introspection command (`npx prisma db pull` or `pg-dump --schema-only`) against the live Neon instance.
2. **Map Before Create:** Map existing tables (`orders`, `users`, `kitchens`, `raiders`, `payments`) to the models described in this document.
3. **Admin Extensions:** Only create new tables if they are strictly administrative (e.g., `admin_users`, `admin_user_cities`, `audit_logs`, `campaigns`).

