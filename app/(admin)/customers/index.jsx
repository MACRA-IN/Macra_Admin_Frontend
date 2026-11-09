import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Users, Search, Eye, ShieldCheck, Mail, Phone } from 'lucide-react';

const MOCK_CUSTOMERS = [
  {
    id: 'cust-101',
    name: 'Priya Sundaram',
    phone: '+91 98888 12345',
    email: 'priya.sundaram@gmail.com',
    city: 'Hyderabad',
    totalOrders: 18,
    lifetimeSpendPaise: 845000,
    loyaltyTier: 'Gold Member',
    status: 'ACTIVE',
    joinedAt: '2026-01-12T00:00:00Z',
  },
  {
    id: 'cust-102',
    name: 'Rahul Kapoor',
    phone: '+91 97777 23456',
    email: 'rahul.kapoor@outlook.com',
    city: 'Hyderabad',
    totalOrders: 12,
    lifetimeSpendPaise: 540000,
    loyaltyTier: 'Silver Member',
    status: 'ACTIVE',
    joinedAt: '2026-01-28T00:00:00Z',
  },
  {
    id: 'cust-103',
    name: 'Ananya Roy',
    phone: '+91 96666 34567',
    email: 'ananya.roy@yahoo.com',
    city: 'Hyderabad',
    totalOrders: 29,
    lifetimeSpendPaise: 1420000,
    loyaltyTier: 'Platinum Elite',
    status: 'ACTIVE',
    joinedAt: '2025-11-10T00:00:00Z',
  },
  {
    id: 'cust-104',
    name: 'Vikram Seth',
    phone: '+91 95555 45678',
    email: 'vikram.seth@corp.in',
    city: 'Hyderabad',
    totalOrders: 6,
    lifetimeSpendPaise: 290000,
    loyaltyTier: 'Bronze Member',
    status: 'SUSPENDED',
    joinedAt: '2026-02-04T00:00:00Z',
  },
  {
    id: 'cust-201',
    name: 'Deepa Nair',
    phone: '+91 94444 56789',
    email: 'deepa.nair@icloud.com',
    city: 'Bengaluru',
    totalOrders: 22,
    lifetimeSpendPaise: 980000,
    loyaltyTier: 'Gold Member',
    status: 'ACTIVE',
    joinedAt: '2025-12-15T00:00:00Z',
  },
];

export default function CustomersIndexPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const filtered = MOCK_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Customer Management (360° Profiles)
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Inspect customer lifetimes, delivery addresses, ticket disputes, and masked payment tokens.
          </p>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
        <div style={{ maxWidth: '340px', marginBottom: '16px' }}>
          <Input
            placeholder="Search by customer name, phone or email..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
                <th style={{ padding: '12px 16px' }}>CONTACT</th>
                <th style={{ padding: '12px 16px' }}>CITY</th>
                <th style={{ padding: '12px 16px' }}>ORDERS</th>
                <th style={{ padding: '12px 16px' }}>LIFETIME SPEND</th>
                <th style={{ padding: '12px 16px' }}>TIER</th>
                <th style={{ padding: '12px 16px' }}>STATUS</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                  onClick={() => router.push(`/customers/${c.id}`)}
                >
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontSize: '13px' }}>{c.phone}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.email}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>{c.city}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{c.totalOrders}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--pink-700)' }}>
                    {formatCurrency(c.lifetimeSpendPaise)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ backgroundColor: 'var(--pink-50)', color: 'var(--pink-700)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
                      {c.loyaltyTier}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={c.status === 'ACTIVE' ? 'success' : 'danger'}>
                      {c.status}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <Button size="sm" variant="ghost">
                      <Eye size={16} />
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

