import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Lock, MapPin, RefreshCw } from 'lucide-react';

import { kitchensService } from '../../../src/services';
import { useAuth } from '../../../src/auth/AuthContext';
import { realtimeClient } from '../../../src/realtime/realtimeClient';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { ErrorState } from '../../../src/components/common/ErrorState';
import { EmptyState } from '../../../src/components/common/EmptyState';
import { AdminTableSkeleton } from '../../../src/components/common/Skeleton';
import { useToast } from '../../../src/components/common/Toast';
import { Input } from '../../../src/components/forms/Input';
import { Switch } from '../../../src/components/forms/Switch';
import { CoveragePreview } from '../../../src/components/maps/CoveragePreview';
import {
  RADIUS_PRESETS_KM,
  buildZones,
  describeChange,
  formatRadius,
  metersToKmInput,
  parseRadiusKm,
} from '../../../src/utils/coverage';

const QUERY_KEY = ['kitchenCoverage'];

const formatWhen = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

function coverageBadge(k) {
  if (!k.configured) return <StatusBadge variant="muted">Not set</StatusBadge>;
  if (!k.enabled) return <StatusBadge variant="warning">Radius off</StatusBadge>;
  return <StatusBadge variant="success">{formatRadius(k.radiusMeters)}</StatusBadge>;
}

