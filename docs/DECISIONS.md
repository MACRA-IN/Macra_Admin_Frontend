# Architecture & Design Decisions Log (ADR)

## ADR-001: Phase-0 Web Target & Bundler Spike Verification
- **Status:** APPROVED & VERIFIED
- **Date:** 2026-11-09
- **Context:** Expo Web on SDK 58 using Metro bundler with output `single`. We needed to verify if CSS Modules (`*.module.css`), global CSS tokens, semantic DOM elements (`div`, `header`, `nav`, `aside`, `main`, `table`, `button`, `input`, `select`), and Recharts bundle and render reliably without requiring third-party runtime CSS-in-JS libraries.
- **Verification Result:**
  - `npx expo export --platform web` completed with code 0.
  - Metro bundled `tokens.css`, `reset.css`, `global.css`, and `spike.module.css` into static CSS bundles (`_expo/static/css/*`).
  - Semantic HTML elements (`<main>`, `<header>`, `<section>`, `<table>`, `<button>`) compiled and executed cleanly in browser DOM.
  - Recharts (`ResponsiveContainer`, `LineChart`, `Line`, etc.) bundled with zero errors.
- **Decision:** Use standard semantic DOM elements with CSS Modules across all admin screens and components. Consistent styling via CSS custom properties in `src/styles/tokens.css`.

## ADR-002: Dual Service Layer Architecture (Mock vs Stage B API)
- **Status:** APPROVED
- **Date:** 2026-11-09
- **Context:** Stage A requires a 100% self-contained frontend running realistic mock data, while Stage B will introduce backend Express/Neon endpoints.
- **Decision:**
  - Structure `src/services/` with paired files: `src/services/mock/<module>.mock.js` and `src/services/api/<module>.api.js`.
  - Both export identical function signatures returning Promise-wrapped domain entities.
  - An environment switch `EXPO_PUBLIC_USE_MOCK` (default `true`) in `src/services/index.js` toggles between mock and real API seamlessly without touching UI component code.

## ADR-003: Token Storage & Client Security
- **Status:** APPROVED
- **Date:** 2026-11-09
- **Context:** Security guidelines require avoiding `localStorage` for JWT tokens to prevent XSS exfiltration.
- **Decision:**
  - In-memory access token storage inside `AuthContext`.
  - Silent token refresh using rotating `httpOnly`, `Secure`, `SameSite=Strict` cookies for refresh tokens.
  - Axios interceptor in `src/services/client.js` handles transparent 401 token refreshes.

## ADR-004: Status Enums & State Machine Integrity
- **Status:** APPROVED
- **Date:** 2026-11-09
- **Context:** Prevents UI from initiating illegal order, raider, or ticket status transitions.
- **Decision:**
  - Centralized status configurations in `src/config/*Status.js`.
  - Transition matrices define explicit `allowedNextTransitions`.
  - Action buttons are dynamically enabled/disabled based on state machine rules.

## ADR-005: Financial Integrity (Paise Representation)
- **Status:** APPROVED
- **Date:** 2026-11-09
- **Context:** Precision loss when using floating point numbers for currency calculations.
- **Decision:**
  - All currency amounts are stored and exchanged as integer paise (e.g., ₹149.00 = 14900 paise).
  - Edge formatting functions (`formatCurrency(paise)`) format values into `₹ en-IN` for presentation.

