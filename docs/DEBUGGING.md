# Developer Debugging & Troubleshooting Playbook (DEBUGGING)

## 1. Quick Diagnostics & Common Fixes

### 1.1 Metro Bundler Cache Clearing
If CSS styles do not refresh, route exports fail, or stale modules persist:
```bash
# Clear Metro cache and restart dev server
npx expo start -c --web
```

### 1.2 Common Symptoms & Resolution Guide

| Symptom | Probable Cause | Immediate Resolution |
|---|---|---|
| `EPERM: operation not permitted, mkdir 'C:\Users\...\.expo'` | Expo CLI telemetry attempting writes in sandboxed terminal on Windows | Set `$env:EXPO_NO_TELEMETRY="1"` before running expo commands |
| CSS Modules styles not applying | Missing `.module.css` file extension or bad class name import | Ensure filename ends with `.module.css` and use `import styles from './name.module.css'` |
| Recharts chart has 0px height | `ResponsiveContainer` parent lacks explicit height | Wrap in a container `<div>` with explicit pixel height or flex layout (e.g., `height: 280px`) |
| 401 Loop on API Calls | Refresh token expired or cookie rejected | Clear browser cookies, re-authenticate via `/login`, inspect `AuthContext` state |
| Google Maps displays placeholder | `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is not set in `.env` | Expected in mock mode; the map automatically falls back to an interactive simulated map |
| State changes reset on page reload | Mock services mutate in-memory state only | By design in Stage A; use dev panel "Reset Mock State" to reload original seed data |

---

## 2. Mock Mode Simulation Switches

In `src/services/mock/mockStore.js` and the Settings Developer panel, developers can toggle runtime simulation variables:

- **Simulated Latency:** Adjust API response delays (default: 250ms; range: 0ms – 2,000ms).
- **Forced Network Error Rate:** Simulate random 500 or 503 errors (e.g., 5% failure rate) to test client retry policies.
- **Empty State Mode:** Forces mock endpoints to return empty datasets (`[]` or `null`) to inspect UI empty state components.
- **Real-Time Event Speed:** Adjust interval at which `mockEventBus` emits order and raider telemetry pings (default: 5s).

---

## 3. Distributed Tracing & Request Logging

Every request passing through `src/services/client.js` is automatically tagged with an `X-Request-Id` header (e.g., `req_9e4a12c-7b81`).
- When inspecting browser DevTools Network tab, filter by `X-Request-Id` to correlate frontend queries with mock/API audit log records.
- In production, Sentry error events capture the `requestId`, user role, and current route context for instantaneous debugging.

---

## 4. Backend Stage B Troubleshooting Runbook
- **Neon Connection Pool Exhaustion:** Neon serverless postgres scales compute down when idle. Configure `@neondatabase/serverless` connection pool sizing with a 15-second connect timeout to absorb cold starts.
- **JWT Clock Skew:** If servers and client devices have minor clock drift, specify `clockTolerance: 10` in `jwt.verify` options.
- **Razorpay Webhook Signature Mismatch:** Always verify raw byte buffer of the webhook payload; do not parse JSON before verifying the HMAC SHA256 signature.

