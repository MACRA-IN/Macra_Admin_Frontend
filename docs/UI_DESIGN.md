# UI Design System & Component Specification: Macra Admin

## 1. Brand Identity & Color System

The Macra Admin design system builds upon a modern, high-contrast palette anchored by Macra's signature Neon Pink.

### 1.1 Palette Definitions
```css
:root {
  /* Brand Core */
  --color-neon-pink: #FF2B85;      /* primary brand */
  --color-snow: #FFFBFC;           /* app base background */
  --color-pastel-petal: #FFCAE4;   /* secondary accents, soft highlights */

  /* Pink Scale */
  --pink-50:  #FFF1F7;  /* ultra-light tint for hovered rows & tag backgrounds */
  --pink-100: #FFE0EE;  /* light borders & badge backgrounds */
  --pink-200: #FFCAE4;  /* pastel petal */
  --pink-300: #FF9CC8;  /* decorative borders & chart accents */
  --pink-400: #FF5FA3;  /* secondary interactive elements */
  --pink-500: #FF2B85;  /* neon pink primary buttons & icons */
  --pink-600: #E01572;  /* interactive hover state */
  --pink-700: #BA0F5E;  /* interactive active state / high-contrast text on white */
  --pink-800: #8C0B47;  /* high-contrast dark accents */

  /* Neutral Spectrum */
  --text-strong: #1F1A1D;          /* dark charcoal for titles & high-emphasis text */
  --text-body:   #3B3338;          /* body text */
  --text-muted:  #6E636A;          /* subtitles, captions & table headers */
  --border:      #EDE3E8;          /* soft card and divider borders */
  --surface:     #FFFFFF;          /* card & modal background */
  --surface-alt: #FFFBFC;          /* table alternate row background */

  /* Semantic Statuses */
  --success: #16A34A;  --success-bg: #E8F7EE;
  --warning: #D97706;  --warning-bg: #FFF4DE;
  --danger:  #DC2626;  --danger-bg:  #FDEBEC;
  --info:    #2563EB;  --info-bg:    #E8F0FE;
}
```

### 1.2 Contrast Compliance Matrix (WCAG 2.1 AA)

| Text Color | Background Color | Contrast Ratio | Minimum Size Required | Usage Guideline |
|---|---|---|---|---|
| `#FFFFFF` (White) | `#FF2B85` (Neon Pink) | 3.52:1 | ≥ 16px/600 or ≥ 14px/700 | Primary button labels, bold icon badges only |
| `#BA0F5E` (Pink 700) | `#FFFFFF` (White) | 5.21:1 | ≥ 12px Normal | Text links, active tab labels, secondary pink text |
| `#1F1A1D` (Charcoal) | `#FFFFFF` (White) | 14.8:1 | Any size | Body text, titles, table values |
| `#1F1A1D` (Charcoal) | `#FFCAE4` (Pastel Petal) | 11.2:1 | Any size | Text on light pink cards or active pills |
| `#6E636A` (Muted) | `#FFFFFF` (White) | 5.34:1 | Any size | Subtitles, timestamps, table column headers |

---

## 2. Typography Scale

Fonts are specified as **Poppins** for headings and high-emphasis KPI numbers, paired with **Inter** for dense tabular data and UI controls.

| Scale Token | Font Family | Size | Weight | Line Height | Typical Usage |
|---|---|---|---|---|---|
| `--font-size-xs` | Inter | 12px | 500 / 600 | 16px | Status badges, timestamps, table metadata |
| `--font-size-sm` | Inter | 13px | 400 / 500 | 18px | Table headers, secondary details, tooltips |
| `--font-size-base` | Inter | 14px | 400 / 500 | 20px | Standard body, form inputs, button labels |
| `--font-size-md` | Inter | 16px | 500 / 600 | 24px | Card headers, navigation labels |
| `--font-size-lg` | Poppins | 18px | 600 | 26px | Section titles, drawer headers |
| `--font-size-xl` | Poppins | 20px | 600 | 28px | Modal titles, page sub-headers |
| `--font-size-2xl` | Poppins | 24px | 600 | 32px | Page titles |
| `--font-size-3xl` | Poppins | 30px | 600 | 36px | Large KPI values |
| `--font-size-4xl` | Poppins | 36px | 700 | 44px | Hero statistics |

---

## 3. Responsive Breakpoints & Multi-Device Behavior

### Breakpoints
- **Desktop (≥ 1024px):** Primary target. 264px persistent sidebar, sticky topbar, multi-column dashboard (4 KPI cards per row, 2-column charts, side-by-side order queues).
- **Tablet (768px – 1023px):** Sidebar collapses to 80px icon rail. 2 KPI columns per row. Charts stack vertically or split 50/50 where space permits.
- **Mobile (< 768px):** Sidebar converts into an off-canvas drawer with scrim. Topbar collapses controls into a hamburger + search icon. Tables transform into responsive card lists with sticky status badges. Modal dialogs become full-screen bottom sheets.

---

## 4. Motion & Micro-Interactions

