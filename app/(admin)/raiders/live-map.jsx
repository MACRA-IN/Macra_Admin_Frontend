import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';
import { raidersService, kitchensService, ordersService } from '../../../src/services';
import { formatRelativeTime } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { Input } from '../../../src/components/forms/Input';
import { RAIDER_STATUS_VARIANTS, RAIDER_STATUS_LABELS } from '../../../src/config/raiderStatus';
import { Bike, Store, MapPin, Battery, Gauge, AlertTriangle, ArrowLeft, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function RaidersLiveMapPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const [selectedRaider, setSelectedRaider] = useState(null);

  // Assignment Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetOrderId, setTargetOrderId] = useState('');

  const { data: raidersData, refetch, isFetching } = useQuery({
    queryKey: ['liveRaiders', activeCityId],
    queryFn: () => raidersService.getRaiders(activeCityId),
    refetchInterval: 5000, // Periodic telemetry poll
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
        {/* Interactive Simulated Map Canvas */}
        <div
          style={{
            backgroundColor: '#E5E7EB',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-card)',
            backgroundImage: 'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
            backgroundSize: '24px 24px',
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

          {/* Kitchen Facility Pins */}
          {kitchens.map((k, index) => {
            const posX = 20 + (index * 25) % 70;
            const posY = 25 + (index * 30) % 65;

            return (
              <div
                key={k.id}
                style={{
                  position: 'absolute',
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  zIndex: 5,
                }}
              >
                <div
                  style={{
                    backgroundColor: 'var(--pink-500)',
                    color: '#FFFFFF',
                    padding: '8px',
                    borderRadius: '50%',
                    boxShadow: '0 4px 12px rgba(255, 43, 133, 0.4)',
                  }}
                >
                  <Store size={18} />
                </div>
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    marginTop: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {k.name}
                </div>
              </div>
            );
          })}

          {/* Live Raider Telemetry Markers */}
          {activeLiveRaiders.map((raider, index) => {
            const posX = 15 + ((index * 22) % 75);
            const posY = 20 + ((index * 28) % 70);
            const isSelected = selectedRaider?.id === raider.id;

            return (
              <div
                key={raider.id}
                onClick={() => setSelectedRaider(raider)}
                style={{
                  position: 'absolute',
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: 'translate(-50%, -50%)',
                  cursor: 'pointer',
                  zIndex: isSelected ? 20 : 10,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    backgroundColor: raider.isStaleGps ? 'var(--danger)' : '#FFFFFF',
                    color: raider.isStaleGps ? '#FFFFFF' : 'var(--pink-700)',
                    border: `2px solid ${raider.isStaleGps ? 'var(--danger)' : 'var(--pink-500)'}`,
                    padding: '8px',
                    borderRadius: '50%',
                    boxShadow: isSelected
                      ? '0 0 0 4px rgba(255, 43, 133, 0.3), 0 8px 16px rgba(0,0,0,0.15)'
                      : '0 4px 10px rgba(0,0,0,0.1)',
                    transition: 'all 0.2s',
                  }}
                >
                  <Bike size={18} />
                </div>
                <div
                  style={{
                    backgroundColor: 'rgba(31, 26, 29, 0.85)',
                    color: '#FFFFFF',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 600,
                    marginTop: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {raider.name} {raider.isStaleGps && '⚠️ STALE'}
                </div>
              </div>
            );
          })}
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
                    onClick={() => {
                      setIsAssignModalOpen(false);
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

