import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { campaignsService } from '../../../src/services';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FilterBar } from '../../../src/components/common/FilterBar';
import { Bell, Plus, Send, Users, Eye, ArrowRight } from 'lucide-react';

export default function NotificationsIndexPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['campaignsList', activeCityId, statusFilter, search],
    queryFn: () => campaignsService.getCampaigns({ cityId: activeCityId, status: statusFilter, search }),
  });

  const campaigns = data?.data || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Notifications & campaigns"
        subtitle="Author targeted promotional push notifications with real-time lock-screen preview and delivery metrics"
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus size={15} />}
            onClick={() => router.push('/notifications/campaign-new')}
          >
            Create campaign
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search campaigns by title or message..."
        totalCount={campaigns.length}
        filters={
          <div style={{ display: 'flex', gap: '6px' }}>
            {['ALL', 'ACTIVE', 'SCHEDULED'].map((st) => (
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
                {st === 'ALL' ? 'All campaigns' : st === 'ACTIVE' ? 'Active' : 'Scheduled'}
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
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Campaign</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Target audience</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>City</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Recipients</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Open rate</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Conversions</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((camp) => {
                const openRate = camp.sentCount > 0 ? ((camp.openedCount / camp.sentCount) * 100).toFixed(1) : '0.0';

                return (
                  <tr key={camp.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{camp.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {camp.message}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{camp.targetAudience}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{camp.cityName}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{camp.sentCount.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                      {openRate}%
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{camp.conversionsCount} orders</td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge variant={camp.status === 'ACTIVE' ? 'success' : 'info'}>
                        {camp.status}
                      </StatusBadge>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push('/notifications/campaign-new')}
                      >
                        Clone
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
