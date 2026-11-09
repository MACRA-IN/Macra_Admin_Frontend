# Authentication, Authorization & Security Architecture

## 1. Token Strategy & JWT Design

To ensure optimal defense against Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF), Macra Admin implements a two-tier token strategy.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin Browser
    participant Client as Frontend (Memory)
    participant API as Express API
    participant DB as Neon PostgreSQL / Redis

    Admin->>Client: Enters Email & Password
    Client->>API: POST /api/admin/v1/auth/login
    API->>DB: Verify credentials (Argon2id) & load role/cities
    API-->>Client: Returns Access Token in JSON Body + Sets Refresh Token in httpOnly Cookie
    Note over Client: Access Token stored strictly in-memory (AuthContext)
    
    Client->>API: Authenticated Request (Bearer Access Token)
    API-->>Client: 200 OK + Resource Data

    Note over Client: Access Token expires (~15 mins)
    Client->>API: Request fails with 401 Unauthorized
    Client->>API: POST /api/admin/v1/auth/refresh (Cookie sent automatically)
    API->>DB: Validate refresh token, check revocation & rotate token
    API-->>Client: New Access Token + New httpOnly Cookie
    Client->>API: Re-executes original request seamlessly
```

### 1.1 Token Specifications
- **Access Token:**
  - **Lifetime:** 15 minutes.
  - **Storage:** Stored **strictly in JavaScript application memory** inside `AuthContext`. It is **never** written to `localStorage`, `sessionStorage`, or IndexedDB.
  - **Payload Claims:**
    ```json
    {
      "sub": "usr_9f14b2d5-4721",
      "email": "operations.hyd@macra.in",
      "role": "OPERATIONS_MANAGER",
      "cityIds": ["hyd-01"],
      "permVersion": 4,
      "jti": "tok_e4b8a1c9-7721",
      "iat": 1731166800,
      "exp": 1731167700
    }
    ```
- **Refresh Token:**
  - **Lifetime:** 7 days.
  - **Storage:** `httpOnly`, `Secure`, `SameSite=Strict` cookie scoped to `/api/admin/v1/auth`.
  - **Rotation with Reuse Detection:** Every refresh request issues a new refresh token and invalidates the previous one. If an invalidated refresh token is ever presented, the backend triggers an immediate security alert and revokes all active sessions for that user account.

---

## 2. Password Security & Account Protection
- **Hashing Algorithm:** **Argon2id** (`timeCost: 3`, `memoryCost: 65536 KB`, `parallelism: 4`).
- **Brute-Force Lockout:** 5 consecutive failed login attempts locks the account for 15 minutes.
- **Immediate Invalidation:** When a Super Admin suspends a user or changes permissions, the `permVersion` on the user record is incremented. Existing access tokens carrying an outdated `permVersion` are rejected on their next API request.

---

## 3. Express RBAC & City-Scoping Middleware (Stage B Code Pattern)

```javascript
// Middleware: Verify Access Token
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Missing token' } });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await db.adminUsers.findById(payload.sub);
    
    if (!user || !user.isActive || user.permVersion !== payload.permVersion) {
      return res.status(401).json({ success: false, error: { code: 'SESSION_REVOKED', message: 'Session no longer valid' } });
    }

    req.user = { id: user.id, role: user.role, cityIds: payload.cityIds };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: { code: 'TOKEN_EXPIRED', message: 'Access token expired' } });
  }
};

// Middleware: Authorize Module Action
export const authorize = (module, action) => {
  return (req, res, next) => {
    const { role } = req.user;
    if (role === 'SUPER_ADMIN') return next();

    const allowed = permissionMatrix[role]?.[module]?.includes(action);
    if (!allowed) {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Insufficient permission' } });
    }
    next();
  };
};

// Middleware: Enforce City Scoping
export const enforceCityScope = (req, res, next) => {
  const { role, cityIds } = req.user;
  if (role === 'SUPER_ADMIN') return next();

  const requestedCityId = req.query.city_id || req.body.city_id || req.params.city_id;
  if (requestedCityId && !cityIds.includes(requestedCityId)) {
    return res.status(403).json({ success: false, error: { code: 'OUT_OF_CITY_SCOPE', message: 'Access to this city is restricted' } });
  }
  
  // Attach filter for queries
  req.cityScopeFilter = { city_id: { in: cityIds } };
  next();
};
```

---

## 4. The 6 Security Test Scenarios (from Spec §14)

1. **City Tampering:** An Operations Manager for Hyderabad modifies an order payload to update an order in Bengaluru (`city_id: "blr-01"`).
   - *Backend Result:* EnforceCityScope rejects with `403 OUT_OF_CITY_SCOPE`.
   - *Frontend Result:* City selector disables Bengaluru, and UI throws an access warning.
2. **Horizontal Privilege Escalation:** A Support Manager attempts to call `POST /orders/:id/cancel`.
   - *Backend Result:* Authorize middleware rejects with `403 FORBIDDEN` (`orders.cancel` not assigned to `SUPPORT_MANAGER`).
   - *Frontend Result:* Cancel button is hidden by `PermissionGate`.
3. **Stolen Token Replay:** An expired access token is reused after 16 minutes.
   - *Backend Result:* JWT verification fails; returns `401 TOKEN_EXPIRED`.
   - *Frontend Result:* Axios interceptor executes silent refresh via httpOnly cookie.
4. **Suspended Admin Revocation:** A Super Admin suspends an active Operations Manager.
   - *Backend Result:* `permVersion` mismatch immediately triggers `401 SESSION_REVOKED` on subsequent call.
   - *Frontend Result:* Session expired modal appears and redirects to `/login`.
5. **Unauthorized Refund Bypass:** An unprivileged user attempts to issue a ₹5,000 refund directly via API.
   - *Backend Result:* Authorize middleware verifies `finance.refund` permission and enforces role-specific monetary limits.
6. **XSS Protection:** An attacker injects `<script>` tags into a dish description or customer support note.
   - *Backend Result:* Strict Content-Security-Policy (CSP) headers block inline scripts; sanitized storage.
   - *Frontend Result:* React JSX auto-escapes string values preventing script execution.

