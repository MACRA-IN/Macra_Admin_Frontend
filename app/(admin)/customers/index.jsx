import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { customersService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FilterBar } from '../../../src/components/common/FilterBar';
import { Users, Eye, Mail, Phone, Calendar } from 'lucide-react';

export default function CustomersIndexPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['customersList', activeCityId, statusFilter, search],
    queryFn: () => customersService.getCustomers({ cityId: activeCityId, status: statusFilter, search }),
  });

  const customers = data?.data || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Customers"
        subtitle="Manage registered profiles, verified delivery addresses, lifetime spend, and account access"
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer by name, email, or phone..."
        totalCount={customers.length}
        filters={
          <div style={{ display: 'flex', gap: '6px' }}>
            {['ALL', 'ACTIVE', 'SUSPENDED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  border: '1px solid',
                  borderColor: statusFilter === st ? 'var(--pink-500, #FF2B85)' : 'var(--border, #E5E7EB)',
                  backgroundColor: statusFilter === st ? 'var(--pink-50, #FFF1F7)' : 'transparent',
                  color: statusFilter === st ? 'var(--pink-700, #BA0F5E)' : 'var(--text-body, #374151)',
                  fontWeight: statusFilter === st ? 600 : 500,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  transition: 'all 0.12s ease',
                }}
              >
                {st === 'ALL' ? 'All Customers' : st === 'ACTIVE' ? 'Active' : 'Suspended'}
              </button>
            ))}
          </div>
        }
      />

      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', padding: '16px', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Customer</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Contact</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>City</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Orders</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Lifetime spend</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Registered</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.id}
                  style={{ borderBottom: '1px solid var(--border, #E5E7EB)', cursor: 'pointer' }}
                  onClick={() => router.push(`/customers/${c.id}`)}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {c.avatar ? (
                        <img
                          src={c.avatar}
                          alt={c.name || 'Customer'}
                          style={{ width: '36px', height: '36px', borderRadius: '999px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '999px',
                            backgroundColor: 'var(--pink-50, #FFF1F7)',
                            color: 'var(--pink-700, #BA0F5E)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '12px',
                            flexShrink: 0,
                          }}
                        >
                          {String(c.name || c.phone || 'C')
                            .split(/\s+/)
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((p) => p[0].toUpperCase())
                            .join('') || 'C'}
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{c.name || 'Unnamed Customer'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted, #6B7280)', fontVariantNumeric: 'tabular-nums' }}>{c.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '12px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={12} color="var(--text-muted, #6B7280)" /> {c.email || '—'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted, #6B7280)' }}>
                        <Phone size={12} /> {c.phone || '—'}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{c.cityName || '—'}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{c.totalOrders}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrency(c.totalSpentPaise)}
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)', fontSize: '12.5px' }}>
                    {c.registrationDate}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={c.status === 'ACTIVE' ? 'success' : 'danger'}>
                      {c.status}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/customers/${c.id}`);
                      }}
                    >
                      Profile
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
