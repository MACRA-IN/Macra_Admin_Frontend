import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import styles from './Topbar.module.css';
import { useAuth } from '../../auth/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { CITIES, ROLE_LABELS } from '../../config/roles';
import { CommandPalette } from './CommandPalette';
import { useQueryClient } from '@tanstack/react-query';
import { Menu, Search, Bell, LogOut, ChevronDown, Check, Zap, ExternalLink, RefreshCw } from 'lucide-react';

export function Topbar({ onToggleMobileSidebar, pageTitle, onRefresh }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { user, activeCityId, setActiveCityId, logout, inCityScope } = useAuth();
  const {
    unreadCount,
    notifications,
    permission,
    requestPermission,
    sendTestNotification,
    markAllAsRead,
    isRequesting,
  } = useNotifications();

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

          {/* Refresh Data Button */}
          <button
            type="button"
            className={styles.iconButton}
            onClick={async () => {
              if (isRefreshing) return;
              setIsRefreshing(true);
              try {
                await queryClient.invalidateQueries();
                if (onRefresh) onRefresh();
              } finally {
                setTimeout(() => setIsRefreshing(false), 350);
              }
            }}
            aria-label="Refresh page data"
            title="Refresh data"
          >
            <RefreshCw size={17} style={isRefreshing ? { animation: 'spin 0.8s linear infinite' } : undefined} />
          </button>

          {/* Notifications Trigger & Popover */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                setIsProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className={styles.unreadDot} />}
            </button>

            {isNotifOpen && (
              <div
                style={{
                  position: 'fixed',
                  right: '12px',
                  left: 'auto',
                  top: 'calc(var(--topbar-height, 64px) + env(safe-area-inset-top, 0px) + 6px)',
                  width: 'min(340px, calc(100vw - 24px))',
                  maxHeight: 'calc(100dvh - 96px)',
                  overflowY: 'auto',
                  backgroundColor: 'var(--surface, #FFFFFF)',
                  borderRadius: 'var(--radius-md, 8px)',
                  boxShadow: 'var(--shadow-modal, 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1))',
                  border: '1px solid var(--border, #E5E7EB)',
                  padding: '14px',
                  zIndex: 80,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-strong, #111827)' }}>
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span
                        style={{
                          backgroundColor: 'var(--pink-50, #FFF1F7)',
                          color: 'var(--pink-700, #BA0F5E)',
                          border: '1px solid var(--pink-200, #FED7E2)',
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '1px 6px',
                          borderRadius: '10px',
                        }}
                      >
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        fontSize: '12px',
                        color: 'var(--pink-700, #BA0F5E)',
                        cursor: 'pointer',
                        fontWeight: 500,
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {/* FCM Permission Status / Enable Push CTA */}
                {permission !== 'granted' ? (
                  <div
                    style={{
                      padding: '8px 10px',
                      backgroundColor: 'var(--surface-alt, #F9FAFB)',
                      border: '1px solid var(--border, #E5E7EB)',
                      borderRadius: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      fontSize: '12px',
                    }}
                  >
                    <div style={{ color: 'var(--text-muted, #6B7280)' }}>
                      Enable browser notifications to receive live order delays and kitchen alerts.
                    </div>
                    <button
                      type="button"
                      onClick={requestPermission}
                      disabled={isRequesting}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: 'var(--pink-500, #FF2B85)',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: isRequesting ? 'wait' : 'pointer',
                        alignSelf: 'flex-start',
                      }}
                    >
                      {isRequesting ? 'Requesting...' : 'Enable push notifications'}
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      backgroundColor: '#ECFDF5',
                      border: '1px solid #A7F3D0',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      color: '#065F46',
                      fontWeight: 500,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                      <span>Firebase FCM Active</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => sendTestNotification()}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        fontSize: '11px',
                        color: '#047857',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      Test push
                    </button>
                  </div>
                )}

                {/* Notification Items */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    maxHeight: '260px',
                    overflowY: 'auto',
                  }}
                >
                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text-muted, #6B7280)', fontSize: '12.5px' }}>
                      No notifications yet
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: '8px 10px',
                          backgroundColor: item.read ? 'var(--surface-alt, #F9FAFB)' : 'var(--pink-50, #FFF1F7)',
                          border: '1px solid',
                          borderColor: item.read ? 'var(--border, #E5E7EB)' : 'var(--pink-200, #FED7E2)',
                          borderRadius: '6px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, fontSize: '12.5px', color: 'var(--text-strong, #111827)' }}>
                            {item.title}
                          </span>
                          <span style={{ fontSize: '10.5px', color: 'var(--text-muted, #6B7280)' }}>
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted, #6B7280)', lineHeight: '1.3' }}>
                          {item.body}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Link */}
                <div style={{ borderTop: '1px solid var(--border, #E5E7EB)', paddingTop: '8px', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNotifOpen(false);
                      router.push('/notifications');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--pink-700, #BA0F5E)',
                      fontSize: '12px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <span>View all campaigns & alerts</span>
                    <ExternalLink size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div style={{ position: 'relative' }}>
            <div
              className={styles.userMenu}
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotifOpen(false);
              }}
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

