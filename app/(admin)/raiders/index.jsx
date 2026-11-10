import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';
import { raidersService } from '../../../src/services';
import { formatRelativeTime } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { RAIDER_STATUS_LABELS, RAIDER_STATUS_VARIANTS } from '../../../src/config/raiderStatus';
import { Bike, Map, Search, Battery, Phone, AlertTriangle } from 'lucide-react';

export default function RaidersIndexPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['raidersRoster', activeCityId],
    queryFn: () => raidersService.getRaiders(activeCityId),
  });

  const raiders = data?.data || [];
  const filtered = raiders.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) || r.phone.includes(search)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Fleet roster
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Monitor delivery partner connectivity, battery levels, and telemetry freshness
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Map size={15} />}
          onClick={() => router.push('/raiders/live-map')}
        >
          Live map view
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', padding: '16px', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <div style={{ maxWidth: '320px', marginBottom: '16px' }}>
          <Input
            placeholder="Search raider by name or phone..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Raider</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Phone</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Battery</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Last ping</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Current order</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{r.name}</span>
                      {r.isStaleGps && (
                        <span title="Stale GPS telemetry" style={{ color: 'var(--danger, #DC2626)' }}>
                          <AlertTriangle size={14} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)' }}>{r.phone}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={RAIDER_STATUS_VARIANTS[r.status]}>
                      {RAIDER_STATUS_LABELS[r.status]}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px', fontVariantNumeric: 'tabular-nums' }}>
                    <span style={{ fontWeight: 600, color: r.batteryLevelPercent < 25 ? 'var(--danger, #DC2626)' : 'var(--text-strong, #111827)' }}>
                      {r.batteryLevelPercent}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)' }}>
                    {formatRelativeTime(r.lastTelemetryAt)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {r.activeOrderId ? (
                      <span style={{ fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                        #{r.activeOrderId}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted, #6B7280)' }}>-</span>
                    )}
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

