import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { Switch } from '../../../src/components/forms/Switch';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FormSection } from '../../../src/components/forms/FormSection';
import { useToast } from '../../../src/components/common/Toast';
import { Save } from 'lucide-react';
import { DELIVERY_ETA_GROUPS, deliveryEtaToForm, validateDeliveryEta } from '../../../src/config/deliveryEtaSettings';
import { InvoiceSettingsPanel } from '../../../src/components/settings/InvoiceSettingsPanel';

/** Tab -> settings section on the server (PATCH /settings/:section). Every value here is applied by the backend. */
const TABS = [
  { label: 'General', section: 'general' },
  { label: 'Operations', section: 'operational' },
  { label: 'Taxes & Delivery', section: 'finance' },
  { label: 'Notifications', section: 'notifications' },
  { label: 'Delivery time', section: 'deliveryEta' },
  // Not an AppSetting section: its own API (/admin/invoice-config) and Save button.
  { label: 'Invoice', section: 'invoice', standalone: true },
];

const rupees = (paise) => (paise == null ? '' : String(paise / 100));
const paise = (value) => Math.round(parseFloat(value || '0') * 100);

function toForm(settings) {
  return {
    general: { ...settings.general },
    operational: {
      orderDelayAlertMinutes: String(settings.operational.orderDelayAlertMinutes),
      staleGpsThresholdSeconds: String(settings.operational.staleGpsThresholdSeconds),
      surgePricingEnabled: Boolean(settings.operational.surgePricingEnabled),
    },
    finance: {
      defaultGstPercentage: String(settings.finance.defaultGstPercentage),
      baseDeliveryFee: rupees(settings.finance.baseDeliveryFeePaise),
      freeDeliveryThreshold: rupees(settings.finance.freeDeliveryThresholdPaise),
      packagingFee: rupees(settings.finance.packagingFeePaise),
    },
    notifications: { pushNotificationsEnabled: Boolean(settings.notifications.pushNotificationsEnabled) },
    deliveryEta: deliveryEtaToForm(settings.deliveryEta),
  };
}

