import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { ROLES, ROLE_LABELS, CITIES } from '../../config/roles';
import { UserCog, ChevronUp, ChevronDown, Shield } from 'lucide-react';

export function DevRoleSwitcher() {
  const isMock = process.env.EXPO_PUBLIC_USE_MOCK === 'true';
  const { user, switchRole, activeCityId, setActiveCityId } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  // Strictly disabled if not in mock mode
  if (!isMock) return null;

  const currentRole = user?.role || ROLES.SUPER_ADMIN;

  const handleRoleChange = (newRole) => {
    if (newRole === ROLES.OPERATIONS_MANAGER) {
      // Hyderabad Operations Manager
      switchRole(newRole, ['hyd-01']);
    } else if (newRole === ROLES.SUPPORT_MANAGER) {
      switchRole(newRole, ['hyd-01', 'blr-01']);
    } else {
      switchRole(newRole, ['*']);
    }
  };

  return (
    <aside
      aria-label="Development Role & City Switcher"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        backgroundColor: 'var(--surface)',
        border: '2px solid var(--pink-500)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 8px 32px rgba(255, 43, 133, 0.25)',
        width: isExpanded ? '280px' : 'auto',
        overflow: 'hidden',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* Header / Toggle button */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 14px',
          backgroundColor: 'var(--pink-500)',
          color: '#FFFFFF',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '12px',
        }}
      >
        <UserCog size={16} />
        <span>Demo: {ROLE_LABELS[currentRole]}</span>
        {isExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </div>

      {isExpanded && (
        <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Switch Admin Role:
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
              {Object.values(ROLES).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleChange(role)}
                  style={{
                    textAlign: 'left',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: currentRole === role ? 'var(--pink-500)' : 'var(--border)',
                    backgroundColor: currentRole === role ? 'var(--pink-50)' : 'transparent',
                    color: currentRole === role ? 'var(--pink-700)' : 'var(--text-body)',
                    fontWeight: currentRole === role ? 600 : 400,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {ROLE_LABELS[role]}
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Active City Filter:
            </label>
            <select
              value={activeCityId}
              onChange={(e) => setActiveCityId(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 8px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                marginTop: '4px',
                fontSize: '12px',
              }}
            >
              <option value="ALL">All Cities</option>
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            City scope automatically restricts when selecting regional manager roles.
          </div>
        </div>
      )}
    </aside>
  );
}

