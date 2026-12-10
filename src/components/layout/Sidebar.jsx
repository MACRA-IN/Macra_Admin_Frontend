import React from 'react';
import styles from './Sidebar.module.css';
import { Link, usePathname } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { dashboardService } from '../../services';
import { NAVIGATION_GROUPS } from '../../config/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Tag,
  TrendingUp,
  Store,
  Bike,
  Users,
  MapPin,
  Headphones,
  Bell,
  ShieldCheck,
  FileText,
  Settings,
  CreditCard,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const ICON_MAP = {
  LayoutDashboard: <LayoutDashboard size={20} />,
  ShoppingBag: <ShoppingBag size={20} />,
  UtensilsCrossed: <UtensilsCrossed size={20} />,
  Tag: <Tag size={20} />,
  TrendingUp: <TrendingUp size={20} />,
  Store: <Store size={20} />,
  Bike: <Bike size={20} />,
  Users: <Users size={20} />,
  MapPin: <MapPin size={20} />,
  CreditCard: <CreditCard size={20} />,
  Headphones: <Headphones size={20} />,
  Bell: <Bell size={20} />,
  ShieldCheck: <ShieldCheck size={20} />,
  FileText: <FileText size={20} />,
  Settings: <Settings size={20} />,
};

export function Sidebar({ isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) {
  const pathname = usePathname();
  const { can, isAuthenticated, activeCityId } = useAuth();

  const { data: metricsData } = useQuery({
    queryKey: ['dashboardMetrics', activeCityId],
    queryFn: () => dashboardService.getMetrics(activeCityId),
    enabled: !!isAuthenticated,
  });

  const metrics = metricsData?.data;
  const activeOrdersCount = (metrics?.statusFunnel || [])
    .filter((s) => ['Placed', 'Preparing', 'Out for Delivery'].includes(s.status))
    .reduce((sum, s) => sum + (s.count || 0), 0);
  const badgeCounts = {
    activeOrdersCount,
    openTicketsCount: metrics?.openTicketsCount ?? 0,
  };

  return (
    <>
      {isMobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 75,
          }}
          onClick={onCloseMobile}
          role="presentation"
        />
      )}

      <aside
        className={`${styles.sidebar} ${isCollapsed ? styles.sidebarCollapsed : ''} ${
          isMobileOpen ? styles.sidebarMobileOpen : ''
        }`}
      >
        <div>
          {/* Logo & Brand Header */}
          <div className={styles.header}>
            <Link href="/dashboard" className={styles.logoContainer}>
              <div className={styles.logoIcon}>M</div>
              {!isCollapsed && <span className={styles.logoText}>MACRA</span>}
            </Link>
            {!isCollapsed && (
              <button
                type="button"
                className={styles.collapseButton}
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
              >
                <ChevronLeft size={16} />
              </button>
            )}
            {isCollapsed && (
              <button
                type="button"
                className={styles.collapseButton}
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
              >
                <ChevronRight size={16} />
              </button>
            )}
          </div>

          {/* Navigation Groups */}
          <nav aria-label="Main Navigation">
            {NAVIGATION_GROUPS.map((group) => {
              const permittedItems = group.items.filter((item) => can(item.module, 'view'));
              if (!permittedItems.length) return null;

              return (
                <div key={group.title} className={styles.navGroup}>
                  {!isCollapsed && <div className={styles.navGroupTitle}>{group.title}</div>}
                  <ul className={styles.navList}>
                    {permittedItems.map((item) => {
                      const isActive =
                        pathname === item.path ||
                        (item.path !== '/dashboard' && pathname?.startsWith(item.path));

                      const badgeCount = item.badgeKey ? badgeCounts[item.badgeKey] || 0 : 0;

                      return (
                        <li key={item.path}>
                          <Link
                            href={item.path}
                            className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                            onClick={onCloseMobile}
                            title={isCollapsed ? item.label : undefined}
                          >
                            <span>{ICON_MAP[item.icon] || <LayoutDashboard size={20} />}</span>
                            <span className={styles.navLinkText}>{item.label}</span>
                            {badgeCount > 0 && (
                              <span className={`${styles.badge} ${isActive ? styles.badgeActive : ''}`}>
                                {badgeCount}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
