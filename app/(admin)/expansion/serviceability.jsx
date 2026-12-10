import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { kitchensService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { NotConnectedNotice } from '../../../src/components/common/NotConnectedNotice';
import { ArrowLeft } from 'lucide-react';

export default function ServiceabilityPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['kitchensList', 'ALL'],
    queryFn: () => kitchensService.getKitchens('ALL'),
  });

  const kitchens = data?.data || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Serviceability &amp; Delivery Zones
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Active cloud kitchens serving customer delivery assignments.
            </p>
          </div>
        </div>
      </div>

      <NotConnectedNotice
        feature="Delivery zone editing"
        detail="Kitchen availability is loaded live below. Editing delivery polygon radii and pincodes is not connected to a backend admin endpoint yet."
      />

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>KITCHEN CODE</th>
              <th style={{ padding: '12px 16px' }}>FACILITY NAME</th>
              <th style={{ padding: '12px 16px' }}>ADDRESS</th>
              <th style={{ padding: '12px 16px' }}>COORDINATES</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={5} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading kitchens...
                </td>
              </tr>
            )}
            {!isLoading && kitchens.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No kitchens found in backend.
                </td>
              </tr>
            )}
            {kitchens.map((k) => (
              <tr key={k.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '14px 16px', fontWeight: 600 }}>{k.id}</td>
                <td style={{ padding: '14px 16px', color: 'var(--pink-700)', fontWeight: 500 }}>{k.name}</td>
                <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{k.address}</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {k.lat != null && k.lng != null ? `${k.lat}, ${k.lng}` : '—'}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <StatusBadge variant={k.status === 'OPEN' ? 'success' : k.status === 'BUSY' ? 'warning' : 'danger'}>
                    {k.status}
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

