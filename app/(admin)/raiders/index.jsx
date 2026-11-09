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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Delivery Fleet Roster
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Monitor delivery partner connectivity, battery levels, and telemetry freshness.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Map size={16} />}
          onClick={() => router.push('/raiders/live-map')}
        >
          Open Live Map View
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
        <div style={{ maxWidth: '320px', marginBottom: '16px' }}>
          <Input
            placeholder="Search raider by name or phone..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={{ padding: '12px 16px' }}>RAIDER</th>
                <th style={{ padding: '12px 16px' }}>PHONE</th>
                <th style={{ padding: '12px 16px' }}>STATUS</th>
                <th style={{ padding: '12px 16px' }}>BATTERY</th>
                <th style={{ padding: '12px 16px' }}>LAST PING</th>
                <th style={{ padding: '12px 16px' }}>CURRENT ORDER</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{r.name}</span>
                      {r.isStaleGps && (
                        <span title="Stale GPS telemetry" style={{ color: 'var(--danger)' }}>
                          <AlertTriangle size={14} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{r.phone}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={RAIDER_STATUS_VARIANTS[r.status]}>
                      {RAIDER_STATUS_LABELS[r.status]}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontWeight: 600, color: r.batteryLevelPercent < 25 ? 'var(--danger)' : 'var(--text-strong)' }}>
                      {r.batteryLevelPercent}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                    {formatRelativeTime(r.lastTelemetryAt)}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {r.activeOrderId ? (
                      <span style={{ fontWeight: 600, color: 'var(--pink-700)' }}>
                        #{r.activeOrderId}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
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

