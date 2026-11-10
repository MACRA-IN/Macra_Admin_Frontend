import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Switch } from '../../../src/components/forms/Switch';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FormSection } from '../../../src/components/forms/FormSection';
import { useToast } from '../../../src/components/common/Toast';
import { Settings, Save, Shield, Database, Sliders, Bell, Truck, Receipt } from 'lucide-react';

const TABS = [
  'General',
  'Operations & Orders',
  'Taxes & Delivery',
  'Notifications',
  'Developer Simulator',
];

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('General');

  const { data: settingsData, isLoading } = useQuery({
    queryKey: ['ecosystemSettings'],
    queryFn: () => settingsService.getSettings(),
  });

  const settings = settingsData?.data;

  // General Form State
  const [businessName, setBusinessName] = useState('Macra Cloud Kitchens Inc.');
  const [contactEmail, setContactEmail] = useState('operations@macra.internal');
  const [contactPhone, setContactPhone] = useState('+91 40 4567 8900');
  const [address, setAddress] = useState('Plot 42, Hitec City Phase 2, Hyderabad 500081, India');

  // Operational Thresholds State
  const [orderDelayMinutes, setOrderDelayMinutes] = useState('35');
  const [maxOrdersPerRaider, setMaxOrdersPerRaider] = useState('2');
  const [staleGpsSeconds, setStaleGpsSeconds] = useState('60');
  const [autoDispatch, setAutoDispatch] = useState(true);

  // Tax & Delivery State
  const [gstPercent, setGstPercent] = useState('5');
  const [baseDeliveryFee, setBaseDeliveryFee] = useState('40');
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState('399');

  // Simulator Controls
  const [mockLatency, setMockLatency] = useState('200');

  const updateSettingsMutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings('general', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['ecosystemSettings']);
      addToast({
        type: 'success',
        title: 'Settings Saved',
        message: 'System configuration parameters updated successfully.',
      });
    },
  });

  const handleSave = () => {
    updateSettingsMutation.mutate({
      businessName,
      contactEmail,
      contactPhone,
      address,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px' }}>
      <PageHeader
        title="Settings"
        subtitle="Configure operational thresholds, tax slabs, delivery fees, notifications, and simulator parameters"
        actions={
          <Button
            variant="primary"
            leftIcon={<Save size={15} />}
            onClick={handleSave}
            isLoading={updateSettingsMutation.isPending}
          >
            Save settings
          </Button>
        }
      />

      {/* Settings Navigation Tabs */}
      <div style={{ borderBottom: '1px solid var(--border, #E5E7EB)', display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--pink-500, #FF2B85)' : '2px solid transparent',
              backgroundColor: 'transparent',
              color: activeTab === tab ? 'var(--pink-700, #BA0F5E)' : 'var(--text-muted, #6B7280)',
              fontWeight: activeTab === tab ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all var(--dur-fast, 120ms)',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab 1: General Business Settings */}
      {activeTab === 'General' && (
        <FormSection
          title="General Business Details"
          description="Legal entity name, contact information, and operating headquarters address."
        >
          <Input
            label="Business Entity Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Official Contact Email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              required
            />
            <Input
              label="Support Phone"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              required
            />
          </div>
          <Input
            label="Headquarters Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </FormSection>
      )}

      {/* Tab 2: Operations & Orders */}
      {activeTab === 'Operations & Orders' && (
        <FormSection
          title="Operational SLA & Dispatch Controls"
          description="Configure delay alerts, raider workload ceilings, and automated dispatch triggers."
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Order Delay Threshold (Minutes)"
              type="number"
              value={orderDelayMinutes}
              onChange={(e) => setOrderDelayMinutes(e.target.value)}
              hint="Orders pending past this duration trigger an operational alert banner."
            />
            <Input
              label="Max Active Orders Per Raider"
              type="number"
              value={maxOrdersPerRaider}
              onChange={(e) => setMaxOrdersPerRaider(e.target.value)}
              hint="Ceiling for concurrent orders a delivery partner may carry."
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Stale GPS Telemetry Warning (Seconds)"
              type="number"
              value={staleGpsSeconds}
              onChange={(e) => setStaleGpsSeconds(e.target.value)}
              hint="Flag partner as stale if no telemetry packet received in this interval."
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>Auto-Dispatch Algorithm</span>
              <Switch
                label="Enable automated composite score assignment suggestions"
                checked={autoDispatch}
                onChange={setAutoDispatch}
              />
            </div>
          </div>
        </FormSection>
      )}

      {/* Tab 3: Taxes & Delivery */}
      {activeTab === 'Taxes & Delivery' && (
        <FormSection
          title="Taxes, Fees & Pricing Slabs"
          description="Set default GST percentages, delivery base fee, and free delivery thresholds."
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <Input
              label="GST Tax Percentage (%)"
              type="number"
              value={gstPercent}
              onChange={(e) => setGstPercent(e.target.value)}
              hint="Default food tax slab applied at edge."
            />
            <Input
              label="Base Delivery Fee (₹ INR)"
              type="number"
              value={baseDeliveryFee}
              onChange={(e) => setBaseDeliveryFee(e.target.value)}
              hint="Standard delivery charge below threshold."
            />
            <Input
              label="Free Delivery Order Minimum (₹)"
              type="number"
              value={freeDeliveryThreshold}
              onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
              hint="Orders above this amount enjoy ₹0 delivery."
            />
          </div>
        </FormSection>
      )}

      {/* Tab 4: Notifications */}
      {activeTab === 'Notifications' && (
        <FormSection
          title="Customer & Kitchen Alert Preferences"
          description="Manage automated push notifications, customer order SMS, and kitchen buzzers."
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Switch
              label="Send customer SMS updates on order dispatch"
              checked={true}
              onChange={() => {}}
            />
            <Switch
              label="Trigger audible alarm in cloud kitchens when order SLA exceeds 30 minutes"
              checked={true}
              onChange={() => {}}
            />
            <Switch
              label="Broadcast high-priority alerts to Supervisors when low stock threshold breached"
              checked={true}
              onChange={() => {}}
            />
          </div>
        </FormSection>
      )}

      {/* Tab 5: Developer Simulator */}
      {activeTab === 'Developer Simulator' && (
        <FormSection
          title="Stage A Mock Telemetry Simulator"
          description="Adjust local in-browser simulation speed, simulate order surges, and inspect state."
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Mock Network Latency (ms)"
              type="number"
              value={mockLatency}
              onChange={(e) => setMockLatency(e.target.value)}
              hint="Simulates realistic asynchronous request timing."
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>Simulate Event Bursts</span>
              <Button
                variant="outline"
                onClick={() => {
                  addToast({
                    type: 'info',
                    title: 'Order Burst Simulated',
                    message: 'Simulated 5 new incoming customer orders across Hyderabad and Bengaluru.',
                  });
                }}
              >
                Trigger Order Spike (5 Orders)
              </Button>
            </div>
          </div>
        </FormSection>
      )}
    </div>
  );
}
