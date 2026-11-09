# Development & Deployment Setup Guide (SETUP)

## 1. Local Frontend Development (Stage A)

### 1.1 Prerequisites
- **Node.js:** v20.x or v22.x LTS
- **npm:** v10+ or **pnpm:** v9+
- **Git**

### 1.2 Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

| Variable | Description | Default (Stage A) |
|---|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | Base URL for backend REST API | `http://localhost:5000/api/admin` |
| `EXPO_PUBLIC_USE_MOCK` | Toggle in-memory mock services vs real API | `true` |
| `EXPO_PUBLIC_WS_URL` | WebSocket telemetry endpoint | `ws://localhost:5000` |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps API key (optional in mock mode) | *(empty string)* |
| `EXPO_PUBLIC_APP_ENV` | Application environment tag | `development` |

*Note: In mock mode, if `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is not provided, the map displays a high-fidelity interactive placeholder with simulated marker points and route paths.*

### 1.3 Running the Development Server
```bash
# Start Expo Metro web server
npx expo start --web
```
Press `w` in terminal to launch the web client or open `http://localhost:8081`.

### 1.4 Code Quality & Testing Commands
```bash
# Run unit tests
npm test

# Run ESLint validation
npm run lint

# Format code with Prettier
npm run format

# Export production static bundle
npx expo export --platform web
```

---

## 2. Stage B Backend & Infrastructure Setup

When transitioning to **Stage B**, the backend will be configured as follows:

### 2.1 Neon PostgreSQL Setup
1. Create a project on [Neon Console](https://console.neon.tech).
2. Create dedicated database branches:
   - `main`: Production database.
   - `staging`: Staging test database.
   - `dev-<engineer>`: Ephemeral development branches.
3. Configure `DATABASE_URL` in the backend environment.
4. Run schema migrations using Prisma or Kysely.

### 2.2 Razorpay Payment Gateway Setup
1. Sign up on [Razorpay Dashboard](https://dashboard.razorpay.com).
2. Generate Test API Keys (`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`).
3. Set up a local webhook forwarder using ngrok:
   ```bash
   ngrok http 5000
   ```
4. Register the ngrok URL in Razorpay Webhooks (`https://<id>.ngrok.io/api/v1/payments/webhook`) subscribed to:
   - `payment.captured`
   - `payment.failed`
   - `refund.processed`
   - `refund.failed`
   - `settlement.processed`
5. Configure `RAZORPAY_WEBHOOK_SECRET` on backend server.

