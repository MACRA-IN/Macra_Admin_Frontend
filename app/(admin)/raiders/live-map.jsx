import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';
import { raidersService, kitchensService, ordersService } from '../../../src/services';
import { formatRelativeTime } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { Input } from '../../../src/components/forms/Input';
import { useToast } from '../../../src/components/common/Toast';
import { RAIDER_STATUS_VARIANTS, RAIDER_STATUS_LABELS } from '../../../src/config/raiderStatus';
import { Bike, Store, MapPin, Battery, Gauge, AlertTriangle, ArrowLeft, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function RaidersLiveMapPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { activeCityId } = useAuth();
  const [selectedRaider, setSelectedRaider] = useState(null);

  // Assignment Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetOrderId, setTargetOrderId] = useState('');

  const { data: raidersData, refetch, isFetching } = useQuery({
    queryKey: ['liveRaiders', activeCityId],
    queryFn: () => raidersService.getRaiders(activeCityId),
    refetchInterval: 15000, // Periodic telemetry poll
  });

  const assignMutation = useMutation({
    mutationFn: ({ orderId, raiderId }) =>
      ordersService.reassignRaider(orderId, raiderId, 'Dispatched via Live Operations Map'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['liveRaiders', activeCityId] });
      addToast({ type: 'success', title: 'Rider Assigned', message: 'Order assigned successfully.' });
      setIsAssignModalOpen(false);
    },
    onError: (err) => {
      addToast({ type: 'error', title: 'Assignment Failed', message: err?.message || 'Could not assign order.' });
    },
  });

  const { data: kitchensData } = useQuery({
    queryKey: ['kitchensList', activeCityId],
    queryFn: () => kitchensService.getKitchens(activeCityId),
  });

  const { data: suggestionsData } = useQuery({
    queryKey: ['assignmentSuggestions', targetOrderId],
    queryFn: () => raidersService.getAssignmentSuggestions(targetOrderId.trim()),
    enabled: isAssignModalOpen && !!targetOrderId.trim(),
  });

  const raiders = raidersData?.data || [];
  const kitchens = kitchensData?.data || [];
  const suggestions = suggestionsData?.data || [];

  // Filter out offline raiders from live map representation
  const activeLiveRaiders = raiders.filter((r) => r.status !== 'OFFLINE');

  const mapBounds = useMemo(() => {
    const pts = [];
    kitchens.forEach((k) => {
      const lat = Number(k.latitude ?? k.coordinates?.latitude);
      const lng = Number(k.longitude ?? k.coordinates?.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) pts.push([lat, lng]);
    });
    activeLiveRaiders.forEach((r) => {
      const lat = Number(r.currentLocation?.latitude ?? r.latitude);
      const lng = Number(r.currentLocation?.longitude ?? r.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) pts.push([lat, lng]);
    });
    if (pts.length === 0) return { minLat: 17.38, maxLat: 17.50, minLng: 78.34, maxLng: 78.50 };
    const lats = pts.map((p) => p[0]);
    const lngs = pts.map((p) => p[1]);
    return {
      minLat: Math.min(...lats) - 0.01,
      maxLat: Math.max(...lats) + 0.01,
      minLng: Math.min(...lngs) - 0.01,
      maxLng: Math.max(...lngs) + 0.01,
    };
  }, [kitchens, activeLiveRaiders]);

  const projectCoords = (lat, lng, fallbackIdx) => {
    const nLat = Number(lat);
    const nLng = Number(lng);
    if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) {
      return {
        posX: 18 + ((fallbackIdx * 23) % 68),
        posY: 22 + ((fallbackIdx * 27) % 62),
      };
    }
    const lngSpan = Math.max(0.01, mapBounds.maxLng - mapBounds.minLng);
    const latSpan = Math.max(0.01, mapBounds.maxLat - mapBounds.minLat);
    const posX = 14 + ((nLng - mapBounds.minLng) / lngSpan) * 72;
    const posY = 82 - ((nLat - mapBounds.minLat) / latSpan) * 64;
    return {
      posX: Math.max(10, Math.min(90, posX)),
      posY: Math.max(12, Math.min(88, posY)),
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.push('/raiders')}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
                Live Delivery Fleet Tracking
              </h1>
              <span style={{ fontSize: '12px', backgroundColor: 'var(--pink-50)', color: 'var(--pink-700)', padding: '2px 8px', borderRadius: '999px', fontWeight: 600 }}>
                {activeLiveRaiders.length} Active Partners Online
              </span>
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Real-time telemetry pings with automated stale-GPS detection.
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            leftIcon={<RefreshCw size={14} className={isFetching ? 'spin' : ''} />}
            onClick={() => refetch()}
          >
            Refresh Telemetry
          </Button>
          <Button
            variant="primary"
            onClick={() => setIsAssignModalOpen(true)}
          >
            Dispatch Assignment Engine
          </Button>
        </div>
      </div>

      {/* Main Map Canvas & Raider Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '2.4fr 1fr', gap: '20px', minHeight: '600px' }}>
        {/* Live Interactive Leaflet Map Canvas */}
        <div
          style={{
            backgroundColor: '#E5E7EB',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-card)',
            minHeight: '580px',
          }}
        >
          {/* Map Controls Overlay */}
          <div
            style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              display: 'flex',
              gap: '16px',
              fontSize: '12px',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--pink-500)' }} />
              <span>Kitchen Facility</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
              <span>Fresh Telemetry (&lt;60s)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--danger)' }} />
              <span>Stale GPS (&gt;180s)</span>
            </div>
          </div>

          <iframe
            title="Live Delivery Fleet Map"
            style={{ width: '100%', height: '100%', minHeight: '580px', border: 'none', display: 'block' }}
            srcDoc={`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #fleet-map { width: 100%; height: 100%; font-family: Inter, sans-serif; }
    .pin-kitchen { width: 30px; height: 30px; border-radius: 50%; background: #FF2B85; color: #fff; border: 2px solid #fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:12px; box-shadow:0 3px 10px rgba(255,43,133,0.4); }
    .pin-rider { width: 32px; height: 32px; border-radius: 50%; background: #fff; color: #16A34A; border: 2.5px solid #16A34A; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:11px; box-shadow:0 3px 10px rgba(0,0,0,0.2); }
    .pin-rider.stale { border-color: #DC2626; color: #DC2626; }
  </style>
</head>
<body>
  <div id="fleet-map"></div>
  <script>
    (function() {
      var kitchens = ${JSON.stringify(
        kitchens
          .map((k) => ({
            id: k.id,
            name: k.name,
            lat: Number(k.latitude ?? k.coordinates?.latitude),
            lng: Number(k.longitude ?? k.coordinates?.longitude),
          }))
          .filter((k) => Number.isFinite(k.lat) && Number.isFinite(k.lng))
      ).replace(/</g, '\\u003c')};
      var riders = ${JSON.stringify(
        activeLiveRaiders
          .map((r) => ({
            id: r.id,
            name: r.name,
            stale: Boolean(r.isStaleGps),
            speed: r.speedKmH || 0,
            lat: Number(r.currentLocation?.latitude ?? r.latitude),
            lng: Number(r.currentLocation?.longitude ?? r.longitude),
          }))
          .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng))
      ).replace(/</g, '\\u003c')};
      var pts = [];
      kitchens.forEach(function(k) { pts.push([k.lat, k.lng]); });
      riders.forEach(function(r) { pts.push([r.lat, r.lng]); });
      var center = pts[0] || [17.437143, 78.446064];
      var map = L.map('fleet-map', { center: center, zoom: 13 });
      L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', { subdomains: ['0', '1', '2', '3'], maxZoom: 20 }).addTo(map);
      kitchens.forEach(function(k) {
        L.marker([k.lat, k.lng], {
          icon: L.divIcon({ className: '', html: '<div class="pin-kitchen">K</div>', iconSize: [30, 30], iconAnchor: [15, 15] })
        }).addTo(map).bindTooltip(k.name);
      });
      riders.forEach(function(r) {
        L.marker([r.lat, r.lng], {
          icon: L.divIcon({ className: '', html: '<div class="pin-rider ' + (r.stale ? 'stale' : '') + '">R</div>', iconSize: [32, 32], iconAnchor: [16, 16] })
        }).addTo(map).bindTooltip(r.name + ' (' + r.speed + ' km/h)' + (r.stale ? ' · STALE' : ''));
      });
      if (pts.length > 1) {
        map.fitBounds(L.latLngBounds(pts), { padding: [44, 44], maxZoom: 15 });
      }
    })();
  </script>
</body>
</html>`}
          />

          {/* Quick Rider Selector Chips */}
          {activeLiveRaiders.length > 0 && (
            <div
              style={{
                position: 'absolute',
                bottom: '14px',
                left: '14px',
                right: '14px',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
                zIndex: 10,
              }}
            >
              {activeLiveRaiders.map((raider) => {
                const isSelected = selectedRaider?.id === raider.id;
                return (
                  <button
                    key={raider.id}
                    type="button"
                    onClick={() => setSelectedRaider(raider)}
                    style={{
                      backgroundColor: isSelected ? 'var(--pink-600)' : 'rgba(255,255,255,0.95)',
                      color: isSelected ? '#FFFFFF' : '#0F172A',
                      border: `1px solid ${raider.isStaleGps ? 'var(--danger)' : isSelected ? 'var(--pink-600)' : 'var(--border)'}`,
                      borderRadius: '999px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    {raider.name} {raider.isStaleGps ? '· STALE' : ''}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Raider Detail Panel */}
        <div
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: '20px',
            boxShadow: 'var(--shadow-card)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {selectedRaider ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-strong)' }}>
                    {selectedRaider.name}
                  </h2>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    ID: {selectedRaider.id} • {selectedRaider.phone}
                  </span>
                </div>
                <StatusBadge variant={RAIDER_STATUS_VARIANTS[selectedRaider.status]}>
                  {RAIDER_STATUS_LABELS[selectedRaider.status]}
                </StatusBadge>
              </div>

              {/* Stale Warning Banner */}
              {selectedRaider.isStaleGps && (
                <div
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    border: '1px solid #FECACA',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    color: 'var(--danger)',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <AlertTriangle size={16} />
                  <span>Telemetry delayed over 180s. Contact rider directly.</span>
                </div>
              )}

              {/* Telemetry Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', backgroundColor: 'var(--surface-alt)', padding: '14px', borderRadius: '8px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Battery size={13} /> BATTERY
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 700, marginTop: '2px', color: selectedRaider.batteryLevelPercent < 25 ? 'var(--danger)' : 'var(--text-strong)' }}>
                    {selectedRaider.batteryLevelPercent}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Gauge size={13} /> SPEED
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 700, marginTop: '2px' }}>
                    {selectedRaider.speedKmH} km/h
                  </div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>LAST PING</div>
                  <div style={{ fontSize: '13px', fontWeight: 500, marginTop: '2px' }}>
                    {formatRelativeTime(selectedRaider.lastTelemetryAt)}
                  </div>
                </div>
              </div>

              {/* Active Delivery Order */}
              {selectedRaider.activeOrderId && (
                <div style={{ border: '1px solid var(--border)', padding: '12px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>CURRENT ASSIGNMENT</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--pink-700)', marginTop: '2px' }}>
                    Order #{selectedRaider.activeOrderId}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
              <Bike size={32} style={{ opacity: 0.4, marginBottom: '8px' }} />
              <p style={{ fontSize: '14px' }}>Select an active delivery partner on the map canvas to view live metrics.</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <Button
              variant="outline"
              style={{ flex: 1 }}
              onClick={() => router.push('/raiders')}
            >
              Roster List
            </Button>
          </div>
        </div>
      </div>

      {/* Transparent Dispatch Assignment Engine Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Automated Dispatch Assignment Engine"
        maxWidth="680px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-body)' }}>
            System ranks candidate riders transparently by proximity (40%), current workload (20%), battery level (20%), and GPS freshness (20%).
          </p>

          <Input
            label="Order ID"
            placeholder="Enter order code (e.g. ORD-...)"
            value={targetOrderId}
            onChange={(e) => setTargetOrderId(e.target.value)}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {suggestions.map((sug, index) => (
              <div
                key={sug.raiderId}
                style={{
                  padding: '14px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--pink-700)' }}>
                      #{index + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>{sug.raiderName}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>({sug.phone})</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Distance: <strong>{sug.distanceKm} km</strong> • ETA: <strong>{sug.etaMinutes} mins</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--success)' }}>
                      {sug.totalScore}/100
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>COMPOSITE SCORE</div>
                  </div>

                  <Button
                    size="sm"
                    variant="primary"
                    disabled={assignMutation.isPending || !targetOrderId.trim() || !sug.raiderId}
                    isLoading={assignMutation.isPending}
                    onClick={() => {
                      assignMutation.mutate({
                        orderId: targetOrderId.trim(),
                        raiderId: sug.raiderId,
                      });
                    }}
                  >
                    Assign Order
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

