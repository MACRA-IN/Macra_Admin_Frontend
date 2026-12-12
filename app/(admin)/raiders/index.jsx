import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';
import { raidersService } from '../../../src/services';
import { formatRelativeTime } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Modal } from '../../../src/components/common/Modal';
import { useToast } from '../../../src/components/common/Toast';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Textarea } from '../../../src/components/forms/Textarea';
import { RAIDER_STATUS_LABELS, RAIDER_STATUS_VARIANTS } from '../../../src/config/raiderStatus';
import { Map, Search, AlertTriangle, Plus, Pencil } from 'lucide-react';

const VEHICLE_OPTIONS = [
  { value: 'SCOOTER', label: 'Scooter' },
  { value: 'MOTORCYCLE', label: 'Motorcycle' },
  { value: 'ELECTRIC_VEHICLE', label: 'Electric Vehicle' },
  { value: 'BICYCLE', label: 'Bicycle' },
  { value: 'CAR', label: 'Car' },
];

const EMPLOYMENT_STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'TERMINATED', label: 'Terminated' },
];

const EMPLOYMENT_BADGE_VARIANTS = {
  ACTIVE: 'success',
  INACTIVE: 'muted',
  SUSPENDED: 'warning',
  TERMINATED: 'danger',
};

const EMPTY_FORM = {
  raiderCode: '',
  fullName: '',
  phoneNumber: '',
  email: '',
  city: 'Hyderabad',
  serviceZone: 'Kondapur',
  address: '',
  vehicleType: 'SCOOTER',
  vehicleModel: '',
  vehicleRegistration: '',
  shiftDate: '',
  shiftHours: '',
  employmentStatus: 'ACTIVE',
  emergencyName: '',
  emergencyRelationship: '',
  emergencyPhone: '',
};

function formFromRaider(raider) {
  return {
    raiderCode: raider.id || '',
    fullName: raider.name || '',
    phoneNumber: raider.phone || '',
    email: raider.email || '',
    city: raider.city || 'Hyderabad',
    serviceZone: raider.serviceZone || 'Kondapur',
    address: raider.address || '',
    vehicleType: String(raider.vehicleType || 'SCOOTER').toUpperCase(),
    vehicleModel: raider.vehicleModel || '',
    vehicleRegistration: raider.vehicleRegistration || '',
    shiftDate: raider.shiftDate || '',
    shiftHours: raider.shiftHours || '',
    employmentStatus: raider.employmentStatus || 'ACTIVE',
    emergencyName: raider.emergencyContact?.name || '',
    emergencyRelationship: raider.emergencyContact?.relationship || '',
    emergencyPhone: raider.emergencyContact?.phone || '',
  };
}

function formatErrorMessage(err) {
  const detailMsg = Array.isArray(err?.details) && err.details[0]?.message;
  return detailMsg || err?.message || 'Request failed.';
}

