export const NAVIGATION_GROUPS = [
  {
    title: 'BUSINESS MANAGEMENT',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', module: 'dashboard' },
      { label: 'Orders', path: '/orders', icon: 'ShoppingBag', module: 'orders', badgeKey: 'activeOrdersCount' },
      { label: 'Catalog & Categories', path: '/catalog', icon: 'UtensilsCrossed', module: 'catalog' },
      { label: 'Pricing & Coupons', path: '/pricing', icon: 'Tag', module: 'pricing' },
      { label: 'Sales & Analytics', path: '/analytics', icon: 'TrendingUp', module: 'analytics' },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { label: 'Kitchens', path: '/kitchens', icon: 'Store', module: 'kitchens' },
      { label: 'Raiders & Live Map', path: '/raiders', icon: 'Bike', module: 'raiders' },
      { label: 'Customers', path: '/customers', icon: 'Users', module: 'customers' },
      { label: 'Expansion Requests', path: '/expansion', icon: 'MapPin', module: 'expansion' },
    ],
  },
  {
    title: 'CUSTOMER EXPERIENCE',
    items: [
      { label: 'Support & Complaints', path: '/support', icon: 'Headphones', module: 'support', badgeKey: 'openTicketsCount' },
      { label: 'Notifications & Campaigns', path: '/notifications', icon: 'Bell', module: 'notifications' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Admin Users & Roles', path: '/admin-users', icon: 'ShieldCheck', module: 'adminUsers' },
      { label: 'Audit Logs', path: '/audit-logs', icon: 'FileText', module: 'auditLogs' },
      { label: 'Settings', path: '/settings', icon: 'Settings', module: 'settings' },
    ],
  },
];

