import React, { useState } from 'react';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Switch } from '../../../src/components/forms/Switch';
import { useToast } from '../../../src/components/common/Toast';
import { Settings, Save, Shield, Database, Sliders, Bell } from 'lucide-react';

const TABS = ['Business Info', 'Operational Thresholds', 'Taxes & Delivery', 'Developer Simulator'];

export default function SettingsPage() {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('Business Info');

  // Business Info State
  const [legalName, setLegalName] = useState('Macra Technologies Pvt. Ltd.');
  const [supportEmail, setSupportEmail] = useState('care@macra.in');
  const [gstin, setGstin] = useState('36AAECM1234F1Z5');

  // Operational Thresholds State
  const [delayedOrderMinutes, setDelayedOrderMinutes] = useState('25');
  const [staleGpsSeconds, setStaleGpsSeconds] = useState('180');
  const [lowStockWarningKg, setLowStockWarningKg] = useState('5.0');

  // Simulator Controls
  const [mockLatency, setMockLatency] = useState('250');
  const [forceErrors, setForceErrors] = useState(false);

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'System parameters and operational thresholds updated.',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '960px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            System Settings & Controls
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Configure operational parameters, tax slabs, gateway metadata, and mock simulation tools.
          </p>
        </div>

        <Button variant="primary" leftIcon={<Save size={16} />} onClick={handleSave}>
          Save Settings
        </Button>
      </div>

      {/* Settings Navigation Tabs */}
      <div style={{ borderBottom: '1px solid var(--border)', display: 'flex', gap: '8px' }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--pink-500)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === tab ? 'var(--pink-700)' : 'var(--text-muted)',
              fontWeight: activeTab === tab ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
        {activeTab === 'Business Info' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input label="Corporate Entity Legal Name" value={legalName} onChange={(e) => setLegalName(e.target.value)} />
            <Input label="Customer Support Email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
            <Input label="Corporate GSTIN Number" value={gstin} onChange={(e) => setGstin(e.target.value)} />
          </div>
        )}

        {activeTab === 'Operational Thresholds' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="Delayed Order SLA Threshold (Minutes in Preparing state)"
              type="number"
              value={delayedOrderMinutes}
              onChange={(e) => setDelayedOrderMinutes(e.target.value)}
            />
            <Input
              label="Stale Raider GPS Threshold (Seconds without telemetry)"
              type="number"
              value={staleGpsSeconds}
              onChange={(e) => setStaleGpsSeconds(e.target.value)}
            />
            <Input
              label="Default Low Stock Alert Threshold (kg)"
              type="number"
              value={lowStockWarningKg}
              onChange={(e) => setLowStockWarningKg(e.target.value)}
            />
          </div>
        )}

        {activeTab === 'Taxes & Delivery' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Select label="Default Cloud Kitchen GST Slab" value="5">
              <option value="5">5% Restaurant Service Tax (Default)</option>
              <option value="12">12% Non-AC Restaurant</option>
              <option value="18">18% Standard Services</option>
            </Select>
            <Input label="Standard Base Delivery Fee (₹)" type="number" value="40" readOnly />
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Payment Gateway: <strong>Razorpay (Connected SAQ-A mode)</strong> • Secret keys live strictly on the Stage B backend server.
            </div>
          </div>
        )}

        {activeTab === 'Developer Simulator' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '12px', backgroundColor: 'var(--pink-50)', borderRadius: '8px', fontSize: '13px', color: 'var(--pink-700)' }}>
              Developer simulation controls active while running in Stage A mock data mode.
            </div>

            <Input
              label="Simulated Network Latency (ms)"
              type="number"
              value={mockLatency}
              onChange={(e) => setMockLatency(e.target.value)}
            />

            <Switch
              label="Simulate Random Network Errors (500 Internal Error testing)"
              checked={forceErrors}
              onChange={setForceErrors}
            />
          </div>
        )}
      </div>
    </div>
  );
}