export default function DeliveryRadiusPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  // The console maps both backend admin roles to one UI role, so check the real one. The server enforces it too.
  const isSuperAdmin = user?.backendRole === 'SUPER_ADMIN';

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => kitchensService.getCoverage(),
  });
  const limits = data?.data?.limits || { minRadiusMeters: 500, maxRadiusMeters: 15000 };
  const kitchens = useMemo(() => data?.data?.kitchens || [], [data]);

  const [selectedId, setSelectedId] = useState(null);
  const selected = kitchens.find((k) => k.kitchenId === selectedId) || kitchens[0] || null;

  // Another admin (or another tab) saved a radius: refresh the list.
  useEffect(
    () => realtimeClient.subscribe('kitchen:coverage-updated', () => queryClient.invalidateQueries({ queryKey: QUERY_KEY })),
    [queryClient]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button variant="outline" size="sm" onClick={() => router.back()} aria-label="Back">
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-strong)' }}>Delivery radius</h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              How far each kitchen delivers. Customers inside the radius can order; each 1 km ring is a delivery zone.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} isLoading={isFetching && !isLoading} leftIcon={<RefreshCw size={14} />}>
          Refresh
        </Button>
      </div>

      {!isSuperAdmin ? (
        <div
          role="note"
          style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-alt)', fontSize: 14, color: 'var(--text-body)' }}>
          <Lock size={16} style={{ marginTop: 2, flexShrink: 0 }} />
          Only a Super Admin can change a delivery radius. You can view the current settings.
        </div>
      ) : null}

      {isLoading ? (
        <AdminTableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState title="Could not load delivery radius settings" message={error?.message} onRetry={refetch} />
      ) : !kitchens.length ? (
        <EmptyState title="No kitchens yet" description="Kitchens appear here once they are created." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, alignItems: 'start' }}>
          <ul aria-label="Kitchens" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {kitchens.map((k) => {
              const active = selected?.kitchenId === k.kitchenId;
              return (
                <li key={k.kitchenId}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(k.kitchenId)}
                    aria-pressed={active}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 14px',
                      minHeight: 56,
                      borderRadius: 12,
                      cursor: 'pointer',
                      background: active ? 'var(--pink-50)' : 'var(--surface)',
                      border: `1px solid ${active ? 'var(--pink-300)' : 'var(--border)'}`,
                    }}>
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: 'block', fontWeight: 600, color: 'var(--text-strong)', fontSize: 14 }}>{k.name}</span>
                      <span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)' }}>
                        {k.kitchenId}
                        {k.isActive ? '' : ' · Inactive'}
                      </span>
                    </span>
                    {coverageBadge(k)}
                  </button>
                </li>
              );
            })}
          </ul>

          {selected ? (
            <CoverageEditor
              key={`${selected.kitchenId}-${selected.version}`}
              kitchen={selected}
              limits={limits}
              canEdit={isSuperAdmin}
              onSaved={() => queryClient.invalidateQueries({ queryKey: QUERY_KEY })}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}

function CoverageEditor({ kitchen, limits, canEdit, onSaved }) {
  const toast = useToast();
  const [kmInput, setKmInput] = useState(() => metersToKmInput(kitchen.radiusMeters));
  const [enabled, setEnabled] = useState(() => (kitchen.configured ? kitchen.enabled : true));
  const [confirming, setConfirming] = useState(false);
  const [serverError, setServerError] = useState('');

  const parsed = parseRadiusKm(kmInput, limits);
  const previewMeters = parsed.meters ?? (kitchen.configured ? kitchen.radiusMeters : null);
  const hasLocation = Boolean(kitchen.center);
  const dirty =
    !kitchen.configured ||
    parsed.meters !== kitchen.radiusMeters ||
    enabled !== kitchen.enabled;
  const canSave = canEdit && hasLocation && !parsed.error && dirty;

  const mutation = useMutation({
    mutationFn: (reason) =>
      kitchensService.updateCoverage(kitchen.kitchenId, {
        radiusMeters: parsed.meters,
        enabled,
        expectedVersion: kitchen.version,
        reason,
      }),
    onSuccess: () => {
      setConfirming(false);
      toast.addToast({ type: 'success', title: 'Delivery radius saved', message: `${kitchen.name}: ${enabled ? formatRadius(parsed.meters) : 'radius off'}` });
      onSaved();
    },
    onError: (err) => {
      setConfirming(false);
      if (err?.code === 'COVERAGE_VERSION_CONFLICT') {
        setServerError('Someone else changed this radius a moment ago. The latest values have been loaded; review them and save again.');
        onSaved();
      } else {
        setServerError(err?.message || 'Could not save the delivery radius.');
      }
    },
  });

  const updated = formatWhen(kitchen.updatedAt);
  const zones = buildZones(previewMeters);

  return (
    <section
      aria-labelledby="coverage-editor-title"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <h2 id="coverage-editor-title" style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-strong)' }}>
            {kitchen.name}
          </h2>
          {kitchen.address ? <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{kitchen.address}</p> : null}
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} />
            {hasLocation ? `${kitchen.center.latitude.toFixed(5)}, ${kitchen.center.longitude.toFixed(5)}` : 'No location set'}
          </p>
        </div>
        {coverageBadge(kitchen)}
      </header>

      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, margin: 0, fontSize: 13 }}>
        <div>
          <dt style={{ color: 'var(--text-muted)' }}>Current radius</dt>
          <dd style={{ margin: 0, fontWeight: 600, color: 'var(--text-strong)' }}>
            {kitchen.configured ? `${formatRadius(kitchen.radiusMeters)}${kitchen.enabled ? '' : ' (off)'}` : 'Not set'}
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--text-muted)' }}>Last updated</dt>
          <dd style={{ margin: 0, color: 'var(--text-strong)' }}>
            {updated ? `${updated}${kitchen.updatedBy ? ` by ${kitchen.updatedBy}` : ''}` : 'Never'}
          </dd>
        </div>
        {!kitchen.configured ? (
          <div>
            <dt style={{ color: 'var(--text-muted)' }}>Matching today</dt>
            <dd style={{ margin: 0, color: 'var(--text-strong)' }}>
              {kitchen.hasServiceZone
                ? `Service zone${kitchen.existingZoneReachMeters ? ` (reaches about ${formatRadius(kitchen.existingZoneReachMeters)})` : ''}`
                : 'No delivery area'}
            </dd>
          </div>
        ) : null}
      </dl>

      {!hasLocation ? (
        <p role="alert" style={{ fontSize: 13, color: 'var(--danger)', background: 'var(--danger-bg)', padding: '10px 12px', borderRadius: 8 }}>
          This kitchen has no latitude and longitude yet. Add its location before setting a radius.
        </p>
      ) : null}

      <CoveragePreview radiusMeters={previewMeters} enabled={enabled} center={kitchen.center} />

      <fieldset disabled={!canEdit || mutation.isPending} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <legend style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-strong)', marginBottom: 8 }}>Set radius</legend>
        <div role="group" aria-label="Radius presets" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {RADIUS_PRESETS_KM.map((km) => {
            const on = parsed.meters === km * 1000;
            return (
              <button
                key={km}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setKmInput(String(km));
                  setServerError('');
                }}
                style={{
                  minWidth: 64,
                  minHeight: 44,
                  borderRadius: 999,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: canEdit ? 'pointer' : 'not-allowed',
                  background: on ? 'var(--pink-500)' : 'var(--surface)',
                  color: on ? '#fff' : 'var(--text-strong)',
                  border: `1px solid ${on ? 'var(--pink-500)' : 'var(--border)'}`,
                }}>
                {km} km
              </button>
            );
          })}
        </div>
        <Input
          id="coverage-radius-km"
          label="Custom radius (km)"
          inputMode="decimal"
          value={kmInput}
          onChange={(e) => {
            setKmInput(e.target.value);
            setServerError('');
          }}
          error={kmInput ? parsed.error : undefined}
          helperText={`Between ${formatRadius(limits.minRadiusMeters)} and ${formatRadius(limits.maxRadiusMeters)}. ${zones.length ? `${zones.length} ${zones.length === 1 ? 'zone' : 'zones'}.` : ''}`}
        />
        <Switch id="coverage-enabled" label="Use this radius for customer matching" checked={enabled} onChange={setEnabled} disabled={!canEdit} />
      </fieldset>

      {serverError ? (
        <p role="alert" style={{ fontSize: 13, color: 'var(--danger)', background: 'var(--danger-bg)', padding: '10px 12px', borderRadius: 8 }}>
          {serverError}
        </p>
      ) : null}

      {canEdit ? (
        <Button variant="primary" onClick={() => setConfirming(true)} disabled={!canSave} isLoading={mutation.isPending}>
          Save delivery radius
        </Button>
      ) : null}

      <ConfirmDialog
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={(reason) => mutation.mutate(reason || undefined)}
        title="Change delivery radius?"
        description={describeChange(kitchen.name, kitchen.configured ? kitchen.radiusMeters : null, parsed.meters, enabled)}
        confirmLabel="Save radius"
        confirmVariant="primary"
        reasonPlaceholder="Optional note for the audit log"
        isLoading={mutation.isPending}
      />
    </section>
  );
}
