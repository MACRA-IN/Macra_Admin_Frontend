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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Customer Support & Complaints Desk
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Handle customer disputes, track SLA resolutions, and collaborate via internal team threads.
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
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>TICKET ID</th>
              <th style={{ padding: '12px 16px' }}>SUBJECT</th>
              <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
              <th style={{ padding: '12px 16px' }}>LINKED ORDER</th>
              <th style={{ padding: '12px 16px' }}>PRIORITY</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr
                key={t.id}
                style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onClick={() => router.push(`/support/${t.id}`)}
              >
                <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--pink-700)' }}>{t.id}</td>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{t.subject}</td>
                <td style={{ padding: '12px 16px' }}>{t.customerName}</td>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>#{t.orderId}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: t.priority === 'HIGH' ? 'var(--danger)' : 'var(--text-body)' }}>
                    {t.priority}
                  </span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge variant={TICKET_STATUS_VARIANTS[t.status]}>
                    {TICKET_STATUS_LABELS[t.status] || t.status}
                  </StatusBadge>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <Button size="sm" variant="ghost">
                    <MessageSquare size={16} />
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

