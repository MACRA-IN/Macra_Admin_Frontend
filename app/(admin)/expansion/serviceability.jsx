import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Bike, Lock, MapPin, RefreshCw, Route, Search, Trash2 } from 'lucide-react';

import { kitchensService } from '../../../src/services';
import { useAuth } from '../../../src/auth/AuthContext';
import { realtimeClient } from '../../../src/realtime/realtimeClient';
import { Button } from '../../../src/components/common/Button';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { ErrorState } from '../../../src/components/common/ErrorState';
import { EmptyState } from '../../../src/components/common/EmptyState';
import { AdminTableSkeleton } from '../../../src/components/common/Skeleton';
import { useToast } from '../../../src/components/common/Toast';
import { Switch } from '../../../src/components/forms/Switch';
import { CoveragePreview } from '../../../src/components/maps/CoveragePreview';
import {
  RADIUS_PRESETS_KM,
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

const formatDuration = (seconds) => {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return '—';
  const mins = Math.max(1, Math.round(s / 60));
  return `${mins} min`;
};

function coveragePill(k) {
  const limit = k.maxDeliveryRoadDistanceMeters ?? k.radiusMeters;
  if (!k.configured) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: '#64748B', background: '#F1F5F9', padding: '4px 10px', borderRadius: 999, whiteSpace: 'nowrap' }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: '#94A3B8' }} />
        Not set
      </span>
    );
  }
  if (!k.enabled) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: '#B45309', background: '#FEF3C7', padding: '4px 10px', borderRadius: 999, whiteSpace: 'nowrap' }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: '#D97706' }} />
        Off
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: '#15803D', background: '#DCFCE7', padding: '4px 10px', borderRadius: 999, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: '#16A34A' }} />
      {formatRadius(limit)} road
    </span>
  );
}