export default function RaidersIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { activeCityId, can } = useAuth();
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState(null); // null | 'create' | 'edit'
  const [editingRaider, setEditingRaider] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const canCreate = can('raiders', 'create');
  const canEdit = can('raiders', 'edit');

  const { data, isLoading } = useQuery({
    queryKey: ['raidersRoster', activeCityId],
    queryFn: () => raidersService.getRaiders(activeCityId),
  });

  const raiders = data?.data || [];
  const filtered = raiders.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(r.name || '').toLowerCase().includes(q) ||
      String(r.phone || '').includes(search.trim()) ||
      String(r.id || '').toLowerCase().includes(q) ||
      String(r.serviceZone || '').toLowerCase().includes(q)
    );
  });

  const createMutation = useMutation({
    mutationFn: (payload) => raidersService.createRaider(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['raidersRoster'] });
      addToast({
        type: 'success',
        title: 'Raider Added',
        message: `${res.data?.name || form.fullName} (${res.data?.id || 'Rider'}) can now sign in to the Rider App.`,
      });
      closeModal();
    },
    onError: (err) => {
      addToast({ type: 'error', title: 'Could not add raider', message: formatErrorMessage(err) });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => raidersService.updateRaider(id, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['raidersRoster'] });
      addToast({
        type: 'success',
        title: 'Raider Updated',
        message: `Profile updated for ${res.data?.name || form.fullName}.`,
      });
      closeModal();
    },
    onError: (err) => {
      addToast({ type: 'error', title: 'Could not update raider', message: formatErrorMessage(err) });
    },
  });

  const openCreateModal = () => {
    setEditingRaider(null);
    setForm(EMPTY_FORM);
    setModalMode('create');
  };

  const openEditModal = (raider) => {
    setEditingRaider(raider);
    setForm(formFromRaider(raider));
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingRaider(null);
    setForm(EMPTY_FORM);
  };

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();

    const fullName = form.fullName.trim();
    const phoneNumber = form.phoneNumber.trim();
    if (fullName.length < 2) {
      addToast({ type: 'error', title: 'Invalid name', message: 'Full name must be at least 2 characters.' });
      return;
    }
    if (phoneNumber.replace(/\D/g, '').length < 10) {
      addToast({ type: 'error', title: 'Invalid phone number', message: 'Enter at least a 10-digit mobile number.' });
      return;
    }

    const emergencyAny =
      form.emergencyName.trim() || form.emergencyRelationship.trim() || form.emergencyPhone.trim();
    if (
      emergencyAny &&
      (!form.emergencyName.trim() ||
        !form.emergencyRelationship.trim() ||
        form.emergencyPhone.replace(/\D/g, '').length < 10)
    ) {
      addToast({
        type: 'error',
        title: 'Incomplete emergency contact',
        message: 'Fill contact name, relationship, and 10-digit phone — or leave all three blank.',
      });
      return;
    }

    const emergencyContact = emergencyAny
      ? {
          name: form.emergencyName.trim(),
          relationship: form.emergencyRelationship.trim(),
          phone: form.emergencyPhone.trim(),
        }
      : modalMode === 'edit'
        ? null
        : undefined;

    const cleanOpt = (val) => {
      const trimmed = val.trim();
      if (trimmed) return trimmed;
      return modalMode === 'edit' ? null : undefined;
    };

    const payload = {
      ...(modalMode === 'create' && form.raiderCode.trim() ? { raiderCode: form.raiderCode.trim() } : {}),
      fullName,
      phoneNumber,
      email: cleanOpt(form.email),
      city: form.city.trim() || 'Hyderabad',
      serviceZone: form.serviceZone.trim() || 'Kondapur',
      address: cleanOpt(form.address),
      vehicleType: form.vehicleType,
      vehicleModel: cleanOpt(form.vehicleModel),
      vehicleRegistration: cleanOpt(form.vehicleRegistration),
      shiftDate: cleanOpt(form.shiftDate),
      shiftHours: cleanOpt(form.shiftHours),
      employmentStatus: form.employmentStatus,
      ...(emergencyContact !== undefined ? { emergencyContact } : {}),
      reason: modalMode === 'create' ? 'Admin added raider from Fleet roster' : 'Admin updated raider profile',
    };

    if (modalMode === 'create') {
      createMutation.mutate(payload);
    } else if (editingRaider) {
      updateMutation.mutate({ id: editingRaider.internalId || editingRaider.id, payload });
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Fleet roster
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Manage delivery partners, profile and vehicle details, connectivity, and live telemetry
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {canCreate && (
            <Button
              variant="primary"
              leftIcon={<Plus size={15} />}
              onClick={openCreateModal}
            >
              Add raider
            </Button>
          )}
          <Button
            variant="outline"
            leftIcon={<Map size={15} />}
            onClick={() => router.push('/raiders/live-map')}
          >
            Live map view
          </Button>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', padding: '16px', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <div style={{ maxWidth: '340px', marginBottom: '16px' }}>
          <Input
            placeholder="Search raider by name, code, zone, or phone..."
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
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Zone &amp; City</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Vehicle</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Account</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Live status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Last ping</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Current order</th>
                {canEdit && <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={canEdit ? 9 : 8} style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted, #6B7280)' }}>
                    No raiders found. Click &ldquo;Add raider&rdquo; to onboard a delivery partner.
                  </td>
                </tr>
              )}
              {filtered.map((r) => (
                <tr key={r.internalId || r.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{r.name}</span>
                      {r.isStaleGps && (
                        <span title="Stale GPS telemetry" style={{ color: 'var(--danger, #DC2626)' }}>
                          <AlertTriangle size={14} />
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--text-muted, #6B7280)' }}>
                      {r.id}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)' }}>{r.phone}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>
                    <div>{r.serviceZone || '—'}</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted, #6B7280)' }}>{r.city || '—'}</div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>
                    <div>{r.vehicleModel || (r.vehicleType ? String(r.vehicleType).replace(/_/g, ' ') : '—')}</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted, #6B7280)' }}>
                      {r.vehicleRegistration || 'No registration'}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={EMPLOYMENT_BADGE_VARIANTS[r.employmentStatus] || 'muted'}>
                      {r.employmentStatus || 'ACTIVE'}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={RAIDER_STATUS_VARIANTS[r.status]}>
                      {RAIDER_STATUS_LABELS[r.status] || r.status}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)' }}>
                    {r.lastTelemetryAt ? formatRelativeTime(r.lastTelemetryAt) : 'Never'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {r.activeOrderId ? (
                      <span style={{ fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                        #{r.activeOrderId}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted, #6B7280)' }}>—</span>
                    )}
                  </td>
                  {canEdit && (
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Pencil size={16} strokeWidth={2.2} />}
                        onClick={() => openEditModal(r)}
                      >
                        Edit
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(modalMode)}
        onClose={closeModal}
        title={modalMode === 'create' ? 'Add Raider Profile' : `Edit Raider · ${editingRaider?.id || ''}`}
        maxWidth="680px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <Input
              label="Full Name"
              placeholder="e.g. Arjun Rao"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              required
            />
            <Input
              label="Mobile Number"
              type="tel"
              placeholder="Enter 10-digit mobile number"
              helperText="Used for Rider App OTP sign-in"
              value={form.phoneNumber}
              onChange={(e) => updateField('phoneNumber', e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            {modalMode === 'create' && (
              <Input
                label="Rider Code (optional)"
                placeholder="e.g. MR-0002"
                helperText="Leave blank to auto-generate"
                value={form.raiderCode}
                onChange={(e) => updateField('raiderCode', e.target.value)}
              />
            )}
            <Input
              label="Email (optional)"
              type="email"
              placeholder="rider@macra.in"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
            <Select
              label="Account Status"
              options={EMPLOYMENT_STATUS_OPTIONS}
              value={form.employmentStatus}
              onChange={(e) => updateField('employmentStatus', e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <Input
              label="City"
              placeholder="Hyderabad"
              value={form.city}
              onChange={(e) => updateField('city', e.target.value)}
              required
            />
            <Input
              label="Service Zone"
              placeholder="e.g. Kondapur / Macra Pod"
              value={form.serviceZone}
              onChange={(e) => updateField('serviceZone', e.target.value)}
              required
            />
          </div>

          <Textarea
            label="Address (optional)"
            rows={2}
            placeholder="Street, area, landmark..."
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
          />

          <div style={{ borderTop: '1px solid var(--border, #E5E7EB)', paddingTop: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-strong, #111827)', marginBottom: '10px' }}>
              Vehicle &amp; Shift
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <Select
                label="Vehicle Type"
                options={VEHICLE_OPTIONS}
                value={form.vehicleType}
                onChange={(e) => updateField('vehicleType', e.target.value)}
              />
              <Input
                label="Vehicle Model (optional)"
                placeholder="e.g. Honda Activa"
                value={form.vehicleModel}
                onChange={(e) => updateField('vehicleModel', e.target.value)}
              />
              <Input
                label="Registration Number (optional)"
                placeholder="e.g. TS 09 AB 1234"
                value={form.vehicleRegistration}
                onChange={(e) => updateField('vehicleRegistration', e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '12px' }}>
              <Input
                label="Shift Days / Date (optional)"
                placeholder="e.g. Mon - Sat"
                value={form.shiftDate}
                onChange={(e) => updateField('shiftDate', e.target.value)}
              />
              <Input
                label="Shift Hours (optional)"
                placeholder="e.g. 9:00 AM - 6:00 PM"
                value={form.shiftHours}
                onChange={(e) => updateField('shiftHours', e.target.value)}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border, #E5E7EB)', paddingTop: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-strong, #111827)', marginBottom: '10px' }}>
              Emergency Contact (optional)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
              <Input
                label="Contact Name"
                placeholder="e.g. Meera Rao"
                value={form.emergencyName}
                onChange={(e) => updateField('emergencyName', e.target.value)}
              />
              <Input
                label="Relationship"
                placeholder="e.g. Spouse / Parent"
                value={form.emergencyRelationship}
                onChange={(e) => updateField('emergencyRelationship', e.target.value)}
              />
              <Input
                label="Contact Phone"
                type="tel"
                placeholder="9845011223"
                value={form.emergencyPhone}
                onChange={(e) => updateField('emergencyPhone', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <Button type="button" variant="ghost" onClick={closeModal} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {modalMode === 'create' ? 'Create Raider' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

