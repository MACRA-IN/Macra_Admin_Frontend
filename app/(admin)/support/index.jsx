import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { supportService } from '../../../src/services';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import {
  TICKET_STATUS_LABELS,
  TICKET_STATUS_VARIANTS,
} from '../../../src/config/ticketStatus';
import { Headphones, Search, AlertCircle, Eye, MessageSquare } from 'lucide-react';

export default function SupportIndexPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['supportTickets', statusFilter, categoryFilter],
    queryFn: () => supportService.getTickets({ status: statusFilter, category: categoryFilter }),
  });

  const tickets = data?.data || [];
  const filtered = tickets.filter(
    (t) =>
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.customerName.toLowerCase().includes(search.toLowerCase()) ||
      t.orderId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Support & complaints
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Handle customer disputes, track SLA resolutions, and collaborate via internal team threads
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
            placeholder="Search tickets by subject, customer or order ID..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ width: '180px' }}>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </Select>
        </div>

        <div style={{ width: '200px' }}>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="ALL">All Categories</option>
            <option value="DELAYED_DELIVERY">Delayed Delivery</option>
            <option value="FOOD_QUALITY">Food Quality</option>
            <option value="MISSING_ITEMS">Missing Items</option>
          </Select>
        </div>
      </div>

      {/* Tickets Table */}
      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', overflowX: 'auto', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Ticket ID</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Subject</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Customer</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Linked order</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Priority</th>
              <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr
                key={t.id}
                style={{ borderBottom: '1px solid var(--border, #E5E7EB)', cursor: 'pointer' }}
                onClick={() => router.push(`/support/${t.id}`)}
              >
                <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>{t.id}</td>
                <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{t.subject}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{t.customerName}</td>
                <td style={{ padding: '12px 16px', fontWeight: 500, color: 'var(--text-muted, #6B7280)', fontVariantNumeric: 'tabular-nums' }}>#{t.orderId}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: t.priority === 'HIGH' ? 'var(--danger, #DC2626)' : 'var(--text-body, #374151)' }}>
                    {t.priority}
                  </span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge variant={TICKET_STATUS_VARIANTS[t.status]}>
                    {TICKET_STATUS_LABELS[t.status] || t.status}
                  </StatusBadge>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Button size="sm" variant="outline">
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