function toPayload(section, form) {
  const f = form[section];
  if (section === 'operational') {
    return {
      orderDelayAlertMinutes: parseInt(f.orderDelayAlertMinutes, 10),
      staleGpsThresholdSeconds: parseInt(f.staleGpsThresholdSeconds, 10),
      surgePricingEnabled: f.surgePricingEnabled,
    };
  }
  if (section === 'finance') {
    return {
      defaultGstPercentage: parseFloat(f.defaultGstPercentage),
      baseDeliveryFeePaise: paise(f.baseDeliveryFee),
      freeDeliveryThresholdPaise: paise(f.freeDeliveryThreshold),
      packagingFeePaise: paise(f.packagingFee),
    };
  }
  if (section === 'deliveryEta') return validateDeliveryEta(f).payload;
  return { ...f };
}

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [form, setForm] = useState(null);

  const { data: settingsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['ecosystemSettings'],
    queryFn: () => settingsService.getSettings(),
  });

  useEffect(() => {
    if (settingsData?.data) setForm(toForm(settingsData.data));
  }, [settingsData]);

  const set = (section, key) => (value) =>
    setForm((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value?.target ? value.target.value : value } }));

  const [etaErrors, setEtaErrors] = useState({});
  const save = () => {
    if (activeTab.section === 'deliveryEta') {
      const { errors } = validateDeliveryEta(form.deliveryEta);
      setEtaErrors(errors);
      if (Object.keys(errors).length) {
        addToast({ type: 'error', title: 'Not saved', message: 'Fix the highlighted delivery-time values.' });
        return;
      }
    }
    saveMutation.mutate(activeTab.section);
  };

  const saveMutation = useMutation({
    mutationFn: (section) => settingsService.updateSettings(section, toPayload(section, form)),
    onError: (err) => addToast({ type: 'error', title: 'Not saved', message: err?.message || 'Settings could not be saved.' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ecosystemSettings'] });
      addToast({ type: 'success', title: 'Settings saved', message: `${activeTab.label} settings are live.` });
    },
  });

  if (isError) {
    return (
      <div style={{ padding: 32, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span>Settings could not be loaded.</span>
        <Button variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }
  if (isLoading || !form) {
    return <div style={{ padding: 32, textAlign: 'center' }}>Loading settings…</div>;
  }

  const g = form.general;
  const o = form.operational;
  const f = form.finance;
  const n = form.notifications;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px' }}>
      <PageHeader
        title="Settings"
        subtitle="Business details, operational thresholds, checkout fees, notification switches, delivery-time estimates and invoice details"
        actions={
          activeTab.standalone ? null : (
            <Button variant="primary" leftIcon={<Save size={15} />} onClick={save} isLoading={saveMutation.isPending}>
              Save {activeTab.label.toLowerCase()}
            </Button>
          )
        }
      />

      <div role="tablist" className="macra-tab-scroller" style={{ borderBottom: '1px solid var(--border, #E5E7EB)', display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {TABS.map((tab) => (
          <button
            key={tab.section}
            type="button"
            role="tab"
            aria-selected={activeTab.section === tab.section}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderBottom: activeTab.section === tab.section ? '2px solid var(--pink-500, #FF2B85)' : '2px solid transparent',
              backgroundColor: 'transparent',
              color: activeTab.section === tab.section ? 'var(--pink-700, #BA0F5E)' : 'var(--text-muted, #6B7280)',
              fontWeight: activeTab.section === tab.section ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab.section === 'general' && (
        <FormSection title="Business details" description="Name and contact details of the business.">
          <Input label="Business name" value={g.businessName} onChange={set('general', 'businessName')} required />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input label="Contact email" type="email" value={g.contactEmail} onChange={set('general', 'contactEmail')} />
            <Input label="Support phone" value={g.contactPhone} onChange={set('general', 'contactPhone')} />
          </div>
          <Input label="Address" value={g.address} onChange={set('general', 'address')} />
        </FormSection>
      )}

      {activeTab.section === 'operational' && (
        <FormSection title="Operational thresholds" description="Used by the admin console's order and rider views, and by checkout.">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Order delay alert (minutes)"
              type="number"
              min="5"
              value={o.orderDelayAlertMinutes}
              onChange={set('operational', 'orderDelayAlertMinutes')}
              helperText="Undelivered orders older than this are flagged as delayed on the dashboard and order list."
            />
            <Input
              label="Stale rider GPS (seconds)"
              type="number"
              min="10"
              value={o.staleGpsThresholdSeconds}
              onChange={set('operational', 'staleGpsThresholdSeconds')}
              helperText="Riders with no location update for this long are shown as stale."
            />
          </div>
          <Switch
            label="Surge pricing on (dishes with a surge price in an active price rule are charged that price)"
            checked={o.surgePricingEnabled}
            onChange={set('operational', 'surgePricingEnabled')}
          />
        </FormSection>
      )}

      {activeTab.section === 'finance' && (
        <FormSection title="Taxes and delivery fees" description="Charged at cart and checkout for every new order. Existing orders keep the fees they were placed with.">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input label="GST (%)" type="number" min="0" max="28" step="0.5" value={f.defaultGstPercentage} onChange={set('finance', 'defaultGstPercentage')} helperText="Charged on the item subtotal." />
            <Input label="Packaging fee (₹)" type="number" min="0" value={f.packagingFee} onChange={set('finance', 'packagingFee')} />
            <Input label="Delivery fee (₹)" type="number" min="0" value={f.baseDeliveryFee} onChange={set('finance', 'baseDeliveryFee')} />
            <Input label="Free delivery from (₹)" type="number" min="0" value={f.freeDeliveryThreshold} onChange={set('finance', 'freeDeliveryThreshold')} helperText="Orders with an item subtotal at or above this pay no delivery fee." />
          </div>
        </FormSection>
      )}

      {activeTab.section === 'deliveryEta' && DELIVERY_ETA_GROUPS.map((group) => (
        <FormSection key={group.title} title={group.title} description={group.description}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {group.fields.map((field) => (
              <Input
                key={field.key}
                label={field.label}
                type="number"
                min={String(field.min)}
                max={String(field.max)}
                step={field.int ? '1' : String(field.step ?? 'any')}
                value={form.deliveryEta[field.key]}
                onChange={set('deliveryEta', field.key)}
                error={etaErrors[field.key]}
                helperText={field.helperText}
              />
            ))}
          </div>
        </FormSection>
      ))}

      {activeTab.section === 'invoice' && <InvoiceSettingsPanel />}

      {activeTab.section === 'notifications' && (
        <FormSection title="Notifications" description="Order status notifications are always sent. This switch controls marketing campaigns.">
          <Switch label="Allow marketing push campaigns" checked={n.pushNotificationsEnabled} onChange={set('notifications', 'pushNotificationsEnabled')} />
        </FormSection>
      )}
    </div>
  );
}
