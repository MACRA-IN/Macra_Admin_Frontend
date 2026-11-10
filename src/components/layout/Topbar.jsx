import React, { useState } from 'react';
import styles from './Topbar.module.css';
import { useAuth } from '../../auth/AuthContext';
import { CITIES, ROLE_LABELS } from '../../config/roles';
import { CommandPalette } from './CommandPalette';
import { Menu, Search, Bell, LogOut, ChevronDown } from 'lucide-react';

export function Topbar({ onToggleMobileSidebar, pageTitle }) {
  const { user, activeCityId, setActiveCityId, logout, inCityScope } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Can view 'ALL' cities?
  const canViewAll = inCityScope('ALL');

  return (
    <>
      <header className={styles.topbar}>
        <div className={styles.leftSection}>
          <button
            type="button"
            className={styles.hamburgerBtn}
            onClick={onToggleMobileSidebar}
            aria-label="Toggle navigation drawer"
          >
            <Menu size={22} />
          </button>

          {pageTitle && (
            <h1 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-strong)' }}>
              {pageTitle}
            </h1>
          )}

          <button
            type="button"
            className={styles.searchTrigger}
            onClick={() => setIsSearchOpen(true)}
            aria-label="Global search command palette"
          >
            <span className={styles.searchContent}>
              <Search size={15} />
              <span>Search...</span>
            </span>
            <kbd className={styles.keycap}>⌘K</kbd>
          </button>
        </div>

        <div className={styles.rightSection}>
          {/* Global City Selector */}
          <select
            className={styles.citySelect}
            value={activeCityId}
            onChange={(e) => setActiveCityId(e.target.value)}
            aria-label="Select Operating City"
          >
            {canViewAll && <option value="ALL">All Operating Cities</option>}
            {CITIES.filter((c) => c.active && inCityScope(c.id)).map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>

          {/* Notifications Trigger */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className={styles.unreadDot} />
            </button>

            {isNotifOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '46px',
                  width: '320px',
                  backgroundColor: 'var(--surface)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-modal)',
                  border: '1px solid var(--border)',
                  padding: '16px',
                  zIndex: 80,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px' }}>Notifications (2)</span>
                  <span style={{ fontSize: '12px', color: 'var(--pink-700)', cursor: 'pointer' }}>Mark all read</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                  <div style={{ padding: '8px', backgroundColor: 'var(--pink-50)', borderRadius: '6px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-strong)' }}>Order Delayed: MAC-00125</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Preparing exceeded 25 mins SLA</div>
                  </div>
                  <div style={{ padding: '8px', backgroundColor: 'var(--surface-alt)', borderRadius: '6px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-strong)' }}>Low Stock Alert: Organic Paneer</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Hitec City Kitchen below 3kg</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div style={{ position: 'relative' }}>
            <div
              className={styles.userMenu}
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              role="button"
              tabIndex={0}
            >
              <div className={styles.avatar}>
                {user ? `${user.firstName[0]}${user.lastName[0]}` : 'A'}
              </div>
              <div className={styles.userInfo}>
                <span className={styles.userName}>
                  {user ? `${user.firstName} ${user.lastName}` : 'Admin'}
                </span>
                <span className={styles.userRole}>
                  {user ? ROLE_LABELS[user.role] : 'Admin'}
                </span>
              </div>
              <ChevronDown size={14} color="var(--text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
            </div>

            {isProfileOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '48px',
                  width: '200px',
                  backgroundColor: 'var(--surface)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-modal)',
                  border: '1px solid var(--border)',
                  padding: '8px',
                  zIndex: 80,
                }}
              >
                <div style={{ padding: '8px', borderBottom: '1px solid var(--border)', marginBottom: '4px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{user?.email}</div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '8px',
                    border: 'none',
                    background: 'none',
                    color: 'var(--danger)',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 500,
                    borderRadius: '4px',
                  }}
                >
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <CommandPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}

