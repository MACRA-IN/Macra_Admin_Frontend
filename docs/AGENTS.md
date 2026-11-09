# Autonomous AI Agent Engineering Guidelines: Macra Admin

## 1. Project Context
Macra Admin is the central web dashboard for the Macra cloud-kitchen ecosystem. The platform serves internal management roles across 16 core business modules using Expo (SDK 58) for Web, Expo Router, CSS Modules, TanStack Query, and Recharts.

---

## 2. The 14 Golden Rules

1. **Never Duplicate Business Entities:** Admin consumes the shared backend and PostgreSQL database. In mock mode, mock data models strictly mirror the planned shared schema.
2. **Centralized Status State Machines:** All status enums live strictly in `src/config/*Status.js` tagged `// MAP TO BACKEND STATE MACHINE`. The UI never allows arbitrary or illegal status jumps (e.g., `PREPARING` → `DELIVERED` is forbidden).
3. **Frontend Permissions are UX, Not Security:** Every permission gate (`can(user, module, action)`) must include an inline code comment documenting the corresponding backend authorization rule.
4. **Zero Secrets in Frontend:** Only public variables prefixed with `EXPO_PUBLIC_` may exist in client code. Payment private keys, database URLs, and JWT signing keys belong solely to the Stage B backend.
5. **Transparency in Mock Data:** A persistent `SampleDataBanner` must be visible whenever `EXPO_PUBLIC_USE_MOCK=true`. GPS coordinates must be explicitly marked as "Simulated".
6. **Backend Authoritative on Money:** Pricing calculations, tax breakdowns, and coupon evaluations are computed by the service layer. The client never calculates authoritative invoice totals.
7. **Money in Integer Paise:** All currency values are passed and stored as integer paise (e.g., ₹249.00 = `24900`). Edge formatting using `en-IN` applies only at the display layer.
8. **Critical Actions Require Reasons & Auditing:** Destructive or high-impact actions (cancelling orders, issuing refunds, reassigning raiders, publishing dishes, deactivating accounts) must prompt a `ConfirmDialog` with a mandatory reason field and log an entry to the audit log.
9. **Universal State Handling:** Every view and async component must explicitly handle Loading (Skeleton), Empty, Error (with retry button), and Forbidden states.
10. **Accessibility First (WCAG 2.1 AA):** Use semantic HTML landmarks (`header`, `main`, `aside`, `nav`, `section`, `table`), keyboard navigation, visible pink focus rings (`--pink-500` 2px outline offset 2px), and appropriate ARIA attributes.
11. **Performance & Optimization:** Debounce search inputs (300ms), lazy-load heavy components (maps, charts), and memoize table rows.
12. **No Dead UI:** Every button must either trigger a functional mock action or be clearly disabled with an explanatory tooltip referencing Stage B backend integration.
13. **Documentation Parity:** Any modification to schemas, routes, or permissions must be immediately reflected in `docs/` and `docs/PLAN.md`.
14. **Clean Code Standards:** Functional components, CSS Modules (`*.module.css`) consuming `src/styles/tokens.css`, JSDoc type definitions for all entities, and zero ESLint errors.

