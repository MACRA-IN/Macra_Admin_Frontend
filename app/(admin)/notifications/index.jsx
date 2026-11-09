import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Bell, Plus, Send, Users, Eye, ArrowRight } from 'lucide-react';

const MOCK_CAMPAIGNS = [
  {
    id: 'camp-01',
    title: 'Weekend High-Protein Lunch Special',
    targetSegment: 'Gold & Platinum Members in Hyderabad',
    sentCount: 1240,
    deliveredCount: 1210,
    openedCount: 480,
    clickedCount: 220,
    conversionsCount: 68,
    status: 'COMPLETED',
    sentAt: '2026-11-08T11:30:00Z',
  },
  {
    id: 'camp-02',
    title: 'New Koramangala Kitchen Launch Voucher',
    targetSegment: 'Unserviceable leads in Bengaluru 560095',
    sentCount: 850,
    deliveredCount: 840,
    openedCount: 390,
    clickedCount: 180,
    conversionsCount: 44,
    status: 'COMPLETED',
    sentAt: '2026-11-06T10:00:00Z',
  },
  {
    id: 'camp-03',
    title: 'Keto Dinner Flash Drop',
    targetSegment: 'Keto affinity users (Last 30 days)',
    sentCount: 0,
    deliveredCount: 0,
    openedCount: 0,
    clickedCount: 0,
    conversionsCount: 0,
    status: 'SCHEDULED',
    sentAt: '2026-11-10T18:00:00Z',
  },
];

export default function NotificationsIndexPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState(MOCK_CAMPAIGNS);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Push Notifications & Marketing Campaigns
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Author targeted promotional push notifications with real-time mobile preview and conversion tracking.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus size={16} />}
          onClick={() => router.push('/notifications/campaign-new')}
        >
          Create Campaign
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>CAMPAIGN TITLE</th>
              <th style={{ padding: '12px 16px' }}>AUDIENCE SEGMENT</th>
              <th style={{ padding: '12px 16px' }}>SENT</th>
              <th style={{ padding: '12px 16px' }}>OPEN RATE</th>
              <th style={{ padding: '12px 16px' }}>ORDERS ATTRIBUTED</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{c.title}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>{c.targetSegment}</td>
                <td style={{ padding: '12px 16px' }}>{c.sentCount > 0 ? c.sentCount.toLocaleString() : '-'}</td>
                <td style={{ padding: '12px 16px' }}>
                  {c.sentCount > 0 ? `${Math.round((c.openedCount / c.sentCount) * 100)}%` : '-'}
                </td>
                <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--pink-700)' }}>
                  {c.conversionsCount > 0 ? `${c.conversionsCount} orders` : '-'}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge variant={c.status === 'COMPLETED' ? 'success' : 'warning'}>
                    {c.status}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

