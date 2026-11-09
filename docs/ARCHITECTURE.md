# System Architecture: Macra Admin & Shared Cloud Ecosystem

## 1. System Context & Multi-Application Topology

The Macra platform operates on a shared backend architecture where four specialized client applications interact with a centralized Node.js/Express service backed by a single Neon PostgreSQL database.

```mermaid
flowchart TD
    subgraph ClientApplications["Client Tier"]
        AdminApp["Macra Admin Web\n(Internal Operations)"]
        UserApp["Macra User App\n(iOS / Android Customers)"]
        KitchenApp["Kitchen Module\n(Kitchen Production Tablets)"]
        RaiderApp["Raider App\n(Delivery Fleet Phones)"]
    end

    subgraph EdgeTier["Edge & Ingress Tier"]
        Cloudflare["Cloudflare CDN & WAF"]
        LoadBalancer["Application Load Balancer"]
    end

    subgraph BackendTier["Macra Backend Service (Node.js / Express)"]
        APIGateway["REST API / WebSocket Gateway"]
        AuthMiddleware["Auth & RBAC Middleware"]
        CityMiddleware["City-Scoping Filter"]
        AuditEngine["Append-Only Audit Engine"]
        
        subgraph CoreServices["Domain Services"]
            OrderSvc["Order Service"]
            CatalogSvc["Catalog & Pricing Service"]
            KitchenSvc["Kitchen & Inventory Service"]
            DispatchSvc["Dispatch & Tracking Service"]
            FinanceSvc["Finance & Settlement Service"]
            NotifSvc["Notification Service"]
        end
    end

    subgraph PersistenceTier["Storage & Infrastructure"]
        NeonDB[("Neon PostgreSQL\n(Shared Master Database)")]
        RedisCluster[("Redis Cluster\n(Cache, Sessions & Telemetry)")]
        S3Storage[("S3 / Cloud Storage\n(Dish Images & Documents)")]
    end

    subgraph ExternalIntegrations["Third-Party Integrations"]
        RazorpayGateway["Razorpay Payments & Payouts"]
        GoogleMapsAPI["Google Maps Platform API"]
        FirebasePush["Firebase Cloud Messaging (FCM)"]
    end

    AdminApp --> Cloudflare
    UserApp --> Cloudflare
    KitchenApp --> Cloudflare
    RaiderApp --> Cloudflare

    Cloudflare --> LoadBalancer
    LoadBalancer --> APIGateway

    APIGateway --> AuthMiddleware
    AuthMiddleware --> CityMiddleware
    CityMiddleware --> CoreServices
    CoreServices --> AuditEngine

    CoreServices --> NeonDB
    CoreServices --> RedisCluster
    CoreServices --> S3Storage

    FinanceSvc --> RazorpayGateway
    DispatchSvc --> GoogleMapsAPI
    NotifSvc --> FirebasePush
```

---

## 2. Frontend Architecture (Macra Admin)

Macra Admin is authored using Expo SDK 58 targeting modern desktop and mobile browsers via Metro web bundler.

```mermaid
flowchart LR
    subgraph Presentation["Presentation Layer (Expo Router)"]
        RouteFiles["app/(admin)/*\nRoute Screens"]
        Layouts["AdminLayout\n(Sidebar + Topbar)"]
        Components["Standard UI Components\n(CSS Modules)"]
    end

    subgraph StateAndHooks["State & Domain Logic"]
        TanStack["TanStack React Query\n(Server State & Cache)"]
        AuthCtx["AuthContext\n(In-Memory Access Token)"]
        PermEngine["Permission Matrix\n(can, inCityScope)"]
        EventBus["mockEventBus / realtimeClient"]
    end

    subgraph ServiceLayer["Service Abstraction Layer"]
        ServiceIndex["src/services/index.js\n(EXPO_PUBLIC_USE_MOCK)"]
        MockImpl["src/services/mock/*.mock.js\n(In-Memory Store & Latency)"]
        ApiImpl["src/services/api/*.api.js\n(Axios HTTP Client)"]
    end

    Presentation --> StateAndHooks
    StateAndHooks --> ServiceIndex
    ServiceIndex -->|USE_MOCK=true| MockImpl
    ServiceIndex -->|USE_MOCK=false| ApiImpl
```

---

## 3. Planned Backend Architecture (Stage B)

The Stage B backend will follow a strict layered architectural pattern:

### 3.1 Middleware Pipeline Execution Order
Every incoming administrative request passes sequentially through the following middleware chain:
1. **`requestId`**: Generates or propagates a unique UUID `X-Request-Id` for distributed trace correlation.
2. **`helmet`**: Configures secure HTTP headers including Content-Security-Policy (CSP), Strict-Transport-Security, and X-Content-Type-Options.
3. **`cors`**: Enforces strict origin matching against configured admin domains.
4. **`rateLimiter`**: Sliding window IP and account rate limiter preventing brute-force and DoS attacks.
5. **`authenticate`**: Verifies JWT access token signature, checks expiration, and validates that the token version matches the user's active session.
6. **`authorize(permission)`**: Evaluates user role against the required module permission (e.g., `orders.cancel`).
7. **`cityScope`**: Extracts user's authorized `city_ids`. Enforces query filtering or rejects out-of-scope requests.
8. **`validate(schema)`**: Validates request body, query params, and route parameters against Zod/Joi schemas.
9. **`controllerHandler`**: Executes business logic via service and repository layers.
10. **`auditLogger`**: Asynchronously writes an immutable audit record to `audit_logs` before returning the response.

---

## 4. Real-Time Telemetry & Event System

### 4.1 Telemetry Channels
- `orders:city:{cityId}`: Broadcasts order lifecycle events (`order.created`, `order.status_changed`, `order.delayed`).
- `raiders:city:{cityId}`: Broadcasts high-frequency location updates and stale GPS alerts (`raider.location`, `raider.stale`).
- `kitchen:inventory:{kitchenId}`: Real-time stock threshold warnings (`inventory.low_stock`, `inventory.out_of_stock`).

### 4.2 Client Interface (`realtimeClient.js`)
```javascript
export const realtimeClient = {
  connect: (token) => { /* Stage A: connects to mockEventBus. Stage B: WebSocket */ },
  subscribe: (channel, callback) => { /* registers listener */ },
  unsubscribe: (channel, callback) => { /* unregisters listener */ },
  disconnect: () => { /* cleans up connections */ },
};
```