| Interaction | Affected Properties | Duration | Easing Curve |
|---|---|---|---|
| Button Hover & Press | `background-color`, `transform`, `box-shadow` | 120ms (`--dur-fast`) | `cubic-bezier(0.2, 0, 0, 1)` |
| Card Hover Lift | `transform: translateY(-2px)`, `box-shadow` | 200ms (`--dur-base`) | `cubic-bezier(0.2, 0, 0, 1)` |
| Sidebar Collapse | `width`, `opacity`, `transform` | 320ms (`--dur-slow`) | `cubic-bezier(0.3, 0, 0, 1.2)` |
| Drawer Slide-In | `transform: translateX()` | 320ms (`--dur-slow`) | `cubic-bezier(0.2, 0, 0, 1)` |
| Toast Notification | `transform`, `opacity` | 200ms in / 4s auto-dismiss | `cubic-bezier(0.2, 0, 0, 1)` |
| Skeletons | Shimmer background position | 1500ms loop | Linear |

*All animations are automatically bypassed when `prefers-reduced-motion: reduce` is detected.*

---

## 5. ASCII Wireframes of Key Views

### 5.1 Main Dashboard View (`/dashboard`)
```
+----------------------------------------------------------------------------------------------------+
| [Logo] MACRA | [Search Ctrl+K] | [City: Hyderabad v] | [Date: Today v] | [Notifications] | [Avatar]|
+----------+-----------------------------------------------------------------------------------------+
| DASHBOARD| [KPI 1: ₹1,25,480] [KPI 2: 348 Orders] [KPI 3: ₹360 AOV] [KPI 4: 6/6 Kitchens Online]   |
| Orders   +----------------------------------------------------+------------------------------------+
| Catalog  | Revenue Trends (Area Chart)                        | Order Status Funnel (Bar Chart)    |
| Pricing  | [Today | Weekly | Monthly]                         | Placed: 12  Preparing: 24          |
| Kitchens |                                                    | Ready: 18   Out: 35   Delivered:259|
| Raiders  +----------------------------------------------------+------------------------------------+
| Customers| Recent Orders Table                                | Daily Trending Menus               |
| Expansion| #ID       Customer    Items    Total   Status      | 1. High-Protein Chicken Bowl (84)  |
| Finance  | MAC-00125 Priya S.    2 items  ₹450    Preparing   | 2. Keto Paneer Salad (62)          |
| Support  | MAC-00124 Rahul K.    1 item   ₹280    Delivered   | 3. Quinoa Power Bowl (45)          |
| Settings | MAC-00123 Ananya R.   3 items  ₹690    Out         | 4. Lean Turkey Wrap (38)           |
+----------+----------------------------------------------------+------------------------------------+
```

### 5.2 Live Raider Tracking Map (`/raiders/live-map`)
```
+----------------------------------------------------------------------------------------------------+
| Topbar: City: Bengaluru | Active Raiders: 14 | Busy: 9 | Idle: 5 | Stale GPS Alerts: 1             |
+----------------------------------------------------+-----------------------------------------------+
| INTERACTIVE GOOGLE MAP CANVAS                      | SELECTED RAIDER DETAIL PANEL                  |
|                                                    | Rider: Rajesh Kumar [Online - En Route]       |
|  [K] Kitchen Koramangala                           | Phone: +91 98765 43210                        |
|   \                                                | Telemetry: 12 seconds ago (Fresh - Green)     |
|    \                                               | Battery: 82% | Current Speed: 28 km/h         |
|     [R] Rajesh (Bike)                              +-----------------------------------------------+
|      \                                             | ACTIVE ASSIGNMENT                             |
|       \                                            | Order: MAC-2026-0048                          |
|        [D] Customer Address (Indiranagar)          | Pickup: Koramangala Kitchen                   |
|                                                    | Drop: 4th Block Indiranagar (ETA: 14 mins)    |
|                                                    | [Reassign Raider] [Contact] [Emergency Alert] |
+----------------------------------------------------+-----------------------------------------------+
```

### 5.3 Add Dish Multi-Section Form (`/catalog/new`)
```
+----------------------------------------------------------------------------------------------------+
| Breadcrumbs: Catalog > Dishes > Add New Dish                    [Save Draft] [Preview] [Publish]   |
+---------------------+------------------------------------------------------------------------------+
| 1. Basic Info       | Dish Name: [High-Protein Tofu Burrito Bowl                       ]           |
| 2. Media Upload     | Category:  [Bowls v]        Meal Type: [High Protein v]                      |
| 3. Ingredients      +------------------------------------------------------------------------------+
| 4. Nutrition        | Media Upload: [Drop dish photos here (up to 5, max 5MB)]                     |
| 5. Allergens        | [Photo 1 - Main] [Photo 2] [+ Add More]                                      |
| 6. Kitchen Pricing  +------------------------------------------------------------------------------+
| 7. Availability     | Ingredients Table:                                                           |
|                     | [ Ingredient ] [ Quantity ] [ Unit ] [ Allergen Tag ] [ Actions ]            |
|                     | Organic Tofu    150           grams    Soy              [Delete]             |
|                     | Brown Rice      100           grams    None             [Delete]             |
|                     | [+ Add Ingredient Row]                                                       |
|                     +------------------------------------------------------------------------------+
|                     | Pricing: Base Price (₹): [ 320 ]  Tax Slab: [ 5% GST v ]                     |
|                     | Kitchen Overrides: [Hitec City: ₹340] [Koramangala: ₹320]                    |
+---------------------+------------------------------------------------------------------------------+
```

