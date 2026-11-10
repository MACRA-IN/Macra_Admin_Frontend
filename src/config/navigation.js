/**
 * Central Navigation Hierarchy for Macra Admin (14 Modules)
 */
export const NAVIGATION_GROUPS = [
  {
    title: 'Core management',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', module: 'dashboard' },
      { label: 'Orders', path: '/orders', icon: 'ShoppingBag', module: 'orders', badgeKey: 'activeOrdersCount' },
      { label: 'Catalog & Categories', path: '/catalog', icon: 'UtensilsCrossed', module: 'catalog' },
      { label: 'Pricing & Coupons', path: '/pricing', icon: 'Tag', module: 'pricing' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Kitchens', path: '/kitchens', icon: 'Store', module: 'kitchens' },
      { label: 'Raiders & Fleet', path: '/raiders', icon: 'Bike', module: 'raiders' },
      { label: 'Serviceability & Expansion', path: '/expansion', icon: 'MapPin', module: 'expansion' },
      { label: 'Customers', path: '/customers', icon: 'Users', module: 'customers' },
    ],
  },
  {
    title: 'Finance & care',
    items: [
      { label: 'Finance & Sales', path: '/finance', icon: 'CreditCard', module: 'finance' },
      { label: 'Support & Complaints', path: '/support', icon: 'Headphones', module: 'support', badgeKey: 'openTicketsCount' },
      { label: 'Notifications & Campaigns', path: '/notifications', icon: 'Bell', module: 'notifications' },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Admin Users & Roles', path: '/admin-users', icon: 'ShieldCheck', module: 'adminUsers' },
      { label: 'Audit Logs', path: '/audit-logs', icon: 'FileText', module: 'auditLogs' },
      { label: 'Settings', path: '/settings', icon: 'Settings', module: 'settings' },
    ],
  },
];