export default function DeliveryCoveragePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isSuperAdmin = user?.backendRole === 'SUPER_ADMIN';

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => kitchensService.getCoverage(),
  });
  const limits = {
    minRadiusMeters: Number(data?.data?.limits?.minRadiusMeters) > 0 ? Number(data.data.limits.minRadiusMeters) : 500,
    maxRadiusMeters: Number(data?.data?.limits?.maxRadiusMeters) > 0 ? Number(data.data.limits.maxRadiusMeters) : 15000,
  };
  const kitchens = useMemo(() => data?.data?.kitchens || [], [data]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const filteredKitchens = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return kitchens;
    return kitchens.filter((k) =>
      String(k.name || '').toLowerCase().includes(q) ||
      String(k.kitchenId || '').toLowerCase().includes(q) ||
      String(k.address || '').toLowerCase().includes(q)
    );
  }, [kitchens, searchQuery]);

  const selected = filteredKitchens.find((k) => k.kitchenId === selectedId)
    || kitchens.find((k) => k.kitchenId === selectedId)
    || filteredKitchens[0]
    || kitchens[0]
    || null;

  useEffect(
    () => realtimeClient.subscribe('kitchen:coverage-updated', () => queryClient.invalidateQueries({ queryKey: QUERY_KEY })),
    [queryClient]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button variant="outline" size="sm" onClick={() => router.back()} aria-label="Back">
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-strong)', margin: 0 }}>Delivery coverage</h1>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '2px 0 0' }}>
              Configure how far each kitchen delivers by two-wheeler road distance.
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
          style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-alt)', fontSize: 14, color: 'var(--text-body)' }}
        >
          <Lock size={16} style={{ marginTop: 2, flexShrink: 0 }} />
          Only a Super Admin can change road-based delivery coverage. You can view settings and test addresses.
        </div>
      ) : null}

      {isLoading ? (
        <AdminTableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState title="Could not load delivery coverage settings" message={error?.message} onRetry={refetch} />
      ) : !kitchens.length ? (
        <EmptyState title="No kitchens yet" description="Kitchens appear here once they are created." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 320px) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
          {/* Left Panel: Search & Kitchen List */}
          <aside
            aria-label="Kitchens"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ position: 'relative' }}>
              <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kitchens..."
                aria-label="Search kitchens"
                style={{
                  width: '100%',
                  height: 40,
                  paddingLeft: 36,
                  paddingRight: 12,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: '#FFFFFF',
                  fontSize: 13.5,
                  color: 'var(--text-strong)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredKitchens.map((k) => {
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
                        gap: 10,
                        padding: '12px 14px',
                        minHeight: 60,
                        borderRadius: 12,
                        cursor: 'pointer',
                        background: active ? '#FFF6FA' : '#FFFFFF',
                        border: `1.5px solid ${active ? '#FF2D8D' : 'var(--border)'}`,
                        transition: 'border-color 0.15s ease, background 0.15s ease',
                      }}
                    >
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: 'block', fontWeight: 600, color: 'var(--text-strong)', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {k.name}
                        </span>
                        <span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {k.kitchenId}
                          {k.isActive === false ? ' · Inactive' : ''}
                          {k.orderingStatus && k.orderingStatus !== 'OPEN' ? ` · ${k.orderingStatus}` : ''}
                        </span>
                      </span>
                      {coveragePill(k)}
                    </button>
                  </li>
                );
              })}
              {filteredKitchens.length === 0 ? (
                <li style={{ fontSize: 13, color: 'var(--text-muted)', padding: '16px 8px', textAlign: 'center' }}>
                  No kitchens match "{searchQuery}".
                </li>
              ) : null}
            </ul>
          </aside>

          {/* Right Panel: Interactive Road-Based Coverage Editor */}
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
  const initialLimitMeters = kitchen.configured
    ? (kitchen.maxDeliveryRoadDistanceMeters ?? kitchen.radiusMeters)
    : 2000;

  const [kmInput, setKmInput] = useState(() => metersToKmInput(initialLimitMeters) || '2');
  const [enabled, setEnabled] = useState(() => (kitchen.configured ? kitchen.enabled : false));
  const [confirming, setConfirming] = useState(false);
  const [serverError, setServerError] = useState('');

  // Test Address state (transient — never persisted to DB)
  const [testAddress, setTestAddress] = useState('');
  const [routeError, setRouteError] = useState('');
  const [testedRoutes, setTestedRoutes] = useState([]);

  const parsed = parseRadiusKm(kmInput, limits);
  const previewLimitMeters = parsed.meters ?? initialLimitMeters;
  const hasLocation = Boolean(kitchen.center);
  const storedLimitMeters = kitchen.configured ? (kitchen.maxDeliveryRoadDistanceMeters ?? kitchen.radiusMeters) : null;
  const dirty =
    !kitchen.configured ||
    parsed.meters !== storedLimitMeters ||
    enabled !== kitchen.enabled;
  const canSave = canEdit && hasLocation && !parsed.error && dirty;

  const saveMutation = useMutation({
    mutationFn: (reason) =>
      kitchensService.updateCoverage(kitchen.kitchenId, {
        maxDeliveryRoadDistanceMeters: parsed.meters,
        radiusMeters: parsed.meters,
        travelMode: 'TWO_WHEELER',
        enabled,
        expectedVersion: kitchen.version,
        reason,
      }),
    onSuccess: () => {
      setConfirming(false);
      toast.addToast({
        type: 'success',
        title: 'Delivery coverage saved',
        message: `${kitchen.name}: ${enabled ? `${formatRadius(parsed.meters)} road limit` : 'road-based coverage off'}`,
      });
      onSaved();
    },
    onError: (err) => {
      setConfirming(false);
      if (err?.code === 'COVERAGE_VERSION_CONFLICT') {
        setServerError('Another admin updated this kitchen just now. The latest settings have been reloaded.');
        onSaved();
      } else {
        setServerError(err?.message || 'Could not save delivery coverage.');
      }
    },
  });

  const routeCheckMutation = useMutation({
    mutationFn: (addr) =>
      kitchensService.checkCoverageRoute(kitchen.kitchenId, {
        address: addr,
        limitMetersOverride: !parsed.error ? parsed.meters : undefined,
      }),
    onSuccess: (res) => {
      setRouteError('');
      const result = res?.data;
      if (!result) return;
      setTestedRoutes((prev) => [{ ...result, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }, ...prev.slice(0, 4)]);
    },
    onError: (err) => {
      setRouteError(err?.message || 'Could not calculate the two-wheeler route for this address.');
    },
  });

  const handleCheckRoute = (e) => {
    e.preventDefault();
    const trimmed = testAddress.trim();
    if (!trimmed) {
      setRouteError('Enter a delivery address to check.');
      return;
    }
    setRouteError('');
    routeCheckMutation.mutate(trimmed);
  };

  const updated = formatWhen(kitchen.updatedAt);

  // Fetch road-distance GeoJSON polygon from self-hosted Valhalla (approximate visualization only).
  const isochroneDistanceMeters = !parsed.error ? parsed.meters : initialLimitMeters;
  const {
    data: isochroneRes,
    isFetching: isochroneLoading,
    error: isochroneErrObj,
  } = useQuery({
    queryKey: [
      'kitchenCoverageIsochrone',
      kitchen.kitchenId,
      isochroneDistanceMeters,
      kitchen.center?.latitude,
      kitchen.center?.longitude,
      kitchen.version,
    ],
    queryFn: () => kitchensService.getCoverageIsochrone(kitchen.kitchenId, { distanceMeters: isochroneDistanceMeters }),
    enabled: Boolean(hasLocation && isochroneDistanceMeters > 0),
    staleTime: 5 * 60_000,
    retry: false,
  });
  const isochroneGeoJson = isochroneRes?.data?.geojson || null;
  const isochroneError = isochroneErrObj?.message || null;

  return (
    <section
      aria-labelledby="coverage-editor-title"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}
    >
      {/* Selected Kitchen Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ minWidth: 0 }}>
          <h2 id="coverage-editor-title" style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-strong)', margin: 0 }}>
            {kitchen.name}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            <MapPin size={13} />
            <span>{kitchen.address || (hasLocation ? 'Kitchen location configured' : 'No address set')}</span>
            {hasLocation ? (
              <span style={{ color: '#94A3B8' }}>
                ({kitchen.center.latitude.toFixed(5)}, {kitchen.center.longitude.toFixed(5)})
              </span>
            ) : null}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: '#FFF6FA', border: '1px solid #FFD7E9', color: '#E60064', fontSize: 13, fontWeight: 600 }}>
            <Route size={14} />
            Road distance
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: '#F8FAFC', border: '1px solid var(--border)', color: 'var(--text-strong)', fontSize: 13, fontWeight: 600 }}>
            <Bike size={14} />
            Two-wheeler
          </span>
        </div>
      </header>

      {/* Interactive Street Map (Valhalla OSM GeoJSON Polygon + Google Maps Two-Wheeler Routes) */}
      <CoveragePreview
        center={kitchen.center}
        kitchenName={kitchen.name}
        routes={testedRoutes}
        isochroneGeoJson={isochroneGeoJson}
        isochroneLoading={isochroneLoading}
        isochroneError={isochroneError}
        maxDistanceMeters={previewLimitMeters}
        enabled={kitchen.configured ? enabled : true}
        height={350}
      />

      {/* Road-distance configuration controls */}
      <fieldset disabled={!canEdit || saveMutation.isPending} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 240px) minmax(180px, 240px) auto', gap: 14, alignItems: 'end' }}>
          <div>
            <label htmlFor="coverage-road-distance-km" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-strong)', marginBottom: 6 }}>
              Maximum road distance
            </label>
            <div style={{ display: 'flex', alignItems: 'stretch', borderRadius: 10, border: `1px solid ${parsed.error && kmInput ? 'var(--danger)' : 'var(--border)'}`, overflow: 'hidden', background: '#FFFFFF' }}>
              <input
                id="coverage-road-distance-km"
                type="number"
                step="0.1"
                min={limits.minRadiusMeters / 1000}
                max={limits.maxRadiusMeters / 1000}
                value={kmInput}
                onChange={(e) => {
                  setKmInput(e.target.value);
                  setServerError('');
                }}
                style={{ flex: 1, minWidth: 0, height: 44, border: 0, padding: '0 12px', fontSize: 15, fontWeight: 600, color: 'var(--text-strong)', outline: 'none' }}
              />
              <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0 14px', background: '#F8FAFC', borderLeft: '1px solid var(--border)', fontSize: 13.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                km
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="coverage-travel-mode" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-strong)', marginBottom: 6 }}>
              Travel mode
            </label>
            <select
              id="coverage-travel-mode"
              value="TWO_WHEELER"
              disabled
              style={{ width: '100%', height: 44, borderRadius: 10, border: '1px solid var(--border)', padding: '0 12px', fontSize: 14, fontWeight: 500, color: 'var(--text-strong)', background: '#FFFFFF' }}
            >
              <option value="TWO_WHEELER">Two-wheeler</option>
            </select>
          </div>

          {canEdit ? (
            <Button
              variant="primary"
              onClick={() => setConfirming(true)}
              disabled={!canSave}
              isLoading={saveMutation.isPending}
              style={{ height: 44, paddingLeft: 22, paddingRight: 22, borderRadius: 10, background: '#FF2D8D', borderColor: '#FF2D8D' }}
            >
              Save changes
            </Button>
          ) : null}
        </div>

        {kmInput && parsed.error ? (
          <p role="alert" style={{ fontSize: 12.5, color: 'var(--danger)', margin: 0 }}>{parsed.error}</p>
        ) : null}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div role="group" aria-label="Road distance presets" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 2 }}>Set road distance:</span>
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
                    minWidth: 58,
                    height: 34,
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: canEdit ? 'pointer' : 'not-allowed',
                    background: on ? '#FF2D8D' : '#FFFFFF',
                    color: on ? '#FFFFFF' : 'var(--text-strong)',
                    border: `1px solid ${on ? '#FF2D8D' : 'var(--border)'}`,
                  }}
                >
                  {km} km
                </button>
              );
            })}
          </div>

          <Switch
            id="coverage-enabled"
            label="Enable road-based coverage"
            checked={enabled}
            onChange={setEnabled}
            disabled={!canEdit}
          />
        </div>
      </fieldset>

      {/* Metadata Strip */}
      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, margin: 0, padding: '12px 14px', background: '#F8FAFC', borderRadius: 12, border: '1px solid var(--border)', fontSize: 12.5 }}>
        <div>
          <dt style={{ color: 'var(--text-muted)' }}>Configured limit</dt>
          <dd style={{ margin: '2px 0 0', fontWeight: 600, color: 'var(--text-strong)' }}>
            {kitchen.configured ? `${formatRadius(storedLimitMeters)}${kitchen.enabled ? ' (active)' : ' (off)'}` : 'Not configured (default 2 km on save)'}
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--text-muted)' }}>Last updated</dt>
          <dd style={{ margin: '2px 0 0', fontWeight: 500, color: 'var(--text-strong)' }}>
            {updated ? `${updated}${kitchen.updatedBy ? ` · ${kitchen.updatedBy}` : ''}` : 'Never'}
          </dd>
        </div>
        <div>
          <dt style={{ color: 'var(--text-muted)' }}>Status</dt>
          <dd style={{ margin: '2px 0 0', fontWeight: 600, color: kitchen.isActive === false ? 'var(--danger)' : '#15803D' }}>
            {kitchen.isActive === false ? 'Inactive' : (kitchen.orderingStatus || 'OPEN')}
          </dd>
        </div>
      </dl>

      {!hasLocation ? (
        <p role="alert" style={{ fontSize: 13, color: 'var(--danger)', background: 'var(--danger-bg)', padding: '10px 12px', borderRadius: 8, margin: 0 }}>
          This kitchen has no latitude and longitude yet. Add its location before setting road-based coverage.
        </p>
      ) : null}

      {serverError ? (
        <p role="alert" style={{ fontSize: 13, color: 'var(--danger)', background: 'var(--danger-bg)', padding: '10px 12px', borderRadius: 8, margin: 0 }}>
          {serverError}
        </p>
      ) : null}

      {/* Divider */}
      <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '2px 0' }} />

      {/* Test an address */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <form onSubmit={handleCheckRoute} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label htmlFor="test-address-input" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-strong)', whiteSpace: 'nowrap' }}>
            Test an address
          </label>
          <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
            <MapPin size={15} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              id="test-address-input"
              type="text"
              value={testAddress}
              onChange={(e) => {
                setTestAddress(e.target.value);
                setRouteError('');
              }}
              placeholder="Enter a delivery address (e.g., SR Nagar, Hyderabad)"
              style={{
                width: '100%',
                height: 44,
                paddingLeft: 36,
                paddingRight: 12,
                borderRadius: 10,
                border: '1px solid var(--border)',
                fontSize: 14,
                color: 'var(--text-strong)',
                background: '#FFFFFF',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            isLoading={routeCheckMutation.isPending}
            disabled={!hasLocation}
            style={{ height: 44, paddingLeft: 18, paddingRight: 18, borderRadius: 10, borderColor: '#FF2D8D', color: '#E60064', fontWeight: 600 }}
          >
            Check route
          </Button>
        </form>

        {routeError ? (
          <p role="alert" style={{ fontSize: 13, color: 'var(--danger)', background: 'var(--danger-bg)', padding: '9px 12px', borderRadius: 8, margin: 0 }}>
            {routeError}
          </p>
        ) : null}

        {testedRoutes.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                Tested two-wheeler routes ({testedRoutes.length})
              </span>
              <button
                type="button"
                onClick={() => setTestedRoutes([])}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: 0, background: 'transparent', fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <Trash2 size={13} />
                Clear
              </button>
            </div>

            {testedRoutes.map((r) => {
              const ok = Boolean(r.eligible);
              return (
                <div
                  key={r.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: ok ? '#F0FDF4' : '#FEF2F2',
                    border: `1px solid ${ok ? '#BBF7D0' : '#FECACA'}`,
                    fontSize: 13,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 600, color: '#1F1F1F', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.customerLocation?.address || `${r.customerLocation?.latitude}, ${r.customerLocation?.longitude}`}
                    </div>
                    <div style={{ color: '#4B5563', fontSize: 12, marginTop: 2 }}>
                      Road distance: <strong>{r.roadDistanceMeters != null ? `${r.roadDistanceMeters.toLocaleString('en-IN')} m (${formatRadius(r.roadDistanceMeters)})` : 'No route'}</strong>
                      {' · '}Duration: <strong>{formatDuration(r.durationSeconds)}</strong>
                      {' · '}Limit: <strong>{formatRadius(r.maxDeliveryRoadDistanceMeters)}</strong>
                    </div>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 12, padding: '4px 10px', borderRadius: 999, color: ok ? '#15803D' : '#B91C1C', background: ok ? '#DCFCE7' : '#FEE2E2', whiteSpace: 'nowrap' }}>
                    {ok ? 'Eligible' : (r.reason === 'NO_NAVIGABLE_ROUTE' ? 'No route' : 'Outside coverage')}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={(reason) => saveMutation.mutate(reason || undefined)}
        title="Save road-based delivery coverage?"
        description={describeChange(kitchen.name, storedLimitMeters, parsed.meters, enabled)}
        confirmLabel="Save changes"
        confirmVariant="primary"
        reasonPlaceholder="Optional note for the audit log"
        isLoading={saveMutation.isPending}
      />
    </section>
  );
}
