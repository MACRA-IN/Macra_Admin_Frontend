# Responsive Verification & Breakpoint Specification

This document records the responsive layouts verified across the four mandated viewport tiers.

## 1. Breakpoint Tier Matrix

| Viewport Width | Target Profile | Sidebar Navigation | Tables Layout | KPI Grid | Modals / Drawers |
|---|---|---|---|---|---|
| **1440px** | Wide Desktop Browser | 264px persistent sidebar with active pill & promo card | Standard tabular view with sticky headers | 4 columns | Centered floating modal (560px max) / Right drawer (520px) |
| **1024px** | Laptop Standard | 80px collapsed icon rail with tooltip hovers | Standard tabular view with horizontal scroll | 2–4 columns | Centered modal (520px max) / Right drawer |
| **820px** | Tablet Portrait (iPad) | 80px collapsed rail, expandable via overlay | Horizontal scroll with sticky first column | 2 columns | Responsive modal / Bottom drawer |
| **390px** | Mobile Web (iPhone) | Off-canvas drawer with dimming scrim (hamburger trigger) | Stacked card list view with badge indicators | 1 column | Full-screen bottom sheet |

---

## 2. Verified Screen Layouts

### 2.1 Dashboard (`/dashboard`)
- **Desktop (1440px):** 4-column KPI row (8 cards), 2-column charts grid (Area revenue chart + Bar funnel chart), 2-column bottom grid (Recent orders table + Trending dishes ranked list).
- **Mobile (390px):** Single-column stacked KPI cards with touch swipe, charts stack vertically with touch tooltips, recent orders rendered as responsive cards.

### 2.2 Order Management & Detail (`/orders`, `/orders/[id]`)
- **Desktop (1440px):** Filter chips row with Delayed Orders badge, table with sortable headers, order detail split into 2-column layout (customer & items left, kitchen/raider/timeline right).
- **Mobile (390px):** Filter chips scroll horizontally, order rows become touch cards, action buttons stack vertically.

### 2.3 Live Raider Tracking (`/raiders/live-map`)
- **Desktop (1440px):** Split layout with interactive Google Maps canvas (70% width) and Selected Raider Inspector (30% width).
- **Mobile (390px):** Map canvas occupies top half, selected raider details slide up as a bottom sheet.

### 2.4 Add Dish Wizard (`/catalog/new`)
- **Desktop (1440px):** Sticky section nav (220px) on left, multi-section form on right, sticky action bar on top, User App phone preview modal.
- **Mobile (390px):** Section nav collapses into a horizontal segmented control, full-width inputs.

