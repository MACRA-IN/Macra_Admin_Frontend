import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';
import { kitchensService } from '../../../src/services';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Store, AlertTriangle, Eye, Clock, Star, Search } from 'lucide-react';

export default function KitchensIndexPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['kitchensList', activeCityId],
    queryFn: () => kitchensService.getKitchens(activeCityId),
  });

  const kitchens = data?.data || [];
  const filteredKitchens = kitchens.filter((k) => {
    const q = (search || '').toLowerCase();
    const matchesSearch =
      String(k?.name || k?.storeName || '').toLowerCase().includes(q) ||
      String(k?.address || k?.city || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || k.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusVariant = (st) => {
    switch (st) {
      case 'OPEN': return 'success';
      case 'BUSY': return 'warning';
      case 'DEGRADED': return 'danger';
      default: return 'muted';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Kitchen facilities
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Monitor kitchen operational statuses, live active orders, and inventory threshold alerts
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          backgroundColor: 'var(--surface, #FFFFFF)',
          padding: '14px 16px',
          borderRadius: 'var(--radius-md, 12px)',
          border: '1px solid var(--border, #E5E7EB)',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ width: '100%', maxWidth: '320px' }}>
          <Input
            placeholder="Search kitchen facility by name or locality..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ width: '180px' }}>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="BUSY">Busy</option>
            <option value="OFFLINE">Offline</option>
          </Select>
        </div>
      </div>

      {/* Kitchen Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))',
          gap: '16px',
        }}
      >
        {filteredKitchens.map((k) => (
          <div
            key={k.id}
            style={{
              backgroundColor: 'var(--surface, #FFFFFF)',
              border: '1px solid var(--border, #E5E7EB)',
              borderRadius: 'var(--radius-md, 12px)',
              padding: '20px',
              boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <StatusBadge variant={getStatusVariant(k.status)}>
                    {k.status}
                  </StatusBadge>
                  {k.status === 'OPEN' && k.operatingHours && !k.operatingHours.isWithinOperatingHours && (
                    <StatusBadge variant="warning">OUTSIDE HOURS</StatusBadge>
                  )}
                </div>
                {k.rating != null && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600, color: '#D97706', fontVariantNumeric: 'tabular-nums' }}>
                    <Star size={14} fill="#D97706" /> {k.rating}
                  </div>
                )}
              </div>

              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-strong, #111827)', marginTop: '4px' }}>
                {k.name}
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted, #6B7280)', marginTop: '2px', lineHeight: '1.4' }}>
                {k.address}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted, #6B7280)', marginTop: '10px' }}>
                <Clock size={14} /> Operating hours:{' '}
                {k.operatingHours?.is24x7
                  ? '24/7 Open'
                  : k.openedAt && k.closesAt
                  ? `${k.openedAt} - ${k.closesAt} IST`
                  : 'Not set'}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                backgroundColor: 'var(--surface-alt, #F9FAFB)',
                padding: '12px',
                borderRadius: '6px',
                border: '1px solid var(--border, #E5E7EB)',
              }}
            >
              <div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>Active orders</div>
                <div style={{ fontSize: '17px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                  {k.activeOrdersCount}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>Stock alerts</div>
                <div style={{ fontSize: '17px', fontWeight: 600, color: k.lowStockAlertsCount > 0 ? 'var(--danger, #DC2626)' : 'var(--success, #059669)', fontVariantNumeric: 'tabular-nums' }}>
                  {k.lowStockAlertsCount}
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => router.push(`/kitchens/${k.id}`)}
              leftIcon={<Eye size={15} />}
            >
              View details
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

