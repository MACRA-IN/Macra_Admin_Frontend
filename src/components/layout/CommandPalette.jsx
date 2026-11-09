import React, { useState, useEffect } from 'react';
import styles from './CommandPalette.module.css';
import { useRouter } from 'expo-router';
import { Search, ShoppingBag, UtensilsCrossed, Users, Store, Bike, X } from 'lucide-react';

const STATIC_QUICK_ACTIONS = [
  { id: '1', title: 'Orders Directory', subtitle: 'View all live and historical orders', path: '/orders', icon: <ShoppingBag size={18} /> },
  { id: '2', title: 'Add New Dish', subtitle: 'Open catalog dish creator wizard', path: '/catalog/new', icon: <UtensilsCrossed size={18} /> },
  { id: '3', title: 'Live Raiders Map', subtitle: 'Monitor delivery telemetry in real time', path: '/raiders/live-map', icon: <Bike size={18} /> },
  { id: '4', title: 'Cloud Kitchens', subtitle: 'View facilities and inventory statuses', path: '/kitchens', icon: <Store size={18} /> },
  { id: '5', title: 'Expansion Pipeline', subtitle: 'View customer demand clusters and new zones', path: '/expansion', icon: <Users size={18} /> },
];

export function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose ? onClose() : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredActions = STATIC_QUICK_ACTIONS.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (path) => {
    router.push(path);
    onClose();
  };

  return (
    <div className={styles.scrim} onClick={onClose} role="presentation">
      <div
        className={styles.palette}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Global Search"
      >
        <div className={styles.searchHeader}>
          <Search size={20} color="var(--text-muted)" />
          <input
            autoFocus
            type="text"
            className={styles.searchInput}
            placeholder="Search orders, dishes, customers, kitchens... (Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        <ul className={styles.resultsList}>
          <div className={styles.resultGroupTitle}>Quick Navigation</div>
          {filteredActions.map((action) => (
            <li
              key={action.id}
              className={styles.resultItem}
              onClick={() => handleSelect(action.path)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ color: 'var(--pink-700)' }}>{action.icon}</span>
                <div>
                  <div className={styles.resultItemTitle}>{action.title}</div>
                  <div className={styles.resultItemSubtitle}>{action.subtitle}</div>
                </div>
              </div>
              <span className={styles.shortcutBadge}>Jump</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

