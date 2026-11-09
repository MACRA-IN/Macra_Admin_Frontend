import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Switch } from '../../../src/components/forms/Switch';
import { Modal } from '../../../src/components/common/Modal';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, Plus, MapPin, Layers } from 'lucide-react';

const INITIAL_ZONES = [
  { id: 'zone-1', name: 'Hitec City Core Zone', city: 'Hyderabad', kitchenName: 'Hitec City Cloud Kitchen', radiusKm: 6.5, pincodes: '500081, 500084, 500082', active: true },
  { id: 'zone-2', name: 'Jubilee & Banjara Hills', city: 'Hyderabad', kitchenName: 'Jubilee Hills Production Hub', radiusKm: 7.0, pincodes: '500033, 500034', active: true },
  { id: 'zone-3', name: 'Gachibowli Cyber Corridor', city: 'Hyderabad', kitchenName: 'Gachibowli Kitchen', radiusKm: 5.5, pincodes: '500032, 500019', active: true },
  { id: 'zone-4', name: 'Koramangala Tech Belt', city: 'Bengaluru', kitchenName: 'Koramangala Cloud Kitchen', radiusKm: 6.0, pincodes: '560095, 560034, 560102', active: true },
  { id: 'zone-5', name: 'Indiranagar & Domlur', city: 'Bengaluru', kitchenName: 'Indiranagar Central Hub', radiusKm: 5.0, pincodes: '560038, 560071', active: true },
];

export default function ServiceabilityPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [zones, setZones] = useState(INITIAL_ZONES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Zone Form
  const [name, setName] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [kitchenName, setKitchenName] = useState('Hitec City Cloud Kitchen');
  const [radiusKm, setRadiusKm] = useState('6.0');
  const [pincodes, setPincodes] = useState('');

  const toggleZone = (id, active) => {
    setZones(zones.map((z) => (z.id === id ? { ...z, active } : z)));
    addToast({
      type: 'info',
      title: 'Zone Updated',
      message: `Zone is now ${active ? 'Active' : 'Disabled'}.`,
    });
  };

  const handleAddZone = () => {
    if (!name.trim()) return;
    const newZone = {
      id: `zone-${Date.now()}`,
      name: name.trim(),
      city,
      kitchenName,
      radiusKm: parseFloat(radiusKm || '5.0'),
      pincodes: pincodes.trim() || '500001',
      active: true,
    };
    setZones([...zones, newZone]);
    addToast({ type: 'success', title: 'Zone Created', message: `${newZone.name} configured.` });
    setIsAddModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Serviceability & Delivery Zones
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Define serviceable kitchen radiuses and pincode polygons.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus size={16} />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Add Delivery Zone
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>ZONE NAME</th>
              <th style={{ padding: '12px 16px' }}>CITY</th>
              <th style={{ padding: '12px 16px' }}>LINKED FACILITY</th>
              <th style={{ padding: '12px 16px' }}>MAX RADIUS</th>
              <th style={{ padding: '12px 16px' }}>SERVICEABLE PINCODES</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((zone) => (
              <tr key={zone.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '14px 16px', fontWeight: 600 }}>{zone.name}</td>
                <td style={{ padding: '14px 16px' }}>{zone.city}</td>
                <td style={{ padding: '14px 16px', color: 'var(--pink-700)', fontWeight: 500 }}>{zone.kitchenName}</td>
                <td style={{ padding: '14px 16px' }}>{zone.radiusKm} km</td>
                <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-muted)' }}>{zone.pincodes}</td>
                <td style={{ padding: '14px 16px' }}>
                  <Switch
                    checked={zone.active}
                    onChange={(checked) => toggleZone(zone.id, checked)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Configure Delivery Zone"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddZone} disabled={!name.trim()}>
              Save Zone
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input label="Zone Name" required placeholder="e.g. Madhapur Tech Cluster" value={name} onChange={(e) => setName(e.target.value)} />
          <Select label="City" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Bengaluru">Bengaluru</option>
          </Select>
          <Input label="Max Delivery Radius (km)" type="number" value={radiusKm} onChange={(e) => setRadiusKm(e.target.value)} />
          <Input label="Serviceable Pincodes (comma-separated)" placeholder="500081, 500082" value={pincodes} onChange={(e) => setPincodes(e.target.value)} />
        </div>
      </Modal>
    </div>
  );
}

