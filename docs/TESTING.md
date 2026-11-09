# Quality Assurance & Testing Strategy (TESTING)

## 1. Testing Pyramid Overview

Macra Admin enforces a multi-tier testing strategy to ensure rock-solid stability, zero regression, and strict security compliance.

```
          / \
         / E2E \       Playwright: Full user journeys per role & responsive screenshots
        /-------\
       / Integr. \     RTL + Mock Service Layer: State transitions & form submissions
      /-----------\
     / Unit & Utils\   Vitest: Permissions, currency formatters, date maths & state machines
    /---------------\
```

---

## 2. Test Suites & Tooling

### 2.1 Unit Testing (Vitest)
- **Scope:**
  - `src/utils/format.js`: Currency formatting in integer paise to INR (`₹1,25,000`), edge cases (zero, negative, high numbers).
  - `src/permissions/roles.js` & `permissionMatrix.js`: Verification of `can(user, module, action)` across all 4 roles.
  - `src/config/*Status.js`: Verification that illegal transitions throw or return false.
  - Form validation schemas (Zod) in `src/features/*/schemas.js`.
- **Run Command:**
  ```bash
  npm test
  ```

### 2.2 Integration Testing (React Testing Library)
- **Scope:**
  - Verification that `DataTable` correctly sorts, paginates, and renders empty/loading states.
  - Verification that `ConfirmDialog` enforces the mandatory "Reason" input before enabling the submit action.
  - Testing `PermissionGate` to ensure prohibited buttons do not render in the DOM.

### 2.3 End-to-End & Responsive Visual Regression (Playwright)
- **Screen Resolution Matrix:**
  1. **Mobile Web (390px × 844px):** Verify off-canvas sidebar drawer, stacked card layout for tables, touch targets ≥ 44px.
  2. **Tablet Web (820px × 1180px):** Verify collapsed 80px icon rail, 2-column KPI grid, wrapped filters.
  3. **Desktop Web (1440px × 900px):** Verify full 264px sidebar, multi-column charts, side-by-side queues.
- **Artifacts:** Screenshots captured and saved to `docs/screenshots/`.

---

## 3. Accessibility & Contrast Verification (WCAG 2.1 AA)

- **Automated Axe Checks:** Integrated into test runs to catch missing ARIA labels, unlinked inputs, or duplicate IDs.
- **Color Contrast Target:**
  - Minimum 4.5:1 for normal text (< 18px).
  - Minimum 3.0:1 for large text (≥ 18px or ≥ 14px bold) and graphical UI components.
  - White text on `--color-neon-pink` (#FF2B85) is strictly reserved for bold button labels and badges ≥ 14px/700.

---

## 4. Performance & Load Benchmarks
- **Lighthouse Performance Score:** ≥ 85 on desktop dashboard.
- **Largest Contentful Paint (LCP):** < 2.5 seconds on desktop.
- **Cumulative Layout Shift (CLS):** < 0.1 (fixed image aspect ratios, reserved chart containers).
- **Tabular Performance:** Smooth scrolling on tables with up to 1,000 rows through list memoization or virtualization.

---

## 5. Security & RBAC Test Matrix

| Test Case | Scenario Description | Expected Client Behavior | Expected Backend Behavior |
|---|---|---|---|
| `SEC-001` | Unauthorized user clicks Cancel Order | Button hidden via `PermissionGate` | API returns `403 FORBIDDEN` |
| `SEC-002` | City manager queries data from unassigned city | City selector locks out unauthorized cities | API returns `403 OUT_OF_CITY_SCOPE` |
| `SEC-003` | Expired JWT token submitted | Triggers silent refresh via cookie | API returns `401 TOKEN_EXPIRED` |
| `SEC-004` | Suspended admin requests resource | Logs user out, redirects to `/login` | API returns `401 SESSION_REVOKED` |
| `SEC-005` | Tampered cart amount in order placement | Client uses backend-calculated total | Backend recalculates and rejects mismatch |
| `SEC-006` | Malicious XSS string injected in dish description | React escapes string output | Backend sanitizes and serves secure CSP |

