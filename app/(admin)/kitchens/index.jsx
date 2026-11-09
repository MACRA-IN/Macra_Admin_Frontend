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
    const matchesSearch = k.name.toLowerCase().includes(search.toLowerCase()) || k.address.toLowerCase().includes(search.toLowerCase());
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
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Cloud Kitchen Facilities
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Monitor kitchen operational statuses, live active orders, and inventory threshold alerts.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          backgroundColor: 'var(--surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ width: '320px' }}>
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
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '20px',
        }}
      >
        {filteredKitchens.map((k) => (
          <div
            key={k.id}
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '20px',
              boxShadow: 'var(--shadow-card)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <StatusBadge variant={getStatusVariant(k.status)}>
                  {k.status}
                </StatusBadge>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600, color: '#D97706' }}>
                  <Star size={14} fill="#D97706" /> {k.rating}
                </div>
              </div>

              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-strong)', marginTop: '4px' }}>
                {k.name}
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px', lineHeight: '1.4' }}>
                {k.address}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px' }}>
                <Clock size={14} /> Operating Hours: {k.openedAt} - {k.closesAt}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                backgroundColor: 'var(--surface-alt)',
                padding: '12px',
                borderRadius: '8px',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>ACTIVE ORDERS</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--pink-700)' }}>
                  {k.activeOrdersCount}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>STOCK ALERTS</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: k.lowStockAlertsCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
                  {k.lowStockAlertsCount}
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => router.push(`/kitchens/${k.id}`)}
              leftIcon={<Eye size={16} />}
            >
              View 11-Tab Details
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

